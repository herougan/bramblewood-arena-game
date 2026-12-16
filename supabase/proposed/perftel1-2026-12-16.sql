-- PROPOSED, NOT APPLIED (package LIVEHUB1, 2026-12-16; decision PERFTEL1-1). Apply only after the owner's "apply it". Record: perftel1-2026-12-16.md beside this file.
-- Purpose: player-side speed data (page load, pack open, screen switch) for the hub's Live tab. Nothing in the database holds it today.
-- One new table, perf_events: a player's browser inserts its own timing rows; only admins read them. Writes no existing row; adds no column elsewhere.
-- Rate limit like SECREV2: public.bump_gain_budget (SECURITY DEFINER, not callable by players): 60 rows an hour per anon id, 1,200 an hour for all senders together.
-- Safe to re-run. Rollback at the end (commented).

create table if not exists public.perf_events (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('page_load', 'pack_open', 'screen_switch')),
  ms integer not null check (ms between 0 and 600000),
  build text check (char_length(build) <= 40),
  device text not null default 'desktop' check (device in ('phone', 'tablet', 'desktop')),
  anon_id text not null check (anon_id ~ '^[a-z0-9]{6,16}$'),   -- random per browser, made by the client; never the account id, e-mail or IP
  screen text check (char_length(screen) <= 24),                  -- the tab name for screen_switch, else null
  created_at timestamptz not null default now()
);
create index if not exists perf_events_created on public.perf_events (created_at desc);
create index if not exists perf_events_kind_created on public.perf_events (kind, created_at desc);
alter table public.perf_events enable row level security;
revoke all on public.perf_events from anon, authenticated;
grant insert on public.perf_events to anon, authenticated;
grant select on public.perf_events to authenticated;

drop policy if exists "perf insert shaped" on public.perf_events;
create policy "perf insert shaped" on public.perf_events for insert to anon, authenticated
  with check (kind in ('page_load', 'pack_open', 'screen_switch') and ms between 0 and 600000);
drop policy if exists "perf read admins" on public.perf_events;
create policy "perf read admins" on public.perf_events for select to authenticated using ((select public.is_app_admin()));

create or replace function public.perftel1_rate() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.bump_gain_budget(new.anon_id, 'perf_rows', 60, interval '1 hour', 1);
  perform public.bump_gain_budget('all', 'perf_rows_all', 1200, interval '1 hour', 1);
  return new;
end $$;
revoke all on function public.perftel1_rate() from public, anon, authenticated;
drop trigger if exists perftel1_rate on public.perf_events;
create trigger perftel1_rate before insert on public.perf_events for each row execute function public.perftel1_rate();

-- Read by the Live tab (admin connector): select kind, count(*), percentile_cont(0.5) within group (order by ms), percentile_cont(0.95) within group (order by ms)
--   from public.perf_events where created_at > now() - interval '24 hours' group by kind;
-- Keeping it small: 1,200 rows an hour at most (about 29,000 a day, about 2 MB); delete rows over 30 days with a later clear (not in this file).

-- Rollback:
--   drop trigger if exists perftel1_rate on public.perf_events; drop function if exists public.perftel1_rate(); drop table if exists public.perf_events;
