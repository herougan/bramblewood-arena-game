-- LOCAL TEST ONLY. Each line prints "ok  ..." or "BAD ...". The function runs as the player's own role, row rules on.
create or replace function pg_temp.t(ok boolean, what text, got text default '') returns void language plpgsql as $$ begin raise notice '% % %', case when ok then 'ok ' else 'BAD' end, what, case when ok then '' else left(got, 300) end; end $$;
create or replace function pg_temp.go(n int, q text) returns text language plpgsql as $$ declare r text; begin
  perform set_config('request.jwt.claims', case when n is null then '' else jsonb_build_object('sub', public.u(n))::text end, true);
  execute format('set local role %I', case when n is null then 'anon' else 'authenticated' end); begin execute q into r; exception when others then r := 'ERR ' || sqlerrm; end; reset role; return r; end $$;
create or replace function pg_temp.ch(n int, op text, delta text, epoch int default 0) returns text language sql as $$ select pg_temp.go(n, format('select public.wallet_change_v1(%L, %L, %s)::text', op, delta, epoch)) $$;
create or replace function pg_temp.g(n int) returns int language sql as $$ select gold from public.player_currencies where profile_id = public.u(n) $$;
do $$
declare a text := 'aaaaaaaa-0000-4000-8000-00000000000'; r text; t0 timestamptz;
begin
  perform pg_temp.t((select not prosecdef and proconfig = '{"search_path=\"\""}' and not has_function_privilege('anon', oid, 'execute') and has_function_privilege('authenticated', oid, 'execute') from pg_proc where oid = 'public.wallet_change_v1(uuid, jsonb, integer)'::regprocedure), 'runs as the caller, fixed search_path, signed-in players only');
  perform pg_temp.t((select relrowsecurity from pg_class where oid = 'public.wallet_ops'::regclass) and not has_table_privilege('anon', 'public.wallet_ops', 'select') and not has_table_privilege('authenticated', 'public.wallet_ops', 'update'), 'wallet_ops: row rules on, nothing for guests, no update');
  -- the review's story: A wins 40, the answer is lost; B wins 5; A sends its change again
  perform pg_temp.ch(1, a || '1', '{"gold": 40}'); perform pg_temp.ch(1, a || '2', '{"gold": 5}'); r := pg_temp.ch(1, a || '1', '{"gold": 40}');
  perform pg_temp.t(pg_temp.g(1) = 145 and (r::jsonb ->> 'counted')::boolean = false and (r::jsonb ->> 'gold')::int = 145, 'a change sent twice counts once, and the answer carries the wallet as it is: 145', r);
  -- two devices, both without a connection, come back
  perform pg_temp.ch(1, a || '3', '{"gold": 50, "raid_shards": {"goliath": 4}}'); perform pg_temp.ch(1, a || '4', '{"gold": 10, "gems": 1, "raid_shards": {"goliath": 2, "hydra": 3}}');
  perform pg_temp.t(pg_temp.g(1) = 205 and (select raid_shards = '{"goliath": 11, "hydra": 3}' and gems = 21 from public.player_currencies where profile_id = public.u(1)), 'two devices offline at once: both gains count, trophy shards too', (select raid_shards::text from public.player_currencies where profile_id = public.u(1)));
  perform pg_temp.ch(1, a || '5', '{"gold": -200}'); perform pg_temp.ch(1, a || '6', '{"gold": -200}'); perform pg_temp.t(pg_temp.g(1) = 0, 'the same Leaves spent on two devices: down to 0, never below', pg_temp.g(1)::text);
  -- the guards
  r := pg_temp.ch(1, a || '7', '{"gold": 5000}'); perform pg_temp.t(r like 'ERR currency change too large%' and pg_temp.g(1) = 0 and not exists (select 1 from public.wallet_ops where op = (a || '7')::uuid), 'more than one write may carry: refused whole, its number not used up', r);
  for i in 1 .. 101 loop r := pg_temp.ch(1, gen_random_uuid()::text, '{"gold": 2000}'); end loop; perform pg_temp.t(r like 'ERR hourly gain_gold limit%' and pg_temp.g(1) between 190000 and 200000, 'the hourly budget holds as today', r || ' ' || pg_temp.g(1));
  -- a reset
  update public.player_currencies set gold = 200, wallet_epoch = 1 where profile_id = public.u(1); r := pg_temp.ch(1, a || '8', '{"gold": 900}', 0);
  perform pg_temp.t(pg_temp.g(1) = 200 and (r::jsonb ->> 'counted')::boolean = false and (r::jsonb ->> 'wallet_epoch')::int = 1, 'a change from before a full reset no longer counts; the answer says which wallet it is', r);
  -- whose wallet
  perform pg_temp.t(pg_temp.g(2) = 100 and not exists (select 1 from public.wallet_ops where profile_id <> public.u(1)), 'nobody else''s wallet moved');
  perform pg_temp.ch(2, a || '1', '{"gold": 7}'); perform pg_temp.t(pg_temp.g(2) = 107, 'the same number of another player is another change');
  perform pg_temp.t(pg_temp.go(2, 'select count(*)::text from public.wallet_ops') = '1' and pg_temp.go(2, format('insert into public.wallet_ops (profile_id, op) values (%L, %L) returning op::text', public.u(1), a || '9')) like 'ERR%', 'a player sees and writes only own numbers');
  perform pg_temp.t(pg_temp.ch(null, a || '9', '{"gold": 5}') like 'ERR permission denied%', 'a guest cannot call it'); perform pg_temp.t(pg_temp.ch(3, a || '9', '{"gold": 5}') like 'ERR no wallet yet%', 'no wallet yet: refused, the first save makes it');
  perform pg_temp.t(pg_temp.ch(2, a || '9', '[1]') not like 'ERR%' and pg_temp.ch(2, gen_random_uuid()::text, '{"gold": "x"}') like 'ERR%' and pg_temp.g(2) = 107, 'a broken change moves nothing');
  insert into public.wallet_ops values (public.u(2), gen_random_uuid(), now() - interval '91 days'); perform pg_temp.ch(2, gen_random_uuid()::text, '{"gold": 1}'); perform pg_temp.t(not exists (select 1 from public.wallet_ops where at < now() - interval '90 days'), 'numbers older than 90 days go');
  t0 := clock_timestamp(); for i in 1 .. 200 loop perform pg_temp.ch(2, gen_random_uuid()::text, '{"gold": 1}'); end loop; r := round((extract(epoch from clock_timestamp() - t0) * 5)::numeric, 2)::text; perform pg_temp.t(r::numeric < 20, r || ' ms a change here');
end $$;
