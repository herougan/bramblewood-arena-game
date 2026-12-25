-- LOCAL TEST ONLY. One block per rule; each prints "ok  ..." or "BAD ...". Runs as postgres (rank_* called as the signed-in player set by as_user).
create or replace function pg_temp.t(ok boolean, what text, got text default '') returns void language plpgsql as $$ begin raise notice '% % %', case when ok then 'ok ' else 'BAD' end, what, case when ok then '' else got end; end $$;
create or replace function pg_temp.age(s int) returns void language sql as $$ update public.rank_events set opened_at = opened_at - make_interval(secs => s) where status = 'open' $$;
create or replace function pg_temp.fails(q text) returns text language plpgsql as $$ begin execute q; return ''; exception when others then return sqlerrm; end $$;
create or replace function pg_temp.st(n int, k text default 'collection') returns public.player_ranks language sql as $$ select * from public.player_ranks where profile_id = ('00000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid and kind = k $$;
do $$
declare a jsonb; b jsonb; p float8; n int; g bigint; x text; r public.player_ranks;
begin
  perform public.as_user(1);
  a := public.rank_start('collection', 'game-0001'); perform pg_temp.t(a ->> 'status' = 'open' and (a ->> 'target')::int = 425, 'a first fight opens; the opponent is looked for at the placement estimate', a::text);
  a := public.rank_report('collection', 'game-0001', 1); perform pg_temp.t(a ->> 'refused' = 'fast' and (pg_temp.st(1)).state #> '{placement,games}' = '[]'::jsonb and (select count(*) from public.cheat_flags) = 1, 'a win after 0 s is not counted, and flagged', a::text);
  perform public.rank_start('collection', 'game-0002'); perform pg_temp.age(60); a := public.rank_report('collection', 'game-0002', 1);
  perform pg_temp.t(a ->> 'status' = 'done' and jsonb_array_length((pg_temp.st(1)).state #> '{placement,games}') = 1, 'placement game 1 counts', a::text);
  b := public.rank_report('collection', 'game-0002', -1); perform pg_temp.t((b ->> 'already')::boolean and jsonb_array_length((pg_temp.st(1)).state #> '{placement,games}') = 1, 'a second report of the same fight changes nothing and returns the first answer', b::text);
  a := public.rank_start('collection', 'game-0002'); perform pg_temp.t(a ->> 'status' = 'done', 'a used ref cannot be opened again', a::text);
  a := public.rank_report('collection', 'never-seen', 1); perform pg_temp.t(a ->> 'status' = 'unknown', 'a fight that was never opened cannot be reported', a::text);
  for n in 3 .. 4 loop perform public.rank_start('collection', 'game-000' || n); perform pg_temp.age(60); a := public.rank_report('collection', 'game-000' || n, 1); end loop;
  r := pg_temp.st(1); perform pg_temp.t((a ->> 'placed')::boolean and r.pts between 400 and 499 and (r.listed or r.state -> 'soft' <> 'null'::jsonb), 'three wins place, never above Grove (499)', r.pts::text);
  perform public.rank_start('collection', 'game-draw'); perform pg_temp.age(60); p := (pg_temp.st(1)).pts; a := public.rank_report('collection', 'game-draw', 0); perform pg_temp.t((pg_temp.st(1)).pts = p and (a ->> 'draw')::boolean, 'a draw moves nothing', a::text);
  -- double submit from two tabs is the unique (player, kind, ref) + the row lock; a peer's points
  update public.player_ranks set pts = 2 where false; perform public.as_user(2); perform public.rank_home('collection'); update public.player_ranks set pts = 900, state = state || '{"pts":900,"placement":null,"held":9}' where profile_id = '00000000-0000-0000-0000-000000000002';
  perform public.as_user(1); perform public.rank_start('collection', 'game-peer', '00000000-0000-0000-0000-000000000002'); select opp_pts into p from public.rank_events where ref = 'game-peer';
  perform pg_temp.t(abs(p - (pg_temp.st(1)).pts - 200) < 1e-9, 'the opponent''s points come from the server, 200 above yours at most', p::text);
  perform public.rank_start('collection', 'game-self', '00000000-0000-0000-0000-000000000001'); select opp_pts into p from public.rank_events where ref = 'game-self'; perform pg_temp.t(p = (pg_temp.st(1)).pts, 'naming yourself or a player without a deck: your own points', p::text);
  -- unfinished fights (game-peer lapsed above = 1)
  p := (pg_temp.st(1)).pts; perform public.rank_start('collection', 'lapse-3'); a := public.rank_start('collection', 'lapse-4'); perform pg_temp.t((pg_temp.st(1)).pts = p and a -> 'gone' = '{"free":true,"n":3,"max":3}', 'the first 3 unfinished fights a month cost nothing, and the answer says so', a::text);
  a := public.rank_start('collection', 'lapse-5'); perform pg_temp.t((pg_temp.st(1)).pts < p and abs((a #>> '{gone,delta}')::float8 - ((pg_temp.st(1)).pts - p)) < 1e-6, 'the 4th counts as a loss, and the answer carries its points', a ->> 'gone');
  a := public.rank_report('collection', 'lapse-3', 1); perform pg_temp.t(a ->> 'status' = 'lapsed', 'a lapsed fight cannot be won later', a::text);
  p := (pg_temp.st(1)).pts; perform pg_temp.age(7 * 3600); a := public.rank_report('collection', 'lapse-5', 1); b := public.rank_start('collection', 'after-late'); perform pg_temp.t(a ->> 'refused' = 'late' and b -> 'gone' = 'null'::jsonb and (pg_temp.st(1)).pts = p, 'a fight reported after 6 hours: closed, no points either way, nothing left to lapse', a::text);
  -- refusals
  x := pg_temp.fails($q$select public.rank_start('live', 'game-live')$q$); perform pg_temp.t(x like '%unknown rank kind%', 'Live cannot be opened by a client', x);
  x := pg_temp.fails($q$select public.rank_report('collection', 'game-0002', 5)$q$); perform pg_temp.t(x like '%bad outcome%', 'an outcome out of range is refused', x);
  x := pg_temp.fails($q$select public.rank_start('collection', 'x; drop')$q$); perform pg_temp.t(x like '%bad ref%', 'a bad ref is refused', x);
  perform public.as_user(3, true); x := pg_temp.fails($q$select public.rank_start('collection', 'game-guest')$q$); perform pg_temp.t(x like '%sign in required%', 'a guest session cannot play for rank', x);
  x := pg_temp.fails($q$select public.rank_home('collection')$q$); perform pg_temp.t(x like '%sign in required%', 'nor read the boards', x);
  perform public.as_user(4); n := 0; begin for i in 1 .. 35 loop perform public.rank_start('collection', 'many-' || i); n := i; end loop; exception when others then x := sqlerrm; end;
  perform pg_temp.t(x like '%rank-start-collection limit%' and n = 34, 'the 35th fight of a day: refused (tickets allow 34)', n || ' ' || x);
  perform public.rank_start('expedition', 'run-own-cap'); perform pg_temp.t(true, 'the Expedition has its own count');
  -- the Expedition
  perform public.as_user(5); perform public.rank_start('expedition', 'run-00001'); a := public.rank_report('expedition', 'run-00001', 10); perform pg_temp.t(a ->> 'refused' = 'fast', '10 wins in 0 s are not counted', a::text);
  for n in 1 .. 3 loop perform public.rank_start('expedition', 'run-1000' || n); perform pg_temp.age(600); a := public.rank_report('expedition', 'run-1000' || n, 7); end loop;
  perform pg_temp.t((a ->> 'placed')::boolean and (pg_temp.st(5, 'expedition')).pts <= 499, 'three runs place', a::text);
end $$;
-- The reviewer's attacks (2026-12-25), all through rank_start / rank_report as the client would.
create or replace function pg_temp.fight(p_ref text, won int, opp uuid default null) returns jsonb language plpgsql as $$ begin
  perform public.rank_start('collection', p_ref, opp); perform pg_temp.age(46); return public.rank_report('collection', p_ref, won); end $$;
create or replace function pg_temp.next_day() returns void language sql as $$ update public.player_ranks set day = day - 1; delete from public.gain_budgets; $$;
do $$   -- a cheater who claims every win, as fast as the server takes them, for 40 days
declare d int; n int := 0; days int := 0; p float8; last float8 := 0;
begin
  perform public.as_user(6);
  for d in 1 .. 40 loop
    for i in 1 .. 34 loop n := n + 1; perform pg_temp.fight('cheat-' || n, 1); end loop;
    p := (pg_temp.st(6)).pts; if d = 1 then perform pg_temp.t(p <= 849 and (select count(*) from public.cheat_flags where kind = 'rank-climb') > 0, 'all wins for a day: 350 points past placement at most, and flagged', p::text); end if;
    if days = 0 and p >= 1000 then days := d; end if; if d = 30 then last := p; end if; perform pg_temp.next_day();
  end loop;
  perform pg_temp.t(days = 2, 'it still tops 1000 on day 2 (rank2-2026-12-25.md says so)', days || ' days, ' || p);
  perform pg_temp.t(p < 2000 and p - last < 5, 'no endless climb: 1,360 false wins over strangers without a rank stop at ' || round(p), p || ' from ' || last);
end $$;
do $$   -- two accounts that name each other and only claim wins
declare d int; n int := 0; a uuid := '00000000-0000-0000-0000-000000000007'; b uuid := '00000000-0000-0000-0000-000000000008'; p float8;
begin
  insert into public.ghost_decks values (a, 'pvp', 0), (b, 'pvp', 0);
  for d in 1 .. 40 loop
    for i in 1 .. 34 loop n := n + 1; perform public.as_user(7); perform pg_temp.fight('pair-' || n, 1, b); perform public.as_user(8); perform pg_temp.fight('pair-' || n, 1, a); end loop; perform pg_temp.next_day();
  end loop;
  select max(pts) into p from public.player_ranks where profile_id in (a, b); perform pg_temp.t(p < 2250, 'two accounts lifting each other stop too, at ' || round(p), p::text);
end $$;
do $$   -- honest: 34 fights every day at 53%, 30 days
declare n int := 0; f int; capped int := 0; o jsonb;
begin
  perform setseed(0.42); perform public.as_user(9); delete from public.cheat_flags where user_id = '00000000-0000-0000-0000-000000000009';
  for d in 1 .. 30 loop
    for i in 1 .. 34 loop n := n + 1; o := pg_temp.fight('honest-' || n, case when random() < 0.53 then 1 else -1 end); if (o ->> 'delta')::float8 - (o ->> 'elo')::float8 - (o ->> 'drift')::float8 - (o ->> 'bonus')::float8 < -0.01 then capped := capped + 1; end if; end loop; perform pg_temp.next_day();
  end loop;
  select count(*) into f from public.cheat_flags where user_id = '00000000-0000-0000-0000-000000000009'; perform pg_temp.t(f = 0 and capped = 0, 'an honest player with 34 fights a day at 53% for 30 days: never flagged, never capped', f || ' flags, ' || capped || ' capped');
end $$;
do $$   -- a strong player just after a reset: honest, and the flag says enough to see it
declare a jsonb; n int := 0;
begin
  insert into public.player_ranks (profile_id, kind, season, state, pts, listed) values ('00000000-0000-0000-0000-000000000020', 'collection', public.rank_month(), public.rank_new((select cfg from public.rank_config), 'collection', public.rank_month()) || '{"pts":455,"placement":null,"held":5,"floor":300,"bonusUntil":755}', 455, true);
  perform setseed(0.1); perform public.as_user(20);
  while a is null and n < 340 loop n := n + 1; if n % 34 = 0 then perform pg_temp.next_day(); end if; perform pg_temp.fight('strong-' || n, case when random() < 0.72 then 1 else -1 end); select detail into a from public.cheat_flags where user_id = '00000000-0000-0000-0000-000000000020' and kind = 'rank-climb' limit 1; end loop;
  perform pg_temp.t(a is not null and (a ->> 'won')::int > 0 and (a ->> 'lost')::int > 0 and a ? 'bonus', 'a flagged honest climb shows its losses and the reset bonus', a::text); raise notice 'ok  its flag: %', a;
end $$;
do $$   -- a run already under way when the server first hears of it
declare a jsonb; f int;
begin
  perform public.as_user(18); select count(*) into f from public.cheat_flags;
  perform public.rank_start('expedition', 'run-under-way', null, 7); perform pg_temp.age(70); a := public.rank_report('expedition', 'run-under-way', 9);
  perform pg_temp.t(a -> 'refused' is null and jsonb_array_length((pg_temp.st(18, 'expedition')).state #> '{placement,games}') = 1 and (select count(*) from public.cheat_flags) = f, 'a run opened at 7 wins and ended at 9 a minute later counts, no flag', a::text);
  perform public.rank_start('expedition', 'run-too-quick', null, 7); a := public.rank_report('expedition', 'run-too-quick', 9); perform pg_temp.t(a ->> 'refused' = 'fast', 'its later wins still need their time', a::text);
  perform pg_temp.t((select detail ->> 'wins0' from public.cheat_flags where user_id = '00000000-0000-0000-0000-000000000018' and kind = 'rank-fast') = '7', 'the flag says how many wins the run claimed at its start');
  perform pg_temp.t(pg_temp.fails($q$select public.rank_start('expedition', 'run-ten', null, 10)$q$) like '%bad wins%', 'a run with 10 wins is over: it starts no fight');
  insert into public.player_ranks (profile_id, kind, season, state, pts, listed) values ('00000000-0000-0000-0000-000000000019', 'expedition', public.rank_month(), public.rank_new((select cfg from public.rank_config), 'expedition', public.rank_month()) || '{"pts":155,"placement":null,"held":2}', 155, true);
  perform public.as_user(19); for i in 1 .. 15 loop perform public.rank_start('expedition', 'instant-' || i, null, 9); perform pg_temp.age(31); perform public.rank_report('expedition', 'instant-' || i, 10); end loop;
  select detail into a from public.cheat_flags where user_id = '00000000-0000-0000-0000-000000000019' and kind = 'rank-climb' limit 1;
  perform pg_temp.t((a ->> 'wins0')::int >= 90 and (a ->> 'lost')::int = 0 and (a ->> 'won')::int * 9 = (a ->> 'wins0')::int, 'instant Expedition wins leave a trace: the claimed wins are in the climb flag', a::text);
  perform pg_temp.t(pg_temp.fails($q$select public.rank_start('collection', 'game-wins', null, 3)$q$) like '%bad wins%', 'a fight has no wins at its start');
end $$;
delete from public.player_ranks where profile_id in ('00000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000019', '00000000-0000-0000-0000-000000000020'); delete from public.rank_groups;
do $$   -- the month, the boards, the groups
declare r public.player_ranks; a jsonb; prev text := to_char((now() at time zone 'utc') - interval '1 month', 'YYYY-MM'); n int; p float8;
begin
  insert into public.player_ranks (profile_id, kind, season, state, pts, listed, reached_at)
    select ('00000000-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid, 'collection', prev, public.rank_new((select cfg from public.rank_config), 'collection', prev) || jsonb_build_object('pts', q, 'placement', null, 'held', public.rank_tier(q), 'peak', public.rank_tier(q)), q, true, now() - interval '9 days'
    from (values (10, 1050), (11, 855), (12, 650), (13, 455), (14, 355), (15, 255), (16, 155)) v(i, q);
  for n in 10 .. 16 loop perform public.as_user(n); perform public.rank_home('collection'); end loop;
  select string_agg(coalesce(pts::text, '?'), ' ' order by profile_id) into prev from public.player_ranks where profile_id between '00000000-0000-0000-0000-000000000010' and '00000000-0000-0000-0000-000000000016';
  perform pg_temp.t(prev = '495 455 375 255 155 55 ?', 'the monthly reset: 8-10 to 5, 6-7 to 4, 5 to 3, 4 to 2, 3 to 1, 1-2 to placement', prev);
  perform pg_temp.t((pg_temp.st(12)).state -> 'lastPeak' = jsonb_build_object('season', to_char((now() at time zone 'utc') - interval '1 month', 'YYYY-MM'), 'peak', 7, 'end', 7), 'the state says where the month closed', (pg_temp.st(12)).state ->> 'lastPeak');
  perform pg_temp.t((select count(*) from public.rank_history) = 7 and (select peak from public.rank_history order by pts desc limit 1) = 10, 'last month''s peaks are kept');
  perform public.rank_home('collection'); perform pg_temp.t((select count(*) from public.rank_history) = 7, 'a second look resets nothing more');
  insert into public.player_ranks (profile_id, kind, season, state, pts, listed) values ('00000000-0000-0000-0000-000000000017', 'expedition', '2026-01', public.rank_new((select cfg from public.rank_config), 'expedition', '2026-01') || '{"pts":755,"placement":null,"held":8,"peak":8}', 755, true);
  perform public.as_user(17); perform public.rank_home('expedition'); r := pg_temp.st(17, 'expedition'); perform pg_temp.t(r.pts = 755 and r.season = public.rank_month(), 'the Expedition never resets', r.pts::text);
  -- 35 players in one tier: groups of 30; ties by who got there first
  for n in 21 .. 55 loop
    insert into public.player_ranks (profile_id, kind, season, state, pts, listed, reached_at) values (('00000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid, 'collection', public.rank_month(),
      public.rank_new((select cfg from public.rank_config), 'collection', public.rank_month()) || '{"pts":550,"placement":null,"held":6,"floor":300}', 550, true, now() - interval '1 day');
    perform public.as_user(n); perform public.rank_start('collection', 'grp-' || n); perform pg_temp.age(60 + n); perform public.rank_report('collection', 'grp-' || n, 1);
    update public.player_ranks set reached_at = now() - make_interval(mins => n) where profile_id = ('00000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid;
  end loop;
  perform pg_temp.t((select string_agg(size::text, ',' order by id) from public.rank_groups where tier = 6) = '30,5', 'groups hold 30, then a new one opens', (select string_agg(size::text, ',' order by id) from public.rank_groups where tier = 6));
  a := public.rank_home('collection'); perform pg_temp.t(jsonb_array_length(a -> 'group' -> 'rows') = 5 and a #>> '{group,rows,0,me}' = 'true', 'your group; equal points: the earlier first', a ->> 'group');
  perform pg_temp.t((a #>> '{me,place}')::int = (select (w ->> 'n')::int from jsonb_array_elements(a -> 'world') w where (w ->> 'me')::boolean), 'your place is your row on the world board', a #>> '{me,place}');
  perform pg_temp.t(jsonb_array_length(a -> 'world') <= 50 and not (a -> 'world')::text ~ '00000000-0000', 'the board holds 50 at most and shows no ids');
  update public.player_ranks set hidden = true where profile_id = '00000000-0000-0000-0000-000000000055'; a := public.rank_home('collection'); perform pg_temp.t(not exists (select 1 from jsonb_array_elements(a -> 'world') w where w ->> 'name' = 'Player 55'), 'a hidden player is on no board');
  -- Live: off, then on
  insert into public.live_matches (id, player1_id, player2_id) values ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000060', '00000000-0000-0000-0000-000000000061');
  update public.live_matches set status = 'done', winner_id = player1_id; perform pg_temp.t(not exists (select 1 from public.player_ranks where kind = 'live'), 'Live moves no rank while liveOn is false');
  update public.rank_config set limits = limits || '{"liveOn":true}'; insert into public.live_matches (id, player1_id, player2_id) values ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000061', '00000000-0000-0000-0000-000000000060');
  update public.live_matches set status = 'done', winner_id = player1_id where status = 'active'; update public.live_matches set status = 'active'; update public.live_matches set status = 'done';
  perform pg_temp.t((select count(*) from public.rank_events where kind = 'live' and ref like '%2') = 2 and jsonb_array_length((pg_temp.st(60, 'live')).state #> '{placement,games}') = 2, 'Live on: each settled match counts once for each player', (pg_temp.st(60, 'live')).state::text);
end $$;
set role authenticated; select public.as_user(1);
do $$ declare t text; x text; begin
  foreach t in array array['player_ranks', 'rank_config', 'rank_events', 'rank_groups', 'rank_history'] loop
    x := pg_temp.fails('select * from public.' || t); perform pg_temp.t(x like 'permission denied%', 'a client cannot read ' || t, x);
    x := pg_temp.fails('delete from public.' || t); perform pg_temp.t(x like 'permission denied%', 'nor write it', x);
  end loop;
  foreach t in array array['rank_write(null, null, null)', 'rank_lapse(1)', 'rank_row(null, null)', 'rank_apply(null, null, null)'] loop x := pg_temp.fails('select public.' || t); perform pg_temp.t(x like 'permission denied%', 'nor call ' || t, x); end loop;
  perform pg_temp.t(public.rank_home('collection') ? 'world', 'rank_home answers a signed-in player');
end $$;
set role anon; do $$ declare x text; begin x := pg_temp.fails($q$select public.rank_home('collection')$q$); perform pg_temp.t(x like 'permission denied%', 'no session: rank_home refused', x); end $$;
reset role;
