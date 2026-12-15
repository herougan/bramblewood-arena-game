-- SECREV2 (2026-12-16): honest play after the proposal (LOCAL mock only). Ends in an exception so nothing is kept.
do $$ begin
  set local role authenticated; perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true);
  update public.profiles set display_name = 'Brave Jay of the Glade 24', last_seen_at = now() where id = '00000000-0000-0000-0000-000000000001';
  insert into public.feedback (text, category, user_id) values ('The bat is too strong', 'balance', '00000000-0000-0000-0000-000000000001');
  insert into public.match_history (profile_id, mode, result, rounds, log) select '00000000-0000-0000-0000-000000000001', 'conquest', 'win', 9,
    (select jsonb_agg(jsonb_build_object('type', 'hit', 'defId', 'otter-kit', 'dmg', g, 'uid', g)) from generate_series(1, 400) g);
  insert into public.player_decks (id, profile_id, name, counts, looks) values ('d-1', '00000000-0000-0000-0000-000000000001', 'Otters',
    '{"otter-kit": 3, "meadow-frog": 3, "bog-shrew": 2}', '{"back": "card-back:moss"}');
  insert into public.player_decks (id, profile_id, name, counts) values ('d-1', '00000000-0000-0000-0000-000000000001', 'Otters 2', '{"otter-kit": 4}')
    on conflict (id) do update set name = excluded.name, counts = excluded.counts;
  insert into public.guilds (name, tag, created_by) values ('Mossy Banks', 'MOSS', '00000000-0000-0000-0000-000000000001');
  perform set_config('request.jwt.claims', '', true); set local role anon;
  insert into public.feedback (text) values ('guest says hello');
  raise exception 'SECREV2 normal play: ok';
end $$;
