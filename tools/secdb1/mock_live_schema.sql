-- SECDB1 (2026-12-09): a LOCAL mock of the live schema parts supabase/proposed/secdb1-2026-12-09.sql touches (tables, policies, grants, default
-- privileges and function bodies read from the live project 2026-12-09, read-only). Fake ids only. Used by tools/secdb1/check_local.sh.
create role anon nologin; create role authenticated nologin; create role service_role nologin;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''), (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
create function auth.jwt() returns jsonb language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claim', true), ''), nullif(current_setting('request.jwt.claims', true), ''))::jsonb $$;
grant usage on schema auth to anon, authenticated, service_role;
grant execute on all functions in schema auth to anon, authenticated, service_role;
grant usage on schema public to anon, authenticated, service_role;
-- the live default privileges (pg_default_acl, role postgres, schema public)
alter default privileges for role postgres in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges for role postgres in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges for role postgres in schema public grant execute on functions to anon, authenticated, service_role;

create table public.app_admins (user_id uuid primary key);
alter table public.app_admins enable row level security;
create or replace function public.is_app_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.app_admins where user_id = (select auth.uid())); $$;
revoke all on function public.is_app_admin() from public, anon;
create or replace function public.is_server_grant() returns boolean language sql stable set search_path = '' as $$
  select coalesce(current_setting('bramblewood.server_grant', true), '') = 'on'; $$;
create table public.gain_budgets (user_key text, bucket text, window_start timestamptz, amount bigint, unique (user_key, bucket, window_start));
alter table public.gain_budgets enable row level security;
create or replace function public.bump_gain_budget(p_key text, p_bucket text, p_max bigint, p_window interval, p_amount bigint)
returns void language plpgsql security definer set search_path = '' as $function$
declare
  secs double precision := extract(epoch from p_window);
  w timestamptz := to_timestamp(floor(extract(epoch from now()) / secs) * secs);
  n bigint;
begin
  if coalesce(p_amount, 0) <= 0 or p_key is null then return; end if;
  insert into public.gain_budgets as b (user_key, bucket, window_start, amount) values (p_key, p_bucket, w, p_amount)
    on conflict (user_key, bucket, window_start) do update set amount = b.amount + excluded.amount
    returning amount into n;
  if n > p_max then
    raise exception 'hourly % limit reached', p_bucket using errcode = 'P0001';
  end if;
end $function$;
revoke all on function public.bump_gain_budget(text, text, bigint, interval, bigint) from public, anon, authenticated;

-- profiles (live columns, policies, tier 1 grants)
create or replace function public.gen_friend_code() returns text language sql as $$ select substr(md5(random()::text), 1, 8) $$;
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Woodland Warrior', created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  rating numeric not null default 1500, friend_code text default public.gen_friend_code(), last_seen_at timestamptz);
alter table public.profiles enable row level security;
create policy "leaderboard read" on public.profiles for select using (true);
create policy "own profile insert" on public.profiles for insert with check ((select auth.uid()) = id);
create policy "own profile write" on public.profiles for update using ((select auth.uid()) = id);
revoke update on public.profiles from authenticated;
grant update (display_name, last_seen_at, updated_at) on public.profiles to authenticated;

-- card unlocks
create or replace function public.card_copies_ok(c jsonb) returns boolean language sql immutable set search_path = '' as $function$
  select c is null or (
    jsonb_typeof(c) = 'array' and jsonb_array_length(c) <= 200 and coalesce((
      select bool_and(jsonb_typeof(e) = 'object'
                      and length(coalesce(e->>'u', '')) <= 40
                      and case when coalesce(e->>'l', '') ~ '^[0-9]{1,2}$' then (e->>'l')::int <= 25 else false end)
      from jsonb_array_elements(c) e), true))
$function$;
create table public.player_card_unlocks (
  profile_id uuid not null references public.profiles(id) on delete cascade, card_id text not null, level integer not null default 0,
  unlocked_at timestamptz not null default now(), copies jsonb, primary key (profile_id, card_id),
  constraint player_card_unlocks_copies_ok check (public.card_copies_ok(copies)));
alter table public.player_card_unlocks enable row level security;
create policy "own unlocks write" on public.player_card_unlocks for all using ((select auth.uid()) = profile_id) with check ((select auth.uid()) = profile_id);

-- raid
create table public.raid_instance_members (raid_id text, cycle int, owner_id uuid, instance int, primary key (raid_id, cycle, owner_id));
create table public.guild_members (profile_id uuid primary key, guild_id uuid);
create table public.guild_seed_earnings (profile_id uuid, cycle int, seeds int, primary key (profile_id, cycle));
create table public.guild_seeds (guild_id uuid primary key, seeds int, earned_total int, updated_at timestamptz);
create table public.raid_week_attempts (
  id uuid primary key default gen_random_uuid(), boss_id text not null check (char_length(boss_id) <= 120), cycle integer not null,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade, display_name text check (char_length(display_name) <= 40),
  avatar jsonb, deck jsonb not null check (pg_column_size(deck) < 8000), damage integer not null check (damage >= 0 and damage <= 10000),
  won boolean not null default false, fought_at timestamptz not null default now());
create index raid_week_attempts_boss_cycle on public.raid_week_attempts (boss_id, cycle, fought_at);
alter table public.raid_week_attempts enable row level security;
create policy "insert own raid attempt" on public.raid_week_attempts for insert to authenticated with check ((owner_id = (select auth.uid()))
  and cycle >= floor(extract(epoch from now()) / 604800)::int - 1 and cycle <= floor(extract(epoch from now()) / 604800)::int);
create policy "raid attempts readable by everyone" on public.raid_week_attempts for select to anon, authenticated using (true);
create or replace function public.check_raid_attempt_instance() returns trigger language plpgsql security definer set search_path = '' as $function$
declare v_raid text; v_rest text; v_num text; v_inst integer := 1; v_mine integer;
begin
  if position(':' in new.boss_id) = 0 then return new; end if;
  if public.is_app_admin() then return new; end if;
  v_raid := split_part(new.boss_id, ':', 1);
  v_rest := substr(new.boss_id, char_length(v_raid) + 2);
  v_num  := substring(v_rest from '@([0-9]{1,5})$');
  if v_num is not null then v_inst := v_num::int; end if;
  select m.instance into v_mine from public.raid_instance_members m where m.raid_id = v_raid and m.cycle = new.cycle and m.owner_id = new.owner_id;
  if coalesce(v_mine, 1) <> v_inst then raise exception 'not your raid instance' using errcode = '42501'; end if;
  return new;
end; $function$;
create trigger check_raid_attempt_instance before insert on public.raid_week_attempts for each row execute function public.check_raid_attempt_instance();
create or replace function public.credit_guild_seeds() returns trigger language plpgsql security definer set search_path = '' as $function$
declare v_guild uuid; v_week integer := floor(extract(epoch from now()) / 604800)::int;
  v_want integer := floor(greatest(0, least(coalesce(new.damage, 0), 10000)) / 500)::int; v_had integer; v_got integer;
begin
  if v_want <= 0 or new.deck is null or new.deck = '{}'::jsonb then return new; end if;
  begin
    select m.guild_id into v_guild from public.guild_members m where m.profile_id = new.owner_id;
    if v_guild is null then return new; end if;
    insert into public.guild_seed_earnings as e (profile_id, cycle, seeds) values (new.owner_id, v_week, 0) on conflict (profile_id, cycle) do nothing;
    select e.seeds into v_had from public.guild_seed_earnings e where e.profile_id = new.owner_id and e.cycle = v_week for update;
    v_got := least(v_want, 250 - coalesce(v_had, 0));
    if v_got <= 0 then return new; end if;
    update public.guild_seed_earnings set seeds = seeds + v_got where profile_id = new.owner_id and cycle = v_week;
    insert into public.guild_seeds as s (guild_id, seeds, earned_total, updated_at) values (v_guild, v_got, v_got, now())
      on conflict (guild_id) do update set seeds = s.seeds + excluded.seeds, earned_total = s.earned_total + excluded.earned_total, updated_at = now();
  exception when others then return new;
  end;
  return new;
end; $function$;
create trigger credit_guild_seeds after insert on public.raid_week_attempts for each row execute function public.credit_guild_seeds();
revoke all on function public.check_raid_attempt_instance() from public, anon, authenticated;
revoke all on function public.credit_guild_seeds() from public, anon, authenticated;
create or replace function public.decrement_raid_boss_hp(p_boss_id text, p_amount integer) returns integer language plpgsql security definer set search_path = '' as $$
begin return 1; end $$;
revoke all on function public.decrement_raid_boss_hp(text, integer) from public, anon;

-- live PvP (live columns and bodies)
create table public.live_queue (profile_id uuid primary key references public.profiles(id), rating numeric, deck_counts jsonb, character_id text, leader_id text, queued_at timestamptz default now());
create table public.live_matches (
  id uuid primary key default gen_random_uuid(), player1_id uuid references public.profiles(id), player2_id uuid references public.profiles(id),
  player1_rating numeric, player2_rating numeric, player1_deck jsonb, player2_deck jsonb, player1_character text, player2_character text,
  player1_leader text, player2_leader text, host_id uuid references public.profiles(id), status text default 'active' check (status in ('active', 'done', 'abandoned')),
  winner_id uuid references public.profiles(id), created_at timestamptz default now(), ended_at timestamptz, ranked boolean default true, settings jsonb default '{}'::jsonb);
alter table public.live_matches enable row level security;
create policy "live matches read participant" on public.live_matches for select using (((select auth.uid()) = player1_id) or ((select auth.uid()) = player2_id));
create or replace function public.report_live_match_result(p_match_id uuid, p_winner_id uuid, p_player1_new_rating numeric, p_player2_new_rating numeric)
returns void language plpgsql security definer set search_path to 'public' as $function$
declare m public.live_matches; r1 numeric; r2 numeric; n1 numeric; n2 numeric; k constant numeric := 24;
begin
  select * into m from public.live_matches where id = p_match_id for update;
  if not found then raise exception 'match not found'; end if;
  if m.host_id <> auth.uid() then raise exception 'only the match host can report its result'; end if;
  if m.status <> 'active' then return; end if;
  if p_winner_id is not null and p_winner_id <> m.player1_id and p_winner_id <> m.player2_id then raise exception 'winner must be one of the two match players'; end if;
  if not m.ranked then update public.live_matches set status = 'done', winner_id = p_winner_id, ended_at = now() where id = p_match_id; return; end if;
  select coalesce(rating, 1500) into r1 from public.profiles where id = m.player1_id;
  select coalesce(rating, 1500) into r2 from public.profiles where id = m.player2_id;
  r1 := coalesce(r1, 1500); r2 := coalesce(r2, 1500);
  n1 := least(r1 + k, greatest(r1 - k, coalesce(p_player1_new_rating, r1)));
  n2 := least(r2 + k, greatest(r2 - k, coalesce(p_player2_new_rating, r2)));
  if p_winner_id = m.player1_id then n1 := greatest(n1, r1); n2 := least(n2, r2); else n2 := greatest(n2, r2); n1 := least(n1, r1); end if;
  update public.live_matches set status = 'done', winner_id = p_winner_id, ended_at = now() where id = p_match_id;
  update public.profiles set rating = n1, updated_at = now() where id = m.player1_id;
  update public.profiles set rating = n2, updated_at = now() where id = m.player2_id;
end; $function$;
create or replace function public.abandon_live_match(p_match_id uuid) returns void language plpgsql security definer set search_path to 'public' as $function$
declare m public.live_matches;
begin
  select * into m from public.live_matches where id = p_match_id for update;
  if not found or m.status <> 'active' then return; end if;
  if auth.uid() <> m.player1_id and auth.uid() <> m.player2_id then raise exception 'not a participant in this match'; end if;
  update public.live_matches set status = 'abandoned', ended_at = now() where id = p_match_id;
end; $function$;
create or replace function public.find_ranked_match(p_rating numeric, p_deck jsonb, p_character text, p_leader text) returns live_matches
language plpgsql security definer set search_path to 'public' as $function$
declare me uuid := auth.uid(); existing public.live_matches;
begin
  select * into existing from public.live_matches where status = 'active' and (player1_id = me or player2_id = me) order by created_at desc limit 1;
  if found then return existing; end if;
  return null;
end; $function$;
revoke all on function public.report_live_match_result(uuid, uuid, numeric, numeric) from public, anon;
revoke all on function public.abandon_live_match(uuid) from public, anon;
revoke all on function public.find_ranked_match(numeric, jsonb, text, text) from public, anon;

-- backups
create table public.card_overrides (id text primary key, data jsonb, deleted boolean, deleted_snapshot jsonb, updated_at timestamptz, updated_by uuid);
create table public.player_progress_backup (id bigserial primary key, profile_id uuid, data jsonb, backed_up_at timestamptz default now());
alter table public.player_progress_backup enable row level security;
do $$ declare t record; begin
  for t in select * from (values ('card_overrides_backup_20261019', 74), ('card_overrides_backup_20261021', 18), ('card_overrides_backup_20261106', 68),
      ('card_overrides_backup_20261119', 267), ('card_overrides_backup_20261201_maporder1a', 89), ('card_overrides_backup_fold9_20261206', 25),
      ('card_overrides_backup_fold9b_20261206', 10 /* deliberately off by one: must be kept */)) v(tbl, n) loop
    execute format('create table public.%I as select (''c'' || g) as id, ''{}''::jsonb as data, false as deleted, null::jsonb as deleted_snapshot, now() as updated_at, null::uuid as updated_by from generate_series(1, %s) g', t.tbl, t.n);
    execute format('alter table public.%I enable row level security', t.tbl);
    execute format('revoke all on public.%I from anon, authenticated', t.tbl);
  end loop; end $$;

-- people: an admin, a player with cards, two without
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b'), ('00000000-0000-0000-0000-00000000000c'), ('00000000-0000-0000-0000-00000000000d');
insert into public.app_admins values ('00000000-0000-0000-0000-00000000000a');
insert into public.profiles (id, rating) values ('00000000-0000-0000-0000-00000000000a', 1500), ('00000000-0000-0000-0000-00000000000b', 1542),
  ('00000000-0000-0000-0000-00000000000c', 1500), ('00000000-0000-0000-0000-00000000000d', 1500);
insert into public.player_card_unlocks (profile_id, card_id, level, unlocked_at)
  select '00000000-0000-0000-0000-00000000000b', 'card-' || g, 1, now() - interval '30 days' from generate_series(1, 5) g;
insert into public.player_card_unlocks (profile_id, card_id, level, unlocked_at) values ('00000000-0000-0000-0000-00000000000a', 'card-1', 10, now() - interval '30 days');
