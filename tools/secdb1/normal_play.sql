-- SECDB1 (2026-12-09): normal play after the proposal (new profile, honest and admin raid rows, server-granted cards, a level-down,
-- friendly / draw / lone-report results). One DO block that ends in a raised result line, so nothing commits. Used by tools/secdb1/check_local.sh.
insert into auth.users values ('00000000-0000-0000-0000-00000000000e');
do $$
declare e uuid := '00000000-0000-0000-0000-00000000000e'; b uuid := '00000000-0000-0000-0000-00000000000b'; a uuid := '00000000-0000-0000-0000-00000000000a';
  c uuid := '00000000-0000-0000-0000-00000000000c'; d int; r numeric; j jsonb; mf uuid; md uuid; ms uuid; rb numeric; rc numeric; res text := '';
  cyc int := floor(extract(epoch from now()) / 604800)::int;
begin
  -- #2: the sign-in upsert (id, display_name) of a brand-new player
  perform set_config('request.jwt.claims', json_build_object('sub', e, 'role', 'authenticated')::text, true);
  set local role authenticated;
  insert into public.profiles (id, display_name) values (e, 'New Otter') on conflict (id) do update set display_name = excluded.display_name;
  select rating into r from public.profiles where id = e; res := res || '#2 new profile ok, rating ' || r || '; ';
  -- #3: an honest raid row
  insert into public.raid_week_attempts (boss_id, cycle, owner_id, display_name, deck, damage) values ('goliath:core', cyc, e, 'New Otter', '{"x":1}', 1500) returning damage into d;
  res := res || '#3 honest row ' || d || '; ';
  -- #3: the admin tool is exempt (10,000 stays)
  reset role; perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true); set local role authenticated;
  insert into public.raid_week_attempts (boss_id, cycle, owner_id, display_name, deck, damage) values ('goliath:core', cyc, a, 'Admin', '{}', 10000) returning damage into d;
  insert into public.raid_week_attempts (boss_id, cycle, owner_id, display_name, deck, damage) values ('goliath:core', cyc, a, 'Admin', '{}', 10000);
  res := res || '#3 admin rows ' || d || ' x2 back to back ok; ';
  -- #4: the server-grant path is exempt (a definer function setting the flag): emulate as postgres with the flag and a player JWT
  reset role; perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  perform set_config('bramblewood.server_grant', 'on', true);
  insert into public.player_card_unlocks (profile_id, card_id, level) select b, 'granted-' || g, 10 from generate_series(1, 400) g;
  perform set_config('bramblewood.server_grant', '', true);
  res := res || '#4 server grant of 400 at L10 ok; ';
  -- #4: a player's level-down is free, copies still checked
  set local role authenticated;
  update public.player_card_unlocks set level = 0 where profile_id = b and card_id = 'card-1';
  res := res || '#4 level down ok; ';
  reset role;
  -- #9: friendly closes at once; a ranked draw moves nothing; a lone report settles on a repeat after 120 s
  select rating into rb from public.profiles where id = b; select rating into rc from public.profiles where id = c;
  insert into public.live_matches (player1_id, player2_id, host_id, ranked) values (b, c, b, false) returning id into mf;
  insert into public.live_matches (player1_id, player2_id, host_id, ranked) values (b, c, b, true) returning id into md;
  insert into public.live_matches (player1_id, player2_id, host_id, ranked) values (b, c, b, true) returning id into ms;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true); set local role authenticated;
  perform public.report_live_match_result(mf, b, null, null);                 -- old host friendly call
  j := public.report_live_match_result_v2(md, null);
  j := public.report_live_match_result_v2(ms, b);
  perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated')::text, true);
  j := public.report_live_match_result_v2(md, null); res := res || '#9 draw ' || (j->>'note') || '; ';
  begin perform public.report_live_match_result_v2(gen_random_uuid(), c); exception when others then res := res || '#9 unknown match refused; '; end;
  reset role;
  update public.live_matches set reports = jsonb_set(reports, array[b::text, 'at'], to_jsonb(now() - interval '121 seconds')) where id = ms;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true); set local role authenticated;
  j := public.report_live_match_result_v2(ms, b); res := res || '#9 lone repeat after 121 s: ' || (j->>'note') || '; ';
  reset role;
  res := res || '#9 friendly ' || (select status || '/' || result_note from public.live_matches where id = mf)
    || ', draw ratings ' || (select rating from public.profiles where id = b) || '/' || (select rating from public.profiles where id = c)
    || ' (single applied after draw; before ' || rb || '/' || rc || ')';
  raise exception 'SECDB1 normal play: %', res;
end $$;
