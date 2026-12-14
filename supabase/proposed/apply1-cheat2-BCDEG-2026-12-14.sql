-- APPLY1 (2026-12-14): CHEAT2 blocks B, C, D, E and G, copied verbatim (sed lines 41-331 and 386-395) from
-- supabase/proposed/cheat2-2026-11-16.sql, so one file holds exactly what is to run. Not in this file, on purpose:
--   A  already live (migration cheat2_a_market_v1_runs_v2, 12-09);
--   F  must not run: SECDB1 #9 (live since 12-09) replaced report_live_match_result; F would reopen #9;
--   H  separate owner calls (commented out in the source anyway).
-- Live state checked 2026-12-14 (read-only): no cheat_flags / anticheat_settings / cheat2_* objects; submit_fight and claim_fight_reward
-- bodies are the ones these blocks extend (saved in supabase/backups/apply1-20261214-old-definitions.sql, md5-checked); the 4 functions
-- G moves off search_path 'public' reference only schema-qualified names; find_ranked_match / abandon_live_match are already ''.
-- Order inside: B first (C, D, E call its helpers). Idempotent. No existing row changes (B inserts the single settings row).
-- Plan, verification and rollback: supabase/proposed/apply1-2026-12-14.md.

-- =====================================================================================================================================
-- B. Where flags go. cheat_flags: one row per note, from the game (source 'client', CHEAT2's signals) or from the server's own checks
--    (source 'server', blocks C-F). Players can't read or write it (RLS on, no player policy); admins read and clear it.
--    report_cheat_flags(p_flags): the game's report (signed-in players only; at most 20 a call and 100 a day per player, kinds a-z0-9-).
--    anticheat_settings: one row, strict = false (flags only) plus the daily caps of block D. Risk: storage only (bounded by the caps).
create table if not exists public.cheat_flags (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  source text not null default 'client' check (source in ('client', 'server')),
  kind text not null check (kind ~ '^[a-z0-9-]{1,32}$'),
  detail jsonb not null default '{}'::jsonb check (pg_column_size(detail) < 2000),
  build text check (char_length(build) <= 40),
  client_at text check (char_length(client_at) <= 40),
  created_at timestamptz not null default now()
);
create index if not exists cheat_flags_user_created on public.cheat_flags (user_id, created_at desc);
alter table public.cheat_flags enable row level security;
revoke all on public.cheat_flags from anon, authenticated;
grant select, delete on public.cheat_flags to authenticated;
drop policy if exists "admins read cheat flags" on public.cheat_flags;
create policy "admins read cheat flags" on public.cheat_flags for select to authenticated using ((select public.is_app_admin()));
drop policy if exists "admins delete cheat flags" on public.cheat_flags;
create policy "admins delete cheat flags" on public.cheat_flags for delete to authenticated using ((select public.is_app_admin()));

create table if not exists public.anticheat_settings (
  id int primary key default 1 check (id = 1),
  strict boolean not null default false,      -- false: every check only flags. true: blocks C, D and F refuse what they flag.
  day_gold int not null default 50000,        -- block D: server-paid fight rewards per player per UTC day
  day_gems int not null default 2000,
  day_dust int not null default 50000,
  day_metal int not null default 300,
  updated_at timestamptz not null default now()
);
insert into public.anticheat_settings (id) values (1) on conflict (id) do nothing;
alter table public.anticheat_settings enable row level security;
revoke all on public.anticheat_settings from anon, authenticated;
grant select, update on public.anticheat_settings to authenticated;
drop policy if exists "admins read anticheat settings" on public.anticheat_settings;
create policy "admins read anticheat settings" on public.anticheat_settings for select to authenticated using ((select public.is_app_admin()));
drop policy if exists "admins update anticheat settings" on public.anticheat_settings;
create policy "admins update anticheat settings" on public.anticheat_settings for update to authenticated
  using ((select public.is_app_admin())) with check ((select public.is_app_admin()));

create or replace function public.cheat2_strict() returns boolean
language sql stable set search_path = '' as $$
  select coalesce((select s.strict from public.anticheat_settings s where s.id = 1), false);
$$;
revoke all on function public.cheat2_strict() from public, anon, authenticated;

-- A server-side note: one per player, kind and hour at most. Only definer functions call it.
create or replace function public.cheat2_server_flag(p_user uuid, p_kind text, p_detail jsonb)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if p_user is null then return; end if;
  if exists (select 1 from public.cheat_flags f where f.user_id = p_user and f.source = 'server' and f.kind = p_kind
             and f.created_at > now() - interval '1 hour') then return; end if;
  insert into public.cheat_flags (user_id, source, kind, detail) values (p_user, 'server', p_kind, coalesce(p_detail, '{}'::jsonb));
end $$;
revoke all on function public.cheat2_server_flag(uuid, text, jsonb) from public, anon, authenticated;

-- A counter that never raises (gain_budgets' table, its own buckets), for the flag-only bursts of block E.
create or replace function public.cheat2_count(p_key text, p_bucket text, p_window interval, p_amount bigint)
returns bigint
language plpgsql security definer set search_path = ''
as $$
declare
  secs double precision := extract(epoch from p_window);
  w timestamptz := to_timestamp(floor(extract(epoch from now()) / secs) * secs);
  n bigint;
begin
  insert into public.gain_budgets as b (user_key, bucket, window_start, amount) values (p_key, p_bucket, w, greatest(coalesce(p_amount, 0), 0))
    on conflict (user_key, bucket, window_start) do update set amount = b.amount + excluded.amount
    returning amount into n;
  return n;
end $$;
revoke all on function public.cheat2_count(text, text, interval, bigint) from public, anon, authenticated;

create or replace function public.report_cheat_flags(p_flags jsonb)
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  today int;
  e jsonb;
  n int := 0;
begin
  if uid is null or coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) then return 0; end if;
  if p_flags is null or jsonb_typeof(p_flags) <> 'array' then return 0; end if;
  select count(*) into today from public.cheat_flags f
    where f.user_id = uid and f.source = 'client' and f.created_at > now() - interval '1 day';
  for e in select x.value from jsonb_array_elements(p_flags) as x limit 20 loop
    exit when today + n >= 100;
    continue when jsonb_typeof(e) <> 'object' or coalesce(e->>'kind', '') !~ '^[a-z0-9-]{1,32}$';
    insert into public.cheat_flags (user_id, source, kind, detail, build, client_at)
      values (uid, 'client', e->>'kind',
              case when jsonb_typeof(e->'detail') = 'object' and pg_column_size(e->'detail') < 1500 then e->'detail' else '{}'::jsonb end,
              left(e->>'build', 40), left(e->>'at', 40));
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.report_cheat_flags(jsonb) from public, anon;
grant execute on function public.report_cheat_flags(jsonb) to authenticated;

-- =====================================================================================================================================
-- C. Hand-in checks (submit_fight, same arguments and answers). The cheap checks verify-fight would make before a replay: the seed handed
--    back is the one the server issued, the card-data hash didn't change, rounds 1-200, at most 2,000 moves, a win not under 3 s after the
--    session opened (live: the fastest real win is 5.9 s, an Admin win). A failed check is noted in fight_sessions.reason ('check: ...') and
--    cheat_flags; the fight stays 'submitted' (strict: 'rejected'). Risk: the 3 live card-hash mismatches were admin edits during a fight,
--    so 'cards' is a soft note; nothing changes for the player while strict is off.
create or replace function public.submit_fight(p_session uuid, p_transcript jsonb, p_result jsonb)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  f public.fight_sessions%rowtype;
  why text[] := '{}';
  rnd int;
begin
  if uid is null then raise exception 'sign in required'; end if;
  select * into f from public.fight_sessions where id = p_session for update;
  if not found or f.user_id <> uid then return 'rejected: unknown fight'; end if;
  if f.status <> 'open' then return 'rejected: already handed in'; end if;
  if f.expires_at < now() then
    update public.fight_sessions set status = 'expired', reason = 'too late' where id = p_session;
    return 'rejected: expired';
  end if;
  -- CHEAT2 checks
  if coalesce(p_result->>'seed', '') ~ '^[0-9]{1,12}$' and (p_result->>'seed')::bigint <> f.seed then why := why || 'seed'::text; end if;
  if f.cards_hash is not null and coalesce(p_result->>'cardsHash', '') <> '' and p_result->>'cardsHash' <> f.cards_hash then why := why || 'cards'::text; end if;
  rnd := case when coalesce(p_result->>'round', '') ~ '^-?[0-9]{1,6}$' then (p_result->>'round')::int else 0 end;
  if rnd < 1 or rnd > 200 then why := why || 'rounds'::text; end if;
  if jsonb_typeof(p_transcript->'actions') = 'array' and jsonb_array_length(p_transcript->'actions') > 2000 then why := why || 'moves'::text; end if;
  if coalesce(p_result->>'winner', '') = '1' and now() - f.created_at < interval '3 seconds' then why := why || 'fast'::text; end if;
  if cardinality(why) > 0 then
    perform public.cheat2_server_flag(uid, 'hand-in-check', jsonb_build_object('session', p_session, 'why', to_jsonb(why), 'node', f.node_key));
  end if;
  update public.fight_sessions
    set status = case when cardinality(why) > 0 and public.cheat2_strict() then 'rejected' else 'submitted' end,
        transcript = p_transcript, result = p_result, submitted_at = now(),
        reason = case when cardinality(why) > 0 then 'check: ' || array_to_string(why, ',') else null end
    where id = p_session;
  return 'accepted';
end $$;
revoke all on function public.submit_fight(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.submit_fight(uuid, jsonb, jsonb) to authenticated;

-- =====================================================================================================================================
-- D. Reward claim checks (claim_fight_reward, same answers). Two additions to the live body: (1) a per-day cap on what the SERVER pays one
--    player for fights (anticheat_settings day_*: 50,000 Maple / 2,000 Gold Leaves / 50,000 Dust / 300 Metal); (2) a fight whose hand-in
--    failed a check (block C). Either is flagged; with strict off the answer is "not decided", so the browser pays as it does today (and its
--    write meets tier 1's caps); strict on: "decided, paid nothing". Risk: none today: reward_rules is empty, so every claim answers
--    "no rule" before these checks run. They matter once Tier 2 (block H) fills the rules.
create or replace function public.claim_fight_reward(p_session uuid)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  f public.fight_sessions%rowtype;
  r public.reward_rules%rowtype;
  s public.anticheat_settings%rowtype;
  won boolean;
  is_first boolean;
  mult numeric := 1;
  g int; gm int; d int; mt int;
  dg bigint; dgm bigint; dd bigint; dmt bigint;
  v_strict boolean := public.cheat2_strict();  -- 2026-12-14 APPLY: renamed from "strict", a reserved word in plpgsql (the first apply failed on it)
  paid jsonb;
begin
  if uid is null then raise exception 'sign in required'; end if;
  select * into f from public.fight_sessions where id = p_session for update;
  if not found or f.user_id <> uid then raise exception 'unknown fight'; end if;
  if f.rewarded_at is not null then return coalesce(f.reward, '{}'::jsonb) || '{"already":true}'::jsonb; end if;
  select * into r from public.reward_rules
    where mode = f.mode and node_key in (coalesce(f.node_key, '*'), '*')
    order by (node_key = '*') limit 1;            -- a node rule beats the mode-wide rule
  if not found then return '{"paid":false,"why":"no rule"}'::jsonb; end if;
  if not (f.status = 'verified' or (f.status = 'submitted' and r.trust_submitted)) then
    return jsonb_build_object('paid', false, 'why', 'fight is ' || f.status);
  end if;
  won := coalesce((f.result->>'won')::boolean, (f.result->>'winner') = '1', false);
  if not won then
    paid := '{"decided":true,"paid":false,"why":"lost"}'::jsonb;
    update public.fight_sessions set rewarded_at = now(), reward = paid where id = p_session;
    return paid;
  end if;
  -- CHEAT2 (1/2): a hand-in that failed a check (block C)
  if coalesce(f.reason, '') like 'check:%' then
    if v_strict then
      paid := jsonb_build_object('decided', true, 'paid', false, 'why', f.reason);
      update public.fight_sessions set rewarded_at = now(), reward = paid where id = p_session;
      return paid;
    end if;
    return jsonb_build_object('paid', false, 'why', f.reason);
  end if;
  is_first := coalesce((f.result->>'firstClear')::boolean, false)
    and not exists (select 1 from public.fight_sessions o where o.user_id = uid and o.mode = f.mode
        and o.node_key is not distinct from f.node_key and o.id <> f.id and o.rewarded_at is not null
        and coalesce((o.reward->>'first')::boolean, false));
  if is_first then
    g := r.first_gold; gm := r.first_gems; d := r.first_dust; mt := r.first_metal;
  else
    if r.rank_bonus then
      mult := case f.result->>'rank' when 'E' then 0.6 when 'D' then 0.8 when 'C' then 1 when 'B' then 1.05 when 'A' then 1.1
        when 'S' then 1.11 when 'SS' then 1.12 when 'SSS' then 1.13 else 1 end;
    end if;
    g := r.gold + floor(r.gold * (mult - 1) + 0.5)::int;
    d := r.dust + floor(r.dust * (mult - 1) + 0.5)::int;
    gm := r.gems; mt := r.metal;
  end if;
  g := greatest(0, g); gm := greatest(0, gm); d := greatest(0, d); mt := greatest(0, mt);
  -- CHEAT2 (2/2): what the server already paid this player for fights today (UTC), plus this one, against the daily caps
  select * into s from public.anticheat_settings where id = 1;
  if found then
    select coalesce(sum((o.reward->>'gold')::bigint), 0), coalesce(sum((o.reward->>'gems')::bigint), 0),
           coalesce(sum((o.reward->>'dust')::bigint), 0), coalesce(sum((o.reward->>'metal')::bigint), 0)
      into dg, dgm, dd, dmt
      from public.fight_sessions o
      where o.user_id = uid and o.rewarded_at >= date_trunc('day', now()) and coalesce((o.reward->>'paid')::boolean, false);
    if dg + g > s.day_gold or dgm + gm > s.day_gems or dd + d > s.day_dust or dmt + mt > s.day_metal then
      perform public.cheat2_server_flag(uid, 'reward-day-cap', jsonb_build_object('session', p_session,
        'today', jsonb_build_object('gold', dg, 'gems', dgm, 'dust', dd, 'metal', dmt)));
      if v_strict then
        paid := '{"decided":true,"paid":false,"why":"daily cap"}'::jsonb;
        update public.fight_sessions set rewarded_at = now(), reward = paid where id = p_session;
        return paid;
      end if;
      return '{"paid":false,"why":"daily cap"}'::jsonb;
    end if;
  end if;
  if g > 0 or gm > 0 or d > 0 or mt > 0 then
    perform set_config('bramblewood.server_grant', 'on', true); -- this transaction only
    insert into public.player_currencies as c (profile_id, gold, gems, dust, metal) values (uid, g, gm, d, mt)
      on conflict (profile_id) do update set gold = c.gold + excluded.gold, gems = c.gems + excluded.gems,
        dust = c.dust + excluded.dust, metal = c.metal + excluded.metal, updated_at = now();
    perform set_config('bramblewood.server_grant', '', true);
  end if;
  paid := jsonb_build_object('decided', true, 'paid', true, 'first', is_first, 'gold', g, 'gems', gm, 'dust', d, 'metal', mt);
  update public.fight_sessions set rewarded_at = now(), reward = paid where id = p_session;
  return paid;
end $$;
revoke all on function public.claim_fight_reward(uuid) from public, anon;
grant execute on function public.claim_fight_reward(uuid) to authenticated;

-- =====================================================================================================================================
-- E. Burst notes on what players write themselves (flag only, never refused; admins exempt).
--    card-burst: more than 60 NEW card rows in one clock hour (player_card_unlocks is player-written, and create_listing_v2 trusts it).
--      An account's first sync (no rows before the statement: a guest who just signed up brings all their cards) is not counted.
--    raid-burst: more than 60 attempts on one boss in one raid week by one player (raid_week_attempts is player-written, damage <= 10,000).
--    Risk: one small count per insert statement (statement-level triggers, not per row).
create or replace function public.cheat2_card_burst() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare r record; total bigint;
begin
  if public.is_app_admin() then return null; end if;
  for r in select i.profile_id, count(*) as n from ins i group by i.profile_id loop
    continue when not exists (select 1 from public.player_card_unlocks u where u.profile_id = r.profile_id
      and not exists (select 1 from ins i2 where i2.profile_id = u.profile_id and i2.card_id = u.card_id));
    total := public.cheat2_count(r.profile_id::text, 'cards_new', interval '1 hour', r.n);
    if total > 60 then perform public.cheat2_server_flag(r.profile_id, 'card-burst', jsonb_build_object('n', total)); end if;
  end loop;
  return null;
end $$;
revoke all on function public.cheat2_card_burst() from public, anon, authenticated;
drop trigger if exists cheat2_card_burst on public.player_card_unlocks;
create trigger cheat2_card_burst after insert on public.player_card_unlocks
  referencing new table as ins for each statement execute function public.cheat2_card_burst();

create or replace function public.cheat2_raid_burst() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare r record; n bigint;
begin
  if public.is_app_admin() then return null; end if;
  for r in select distinct i.owner_id, i.boss_id, i.cycle from ins i where i.owner_id is not null loop
    select count(*) into n from public.raid_week_attempts a where a.owner_id = r.owner_id and a.boss_id = r.boss_id and a.cycle = r.cycle;
    if n > 60 then perform public.cheat2_server_flag(r.owner_id, 'raid-burst', jsonb_build_object('boss', r.boss_id, 'cycle', r.cycle, 'n', n)); end if;
  end loop;
  return null;
end $$;
revoke all on function public.cheat2_raid_burst() from public, anon, authenticated;
drop trigger if exists cheat2_raid_burst on public.raid_week_attempts;
create trigger cheat2_raid_burst after insert on public.raid_week_attempts
  referencing new table as ins for each statement execute function public.cheat2_raid_burst();


-- =====================================================================================================================================
-- G. Hardening from the audit: the last functions still on search_path 'public' get '' like the rest (an object someone creates in a
--    schema earlier on the path can never be picked up by name). Bodies read 2026-11-16: every table is written public.<name>; the rest is
--    pg_catalog (always searched). Risk: none expected; read-back below calls nothing, the advisor re-check does.
alter function public.find_ranked_match(numeric, jsonb, text, text) set search_path = '';
alter function public.abandon_live_match(uuid) set search_path = '';
alter function public.cancel_ranked_queue() set search_path = '';
alter function public.admin_user_list() set search_path = '';
alter function public.guard_progress_shrink() set search_path = '';
alter function public._admin_safe_jsonb(text) set search_path = '';
