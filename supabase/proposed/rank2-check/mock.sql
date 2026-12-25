-- LOCAL TEST ONLY, never the live project. RANK2 (2026-12-25): the live parts 20261225_rank2.sql touches (columns, live_match_settle's writes, budget
-- and flag helpers, Supabase's default grants), as read from the live project 2026-12-25 (read-only). Fake ids only. Used by check_local.sh.
create role anon nologin; create role authenticated nologin; create role service_role nologin;
create schema auth; create table auth.users (id uuid primary key);
create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt() ->> 'sub')::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role; grant execute on all functions in schema auth to anon, authenticated, service_role;
alter default privileges for role postgres in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges for role postgres in schema public grant execute on functions to anon, authenticated, service_role;
create table public.gain_budgets (user_key text not null, bucket text not null, window_start timestamptz not null, amount bigint not null default 0, primary key (user_key, bucket, window_start));
create function public.bump_gain_budget(p_key text, p_bucket text, p_max bigint, p_window interval, p_amount bigint) returns void language plpgsql security definer set search_path = '' as $f$
declare secs double precision := extract(epoch from p_window); w timestamptz := to_timestamp(floor(extract(epoch from now()) / secs) * secs); n bigint;
begin
  insert into public.gain_budgets as b (user_key, bucket, window_start, amount) values (p_key, p_bucket, w, p_amount)
    on conflict (user_key, bucket, window_start) do update set amount = b.amount + excluded.amount returning amount into n;
  if n > p_max then raise exception 'hourly % limit reached', p_bucket using errcode = 'P0001'; end if;
end $f$;
create table public.cheat_flags (user_id uuid, kind text, detail jsonb);
create function public.cheat2_server_flag(p_user uuid, p_kind text, p_detail jsonb) returns void language sql security definer set search_path = '' as $f$ insert into public.cheat_flags values (p_user, p_kind, p_detail) $f$;
create table public.profiles (id uuid primary key references auth.users(id) on delete cascade, display_name text not null default 'Woodland Warrior', rating numeric not null default 1500, updated_at timestamptz not null default now());
create table public.ghost_decks (owner_id uuid not null, mode text not null, stage int not null default 0);
create table public.live_matches (id uuid primary key default gen_random_uuid(), player1_id uuid not null, player2_id uuid not null, ranked boolean not null default true, status text not null default 'active', winner_id uuid);
insert into auth.users select ('00000000-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid from generate_series(1, 70) i;
insert into public.profiles (id, display_name) select id, 'Player ' || right(id::text, 2) from auth.users;
insert into public.ghost_decks values ('00000000-0000-0000-0000-000000000002', 'pvp', 0);
create function public.as_user(n int, anon boolean default false) returns void language sql as $f$
  select set_config('request.jwt.claims', jsonb_build_object('sub', '00000000-0000-0000-0000-' || lpad(n::text, 12, '0'), 'is_anonymous', anon)::text, false) $f$;
grant execute on function public.as_user(int, boolean) to authenticated, anon;
