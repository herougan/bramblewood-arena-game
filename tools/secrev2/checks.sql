-- SECREV2 (2026-12-16): the checks of supabase/proposed/secrev2-2026-12-16.sql, run on the LOCAL mock only (tools/secrev2/check_local.sh).
-- Each DO block ends in an exception "SECREV2 <check>: <result>", so nothing it writes is kept. "open" = the hole is there; "closed" = refused.
\set p1 '00000000-0000-0000-0000-000000000001'
-- S1: a 41-character display name
do $$ begin
  begin update public.profiles set display_name = repeat('x', 41) where id = '00000000-0000-0000-0000-000000000001';
    raise exception 'SECREV2 S1 name 41: open'; exception when check_violation then raise exception 'SECREV2 S1 name 41: closed'; end;
end $$;
-- S2a: feedback from senders with no session (anon): the 121st in an hour
do $$ declare ok int := 0; begin
  set local role anon; perform set_config('request.jwt.claims', '', true);
  for i in 1..121 loop begin insert into public.feedback (text) values ('hi'); ok := ok + 1; exception when others then exit; end; end loop;
  raise exception 'SECREV2 S2a anon feedback accepted: %', ok;
end $$;
-- S2a: one signed-in player: the 31st in an hour; an admin: 40
do $$ declare ok int := 0; a int := 0; begin
  set local role authenticated; perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true);
  for i in 1..31 loop begin insert into public.feedback (text) values ('hi'); ok := ok + 1; exception when others then exit; end; end loop;
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a"}', true);
  for i in 1..40 loop begin insert into public.feedback (text) values ('dbg'); a := a + 1; exception when others then exit; end; end loop;
  raise exception 'SECREV2 S2a player feedback accepted: %, admin: %', ok, a;
end $$;
-- S2b: a 300 KB match log; the 121st row in an hour
do $$ declare ok int := 0; big text; begin
  set local role authenticated; perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true);
  select string_agg(md5(g::text), '') into big from generate_series(1, 9500) g;
  begin insert into public.match_history (profile_id, mode, result, log) values ('00000000-0000-0000-0000-000000000001', 'ai', 'win', jsonb_build_array(big));
    raise notice 'big log accepted'; exception when check_violation then raise notice 'big log refused'; end;
  for i in 1..121 loop begin insert into public.match_history (profile_id, mode, result) values ('00000000-0000-0000-0000-000000000001', 'ai', 'win'); ok := ok + 1;
    exception when others then exit; end; end loop;
  raise exception 'SECREV2 S2b match rows accepted: % (big log: see notice)', ok;
end $$;
-- S2c: 25 refused saves for one player (written by the server's guard, here as postgres)
do $$ declare n int; begin
  for i in 1..25 loop insert into public.player_progress_refused (profile_id, data, old_score, new_score) values ('00000000-0000-0000-0000-000000000001', '{}', 9, 1); end loop;
  select count(*) into n from public.player_progress_refused where profile_id = '00000000-0000-0000-0000-000000000001';
  raise exception 'SECREV2 S2c refused rows kept: %', n;
end $$;
-- S2d: 101 new decks; 150 upserts of one deck; a 9 KB deck
do $$ declare ok int := 0; up int := 0; begin
  set local role authenticated; perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true);
  begin insert into public.player_decks (id, profile_id, name, counts) values ('d-big', '00000000-0000-0000-0000-000000000001', 'Big',
      (select jsonb_object_agg('card-' || g || '-' || md5(g::text), 1) from generate_series(1, 200) g));
    raise notice 'big deck accepted'; exception when check_violation then raise notice 'big deck refused'; when others then raise notice 'big deck: %', sqlerrm; end;
  insert into public.player_decks (id, profile_id, name, counts) values ('d-main', '00000000-0000-0000-0000-000000000001', 'Main', '{"otter-kit": 2}');
  for i in 1..150 loop begin insert into public.player_decks (id, profile_id, name, counts) values ('d-main', '00000000-0000-0000-0000-000000000001', 'Main', '{"otter-kit": 3}')
    on conflict (id) do update set counts = excluded.counts, updated_at = now(); up := up + 1; exception when others then exit; end; end loop;
  for i in 1..101 loop begin insert into public.player_decks (id, profile_id, name, counts) values ('d' || i, '00000000-0000-0000-0000-000000000001', 'D', '{"otter-kit": 1}'); ok := ok + 1;
    exception when others then exit; end; end loop;
  raise exception 'SECREV2 S2d upserts of one deck: %, new decks accepted: % (1 + % counted)', up, ok + 1, ok;
end $$;
-- S2e / S2f: oversized raid snapshot, oversized queue deck
do $$ declare r text := ''; big jsonb; begin
  select jsonb_object_agg('card-' || g || '-' || md5(g::text), 1) into big from generate_series(1, 200) g;
  begin insert into public.raid_attempts (profile_id, deck_snapshot, result) values ('00000000-0000-0000-0000-000000000001', big, 'win'); r := r || 'raid open; ';
    exception when check_violation then r := r || 'raid closed; '; end;
  begin insert into public.live_queue (profile_id, deck_counts) values ('00000000-0000-0000-0000-000000000001', big); r := r || 'queue open';
    exception when check_violation then r := r || 'queue closed'; end;
  raise exception 'SECREV2 S2e/S2f %', r;
end $$;
-- S2g: the 6th guild in a day
do $$ declare ok int := 0; begin
  set local role authenticated; perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true);
  for i in 1..6 loop begin insert into public.guilds (name, tag, created_by) values ('Guild ' || i, 'G' || i, '00000000-0000-0000-0000-000000000001'); ok := ok + 1;
    exception when others then exit; end; end loop;
  raise exception 'SECREV2 S2g guilds accepted: %', ok;
end $$;
-- S3: what anon may do
do $$ begin
  raise exception 'SECREV2 S3 anon: profiles UPDATE %, card_overrides.updated_by SELECT %, card_overrides.data SELECT %, feedback INSERT %, decks INSERT %',
    has_table_privilege('anon', 'public.profiles', 'UPDATE') or has_any_column_privilege('anon', 'public.profiles', 'UPDATE'),
    has_column_privilege('anon', 'public.card_overrides', 'updated_by', 'SELECT'), has_column_privilege('anon', 'public.card_overrides', 'data', 'SELECT'),
    has_table_privilege('anon', 'public.feedback', 'INSERT'), has_table_privilege('anon', 'public.player_decks', 'INSERT');
end $$;
-- S3: the game's own reads without a session still work
do $$ declare n int; begin
  set local role anon; perform set_config('request.jwt.claims', '', true);
  select count(*) into n from (select id, data, deleted, deleted_snapshot, updated_at from public.card_overrides) x;
  raise exception 'SECREV2 S3 anon reads the game columns: % row(s)', n;
end $$;
-- S4: live-match topic: participant reads / writes, stranger cannot; coop invite: a friend may send, a stranger cannot, only the owner reads
do $$ declare r text := ''; n int; begin
  insert into realtime.messages (topic, event) values ('live-match-11111111-1111-1111-1111-111111111111', 'state'), ('bw-coop-inv-00000000-0000-0000-0000-000000000002', 'invite');
  set local role authenticated;
  perform set_config('realtime.topic', 'live-match-11111111-1111-1111-1111-111111111111', true);
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000002"}', true);
  select count(*) into n from realtime.messages; r := r || 'player reads ' || n;
  begin insert into realtime.messages (topic, event) values ('live-match-11111111-1111-1111-1111-111111111111', 'intent'); r := r || ', player writes';
    exception when insufficient_privilege then r := r || ', player refused'; end;
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000003"}', true);
  select count(*) into n from realtime.messages; r := r || '; stranger reads ' || n;
  begin insert into realtime.messages (topic, event) values ('live-match-11111111-1111-1111-1111-111111111111', 'state'); r := r || ', stranger writes';
    exception when insufficient_privilege then r := r || ', stranger refused'; end;
  perform set_config('realtime.topic', 'bw-coop-inv-00000000-0000-0000-0000-000000000002', true);
  begin insert into realtime.messages (topic, event) values ('bw-coop-inv-00000000-0000-0000-0000-000000000002', 'invite'); r := r || '; invite from stranger sent';
    exception when insufficient_privilege then r := r || '; invite from stranger refused'; end;
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', true);
  begin insert into realtime.messages (topic, event) values ('bw-coop-inv-00000000-0000-0000-0000-000000000002', 'invite'); r := r || ', from friend sent';
    exception when insufficient_privilege then r := r || ', from friend refused'; end;
  select count(*) into n from realtime.messages; r := r || ', friend reads it ' || n;
  perform set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000002"}', true);
  select count(*) into n from realtime.messages; r := r || ', owner reads ' || n;
  raise exception 'SECREV2 S4 %', r;
end $$;
