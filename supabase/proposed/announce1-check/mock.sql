-- LOCAL TEST ONLY, never the live project. ANNOUNCE1 (2026-12-24, review fixes ANNOUNCE1B): a mock of the live parts
-- supabase/proposed/20261224_announce1.sql touches, as read from the live project 2026-12-24 (read-only). Fake ids only. Used by check_local.sh.
-- The first part is SECREV3's mock (supabase/proposed/secrev3-2026-12-16-check/mock.sql, lines 4-88: roles, auth, admins, budgets, profiles, cards).
create role anon nologin; create role authenticated nologin; create role service_role nologin;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid $$;
create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
grant usage on schema auth to anon, authenticated, service_role;
grant execute on all functions in schema auth to anon, authenticated, service_role;
grant usage on schema public to anon, authenticated, service_role;
alter default privileges for role postgres in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges for role postgres in schema public grant execute on functions to anon, authenticated, service_role;

create table public.app_admins (user_id uuid primary key); alter table public.app_admins enable row level security;
create function public.is_app_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.app_admins where user_id = (select auth.uid())); $$;
create function public.is_server_grant() returns boolean language sql stable set search_path = '' as $$
  select coalesce(current_setting('bramblewood.server_grant', true), '') = 'on'; $$;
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
create function public.cheat2_server_flag(p_who uuid, p_kind text, p_info jsonb) returns void language sql as $$ select $$;

create table public.profiles (id uuid primary key references auth.users(id), display_name text not null default 'Woodland Warrior',
  rating numeric not null default 1500, updated_at timestamptz not null default now());
alter table public.profiles enable row level security;
create policy "leaderboard read" on public.profiles for select using (true);

-- ---- cards
create function public.card_copies_ok(c jsonb) returns boolean language sql immutable set search_path = '' as $function$
  select c is null or (
    jsonb_typeof(c) = 'array' and jsonb_array_length(c) <= 200 and coalesce((
      select bool_and(jsonb_typeof(e) = 'object'
                      and length(coalesce(e->>'u', '')) <= 40
                      and case when coalesce(e->>'l', '') ~ '^[0-9]{1,2}$' then (e->>'l')::int <= 25 else false end)
      from jsonb_array_elements(c) e), true))
$function$;
create table public.player_card_unlocks (profile_id uuid not null references public.profiles(id) on delete cascade, card_id text not null,
  level integer not null default 0, unlocked_at timestamptz not null default now(), copies jsonb,
  primary key (profile_id, card_id), constraint player_card_unlocks_copies_ok check (public.card_copies_ok(copies)));
alter table public.player_card_unlocks enable row level security;
create policy "own unlocks write" on public.player_card_unlocks for all using ((select auth.uid()) = profile_id) with check ((select auth.uid()) = profile_id);
create function public.guard_card_unlock_write() returns trigger language plpgsql security definer set search_path = '' as $function$
declare
  k text := new.profile_id::text;
begin
  if (select auth.uid()) is null or public.is_app_admin() or public.is_server_grant() then return new; end if;
  if tg_op = 'UPDATE' then
    if new.profile_id <> old.profile_id or new.card_id <> old.card_id then
      raise exception 'a card row keeps its card and owner' using errcode = '42501';
    end if;
    new.unlocked_at := old.unlocked_at;
    perform public.bump_gain_budget(k, 'card_levels_day', 300, interval '1 day', greatest(0, coalesce(new.level, 0) - coalesce(old.level, 0)));
    return new;
  end if;
  if exists (select 1 from public.player_card_unlocks u where u.profile_id = new.profile_id and u.card_id = new.card_id) then
    return new;
  end if;
  new.unlocked_at := now();
  if not exists (select 1 from public.player_card_unlocks u where u.profile_id = new.profile_id and u.unlocked_at < now()) then
    perform public.bump_gain_budget(k, 'cards_first_sync', 1500, interval '100 years', 1);
    perform public.bump_gain_budget(k, 'card_levels_first_sync', 3000, interval '100 years', greatest(0, coalesce(new.level, 0) - 1));
    return new;
  end if;
  perform public.bump_gain_budget(k, 'cards_new_day', 300, interval '1 day', 1);
  perform public.bump_gain_budget(k, 'card_levels_day', 300, interval '1 day', greatest(0, coalesce(new.level, 0) - 1));
  return new;
end $function$;
create trigger guard_card_unlock_write before insert or update on public.player_card_unlocks for each row execute function public.guard_card_unlock_write();
-- ANNOUNCE1 additions (live shapes read 2026-12-24)
create function public.cheat2_count(p_key text, p_bucket text, p_window interval, p_amount bigint) returns bigint language plpgsql security definer set search_path = '' as $function$
declare
  secs double precision := extract(epoch from p_window);
  w timestamptz := to_timestamp(floor(extract(epoch from now()) / secs) * secs);
  n bigint;
begin
  insert into public.gain_budgets as b (user_key, bucket, window_start, amount) values (p_key, p_bucket, w, greatest(coalesce(p_amount, 0), 0))
    on conflict (user_key, bucket, window_start) do update set amount = b.amount + excluded.amount
    returning amount into n;
  return n;
end $function$;
create policy "own profile write" on public.profiles for update using ((select auth.uid()) = id);
create table public.player_progress (profile_id uuid primary key default auth.uid() references public.profiles(id) on delete cascade, data jsonb not null default '{}', updated_at timestamptz not null default now());
alter table public.player_progress enable row level security;
create policy "read own progress" on public.player_progress for select to authenticated using (profile_id = (select auth.uid()));
create table public.friendships (id uuid primary key default gen_random_uuid(), requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade, status text not null default 'pending' check (status in ('pending','accepted','blocked')),
  created_at timestamptz not null default now(), responded_at timestamptz, check (requester_id <> addressee_id));
create unique index friendships_pair_key on public.friendships (least(requester_id, addressee_id), greatest(requester_id, addressee_id));
alter table public.friendships enable row level security;
create policy "friendships visible to participants" on public.friendships for select to authenticated using ((requester_id = (select auth.uid())) or ((addressee_id = (select auth.uid())) and (status <> 'blocked')));
-- Anti-cheat tier 1 (supabase/migrations/20261008_anticheat_tier1.sql:7-8, live 2026-12-24): players keep table SELECT on profiles, UPDATE only on
-- display_name / last_seen_at / updated_at, INSERT only on id / display_name / last_seen_at / updated_at; anon reads only.
alter table public.profiles add column created_at timestamptz not null default now(), add column last_seen_at timestamptz;
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (display_name, last_seen_at, updated_at) on public.profiles to authenticated;
grant insert (id, display_name, last_seen_at, updated_at) on public.profiles to authenticated;
create policy "own profile insert" on public.profiles for insert with check ((select auth.uid()) = id);
-- cheat_flags (CHEAT2): flags from the client's integrity checks and from server triggers
create table public.cheat_flags (id bigint generated always as identity primary key, user_id uuid not null, source text not null default 'client',
  kind text not null, detail jsonb not null default '{}', build text, client_at text, created_at timestamptz not null default now());
create index cheat_flags_user_created on public.cheat_flags (user_id, created_at desc);
alter table public.cheat_flags enable row level security;
