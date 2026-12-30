-- LOCAL TEST ONLY, never the live project. OPT2 (2026-12-31): player_currencies with its row rules, grants and guards as read from the live project on 2026-12-31
-- (read-only). Fake ids only. Used by check_local.sh.
create role anon nologin; create role authenticated nologin; create role service_role nologin;
create schema auth; create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role; grant execute on function auth.uid() to anon, authenticated, service_role;
create table public.app_admins (user_id uuid primary key);
create function public.is_app_admin() returns boolean language sql stable security definer set search_path to '' as $f$ select exists(select 1 from public.app_admins where user_id = (select auth.uid())); $f$;
create function public.is_server_grant() returns boolean language sql stable set search_path to '' as $f$ select coalesce(current_setting('bramblewood.server_grant', true), '') = 'on'; $f$;
create table public.gain_budgets (user_key text not null, bucket text not null, window_start timestamptz not null, amount bigint not null default 0, primary key (user_key, bucket, window_start));
create function public.bump_gain_budget(p_key text, p_bucket text, p_max bigint, p_window interval, p_amount bigint) returns void language plpgsql security definer set search_path to '' as $f$
declare secs double precision := extract(epoch from p_window); w timestamptz := to_timestamp(floor(extract(epoch from now()) / secs) * secs); n bigint;
begin
  if coalesce(p_amount, 0) <= 0 or p_key is null then return; end if;
  insert into public.gain_budgets as b (user_key, bucket, window_start, amount) values (p_key, p_bucket, w, p_amount) on conflict (user_key, bucket, window_start) do update set amount = b.amount + excluded.amount returning amount into n;
  if n > p_max then raise exception 'hourly % limit reached', p_bucket using errcode = 'P0001'; end if;
end $f$;
create table public.player_currencies (profile_id uuid primary key, gold int not null default 200, gems int not null default 20, dust int not null default 60, metal int not null default 0, updated_at timestamptz not null default now(), raid_points int not null default 3, raid_points_updated_at timestamptz not null default now(), blossoms int not null default 0, raid_shards jsonb not null default '{}');
create function public.guard_currency_write() returns trigger language plpgsql security definer set search_path to '' as $f$
declare k text := new.profile_id::text;
begin
  if public.is_app_admin() or public.is_server_grant() then return new; end if;
  if new.gold - coalesce(old.gold, 0) > 2000 or new.gems - coalesce(old.gems, 0) > 200 or new.dust - coalesce(old.dust, 0) > 2000 or new.metal - coalesce(old.metal, 0) > 50 then
    raise exception 'currency change too large' using errcode = '22023'; end if;
  perform public.bump_gain_budget(k, 'gain_gold', 200000, interval '1 hour', greatest(0, coalesce(new.gold, 0) - coalesce(old.gold, 0)));
  return new;
end $f$;
create trigger guard_currency_write before update on public.player_currencies for each row execute function public.guard_currency_write();
alter table public.player_currencies enable row level security;
grant select, insert, update, delete on public.player_currencies to authenticated; grant select on public.player_currencies to anon; grant execute on function public.is_app_admin() to authenticated;
create policy "own currencies insert" on public.player_currencies for insert with check ((select auth.uid()) = profile_id);
create policy "own currencies read" on public.player_currencies for select using ((select auth.uid()) = profile_id);
create policy "own currencies write" on public.player_currencies for update using ((select auth.uid()) = profile_id);
create function public.u(n int) returns uuid language sql immutable as $$ select ('00000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid $$;
insert into auth.users select public.u(i) from generate_series(1, 4) i;
insert into public.player_currencies (profile_id, gold, raid_shards) values (public.u(1), 100, '{"goliath": 5}'), (public.u(2), 100, '{}');
