-- SECREV2 (2026-12-16): a LOCAL mock of the live parts supabase/proposed/secrev2-2026-12-16.sql touches (columns, RLS, policies, grants and
-- function bodies as read from the live project 2026-12-16, read-only). Fake ids only. Used by tools/secrev2/check_local.sh.
create role anon nologin; create role authenticated nologin; create role service_role nologin;
create schema auth; create schema realtime;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid $$;
create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
create function realtime.topic() returns text language sql stable as $$ select nullif(current_setting('realtime.topic', true), '') $$;
create table realtime.messages (id bigserial primary key, topic text not null, extension text, payload jsonb, event text, private boolean default true);
alter table realtime.messages enable row level security;
grant usage on schema auth, realtime to anon, authenticated, service_role;
grant execute on all functions in schema auth, realtime to anon, authenticated, service_role;
grant select, insert on realtime.messages to authenticated; grant usage on sequence realtime.messages_id_seq to authenticated;
grant usage on schema public to anon, authenticated, service_role;
alter default privileges for role postgres in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges for role postgres in schema public grant all on sequences to anon, authenticated, service_role;

create table public.app_admins (user_id uuid primary key); alter table public.app_admins enable row level security;
create function public.is_app_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.app_admins where user_id = (select auth.uid())); $$;
create table public.gain_budgets (user_key text not null, bucket text not null, window_start timestamptz not null, amount bigint not null default 0,
  primary key (user_key, bucket, window_start));
alter table public.gain_budgets enable row level security; revoke all on public.gain_budgets from anon, authenticated;
create function public.bump_gain_budget(p_key text, p_bucket text, p_max bigint, p_window interval, p_amount bigint)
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

create table public.profiles (id uuid primary key references auth.users(id), display_name text not null default 'Woodland Warrior',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), rating numeric not null default 1500,
  friend_code text, last_seen_at timestamptz);
alter table public.profiles enable row level security;
create policy "leaderboard read" on public.profiles for select using (true);
create policy "own profile insert" on public.profiles for insert with check ((select auth.uid()) = id);
create policy "own profile write" on public.profiles for update using ((select auth.uid()) = id);
revoke insert, update on public.profiles from authenticated;
grant insert (id, display_name, updated_at, last_seen_at) on public.profiles to authenticated;
grant update (display_name, last_seen_at, updated_at) on public.profiles to authenticated;

create table public.feedback (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
  user_id uuid default auth.uid(), name text check (name is null or char_length(name) <= 80), category text, text text not null
  check (char_length(text) >= 1 and char_length(text) <= 4000), context jsonb not null default '{}'::jsonb check (pg_column_size(context) <= 8192));
alter table public.feedback enable row level security;
create policy "anyone can send feedback" on public.feedback for insert to anon, authenticated with check ((user_id is null) or (user_id = (select auth.uid())));
create policy "admins read feedback" on public.feedback for select to authenticated using ((select public.is_app_admin()));

create table public.match_history (id uuid primary key default gen_random_uuid(), profile_id uuid not null, mode text not null,
  opponent_label text not null default 'Opponent', result text not null, rounds int, log jsonb not null default '[]'::jsonb, played_at timestamptz not null default now());
alter table public.match_history enable row level security;
create policy "match history insert own" on public.match_history for insert with check ((select auth.uid()) = profile_id);
create policy "match history read own" on public.match_history for select using ((select auth.uid()) = profile_id);

create table public.player_progress_refused (id bigserial primary key, profile_id uuid not null, data jsonb, updated_at timestamptz,
  refused_at timestamptz not null default now(), old_score int, new_score int);
alter table public.player_progress_refused enable row level security; revoke all on public.player_progress_refused from anon, authenticated;

create table public.player_decks (id text primary key, profile_id uuid not null, name text check (char_length(name) <= 60), counts jsonb not null
  check (jsonb_typeof(counts) = 'object'), looks jsonb, character_id text, leader_id text, created_at timestamptz default now(),
  updated_at timestamptz default now(), deleted_at timestamptz);
alter table public.player_decks enable row level security;
create policy "own decks write" on public.player_decks for all using ((select auth.uid()) = profile_id) with check ((select auth.uid()) = profile_id);

create table public.raid_attempts (id uuid primary key default gen_random_uuid(), boss_id text, profile_id uuid, placeholder_deck_id uuid,
  deck_snapshot jsonb, damage_dealt int, result text, reward jsonb, rounds int, fought_at timestamptz default now());
alter table public.raid_attempts enable row level security;
create policy "own raid attempts insert" on public.raid_attempts for insert with check ((profile_id is not null) and ((select auth.uid()) = profile_id));

create table public.live_queue (profile_id uuid primary key, rating numeric not null default 1500, deck_counts jsonb not null default '{}'::jsonb,
  character_id text, leader_id text, queued_at timestamptz not null default now());
alter table public.live_queue enable row level security;
create table public.live_matches (id uuid primary key default gen_random_uuid(), player1_id uuid, player2_id uuid, status text default 'active');
alter table public.live_matches enable row level security;
create policy "live matches read participant" on public.live_matches for select using (((select auth.uid()) = player1_id) or ((select auth.uid()) = player2_id));

create table public.guilds (id uuid primary key default gen_random_uuid(), name text check (char_length(name) between 3 and 24), tag text,
  icon text, created_by uuid, created_at timestamptz default now());
alter table public.guilds enable row level security;
create policy "guilds create" on public.guilds for insert with check ((select auth.uid()) = created_by);
create policy "guilds read" on public.guilds for select using (true);

create table public.friendships (id uuid primary key default gen_random_uuid(), requester_id uuid, addressee_id uuid, status text default 'pending');
alter table public.friendships enable row level security;
create policy "friendships visible to participants" on public.friendships for select to authenticated
  using ((requester_id = (select auth.uid())) or ((addressee_id = (select auth.uid())) and (status <> 'blocked')));

create table public.card_overrides (id text primary key, data jsonb, deleted boolean default false, deleted_snapshot jsonb,
  updated_at timestamptz default now(), updated_by uuid);
alter table public.card_overrides enable row level security;
create policy "anyone can read card overrides" on public.card_overrides for select to anon, authenticated using (true);
create policy "admins insert card overrides" on public.card_overrides for insert to authenticated with check ((select public.is_app_admin()));
create policy "admins update card overrides" on public.card_overrides for update to authenticated using ((select public.is_app_admin())) with check ((select public.is_app_admin()));

-- the other tables S3 names: stand-ins (RLS on, the default grants), their columns are not touched
do $$ declare t text; begin
  foreach t in array array['player_currencies','player_card_unlocks','player_progress','raid_week_attempts','ghost_decks','guild_members','reward_rules',
    'world_events','market_listings','match_invites','placeholder_decks','raid_bosses','raid_hit_log','fight_sessions','coop_rooms'] loop
    execute format('create table public.%I (id int primary key)', t); execute format('alter table public.%I enable row level security', t);
  end loop; end $$;

-- fake people: 1 admin, 2 players (friends), 3 a stranger
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002'), ('00000000-0000-0000-0000-000000000003');
insert into public.app_admins values ('00000000-0000-0000-0000-00000000000a');
insert into public.profiles (id, display_name) select id, 'Player ' || right(id::text, 1) from auth.users;
insert into public.friendships (requester_id, addressee_id, status) values ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'accepted');
insert into public.live_matches (id, player1_id, player2_id) values ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002');
insert into public.card_overrides (id, data, updated_by) values ('otter-kit', '{"attack": 2}', '00000000-0000-0000-0000-00000000000a');
