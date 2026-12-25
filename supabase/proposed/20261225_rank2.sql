-- RANK2 (2026-12-25, release gate G6): the server half of the ranks (docs/design/rank1-2026-12-24.md, docs/design/rank2-2026-12-25.md).
-- Status: PROPOSED, NOT RUN. Schema + functions: waits for the owner's "apply it". Rollback: 20261225_rank2-rollback.sql.
-- Proof on a throwaway local Postgres: bash supabase/proposed/rank2-check/check_local.sh (never live). Security note: rank2-2026-12-25.md.
-- What it adds: 5 tables no client can read or write, 3 functions a signed-in player may call:
--   rank_start(kind, ref, opponent)   opens one rated event (a fight or a run); the server picks the opponent's points
--   rank_report(kind, ref, outcome)   closes it once; the server works out the points; a second call returns the first answer
--   rank_home(kind)                   your rank, the world board (50) and your monthly group (30)
-- The rules are bramblewood-rank.js line for line (checked over random careers by the script above). Constants: rank_config.cfg, a copy of
-- canonical/ranks.json without its names (names live in canonical/ranks.json only). Live read 2026-12-25 (read-only): 4 profiles, 1 with a
-- rating other than 1500, 0 live matches ever; nothing here changes a row that exists. Everyone starts at placement: the old rating is not read.
-- Safe to re-run: a re-run keeps cfg and limits as they are in the table (tuned by hand: update public.rank_config set ... where id = 1).

-- 1. Tables ----------------------------------------------------------------------------------------------------------------------------------------
create table if not exists public.rank_config (
  id int primary key default 1 check (id = 1),
  cfg jsonb not null,
  limits jsonb not null,
  updated_at timestamptz not null default now()
);
insert into public.rank_config (id, cfg, limits) values (1,
  '{"version":1,"ladder":{"tiers":10,"steps":10,"stepPts":10,"top":{"minPts":1000,"size":100,"share":0.01}},"climb":{"unitK":20,"theta":[-10,-8,-5,-2,0,1,1,1,2,2]},"kinds":{"collection":{"K":25,"W":1200,"edge":0.043,"tau":0.5,"softBelow":415,"resets":true,"streak":true},"live":{"K":25,"W":1200,"edge":0,"tau":0.5,"softBelow":422,"resets":true,"streak":true},"expedition":{"K":60,"W":1200,"p0":0.696,"tau":0.5,"softBelow":366,"thetaScale":1.5,"resets":false,"streak":false,"run":{"hearts":3,"winTo":10,"healAtWin":3,"heal":1},"scoreGamma":1,"lossCap":20}},"placement":{"games":3,"finalGames":4,"finalSpread":5,"prior":{"mu":400,"sd":250},"returnSd":150,"grid":{"lo":0,"hi":1200,"step":10},"cap":499,"softBelow":415,"oppLo":50,"oppHi":600},"guards":{"floors":[100,200,300],"shieldGames":3,"holdMargin":50,"streak":{"from":3,"bonusK":0.5,"belowTier":8},"resetBonus":{"mult":2,"behindTiers":1}},"reset":{"map":[0,0,1,2,3,4,4,5,5,5],"maxMonths":4},"match":{"expRamp":[[2,-2],[4,-1],[9,0]],"own":0.75,"near":0.25,"widenSec":[15,30,45],"ghostAfterSec":45,"minPool":12},"casual":{"K":24,"start":1500,"halfLifeDays":3}}'::jsonb,
  -- liveOn: Live Ranked stays casual until fights are replayed (MODES1-3 a, RANK1-1). free: unfinished events a month that cost nothing.
  -- winSec: a Collection win under this is not counted; runSec: the same per Expedition win. openH: hours an event may stay open.
  -- startsDay: PvP tickets allow 10 + 24 fights a day at most. dayFlag / dayCap: a UTC day's net points (wins less losses) that are flagged / the most
  -- a day can add. From tools/rank/sim.js (honest players): over 300 net on 0% of days at a normal pace, 0.7% at 34 fights every day; over 350: 0.14%.
  -- oppTop / peerTop: a stranger without a rank here / with one counts as this strong at most, so a win pays less the higher you are and nothing
  -- from about 1,970 / 2,220 points: no endless climb, alone or as a pair of accounts.
  '{"liveOn":false,"startsDay":{"collection":34,"expedition":20},"free":3,"winSec":45,"runSec":30,"dayFlag":300,"dayCap":350,"oppTop":950,"peerTop":1200,"openH":{"collection":6,"expedition":720},"oppBand":200,"group":30,"board":50}'::jsonb)
  on conflict (id) do nothing;

create table if not exists public.player_ranks (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('collection', 'live', 'expedition')),
  season text not null check (season ~ '^\d{4}-\d{2}$'),
  state jsonb not null check (pg_column_size(state) < 4000),     -- bramblewood-rank.js's state
  pts double precision,                                          -- null in placement
  listed boolean not null default false,                         -- placed and past the soft display: only then on a board
  group_id bigint,
  hidden boolean not null default false,                         -- set by hand: off every board
  day date, day_gain double precision not null default 0,        -- net points of that UTC day (dayFlag, dayCap)
  reached_at timestamptz not null default now(),                 -- when the points last moved (ties: the earlier first)
  last_at timestamptz not null default now(),
  primary key (profile_id, kind)
);
create index if not exists player_ranks_board on public.player_ranks (kind, season, pts desc, reached_at, profile_id) where listed and not hidden;
create index if not exists player_ranks_group on public.player_ranks (group_id) where group_id is not null;

create table if not exists public.rank_groups (                  -- a month's group: up to 30 players who were in the same tier when they joined
  id bigint generated always as identity primary key,
  kind text not null, season text not null, tier smallint not null, size int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists rank_groups_open on public.rank_groups (kind, season, tier, id);

create table if not exists public.rank_history (                 -- a finished month: what a month-end reward would read (none is paid today)
  profile_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null, season text not null, peak smallint not null, pts double precision,
  primary key (profile_id, kind, season)
);

create table if not exists public.rank_events (
  id bigint generated always as identity primary key,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('collection', 'live', 'expedition')),
  ref text not null check (ref ~ '^[A-Za-z0-9_-]{4,64}$'),       -- the client's match / run id, or the live match's
  opp_pts double precision not null,                             -- fixed by the server at the start
  wins0 smallint not null default 0 check (wins0 between 0 and 9), -- a run already under way when it was opened: its wins then (its time counts from there)
  status text not null default 'open' check (status in ('open', 'done', 'lapsed')),
  result jsonb,
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  unique (profile_id, kind, ref)
);
create unique index if not exists rank_events_one_open on public.rank_events (profile_id, kind) where status = 'open';
create index if not exists rank_events_lapsed on public.rank_events (profile_id, kind, closed_at) where status = 'lapsed';

alter table public.rank_config enable row level security;  alter table public.player_ranks enable row level security;
alter table public.rank_groups enable row level security;  alter table public.rank_history enable row level security;
alter table public.rank_events enable row level security;  -- no policy on purpose: only the functions below read or write
revoke all on public.rank_config, public.player_ranks, public.rank_groups, public.rank_history, public.rank_events from anon, authenticated;

-- 2. The rules (pure; c = rank_config.cfg) -----------------------------------------------------------------------------------------------------------
create or replace function public.rank_sig(x double precision) returns double precision language sql immutable set search_path = '' as $$ select 1 / (1 + exp(-x)) $$;
create or replace function public.rank_tier(p double precision) returns int language sql immutable set search_path = '' as $$
  select case when p >= 1000 then 10 else floor(greatest(0, p) / 100)::int + 1 end $$;                 -- 10 tiers of 100 points
create or replace function public.rank_step_index(p double precision) returns int language sql immutable set search_path = '' as $$
  select floor(least(999, greatest(0, p)) / 10)::int $$;
create or replace function public.rank_floor(c jsonb, f double precision, p double precision) returns double precision language sql immutable set search_path = '' as $$
  select greatest(f, coalesce((select max(x::float8) from jsonb_array_elements_text(c #> '{guards,floors}') x where p >= x::float8), 0)) $$;
create or replace function public.rank_expect(c jsonb, k text, me double precision, opp double precision) returns double precision language sql immutable set search_path = '' as $$
  select public.rank_sig(ln(10::float8) * (me - opp) / (c #>> array['kinds', k, 'W'])::float8 + coalesce((c #>> array['kinds', k, 'edge'])::float8, 0)) $$;
create or replace function public.rank_fight(c jsonb, me double precision, opp double precision) returns double precision language sql immutable set search_path = '' as $$
  select public.rank_sig(ln(p / (1 - p)) + ln(10::float8) * (me - opp) / (c #>> '{kinds,expedition,W}')::float8) from (select (c #>> '{kinds,expedition,p0}')::float8 p) z $$;

-- A run's wins at a fixed chance a fight: out[w + 1] = the chance to end on w wins.
create or replace function public.rank_run_dist(c jsonb, p0 double precision) returns double precision[] language plpgsql immutable set search_path = '' as $$
declare
  hearts int := (c #>> '{kinds,expedition,run,hearts}')::int; n int := (c #>> '{kinds,expedition,run,winTo}')::int;
  heal_at int := (c #>> '{kinds,expedition,run,healAtWin}')::int; heal int := (c #>> '{kinds,expedition,run,heal}')::int;
  p float8 := floor(least(1, greatest(0, p0)) * 10000 + 0.5) / 10000;
  ended float8[] := array_fill(0::float8, array[n + 1]); cur float8[] := array_fill(0::float8, array[n * 16 + 16]); nxt float8[];
  w int; h int; h2 int; pr float8; alive boolean := true;
begin
  cur[hearts + 1] := 1;   -- index w * 16 + h + 1
  while alive loop
    alive := false; nxt := array_fill(0::float8, array[n * 16 + 16]);
    for w in 0 .. n - 1 loop for h in 1 .. hearts loop
      pr := cur[w * 16 + h + 1]; if pr = 0 then continue; end if;
      h2 := case when w + 1 = heal_at then least(hearts, h + heal) else h end;
      if w + 1 >= n then ended[n + 1] := ended[n + 1] + pr * p; else nxt[(w + 1) * 16 + h2 + 1] := nxt[(w + 1) * 16 + h2 + 1] + pr * p; alive := true; end if;
      if h = 1 then ended[w + 1] := ended[w + 1] + pr * (1 - p); else nxt[w * 16 + h] := nxt[w * 16 + h] + pr * (1 - p); alive := true; end if;
    end loop; end loop;
    cur := nxt;
  end loop;
  return ended;
end $$;
create or replace function public.rank_expect_run(c jsonb, me double precision, opp double precision) returns double precision language sql immutable set search_path = '' as $$
  select sum(d.pr * (d.w - 1) / (c #>> '{kinds,expedition,run,winTo}')::float8)
    from unnest(public.rank_run_dist(c, public.rank_fight(c, floor(me - opp + 0.5), 0))) with ordinality d(pr, w) $$;

-- Placement: the mean of a grid posterior over points.
create or replace function public.rank_mean(c jsonb, k text, pl jsonb) returns double precision language plpgsql immutable set search_path = '' as $$
declare
  mu float8 := (pl #>> '{prior,mu}')::float8; sd float8 := (pl #>> '{prior,sd}')::float8; g jsonb;
  x float8 := (c #>> '{placement,grid,lo}')::float8; hi float8 := (c #>> '{placement,grid,hi}')::float8; stp float8 := (c #>> '{placement,grid,step}')::float8;
  xs float8[] := '{}'; lp float8[] := '{}'; l float8; p float8; m float8;
begin
  while x <= hi loop
    l := -0.5 * power((x - mu) / sd, 2);
    for g in select * from jsonb_array_elements(pl -> 'games') loop
      if k = 'expedition' then p := (public.rank_run_dist(c, public.rank_fight(c, x, (g ->> 'opp')::float8)))[(g ->> 'wins')::int + 1];
      else p := public.rank_expect(c, k, x, (g ->> 'opp')::float8); if (g ->> 's')::int = 0 then p := 1 - p; end if; end if;
      l := l + ln(greatest(1e-12, p));
    end loop;
    xs := xs || x; lp := lp || l; x := x + stp;
  end loop;
  select max(v) into m from unnest(lp) v;
  return (select sum(a.x * exp(a.l - m)) / sum(exp(a.l - m)) from unnest(xs, lp) a(x, l));
end $$;
create or replace function public.rank_need(c jsonb, k text, pl jsonb) returns int language plpgsql immutable set search_path = '' as $$   -- 3 games, or the 4th "final" one
declare n int := (c #>> '{placement,games}')::int; g jsonb := pl -> 'games'; apart boolean := false;
begin
  if jsonb_array_length(g) >= n then
    if k = 'expedition' then select max((e.value ->> 'wins')::int) - min((e.value ->> 'wins')::int) >= (c #>> '{placement,finalSpread}')::int into apart
      from jsonb_array_elements(g) with ordinality e(value, i) where e.i <= n;
    else apart := (g -> (n - 1) ->> 's') <> (g -> (n - 2) ->> 's'); end if;
  end if;
  return case when apart then (c #>> '{placement,finalGames}')::int else n end;
end $$;
create or replace function public.rank_target(c jsonb, st jsonb) returns double precision language sql immutable set search_path = '' as $$   -- the points an opponent is looked for at
  select case when (st ->> 'pts') is not null then (st ->> 'pts')::float8
    else least((c #>> '{placement,oppHi}')::float8, greatest((c #>> '{placement,oppLo}')::float8, floor(public.rank_mean(c, st ->> 'kind', st -> 'placement') / 10) * 10 + 5)) end $$;

create or replace function public.rank_new(c jsonb, k text, season text) returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_build_object('v', 1, 'kind', k, 'season', season, 'pts', null, 'placement', jsonb_build_object('games', '[]'::jsonb, 'prior', c #> '{placement,prior}'),
    'soft', null, 'held', 1, 'floor', 0, 'shield', 0, 'streak', 0, 'bonusUntil', 0, 'games', 0, 'peak', 0, 'best', 0) $$;
-- What the player sees: lv 0 = in placement, 1-10 the tier, 11 above Starwood. soft = plain Tier 1, no step.
create or replace function public.rank_shown(st jsonb) returns jsonb language plpgsql immutable set search_path = '' as $$
declare p float8 := (st ->> 'pts')::float8; t int; s int; h int := greatest(1, coalesce((st ->> 'held')::int, 1));
begin
  if p is null then return '{"lv":0}'::jsonb; end if;
  if jsonb_typeof(st -> 'soft') = 'object' and public.rank_step_index(p) = (st #>> '{soft,step}')::int then return '{"lv":1,"tier":1,"soft":true}'::jsonb; end if;
  t := public.rank_tier(p); if p >= 1000 then return '{"lv":11,"tier":10,"step":10,"top":true}'::jsonb; end if;
  s := case when h > t then 1 else floor((p - (t - 1) * 100) / 10)::int + 1 end;
  return jsonb_build_object('lv', greatest(t, h), 'tier', greatest(t, h), 'step', s);
end $$;

-- One result. rec: {s: 1 | 0} for a 1v1 (a draw never comes here) or {wins: 0-10} for a run, and opp (points).
create or replace function public.rank_apply(c jsonb, st jsonb, rec jsonb) returns jsonb language plpgsql immutable set search_path = '' as $$
declare
  k text := st ->> 'kind'; kc jsonb := c #> array['kinds', st ->> 'kind']; g jsonb := c -> 'guards'; before jsonb := public.rank_shown(st); after jsonb;
  p float8 := (st ->> 'pts')::float8; p1 float8; opp float8 := (rec ->> 'opp')::float8; pl jsonb; m float8; s float8; e float8; elo float8; th float8; gain float8; bonus float8 := 0;
  t0 int; t1 int; streak int; shield int := (st ->> 'shield')::int; flr float8 := (st ->> 'floor')::float8; held int := (st ->> 'held')::int; soft jsonb := st -> 'soft';
  until float8 := (st ->> 'bonusUntil')::float8; reveal boolean := false; n int := (c #>> '{kinds,expedition,run,winTo}')::int; won boolean;
begin
  if p is null then
    pl := st -> 'placement';
    pl := jsonb_set(pl, '{games}', (pl -> 'games') || jsonb_build_array(case when k = 'expedition' then jsonb_build_object('opp', opp, 'wins', (rec ->> 'wins')::int) else jsonb_build_object('opp', opp, 's', (rec ->> 's')::int) end));
    st := st || jsonb_build_object('placement', pl);
    if jsonb_array_length(pl -> 'games') < public.rank_need(c, k, pl) then return jsonb_build_object('state', st, 'placed', false, 'before', before, 'after', before); end if;
    m := public.rank_mean(c, k, pl); p := least((c #>> '{placement,cap}')::float8, greatest(0, floor(m + 0.5)));
    st := st || jsonb_build_object('pts', p, 'placement', null, 'soft', case when m < coalesce((kc ->> 'softBelow')::float8, (c #>> '{placement,softBelow}')::float8) then jsonb_build_object('step', public.rank_step_index(p)) end,
      'held', public.rank_tier(p), 'floor', public.rank_floor(c, 0, p), 'shield', 0, 'streak', 0);
    return jsonb_build_object('state', st, 'placed', true, 'before', before, 'after', public.rank_shown(st));
  end if;
  t0 := public.rank_tier(p); streak := (st ->> 'streak')::int;
  if k = 'expedition' then s := (rec ->> 'wins')::float8 / n; e := public.rank_expect_run(c, p, opp); won := s >= 0.5;
  else s := (rec ->> 's')::float8; e := public.rank_expect(c, k, p, opp); won := s = 1; end if;
  elo := (kc ->> 'K')::float8 * (s - e) - (kc ->> 'tau')::float8;
  th := (c #>> array['climb', 'theta', (t0 - 1)::text])::float8 * coalesce((kc ->> 'thetaScale')::float8, (kc ->> 'K')::float8 / (c #>> '{climb,unitK}')::float8);
  gain := elo - th;
  if k <> 'expedition' then
    streak := case when won then streak + 1 else 0 end;
    if won and (kc ->> 'streak')::boolean and streak >= (g #>> '{streak,from}')::int and t0 < (g #>> '{streak,belowTier}')::int then bonus := (g #>> '{streak,bonusK}')::float8 * (kc ->> 'K')::float8; end if;
  end if;
  if until > 0 and p < until and gain > 0 and won then bonus := bonus + gain * ((g #>> '{resetBonus,mult}')::float8 - 1); end if;
  if (kc ->> 'lossCap') is not null then gain := greatest(gain, -(kc ->> 'lossCap')::float8); end if;
  p1 := p + gain + bonus;
  if (rec ->> 'room') is not null then p1 := least(p1, p + greatest(0, (rec ->> 'room')::float8)); end if;   -- the day cap
  if shield > 0 then p1 := greatest(p1, (t0 - 1) * 100); shield := shield - 1; end if;
  p1 := greatest(0, flr, p1); t1 := public.rank_tier(p1);
  if t1 > t0 then shield := (g ->> 'shieldGames')::int; end if;
  flr := public.rank_floor(c, flr, p1);
  if jsonb_typeof(soft) = 'object' and public.rank_step_index(p1) <> (soft ->> 'step')::int then soft := 'null'::jsonb; reveal := true; end if;
  if t1 >= held or p1 < (held - 1) * 100 - (g ->> 'holdMargin')::float8 then held := t1; end if;
  if until > 0 and p1 >= until then until := 0; end if;
  st := st || jsonb_build_object('pts', p1, 'soft', soft, 'held', held, 'floor', flr, 'shield', shield, 'streak', streak, 'bonusUntil', until, 'games', (st ->> 'games')::int + 1);
  after := public.rank_shown(st);
  st := st || jsonb_build_object('peak', greatest((st ->> 'peak')::int, (after ->> 'lv')::int), 'best', greatest((st ->> 'best')::int, (after ->> 'lv')::int));
  return jsonb_build_object('state', st, 'elo', elo, 'drift', -th, 'bonus', bonus, 'delta', p1 - p, 'reveal', reveal, 'before', before, 'after', after);
end $$;

-- The months between st.season and now: the peak is kept as lastPeak, then one soft reset a month (4 at most); the Expedition only turns the month.
create or replace function public.rank_season(c jsonb, st jsonb, season text) returns jsonb language plpgsql immutable set search_path = '' as $$
declare
  months int := (left(season, 4)::int - left(st ->> 'season', 4)::int) * 12 + right(season, 2)::int - right(st ->> 'season', 2)::int;
  mp jsonb := c #> '{reset,map}'; p float8; t int; dest int; lo int; wide int; idx int; stp int; np float8; behind float8;
begin
  if months <= 0 then return st; end if;
  st := st || jsonb_build_object('lastPeak', jsonb_build_object('season', st ->> 'season', 'peak', (st ->> 'peak')::int, 'end', (public.rank_shown(st) ->> 'lv')::int));
  if (c #>> array['kinds', st ->> 'kind', 'resets'])::boolean then
    for i in 1 .. least(months, (c #>> '{reset,maxMonths}')::int) loop
      p := (st ->> 'pts')::float8; exit when p is null;
      t := public.rank_tier(p); dest := (mp ->> (t - 1))::int;
      if dest = 0 then
        st := st || jsonb_build_object('pts', null, 'placement', jsonb_build_object('games', '[]'::jsonb, 'prior', jsonb_build_object('mu', p, 'sd', c #> '{placement,returnSd}')),
          'soft', null, 'held', 1, 'floor', 0, 'shield', 0, 'streak', 0, 'bonusUntil', 0, 'peak', 0);
        exit;
      end if;
      select min(e.i), count(*) into lo, wide from jsonb_array_elements_text(mp) with ordinality e(v, i) where e.v::int = dest;
      idx := case when p >= 1000 then wide * 10 - 1 else (t - lo) * 10 + floor((p - (t - 1) * 100) / 10)::int end;
      stp := floor(idx::float8 / wide)::int + 1; np := (dest - 1) * 100 + (stp - 1) * 10 + 5;
      behind := p - (c #>> '{guards,resetBonus,behindTiers}')::float8 * 100;
      st := st || jsonb_build_object('pts', np, 'soft', null, 'held', dest, 'floor', public.rank_floor(c, 0, np), 'shield', 0, 'streak', 0, 'bonusUntil', case when behind > np then behind else 0 end, 'peak', dest);
    end loop;
  else st := st || jsonb_build_object('peak', (public.rank_shown(st) ->> 'lv')::int); end if;
  return st || jsonb_build_object('season', season);
end $$;

-- 3. The rows ---------------------------------------------------------------------------------------------------------------------------------------
create or replace function public.rank_month() returns text language sql stable set search_path = '' as $$ select to_char(now() at time zone 'utc', 'YYYY-MM') $$;
-- The player's row, locked, brought to this month (made if missing).
create or replace function public.rank_row(p_uid uuid, p_kind text) returns public.player_ranks language plpgsql security definer set search_path = '' as $$
declare r public.player_ranks; c jsonb; m text := public.rank_month(); s jsonb;
begin
  select cfg into c from public.rank_config where id = 1;
  insert into public.player_ranks (profile_id, kind, season, state) values (p_uid, p_kind, m, public.rank_new(c, p_kind, m)) on conflict do nothing;
  select * into r from public.player_ranks where profile_id = p_uid and kind = p_kind for update;
  if r.season < m then
    insert into public.rank_history (profile_id, kind, season, peak, pts) values (p_uid, p_kind, r.season, (r.state ->> 'peak')::int, r.pts) on conflict do nothing;
    s := public.rank_season(c, r.state, m);
    update public.player_ranks set state = s, season = m, pts = (s ->> 'pts')::float8, group_id = null, reached_at = now(),
      listed = (public.rank_shown(s) ->> 'lv')::int > 0 and not (public.rank_shown(s) ? 'soft')
      where profile_id = p_uid and kind = p_kind returning * into r;
  end if;
  return r;
end $$;
create or replace function public.rank_write(p_uid uuid, p_kind text, p_rec jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.player_ranks := public.rank_row(p_uid, p_kind); c jsonb; l jsonb; o jsonb; s jsonb; sh jsonb; on_board boolean; g bigint := r.group_id; today date := (now() at time zone 'utc')::date; got float8;
begin
  select cfg, limits into c, l from public.rank_config where id = 1;
  got := case when r.day = today then r.day_gain else 0 end;
  o := public.rank_apply(c, r.state, p_rec || jsonb_build_object('room', (l ->> 'dayCap')::float8 - got)); s := o -> 'state'; got := got + coalesce((o ->> 'delta')::float8, 0);
  if got > (l ->> 'dayFlag')::float8 then   -- a strong player just after a monthly reset gets here honestly: won / lost, bonus (the reset's double wins) and wins0 (run wins claimed at the start) tell them apart
    perform public.cheat2_server_flag(p_uid, 'rank-climb', (select jsonb_build_object('kind', p_kind, 'day', round(got), 'pts', round((s ->> 'pts')::float8), 'bonus', (r.state ->> 'bonusUntil')::float8 > 0,
        'won', count(*) filter (where (e.result ->> 'delta')::float8 > 0) + case when (o ->> 'delta')::float8 > 0 then 1 else 0 end, 'lost', count(*) filter (where (e.result ->> 'delta')::float8 < 0) + case when (o ->> 'delta')::float8 < 0 then 1 else 0 end,
        'wins0', coalesce(sum(e.wins0), 0) + coalesce((p_rec ->> 'wins0')::int, 0))
      from public.rank_events e where e.profile_id = p_uid and e.kind = p_kind and e.status <> 'open' and e.closed_at >= today::timestamp at time zone 'utc'));
  end if;
  sh := o -> 'after'; on_board := (sh ->> 'lv')::int > 0 and not (sh ? 'soft');
  if g is null and on_board and (c #>> array['kinds', p_kind, 'resets'])::boolean then
    perform pg_advisory_xact_lock(hashtext('rank_groups:' || p_kind));   -- two players never take the same last seat
    select id into g from public.rank_groups where kind = p_kind and season = r.season and tier = (sh ->> 'tier')::int and size < (l ->> 'group')::int order by id limit 1;
    if g is null then insert into public.rank_groups (kind, season, tier) values (p_kind, r.season, (sh ->> 'tier')::int) returning id into g; end if;
    update public.rank_groups set size = size + 1 where id = g;
  end if;
  update public.player_ranks set state = s, pts = (s ->> 'pts')::float8, listed = on_board, group_id = g, last_at = now(), day = today, day_gain = got,
    reached_at = case when pts is distinct from (s ->> 'pts')::float8 then now() else reached_at end where profile_id = p_uid and kind = p_kind;
  return o;
end $$;
-- An event left unfinished: the first few a month cost nothing (a crash, a lost phone), then each is a loss / a run without a win.
create or replace function public.rank_lapse(p_id bigint) returns jsonb language plpgsql security definer set search_path = '' as $$
declare e public.rank_events; n int; o jsonb; f int := (select (limits ->> 'free')::int from public.rank_config where id = 1);
begin
  update public.rank_events set status = 'lapsed', closed_at = now(), result = '{"lapsed":true}'::jsonb where id = p_id and status = 'open' returning * into e;
  if not found then return null; end if;
  select count(*) into n from public.rank_events where profile_id = e.profile_id and kind = e.kind and status = 'lapsed' and closed_at >= date_trunc('month', now() at time zone 'utc') at time zone 'utc';
  if n <= f then return jsonb_build_object('free', true, 'n', n, 'max', f); end if;
  o := public.rank_write(e.profile_id, e.kind, jsonb_build_object('s', 0, 'wins', 0, 'opp', e.opp_pts));
  update public.rank_events set result = (o - 'state') || '{"lapsed":true}'::jsonb where id = p_id;
  return o - 'state';
end $$;

-- 4. What a player may call ---------------------------------------------------------------------------------------------------------------------------
create or replace function public.rank_who() returns uuid language plpgsql stable security definer set search_path = '' as $$   -- a real account with a profile
declare u uuid := auth.uid();
begin
  if u is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) or not exists (select 1 from public.profiles where id = u) then raise exception 'sign in required'; end if;
  return u;
end $$;

create or replace function public.rank_start(p_kind text, p_ref text, p_opponent uuid default null, p_wins int default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.rank_who(); c jsonb; l jsonb; r public.player_ranks; e public.rank_events; target float8; opp float8; gone jsonb;
begin
  if p_kind is null or p_kind not in ('collection', 'expedition') then raise exception 'unknown rank kind'; end if;   -- Live comes from its match row only
  if p_ref is null or p_ref !~ '^[A-Za-z0-9_-]{4,64}$' then raise exception 'bad ref'; end if;
  if p_wins is null or p_wins not between 0 and 9 or (p_kind = 'collection' and p_wins <> 0) then raise exception 'bad wins'; end if;   -- a run with 10 is over: it starts no fight
  select cfg, limits into c, l from public.rank_config where id = 1;
  r := public.rank_row(u, p_kind);   -- the row's lock makes this player's calls one at a time
  select * into e from public.rank_events where profile_id = u and kind = p_kind and ref = p_ref;
  if found then return jsonb_build_object('status', e.status, 'state', r.state); end if;
  perform public.bump_gain_budget(u::text, 'rank-start-' || p_kind, (l #>> array['startsDay', p_kind])::bigint, interval '1 day', 1);
  for e in select * from public.rank_events where profile_id = u and kind = p_kind and status = 'open' loop gone := public.rank_lapse(e.id); end loop;   -- one at most; the answer tells the player
  select * into r from public.player_ranks where profile_id = u and kind = p_kind;
  target := public.rank_target(c, r.state);
  if p_kind = 'collection' and p_opponent is not null and p_opponent <> u then   -- a stranger with a recorded deck: their points; a weaker one just pays less
    select o.pts into opp from public.player_ranks o where o.profile_id = p_opponent and o.kind = p_kind and o.pts is not null
      and exists (select 1 from public.ghost_decks d where d.owner_id = p_opponent and d.mode = 'pvp');
  end if;
  opp := least(target + (l ->> 'oppBand')::float8, coalesce(least(opp, case when opp is null then null else (l ->> 'peerTop')::float8 end), least(target, (l ->> 'oppTop')::float8)));   -- no lower limit: it would lift the caps
  insert into public.rank_events (profile_id, kind, ref, opp_pts, wins0) values (u, p_kind, p_ref, opp, p_wins);
  return jsonb_build_object('status', 'open', 'target', round(target), 'state', r.state, 'gone', gone);   -- the rank this fight starts from: the client takes it over
end $$;

-- p_outcome: Collection 1 won, 0 drawn, -1 lost; the Expedition: the run's wins, 0-10.
create or replace function public.rank_report(p_kind text, p_ref text, p_outcome int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.rank_who(); l jsonb; r public.player_ranks; e public.rank_events; o jsonb; secs float8;
begin
  if p_kind is null or p_kind not in ('collection', 'expedition') then raise exception 'unknown rank kind'; end if;
  if p_outcome is null or (p_kind = 'collection' and p_outcome not between -1 and 1) or (p_kind = 'expedition' and p_outcome not between 0 and 10) then raise exception 'bad outcome'; end if;
  select limits into l from public.rank_config where id = 1;
  r := public.rank_row(u, p_kind);
  select * into e from public.rank_events where profile_id = u and kind = p_kind and ref = p_ref;
  if not found then return '{"status":"unknown"}'::jsonb; end if;
  if e.status <> 'open' then return jsonb_build_object('status', e.status, 'already', true, 'state', r.state) || coalesce(e.result, '{}'::jsonb); end if;   -- once only
  secs := extract(epoch from now() - e.opened_at);
  if secs > (l -> 'openH' ->> p_kind)::float8 * 3600 then o := '{"refused":"late"}'::jsonb;   -- finished, only too late: closed, no points either way
  elsif (p_kind = 'collection' and p_outcome = 1 and secs < (l ->> 'winSec')::float8) or (p_kind = 'expedition' and secs < (p_outcome - e.wins0) * (l ->> 'runSec')::float8) then
    perform public.cheat2_server_flag(u, 'rank-fast', jsonb_build_object('kind', p_kind, 'outcome', p_outcome, 'wins0', e.wins0, 'secs', round(secs)));
    o := '{"refused":"fast"}'::jsonb;
  elsif p_kind = 'collection' and p_outcome = 0 then o := '{"draw":true}'::jsonb;   -- a draw moves nothing
  else o := public.rank_write(u, p_kind, case when p_kind = 'collection' then jsonb_build_object('s', greatest(0, p_outcome), 'opp', e.opp_pts) else jsonb_build_object('wins', p_outcome, 'opp', e.opp_pts, 'wins0', e.wins0) end); end if;
  update public.rank_events set status = 'done', closed_at = now(), result = o - 'state' where id = e.id;
  return jsonb_build_object('status', 'done', 'state', r.state) || o;
end $$;

-- The page: me {state, shown, place}, world (top 50), group (tier, rows), top (how many "above Starwood" places are numbered), ends (UTC).
create or replace function public.rank_home(p_kind text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.rank_who(); r public.player_ranks; c jsonb; l jsonb; m text := public.rank_month(); resets boolean; me jsonb; world jsonb; grp jsonb; place bigint; active bigint;
begin
  if p_kind is null or p_kind not in ('collection', 'live', 'expedition') then raise exception 'unknown rank kind'; end if;
  select cfg, limits into c, l from public.rank_config where id = 1; resets := (c #>> array['kinds', p_kind, 'resets'])::boolean;
  r := public.rank_row(u, p_kind);
  if r.listed and not r.hidden then
    select 1 + count(*) into place from public.player_ranks o where o.kind = p_kind and o.listed and not o.hidden and (not resets or o.season = m)
      and (o.pts > r.pts or (o.pts = r.pts and (o.reached_at, o.profile_id) < (r.reached_at, r.profile_id)));
  end if;
  me := jsonb_build_object('state', r.state, 'place', place);
  select coalesce(jsonb_agg(jsonb_build_object('n', x.n, 'name', x.display_name, 'pts', floor(x.pts), 'shown', public.rank_shown(x.state), 'me', x.profile_id = u) order by x.n), '[]'::jsonb) into world from (
    select row_number() over (order by o.pts desc, o.reached_at, o.profile_id) n, o.pts, o.state, o.profile_id, p.display_name
      from public.player_ranks o join public.profiles p on p.id = o.profile_id
      where o.kind = p_kind and o.listed and not o.hidden and (not resets or o.season = m)
      order by o.pts desc, o.reached_at, o.profile_id limit (l ->> 'board')::int) x;
  if r.group_id is not null then
    select jsonb_build_object('tier', g.tier, 'rows', (select jsonb_agg(jsonb_build_object('n', x.n, 'name', x.display_name, 'pts', floor(x.pts), 'shown', public.rank_shown(x.state), 'me', x.profile_id = u) order by x.n) from (
      select row_number() over (order by o.pts desc, o.reached_at, o.profile_id) n, o.pts, o.state, o.profile_id, p.display_name
        from public.player_ranks o join public.profiles p on p.id = o.profile_id where o.group_id = g.id and o.listed and not o.hidden) x)) into grp from public.rank_groups g where g.id = r.group_id;
  end if;
  select count(*) into active from public.player_ranks o where o.kind = p_kind and o.last_at > now() - interval '14 days';
  return jsonb_build_object('season', m, 'ends', case when resets then (date_trunc('month', now() at time zone 'utc') + interval '1 month') at time zone 'utc' end,
    'me', me, 'world', world, 'group', grp, 'top', least((c #>> '{ladder,top,size}')::int, ceil(active * (c #>> '{ladder,top,share}')::float8)));
end $$;

-- 5. Live Ranked: both ranks from the settled match, in one transaction with it. Off until fights are replayed (limits.liveOn).
create or replace function public.rank_live_done() returns trigger language plpgsql security definer set search_path = '' as $$
declare c jsonb; a public.player_ranks; b public.player_ranks; pa float8; pb float8; u uuid; o jsonb;
begin
  if not (select coalesce((limits ->> 'liveOn')::boolean, false) from public.rank_config where id = 1) then return new; end if;
  if not new.ranked or new.winner_id is null or old.status <> 'active' or new.status <> 'done' then return new; end if;
  select cfg into c from public.rank_config where id = 1;
  a := public.rank_row(least(new.player1_id, new.player2_id), 'live'); b := public.rank_row(greatest(new.player1_id, new.player2_id), 'live');   -- one lock order
  select least((limits ->> 'peerTop')::float8, public.rank_target(c, a.state)), least((limits ->> 'peerTop')::float8, public.rank_target(c, b.state)) into pa, pb from public.rank_config where id = 1;
  foreach u in array array[a.profile_id, b.profile_id] loop
    insert into public.rank_events (profile_id, kind, ref, opp_pts, status, closed_at) values (u, 'live', new.id::text, case when u = a.profile_id then pb else pa end, 'done', now()) on conflict do nothing;
    if found then
      o := public.rank_write(u, 'live', jsonb_build_object('s', case when new.winner_id = u then 1 else 0 end, 'opp', case when u = a.profile_id then pb else pa end));
      update public.rank_events set result = o - 'state' where profile_id = u and kind = 'live' and ref = new.id::text;
    end if;
  end loop;
  return new;
exception when others then raise warning 'rank_live_done: %', sqlerrm; return new;   -- a rank error never stops a match from settling
end $$;
drop trigger if exists rank_live_done on public.live_matches;
create trigger rank_live_done after update of status on public.live_matches for each row execute function public.rank_live_done();

-- 6. Who may run what: three functions for signed-in sessions, the rest for the server only ---------------------------------------------------------------
do $$ declare f record; begin
  for f in select p.oid::regprocedure sig, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('rank_sig','rank_tier','rank_step_index','rank_floor','rank_expect','rank_fight','rank_run_dist',
    'rank_expect_run','rank_mean','rank_need','rank_target','rank_new','rank_shown','rank_apply','rank_season','rank_month','rank_row','rank_write','rank_lapse','rank_who','rank_start','rank_report','rank_home','rank_live_done') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.proname in ('rank_start', 'rank_report', 'rank_home') then execute format('grant execute on function %s to authenticated', f.sig); end if;
  end loop;
end $$;
