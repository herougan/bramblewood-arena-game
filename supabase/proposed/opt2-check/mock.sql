-- LOCAL TEST ONLY, never the live project. OPT2 (2026-12-30): the ten tables start_up_v1 reads, with their columns, row rules, grants and
-- indexes as read from the live project on 2026-12-30 (read-only). Fake ids and texts only. Used by check_local.sh.
create role anon nologin; create role authenticated nologin; create role service_role nologin;
create schema auth; create table auth.users (id uuid primary key);
create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt() ->> 'sub')::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role; grant execute on all functions in schema auth to anon, authenticated, service_role;
alter default privileges for role postgres in schema public grant execute on functions to anon, authenticated, service_role;
create table public.app_admins (user_id uuid primary key, created_at timestamptz not null default now());
create table public.profiles (id uuid primary key, display_name text not null default 'Woodland Warrior', created_at timestamptz not null default now(), updated_at timestamptz not null default now(), rating numeric not null default 1500, friend_code text, last_seen_at timestamptz);
create table public.player_currencies (profile_id uuid primary key, gold int not null default 200, gems int not null default 20, dust int not null default 60, metal int not null default 0, updated_at timestamptz not null default now(), raid_points int not null default 3, raid_points_updated_at timestamptz not null default now(), blossoms int not null default 0, raid_shards jsonb not null default '{}');
create table public.player_card_unlocks (profile_id uuid not null, card_id text not null, level int not null default 0, unlocked_at timestamptz not null default now(), copies jsonb, primary key (profile_id, card_id));
create table public.player_decks (id uuid primary key default gen_random_uuid(), profile_id uuid not null, name text not null default 'New Deck', character_id text, leader_id text, counts jsonb not null default '{}', created_at timestamptz not null default now(), updated_at timestamptz not null default now(), looks jsonb, deleted_at timestamptz);
create index player_decks_profile_idx on public.player_decks (profile_id);
create table public.player_progress (profile_id uuid primary key default auth.uid(), data jsonb not null default '{}', updated_at timestamptz not null default now());
create table public.card_overrides (id text primary key, data jsonb, deleted boolean not null default false, deleted_snapshot jsonb, updated_at timestamptz not null default now(), updated_by uuid);
create index card_overrides_updated_at_idx on public.card_overrides (updated_at);
create table public.world_events (id bigint primary key, kind text not null, title text not null, body text, payload jsonb not null default '{}', created_by uuid, created_at timestamptz not null default now(), expires_at timestamptz);
create table public.friendships (id uuid primary key default gen_random_uuid(), requester_id uuid not null, addressee_id uuid not null, status text not null default 'pending', created_at timestamptz not null default now(), responded_at timestamptz);
create index friendships_addressee_idx on public.friendships (addressee_id); create index friendships_requester_idx on public.friendships (requester_id);
create table public.match_invites (id uuid primary key default gen_random_uuid(), from_id uuid not null, to_id uuid not null, settings jsonb not null default '{}', from_deck jsonb not null default '{}', from_character text, from_leader text, status text not null default 'pending', match_id uuid, created_at timestamptz not null default now(), responded_at timestamptz);
create index match_invites_to_idx on public.match_invites (to_id, status);

create function public.is_app_admin() returns boolean language sql stable security definer set search_path to '' as $f$ select exists(select 1 from public.app_admins where user_id = (select auth.uid())); $f$;
revoke all on function public.is_app_admin() from public, anon; grant execute on function public.is_app_admin() to authenticated;

grant select on public.profiles, public.player_currencies, public.player_card_unlocks, public.player_decks, public.player_progress, public.world_events, public.friendships, public.match_invites to anon, authenticated;
grant select on public.card_overrides to authenticated; grant select (id, data, deleted, deleted_snapshot, updated_at) on public.card_overrides to anon; -- live: anon has no updated_by (SECREV2)
grant select on public.app_admins to anon, authenticated;
do $$ declare t text; begin foreach t in array array['app_admins','profiles','player_currencies','player_card_unlocks','player_decks','player_progress','card_overrides','world_events','friendships','match_invites'] loop execute format('alter table public.%I enable row level security', t); end loop; end $$;
create policy "admins can see own row" on public.app_admins for select to authenticated using (user_id = (select auth.uid()));
create policy "leaderboard read" on public.profiles for select using (true);
create policy "own currencies read" on public.player_currencies for select using ((select auth.uid()) = profile_id);
create policy "own unlocks write" on public.player_card_unlocks for all using ((select auth.uid()) = profile_id) with check ((select auth.uid()) = profile_id);
create policy "own decks write" on public.player_decks for all using ((select auth.uid()) = profile_id) with check ((select auth.uid()) = profile_id);
create policy "read own progress" on public.player_progress for select to authenticated using (profile_id = (select auth.uid()));
create policy "anyone can read card overrides" on public.card_overrides for select to anon, authenticated using (true);
create policy "world_events_read" on public.world_events for select using (true);
create policy "friendships visible to participants" on public.friendships for select to authenticated using (requester_id = (select auth.uid()) or (addressee_id = (select auth.uid()) and status <> 'blocked'));
create policy "invite participants can read" on public.match_invites for select to authenticated using (from_id = (select auth.uid()) or to_id = (select auth.uid()));

-- Players: 1 = the largest account today (902 card rows, 25 decks, 119 KB of progress), 2 = a small one, 3 = signed in, no rows yet, 4-3000 = the crowd.
create function public.u(n int) returns uuid language sql immutable as $$ select ('00000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid $$;
insert into auth.users select public.u(i) from generate_series(1, 3000) i;
insert into public.app_admins (user_id) values (public.u(1));
insert into public.profiles (id, display_name, friend_code) select public.u(i), 'Player ' || i, 'CODE' || i from generate_series(1, 3000) i where i <> 3;
insert into public.player_currencies (profile_id, gold) select public.u(i), 1000 + i from generate_series(1, 3000) i where i <> 3;
insert into public.player_card_unlocks (profile_id, card_id, level, copies)
  select public.u(p), 'card-' || lpad(c::text, 4, '0'), c % 7, case when c % 8 = 0 then null else (select jsonb_agg(jsonb_build_object('u', md5(p || '-' || c || '-' || k), 'l', k % 5) || case when k = 0 then '{"v": 1}'::jsonb else '{}'::jsonb end) from generate_series(0, c % 3) k) end
  from generate_series(1, 3000) p, generate_series(1, 902) c where p <> 3 and (p = 1 or c <= 90);
insert into public.player_decks (profile_id, name, counts, updated_at, deleted_at)
  select public.u(p), 'Deck ' || d || ' of ' || p, (select jsonb_object_agg('card-' || lpad((d * 7 + k)::text, 4, '0'), 1 + k % 3) from generate_series(1, 20) k), '2026-12-01T10:00:00.123Z'::timestamptz + make_interval(mins => d), case when d = 25 then now() end
  from generate_series(1, 3000) p, generate_series(1, 25) d where p <> 3 and (p = 1 or d <= 3);
insert into public.player_progress (profile_id, data, updated_at) select public.u(p), jsonb_build_object('who', 'progress of ' || p, 'blob', (select string_agg(md5(p || '.' || k), '') from generate_series(1, case when p = 1 then 3700 else 120 end) k)), '2026-12-20T08:00:00.456Z' from generate_series(1, 3000) p where p <> 3;
insert into public.card_overrides (id, data, deleted, deleted_snapshot, updated_at, updated_by)
  select 'card-' || lpad(i::text, 4, '0'), case when i <= 12 then jsonb_build_object('id', 'x', 'effects', repeat('text ', 480)) else '{"__patch": true}'::jsonb end, false, jsonb_build_object('old', repeat('s', 1500)), '2026-11-19T00:00:00Z'::timestamptz + make_interval(mins => i), public.u(1) from generate_series(1, 194) i
  union all select '__cfg:map-layout:m' || i, null, true, jsonb_build_object('old', 'layout'), '2026-12-05T13:27:26.941238Z', public.u(1) from generate_series(1, 91) i
  union all select '__cfg:x' || i, '{"kind": "x"}', false, null, '2026-12-29T00:00:00Z', public.u(1) from generate_series(1, 5) i;
insert into public.world_events (id, kind, title, created_at) values (1, 'gm', 'Old notice', now() - interval '3 days'), (2, 'gm', 'New notice', now() - interval '1 hour'), (3, 'event', 'Newest', now());
insert into public.friendships (requester_id, addressee_id, status) values (public.u(1), public.u(2), 'accepted'), (public.u(5), public.u(1), 'pending'), (public.u(6), public.u(1), 'blocked'), (public.u(7), public.u(8), 'accepted');
insert into public.match_invites (from_id, to_id, created_at) values (public.u(2), public.u(1), now()), (public.u(2), public.u(1), now() - interval '1 hour'), (public.u(7), public.u(8), now());
analyze;
