-- LOCAL TEST ONLY, never the live project. SECREV3 (2026-12-16): honest play after the proposal. Ends in an exception so nothing is kept.
do $$ declare l public.market_listings; b public.market_listings; d jsonb; m uuid; n int; begin
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true); set local role authenticated;
  -- the market: list the client's pick, cancel it, list the copy that came back, a buyer buys it, the seller is paid
  l := public.create_listing_v3('otter-kit', false, 40, 'gold', 'cB');
  l := public.cancel_listing(l.id);
  l := public.create_listing_v3('otter-kit', false, 40, 'gold', l.escrow->>'u');
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000002"}', true);
  b := public.buy_listing_v2(l.id);
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true);
  select count(*) into n from public.claim_market_proceeds();
  if n <> 1 then raise exception 'claim: % rows', n; end if;
  -- an older client's call (v2, no copy named) still lists, taking the newest of the weakest plain copies
  reset role; insert into public.player_card_unlocks (profile_id, card_id, level, copies) values ('00000000-0000-0000-0000-000000000001', 'river-vole', 1,
    '[{"u":"v1","l":1,"v":1},{"u":"v2","l":1},{"u":"v3","l":1}]'); set local role authenticated;
  l := public.create_listing_v2('river-vole', false, 15, 'gold');
  if l.escrow->>'u' <> 'v3' then raise exception 'v2 took %', l.escrow; end if;
  -- currencies: a Leading claim of 204 shards, then ordinary saves (upserts) with the shards held
  update public.player_currencies set raid_shards = '{"goliath":204}', blossoms = 120 where profile_id = '00000000-0000-0000-0000-000000000001';
  for i in 1..20 loop
    insert into public.player_currencies as c (profile_id, gold, raid_shards, blossoms) values ('00000000-0000-0000-0000-000000000001', 5000 + i * 50, '{"goliath":204}', 120 + i)
      on conflict (profile_id) do update set gold = excluded.gold, raid_shards = excluded.raid_shards, blossoms = excluded.blossoms;
  end loop;
  -- ranked: both report the same winner
  reset role;
  insert into public.live_matches (player1_id, player2_id, host_id) values ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000001') returning id into m;
  set local role authenticated;
  perform public.report_live_match_result_v2(m, '00000000-0000-0000-0000-000000000002');
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000002"}', true);
  d := public.report_live_match_result_v2(m, '00000000-0000-0000-0000-000000000002');
  if d->>'note' <> 'agreed' or (d->>'player2_rating')::numeric <= 1500 then raise exception 'ranked: %', d; end if;
  raise exception 'SECREV3 normal play: ok (market list / cancel / relist / buy / claim / v2 list; 20 currency saves holding 204 shards; ranked agreed %)', d->>'player2_rating';
end $$;
