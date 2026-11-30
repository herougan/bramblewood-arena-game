-- PROPOSED, NOT APPLIED (2026-12-01, package ARENA10; design docs/design/arena10-2026-12-01.md). Apply only after the owner says "apply it".
--
-- arena10_runs  one row per finished Arena 10 / 20 lobby. The client sends the lobby options (seed, size, field, the ghost rows it was
--               dealt), its action log and the place it claims. A server function (service role) replays the lobby with
--               BramblewoodArena10.replay and sets `verified` and `place`; rewards are paid only from verified rows, and only
--               verified rows' per-round snapshots are dealt to other players as ghosts. Clients can insert their own row, never
--               update it (no update policy), so `verified` stays false unless the server sets it.

create table if not exists public.arena10_runs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 40),
  avatar jsonb,
  size int not null check (size in (10, 20)),
  lobby_seed bigint not null check (lobby_seed between 0 and 4294967295),
  field text not null check (field in ('rain', 'fog', 'frozen', 'heatwave')),
  ghost_ids uuid[] not null default '{}' check (cardinality(ghost_ids) <= 19), -- the arena10_runs rows dealt as ghosts
  actions jsonb not null check (pg_column_size(actions) < 60000),             -- {round: [act ...]}, the player's log
  snapshots jsonb not null check (pg_column_size(snapshots) < 120000),        -- [snapshotOf(you, round) ...], one per round played
  claimed_place int not null check (claimed_place between 1 and 20),
  rounds int not null check (rounds between 1 and 60),
  verified boolean not null default false,
  place int check (place between 1 and 20),                                    -- set by the server replay
  played_at timestamptz not null default now()
);
create index if not exists arena10_runs_ghost_pool on public.arena10_runs (size, verified, played_at desc);
alter table public.arena10_runs enable row level security;
drop policy if exists "verified arena10 runs readable" on public.arena10_runs;
create policy "verified arena10 runs readable" on public.arena10_runs for select to anon, authenticated using (verified or owner_id = (select auth.uid()));
drop policy if exists "insert own arena10 run" on public.arena10_runs;
create policy "insert own arena10 run" on public.arena10_runs for insert to authenticated
  with check (owner_id = (select auth.uid()) and verified = false and place is null);
