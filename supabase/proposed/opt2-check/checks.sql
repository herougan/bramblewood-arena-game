-- LOCAL TEST ONLY. Each line prints "ok  ..." or "BAD ...". The function and today's reads both run as the player's own role, row rules on.
create or replace function pg_temp.t(ok boolean, what text, got text default '') returns void language plpgsql as $$ begin raise notice '% % %', case when ok then 'ok ' else 'BAD' end, what, case when ok then '' else left(got, 300) end; end $$;
-- runs a query that returns one jsonb as a role; n null = a guest without a session
create or replace function pg_temp.run(n int, q text) returns jsonb language plpgsql as $$ declare r jsonb; begin
  perform set_config('request.jwt.claims', case when n is null then '' else jsonb_build_object('sub', public.u(n), 'role', 'authenticated')::text end, true);
  execute format('set local role %I', case when n is null then 'anon' else 'authenticated' end); execute q into r; reset role; return r; end $$;
create or replace function pg_temp.up(n int, have text default null, want text default null) returns jsonb language sql as $$ select pg_temp.run(n, format('select public.start_up_v1(%L::jsonb, %L::text[])', have, want)) $$;
-- the same rows whatever their order
create or replace function pg_temp.same(a jsonb, b jsonb) returns boolean language sql as $$ select (select jsonb_agg(x order by x) from jsonb_array_elements(a) x) is not distinct from (select jsonb_agg(x order by x) from jsonb_array_elements(b) x) $$;
create temp table own (part text, q text); -- today's requests, one a part: {p} is the player's own id
insert into own values
 ('{cards,rows}', $q$select coalesce(jsonb_agg(jsonb_build_object('id', id, 'data', data, 'deleted', deleted, 'updated_at', updated_at)), '[]') from public.card_overrides$q$),
 ('{notices}', $q$select coalesce(jsonb_agg(x), '[]') from (select id, kind, title, body, created_at, expires_at from public.world_events where created_at > now() - interval '24 hours' order by id limit 10) x$q$),
 ('{unlocks,rows}', $q$select coalesce(jsonb_agg(x), '[]') from (select card_id, level, copies from public.player_card_unlocks where profile_id = '{p}') x$q$),
 ('{decks,rows}', $q$select coalesce(jsonb_agg(to_jsonb(d)), '[]') from public.player_decks d where profile_id = '{p}'$q$),
 ('{social,rows}', $q$select coalesce(jsonb_agg(to_jsonb(f)), '[]') from public.friendships f$q$),
 ('{social,invites}', $q$select coalesce(jsonb_agg(to_jsonb(m)), '[]') from public.match_invites m where to_id = '{p}' and status = 'pending' and created_at >= now() - interval '15 minutes'$q$);
do $$
declare a jsonb; b jsonb; have text; n int; r record; t0 timestamptz; ms numeric; w text;
begin
  perform pg_temp.t((select not prosecdef and provolatile = 's' and proconfig = '{"search_path=\"\""}' from pg_proc where oid = 'public.start_up_v1(jsonb, text[])'::regprocedure), 'runs as the caller, reads only, fixed search_path');
  perform pg_temp.t((select proacl::text !~ '[{,]=X' and has_function_privilege('anon', oid, 'execute') and has_function_privilege('authenticated', oid, 'execute') from pg_proc where oid = 'public.start_up_v1(jsonb, text[])'::regprocedure), 'anon and authenticated may call it, public has no grant of its own');

  foreach n in array array[1, 2, 3] loop -- every part equals what the player can read today, no more and no less
    a := pg_temp.up(n);
    for r in select * from own loop
      b := pg_temp.run(n, replace(r.q, '{p}', public.u(n)::text));
      perform pg_temp.t(pg_temp.same(a #> r.part::text[], b), format('player %s: %s = today''s read (%s rows)', n, r.part, jsonb_array_length(b)), (a #> r.part::text[])::text);
    end loop;
    perform pg_temp.t(a #> '{me,profile}' is not distinct from coalesce(pg_temp.run(n, format('select to_jsonb(p) from public.profiles p where id = %L', public.u(n))), 'null')
      and a #> '{me,wallet}' is not distinct from coalesce(pg_temp.run(n, format('select to_jsonb(p) from public.player_currencies p where profile_id = %L', public.u(n))), 'null')
      and (a #>> '{me,admin}')::boolean = (n = 1), format('player %s: profile, wallet and admin flag = today''s reads', n), (a -> 'me')::text);
    perform pg_temp.t(a #> '{progress,data}' is not distinct from pg_temp.run(n, format('select data from public.player_progress where profile_id = %L', public.u(n))) and ((a -> 'progress') = 'null') = (n = 3), format('player %s: progress = today''s read', n));
  end loop;

  a := pg_temp.up(1);
  perform pg_temp.t((select bool_and(p ->> 'id' in (public.u(2)::text, public.u(5)::text)) and count(*) = 2 from jsonb_array_elements(a #> '{social,people}') p), 'people: a friend and who asked, not who blocked me, not strangers', (a #> '{social,people}')::text);
  perform pg_temp.t((a - 'social' - 'cards')::text !~ '(progress|Deck \d+) of [^1]' and (a #> '{social}')::text !~ 'progress of|gold', 'nothing of another player beyond the public profile');
  b := pg_temp.up(null);
  perform pg_temp.t((select array_agg(k order by k) from jsonb_object_keys(b) k) = array['cards','notices','now','v'], 'a guest gets the card changes and the notices only', (select string_agg(k, ',') from jsonb_object_keys(b) k));
  perform pg_temp.t(pg_temp.same(b #> '{cards,rows}', a #> '{cards,rows}') and b::text !~ 'updated_by|"old": \{', 'a guest''s card rows are a player''s, without who edited them and without old copies');
  perform pg_temp.t(pg_temp.up(3) #> '{unlocks,rows}' = '[]', 'a new account: empty parts, no error');

  -- versions: what the device holds comes back as its version only
  have := jsonb_build_object('cards', a #> '{cards,at}', 'notice', 3, 'unlocks', a #> '{unlocks,h}', 'decks', a #> '{decks,h}', 'progress', a #> '{progress,at}')::text;
  b := pg_temp.up(1, have);
  perform pg_temp.t(b #> '{cards,rows}' = '[]' and (b #>> '{cards,old}')::int = 290 and b -> 'notices' = '[]' and not (b -> 'unlocks' ? 'rows') and not (b -> 'decks' ? 'rows') and not (b -> 'progress' ? 'data'), 'nothing changed: no rows in any part', left(b::text, 300));
  perform pg_temp.t(octet_length(b::text) < 2500, format('nothing changed: %s bytes instead of %s (friends and invites included)', octet_length(b::text), octet_length(a::text)));
  b := pg_temp.up(2, jsonb_build_object('cards', a #> '{cards,at}', 'notice', 3, 'unlocks', pg_temp.up(2) #> '{unlocks,h}', 'decks', pg_temp.up(2) #> '{decks,h}', 'progress', pg_temp.up(2) #> '{progress,at}')::text);
  raise notice 'ok  a small account, nothing changed: % bytes', octet_length(b::text);
  b := pg_temp.up(null, jsonb_build_object('cards', a #> '{cards,at}', 'notice', 3)::text); raise notice 'ok  a guest, nothing changed: % bytes', octet_length(b::text);
  perform pg_temp.t(pg_temp.up(2, have) #> '{unlocks,rows}' = pg_temp.up(2) #> '{unlocks,rows}', 'another account''s versions never match');

  update public.player_card_unlocks set level = level + 1 where profile_id = public.u(1) and card_id = 'card-0005';
  b := pg_temp.up(1, have); perform pg_temp.t(jsonb_array_length(b #> '{unlocks,rows}') = 902 and not (b -> 'decks' ? 'rows'), 'one card levelled elsewhere: the cards come, the decks do not');
  update public.player_decks set deleted_at = now() where profile_id = public.u(1) and name = 'Deck 3 of 1';
  perform pg_temp.t(jsonb_array_length(pg_temp.up(1, have) #> '{decks,rows}') = 25, 'a deck deleted elsewhere: the list comes, the delete marks with it');
  update public.player_progress set updated_at = now() where profile_id = public.u(1); perform pg_temp.t(pg_temp.up(1, have) -> 'progress' ? 'data', 'a save from another device: the save comes');
  update public.card_overrides set data = '{"attack": 9}', updated_at = now() where id = 'card-0100'; insert into public.card_overrides (id, data) values ('card-new', '{"attack": 1}');
  b := pg_temp.up(null, have) -> 'cards'; perform pg_temp.t((b ->> 'old')::int = 289 and jsonb_array_length(b -> 'rows') = 2, 'an admin''s edit and a new row: only those two (old 289 + 1 known = the 290 held)', b::text);
  delete from public.card_overrides where id = 'card-0050'; b := pg_temp.up(null, have) -> 'cards'; perform pg_temp.t((b ->> 'old')::int = 288, 'a cleared row shows in the count, so the device asks for all of them');

  -- p_want, and a broken p_have
  perform pg_temp.t((select array_agg(k order by k) from jsonb_object_keys(pg_temp.up(1, null, '{cards,notices}')) k) = array['cards','notices','now','v'], 'p_want: only the parts asked for');
  foreach w in array array['null', '[]', '"x"', '7', '{"cards":"soon","notice":"x","unlocks":7,"decks":{},"progress":[]}', '{"cards":"infinity","notice":99999999999999999999}'] loop
    b := pg_temp.up(1, w); perform pg_temp.t(jsonb_array_length(b #> '{unlocks,rows}') = 902 and b -> 'progress' ? 'data', 'a broken p_have is "I have nothing": ' || w); end loop;

  for r in select * from (values (1, 'the largest account, everything', null::text, null::text), (1, 'the largest account, versions match', 'have', null), (900, 'a usual account, everything', null, null), (null, 'a guest poll', 'have', '{cards,notices}')) v(n, what, h, want) loop
    b := pg_temp.up(r.n); have := jsonb_build_object('cards', b #> '{cards,at}', 'notice', 3, 'unlocks', b #> '{unlocks,h}', 'decks', b #> '{decks,h}', 'progress', b #> '{progress,at}')::text;
    t0 := clock_timestamp(); for n in 1 .. 40 loop perform pg_temp.up(r.n, case when r.h is null then null else have end, r.want); end loop; ms := round((extract(epoch from clock_timestamp() - t0) * 25)::numeric, 1);
    perform pg_temp.t(ms < 150, format('%s: %s ms a call here, 3,000 players in the tables', r.what, ms)); end loop;
end $$;
