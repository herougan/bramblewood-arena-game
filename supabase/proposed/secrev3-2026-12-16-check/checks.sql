-- LOCAL TEST ONLY, never the live project. SECREV3 (2026-12-16): the checks of supabase/proposed/secrev3-2026-12-16.sql on the mock
-- (check_local.sh runs them before and after the proposal). Each DO block ends in an exception "SECREV3 <check>: <result>", so nothing is kept.
-- p1 = ...01 the seller, p2 = ...02 the buyer, p3 = ...03 a stranger, pa = ...0a an admin.

-- ---------------------------------------------------------------- E1 market
-- E1a: one card row with 3 copies, listed through create_listing_v2 (what any client or a script can call) until refused
do $$ declare ok int := 0; why text := ''; begin
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true); set local role authenticated;
  for i in 1..21 loop begin perform public.create_listing_v2('otter-kit', false, 10, 'gold'); ok := ok + 1;
    exception when others then why := sqlerrm; exit; end; end loop;
  raise exception 'SECREV3 E1a listings backed by 3 copies: % (then: %)', ok, why;
end $$;
-- E1b: v3 lists the named copy: the saved list loses exactly that one and keeps its v:1 mark; the listing's foil is the copy's own
do $$ declare l public.market_listings; c jsonb; d jsonb; begin
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true); set local role authenticated;
  begin
    l := public.create_listing_v3('otter-kit', false, 10, 'gold', 'cC');
    select copies into c from public.player_card_unlocks where profile_id = '00000000-0000-0000-0000-000000000001' and card_id = 'otter-kit';
    reset role; insert into public.player_card_unlocks (profile_id, card_id, level, copies) values ('00000000-0000-0000-0000-000000000001', 'acorn-imp', 1,
      '[{"u":"d1","l":1,"v":1},{"u":"d2","l":1}]'); set local role authenticated;
    perform public.create_listing_v3('acorn-imp', false, 10, 'gold', 'd1');
    select copies into d from public.player_card_unlocks where profile_id = '00000000-0000-0000-0000-000000000001' and card_id = 'acorn-imp';
    raise exception 'SECREV3 E1b list after listing cC: % | escrow % foil % | first copy taken, list now: %', c, l.escrow, l.foil, d;
  exception when undefined_function then raise exception 'SECREV3 E1b create_listing_v3: no such function'; end;
end $$;
-- E1c: refusals: the account's single best copy, a single copy, a row without a list, a copy not in the saved list
do $$ declare r text := ''; begin
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true); set local role authenticated;
  begin perform public.create_listing_v3('otter-kit', false, 10, 'gold', 'cA'); r := r || 'best: listed; ';
    exception when undefined_function then raise exception 'SECREV3 E1c create_listing_v3: no such function'; when others then r := r || 'best: ' || sqlerrm || '; '; end;
  begin perform public.create_listing_v3('meadow-frog', false, 10, 'gold', 'cF'); r := r || 'single: listed; '; exception when others then r := r || 'single: ' || sqlerrm || '; '; end;
  begin perform public.create_listing_v3('bog-shrew', false, 10, 'gold', null); r := r || 'no list: listed; '; exception when others then r := r || 'no list: ' || sqlerrm || '; '; end;
  begin perform public.create_listing_v3('otter-kit', false, 10, 'gold', 'nope'); r := r || 'unknown uid: listed'; exception when others then r := r || 'unknown uid: ' || sqlerrm; end;
  raise exception 'SECREV3 E1c %', r;
end $$;
-- E1d: cancel gives the copy back (a new uid) and says which; a sale gives it to the buyer and takes the price; the seller's claim pays
do $$ declare l public.market_listings; b public.market_listings; s jsonb; bc jsonb; g int; g1 int; n int; begin
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true); set local role authenticated;
  begin l := public.create_listing_v3('otter-kit', false, 10, 'gold', 'cB');
  exception when undefined_function then raise exception 'SECREV3 E1d create_listing_v3: no such function'; end;
  l := public.cancel_listing(l.id);
  select copies into s from public.player_card_unlocks where profile_id = '00000000-0000-0000-0000-000000000001' and card_id = 'otter-kit';
  l := public.create_listing_v3('otter-kit', false, 30, 'gold', l.escrow->>'u');
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000002"}', true);
  select gold into g from public.player_currencies where profile_id = '00000000-0000-0000-0000-000000000002';
  b := public.buy_listing_v2(l.id);
  select copies into bc from public.player_card_unlocks where profile_id = '00000000-0000-0000-0000-000000000002' and card_id = 'otter-kit';
  select gold - g into g from public.player_currencies where profile_id = '00000000-0000-0000-0000-000000000002';
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true);
  select gold into g1 from public.player_currencies where profile_id = '00000000-0000-0000-0000-000000000001';
  select count(*) into n from public.claim_market_proceeds();
  select gold - g1 into g1 from public.player_currencies where profile_id = '00000000-0000-0000-0000-000000000001';
  raise exception 'SECREV3 E1d cancel -> seller list %; sale -> buyer list %, buyer paid %, answer escrow %; seller claimed % row(s), +% gold', s, bc, g, b.escrow, n, g1;
end $$;
-- E1e: 14 days on: the stranger no longer sees it, a buy is refused, the seller's visit ends it 'expired' with the copy back
do $$ declare l public.market_listings; seen int; why text := 'bought'; st text; c int; begin
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true); set local role authenticated;
  begin l := public.create_listing_v3('otter-kit', false, 10, 'gold', 'cB');
  exception when undefined_function then raise exception 'SECREV3 E1e create_listing_v3: no such function'; end;
  reset role; update public.market_listings set created_at = now() - interval '15 days' where id = l.id; set local role authenticated;
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000003"}', true);
  select count(*) into seen from public.market_listings where id = l.id;
  begin perform public.buy_listing_v2(l.id); exception when others then why := sqlerrm; end;
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true);
  perform public.claim_market_proceeds();
  select status into st from public.market_listings where id = l.id;
  select jsonb_array_length(copies) into c from public.player_card_unlocks where profile_id = '00000000-0000-0000-0000-000000000001' and card_id = 'otter-kit';
  raise exception 'SECREV3 E1e stale listing: stranger sees %, buy: %, after the seller''s visit: % with % copies', seen, why, st, c;
end $$;

-- ---------------------------------------------------------------- E2 raid shards
-- E2a: a player holding 250 shards saves his currencies (an upsert that leaves the shards as they are)
do $$ declare r text := 'accepted'; begin
  update public.player_currencies set raid_shards = '{"goliath":200}' where profile_id = '00000000-0000-0000-0000-000000000001';
  update public.player_currencies set raid_shards = '{"goliath":250}' where profile_id = '00000000-0000-0000-0000-000000000001';
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true); set local role authenticated;
  begin insert into public.player_currencies as c (profile_id, gold, raid_shards) values ('00000000-0000-0000-0000-000000000001', 5010, '{"goliath":250}')
      on conflict (profile_id) do update set gold = excluded.gold, raid_shards = excluded.raid_shards;
    exception when others then r := 'refused (' || sqlerrm || ')'; end;
  raise exception 'SECREV3 E2a save with 250 shards held: %', r;
end $$;
-- E2b: +200 shards a write, 30 writes in an hour
do $$ declare ok int := 0; why text := ''; begin
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000002"}', true); set local role authenticated;
  for i in 1..30 loop begin
    update public.player_currencies set raid_shards = jsonb_build_object('goliath', 200 * i) where profile_id = '00000000-0000-0000-0000-000000000002';
    ok := ok + 1; exception when others then why := sqlerrm; exit; end; end loop;
  raise exception 'SECREV3 E2b shard writes of +200 accepted in an hour: % (= % shards; then: %)', ok, ok * 200, why;
end $$;
-- E2c: one honest Leading claim of 914 (182 fights) in one write; an admin's +5,000
do $$ declare a text := 'accepted'; b text := 'accepted'; begin
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000003"}', true); set local role authenticated;
  begin update public.player_currencies set raid_shards = '{"goliath":914}' where profile_id = '00000000-0000-0000-0000-000000000003';
    exception when others then a := 'refused (' || sqlerrm || ')'; end;
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a"}', true);
  begin update public.player_currencies set raid_shards = '{"goliath":5000}' where profile_id = '00000000-0000-0000-0000-00000000000a';
    exception when others then b := 'refused (' || sqlerrm || ')'; end;
  raise exception 'SECREV3 E2c a 914-shard claim: %; admin +5000: %', a, b;
end $$;
-- E2d: blossoms: a player holding 2,500 saves his currencies (upsert, blossoms unchanged)
do $$ declare r text := 'accepted'; begin
  update public.player_currencies set blossoms = 2000 where profile_id = '00000000-0000-0000-0000-000000000003';
  update public.player_currencies set blossoms = 2500 where profile_id = '00000000-0000-0000-0000-000000000003';
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000003"}', true); set local role authenticated;
  begin insert into public.player_currencies as c (profile_id, gold, blossoms) values ('00000000-0000-0000-0000-000000000003', 5010, 2500)
      on conflict (profile_id) do update set gold = excluded.gold, blossoms = excluded.blossoms;
    exception when others then r := 'refused (' || sqlerrm || ')'; end;
  raise exception 'SECREV3 E2d save with 2500 blossoms held: %', r;
end $$;

-- ---------------------------------------------------------------- E3 ranked
-- E3a: the host reports a win while the peer's board still runs; the peer disputes (or, with no dispute function, reports a draw)
do $$ declare m uuid; d jsonb; via text := 'dispute_live_match'; r1 numeric; r2 numeric; w uuid; note text; rep jsonb; begin
  insert into public.live_matches (player1_id, player2_id, host_id) values ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000001') returning id into m;
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true); set local role authenticated;
  perform public.report_live_match_result_v2(m, '00000000-0000-0000-0000-000000000001');
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000002"}', true);
  begin d := public.dispute_live_match(m);
  exception when undefined_function then via := 'draw report'; d := public.report_live_match_result_v2(m, null); end;
  reset role;
  select winner_id, result_note, reports into w, note, rep from public.live_matches where id = m;
  select rating into r1 from public.profiles where id = '00000000-0000-0000-0000-000000000001';
  select rating into r2 from public.profiles where id = '00000000-0000-0000-0000-000000000002';
  raise exception 'SECREV3 E3a host claims a win, peer answers by %: note %, winner %, ratings % / %, peer''s report %', via, note, coalesce(w::text, 'none'), r1, r2, rep->'00000000-0000-0000-0000-000000000002'->>'w';
end $$;
-- E3b: with no answer, the host's lone report wins after 120 s (the hole the dispute answers)
do $$ declare m uuid; d jsonb; begin
  insert into public.live_matches (player1_id, player2_id, host_id) values ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000001') returning id into m;
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true); set local role authenticated;
  perform public.report_live_match_result_v2(m, '00000000-0000-0000-0000-000000000001');
  reset role; update public.live_matches set reports = jsonb_set(reports, array['00000000-0000-0000-0000-000000000001', 'at'], to_jsonb(now() - interval '121 seconds')) where id = m;
  set local role authenticated;
  d := public.report_live_match_result_v2(m, '00000000-0000-0000-0000-000000000001');
  raise exception 'SECREV3 E3b a lone report after 121 s: % (winner %)', d->>'note', d->>'winner_id';
end $$;
-- E3c: refusals: no report from the other side yet; after one's own report; a stranger
do $$ declare m uuid; r text := ''; begin
  insert into public.live_matches (player1_id, player2_id, host_id) values ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000001') returning id into m;
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000002"}', true); set local role authenticated;
  begin r := r || 'alone: ' || public.dispute_live_match(m)::text;
  exception when undefined_function then raise exception 'SECREV3 E3c dispute_live_match: no such function'; end;
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true);
  perform public.report_live_match_result_v2(m, '00000000-0000-0000-0000-000000000001');
  r := r || '; own report first: ' || public.dispute_live_match(m)::text;
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000003"}', true);
  begin perform public.dispute_live_match(m); r := r || '; stranger: accepted'; exception when others then r := r || '; stranger: ' || sqlerrm; end;
  raise exception 'SECREV3 E3c %', r;
end $$;
