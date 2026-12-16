-- SAVEFAST1 (2026-12-16): a LOCAL stand-in for the live player_progress setup (policies, progress_score, guard_progress_shrink copied from the
-- live definitions read 2026-12-16) and a card_overrides table shaped like the live one (283 rows: 113 live rows carrying ~1.75 KB snapshots).
-- Never run against the live project.
create role anon nologin; create role authenticated nologin;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''), (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
grant usage on schema auth, public to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;

create table public.player_progress (profile_id uuid primary key default auth.uid(), data jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now());
create table public.player_progress_refused (id bigserial primary key, profile_id uuid not null, data jsonb, updated_at timestamptz, refused_at timestamptz not null default now(), old_score integer, new_score integer);
create table public.player_progress_backup (id bigserial primary key, profile_id uuid not null, data jsonb, updated_at timestamptz, backed_up_at timestamptz not null default now(), reason text);
alter table public.player_progress enable row level security;
alter table public.player_progress_refused enable row level security;
alter table public.player_progress_backup enable row level security;
create policy "insert own progress" on public.player_progress for insert to authenticated with check (profile_id = (select auth.uid()));
create policy "read own progress" on public.player_progress for select to authenticated using (profile_id = (select auth.uid()));
create policy "update own progress" on public.player_progress for update to authenticated using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));
grant select, insert, update, delete on public.player_progress to anon, authenticated;

create or replace function public.progress_score(d jsonb) returns integer language plpgsql immutable set search_path to '' as $function$
declare s integer := 0; cq jsonb; xp jsonb; st integer;
begin
  if d is null then return 0; end if;
  begin
    cq := (d->>'bramblewood_conquest_progress_v1')::jsonb;
    if jsonb_typeof(cq->'completed') = 'array' then
      s := s + 10 * (select count(distinct v) from jsonb_array_elements_text(cq->'completed') v);
    end if;
  exception when others then null; end;
  if d->>'bramblewood_arena_tutorial_done' = '1' then s := s + 5; end if;
  if d->>'bramblewood_tutorial2_done_v1' = '1' then s := s + 5; end if;
  begin
    st := coalesce((d->>'bramblewood_arena_tutorial_stage')::integer, 1);
    if st > 1 and st < 100 then s := s + st - 1; end if;
  exception when others then null; end;
  begin
    xp := (d->>'bramblewood_player_xp_v1')::jsonb;
    if jsonb_typeof(xp->'xp') = 'number' and (xp->>'xp')::numeric > 0 then s := s + floor((xp->>'xp')::numeric / 50)::integer; end if;
  exception when others then null; end;
  return s;
end $function$;
create or replace function public.guard_progress_shrink() returns trigger language plpgsql security definer set search_path to '' as $function$
declare o integer; n integer;
begin
  o := public.progress_score(old.data);
  n := public.progress_score(new.data);
  if n < o then
    if coalesce(new.data->>'bw_progress_shrink_ok', '') = '1' then
      insert into public.player_progress_backup(profile_id, data, updated_at, reason) values (old.profile_id, old.data, old.updated_at, 'admin reset');
      return new;
    end if;
    insert into public.player_progress_refused(profile_id, data, updated_at, old_score, new_score) values (new.profile_id, new.data, new.updated_at, o, n);
    return old;
  end if;
  return new;
end $function$;
create trigger guard_progress_shrink before update on public.player_progress for each row execute function public.guard_progress_shrink();

-- two players; u1's blob shaped like the largest live one (82 KB: seen 17.7 KB, cosmetics 13.4, opponents 12.0, conquest 11.6, ...)
create function pg_temp.blob(n int) returns jsonb language sql as $$
  select jsonb_build_object(
    'bramblewood_conquest_progress_v1', jsonb_build_object('completed', (select jsonb_agg('m1:0-' || i) from generate_series(1, n) i), 'pad', repeat('c', 11000))::text,
    'bramblewood_arena_seen', (select jsonb_agg('card-' || i) from generate_series(1, 1500) i)::text,
    'bramblewood_cosmetics', repeat('k', 13400), 'bramblewood_recent_opponents_v1', repeat('o', 12000),
    'bramblewood_raid_part_attempts_v1', repeat('r', 6600), 'bramblewood_card_stats_v1', repeat('s', 6600),
    'bramblewood_player_xp_v1', jsonb_build_object('xp', 2000, 'pad', repeat('x', 4650))::text, 'bramblewood_arena_discovered', repeat('d', 2770),
    'bramblewood_dialogue_flags_v1', repeat('f', 2600), 'bramblewood_stats', repeat('t', 1220), 'bramblewood_quests_v1', repeat('q', 830)) $$;
insert into public.player_progress values ('11111111-1111-1111-1111-111111111111', pg_temp.blob(40), '2026-12-16 01:10:33.475+00'),
                                          ('22222222-2222-2222-2222-222222222222', pg_temp.blob(5), '2026-12-15 09:00:00.123456+00');
insert into public.player_progress select gen_random_uuid(), '{"bramblewood_quests_v1":"q"}'::jsonb, now() from generate_series(1, 5000); -- other players, so the plans are those of a real table

-- card_overrides as live (anyone reads; 283 rows: 188 live card rows, 113 of them with a ~1.75 KB deleted_snapshot; 2 live __cfg rows; 93 deleted __cfg rows)
create table public.card_overrides (id text primary key, data jsonb, deleted boolean not null default false, deleted_snapshot jsonb, updated_at timestamptz not null default now(), updated_by uuid);
alter table public.card_overrides enable row level security;
create policy "anyone can read card overrides" on public.card_overrides for select to anon, authenticated using (true);
grant select on public.card_overrides to anon, authenticated;
insert into public.card_overrides(id, data, deleted, deleted_snapshot, updated_at)
  select 'card-' || i, '{"v":1}'::jsonb, false, case when i <= 113 then jsonb_build_object('snap', repeat('s', 1700)) end, now() - i * interval '1 minute' from generate_series(1, 188) i;
insert into public.card_overrides(id, data, deleted, updated_at) select '__cfg:live-' || i, jsonb_build_object('cfg', repeat('c', 860)), false, now() from generate_series(1, 2) i;
insert into public.card_overrides(id, data, deleted, deleted_snapshot, updated_at)
  select '__cfg:gone-' || i, null, true, jsonb_build_object('snap', repeat('g', 380)), now() from generate_series(1, 93) i;
analyze;
