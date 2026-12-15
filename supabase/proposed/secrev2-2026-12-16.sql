-- PROPOSED, NOT APPLIED (package SECREV2, 2026-12-16: the database part of the security review docs/design/secrev2-2026-12-16.md).
-- Apply only after the owner's "apply it" (decision SECREV2-1; he may name sections). Record: secrev2-2026-12-16.md beside this file.
--
-- Live state read 2026-12-16 (read-only: pg_class RLS flags, pg_policies, information_schema column privileges, pg_constraint, pg_trigger,
-- pg_proc bodies / ACLs / proconfig, pg_publication_tables, realtime policies, row counts, get_advisors security + performance, auth and
-- edge logs). All 47 public tables have RLS on; every public function has search_path ''; anon can execute no SECURITY DEFINER function.
--
-- Sections: S1 name length, S2 growth limits, S3 anon hygiene, S4 realtime topics (inert until a client change). Each is idempotent and
-- changes no player row (constraints are checked against today's data first, see each "Live:" line), so no backup table is needed. Each
-- ends with its rollback (commented). Proof on a throwaway local Postgres 16 (never the live project): bash tools/secrev2/check_local.sh.
-- Not SQL (owner, dashboard): Auth -> Passwords "leaked password protection" (advisor WARN since 2026-10-08), MFA for the two admin accounts.

-- =====================================================================================================================================
-- S1. A display name has no length limit (low).
--   Evidence: profiles has no CHECK on display_name; "leaderboard read" lets anyone (even with no session) read every profile, so a 1 MB name
--   is sent to everyone who opens the Ranking or a friend list. The client caps names at 24 (arena_app.js nameLongEnough / maxlength 24);
--   ghost_decks and raid_week_attempts already cap theirs at 40. Live: 4 profiles, longest name 12.
alter table public.profiles drop constraint if exists profiles_display_name_len;
alter table public.profiles add constraint profiles_display_name_len check (char_length(display_name) <= 40);
-- Rollback: alter table public.profiles drop constraint if exists profiles_display_name_len;

-- =====================================================================================================================================
-- S2. Rows anyone can add without a limit (medium: the database can be filled; the free plan stops writes at 500 MB, today 35 MB).
--   Evidence: feedback takes inserts from anon (no session at all) with no rate limit (4,000 + 8,192 bytes a row); match_history.log,
--   raid_attempts.deck_snapshot / reward, player_decks.counts / looks and live_queue.deck_counts have no size CHECK; player_progress_refused
--   keeps every refused save (up to 200 KB each) forever; guilds and player_decks have no per-player count. The honest client: one
--   match_history row per fight (it trims to 30), at most 19 decks (live max), 0 guilds, 3 refused saves (live max), logs up to 10 KB (live max).
--   Limits use the existing public.bump_gain_budget (SECURITY DEFINER, not callable by players) and public.gain_budgets (RLS on, no policy).

-- S2a. feedback: 30 rows an hour per signed-in player; 120 an hour for all senders without a session together. Admins are exempt.
create or replace function public.secrev2_feedback_rate() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if public.is_app_admin() then return new; end if;
  if (select auth.uid()) is null then
    perform public.bump_gain_budget('anon', 'feedback_rows', 120, interval '1 hour', 1);
  else
    perform public.bump_gain_budget((select auth.uid())::text, 'feedback_rows', 30, interval '1 hour', 1);
  end if;
  return new;
end $$;
revoke all on function public.secrev2_feedback_rate() from public, anon, authenticated;
drop trigger if exists secrev2_feedback_rate on public.feedback;
create trigger secrev2_feedback_rate before insert on public.feedback for each row execute function public.secrev2_feedback_rate();

-- S2b. match_history: a log under 256 KB; 120 rows an hour per player.
alter table public.match_history drop constraint if exists match_history_log_size;
alter table public.match_history add constraint match_history_log_size check (pg_column_size(log) < 262144);
create or replace function public.secrev2_match_history_rate() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or public.is_app_admin() then return new; end if;
  perform public.bump_gain_budget(new.profile_id::text, 'match_history_rows', 120, interval '1 hour', 1);
  return new;
end $$;
revoke all on function public.secrev2_match_history_rate() from public, anon, authenticated;
drop trigger if exists secrev2_match_history_rate on public.match_history;
create trigger secrev2_match_history_rate before insert on public.match_history for each row execute function public.secrev2_match_history_rate();

-- S2c. player_progress_refused: the newest 20 refused saves per player are kept (guard_progress_shrink writes them; it is unchanged).
create or replace function public.secrev2_refused_trim() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.player_progress_refused r
   where r.profile_id = new.profile_id
     and r.id not in (select x.id from public.player_progress_refused x where x.profile_id = new.profile_id order by x.id desc limit 20);
  return null;
end $$;
revoke all on function public.secrev2_refused_trim() from public, anon, authenticated;
drop trigger if exists secrev2_refused_trim on public.player_progress_refused;
create trigger secrev2_refused_trim after insert on public.player_progress_refused for each row execute function public.secrev2_refused_trim();

-- S2d. player_decks: counts and looks under 8 KB each; 100 new deck rows a day per player (an upsert of a deck it has is not counted).
alter table public.player_decks drop constraint if exists player_decks_counts_size;
alter table public.player_decks add constraint player_decks_counts_size check (pg_column_size(counts) < 8000 and (looks is null or pg_column_size(looks) < 8000));
create or replace function public.secrev2_deck_rate() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or public.is_app_admin() then return new; end if;
  if exists (select 1 from public.player_decks d where d.id = new.id) then return new; end if;
  perform public.bump_gain_budget(new.profile_id::text, 'decks_new_day', 100, interval '1 day', 1);
  return new;
end $$;
revoke all on function public.secrev2_deck_rate() from public, anon, authenticated;
drop trigger if exists secrev2_deck_rate on public.player_decks;
create trigger secrev2_deck_rate before insert on public.player_decks for each row execute function public.secrev2_deck_rate();

-- S2e. raid_attempts (the old Online Raid table, 0 rows): a deck snapshot under 8 KB, a reward under 4 KB.
alter table public.raid_attempts drop constraint if exists raid_attempts_sizes;
alter table public.raid_attempts add constraint raid_attempts_sizes check ((deck_snapshot is null or pg_column_size(deck_snapshot) < 8000) and (reward is null or pg_column_size(reward) < 4000));

-- S2f. live_queue (0 rows): find_ranked_match stores the caller's deck, Bramble and leader as sent; the same 8 KB as match invites.
alter table public.live_queue drop constraint if exists live_queue_sizes;
alter table public.live_queue add constraint live_queue_sizes check (pg_column_size(deck_counts) < 8000 and coalesce(char_length(character_id), 0) <= 80 and coalesce(char_length(leader_id), 0) <= 80);

-- S2g. guilds (0 rows): 5 new guilds a day per player.
create or replace function public.secrev2_guild_rate() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or public.is_app_admin() then return new; end if;
  perform public.bump_gain_budget(new.created_by::text, 'guilds_new_day', 5, interval '1 day', 1);
  return new;
end $$;
revoke all on function public.secrev2_guild_rate() from public, anon, authenticated;
drop trigger if exists secrev2_guild_rate on public.guilds;
create trigger secrev2_guild_rate before insert on public.guilds for each row execute function public.secrev2_guild_rate();
-- Rollback (S2):
--   drop trigger if exists secrev2_feedback_rate on public.feedback; drop function if exists public.secrev2_feedback_rate();
--   alter table public.match_history drop constraint if exists match_history_log_size;
--   drop trigger if exists secrev2_match_history_rate on public.match_history; drop function if exists public.secrev2_match_history_rate();
--   drop trigger if exists secrev2_refused_trim on public.player_progress_refused; drop function if exists public.secrev2_refused_trim();
--   alter table public.player_decks drop constraint if exists player_decks_counts_size;
--   drop trigger if exists secrev2_deck_rate on public.player_decks; drop function if exists public.secrev2_deck_rate();
--   alter table public.raid_attempts drop constraint if exists raid_attempts_sizes;
--   alter table public.live_queue drop constraint if exists live_queue_sizes;
--   drop trigger if exists secrev2_guild_rate on public.guilds; drop function if exists public.secrev2_guild_rate();

-- =====================================================================================================================================
-- S3. Grants the no-session role (anon) never needs (low, hygiene).
--   Evidence: anon holds INSERT / UPDATE / DELETE on 24 player and config tables (Supabase's default table grants). Every write policy on
--   them needs auth.uid() or is_app_admin(), so each anon write is refused today; the grants only matter if a policy is ever written loosely.
--   Anonymous sign-ins are off live (auth logs: anonymous_provider_disabled), so a guest has no session and is anon. anon keeps SELECT
--   where a policy lets it read, and INSERT on feedback (guests send feedback). card_overrides.updated_by (the admin's profile id on every
--   override row, 283 rows) is no longer readable without a session: the game reads id, data, deleted, deleted_snapshot, updated_at only
--   (arena_app.js loadCloudCardOverrides / pollCloudOverrides). Signed-in reads are unchanged (an admin's upsert names updated_by).
do $$
declare t text;
begin
  foreach t in array array['profiles', 'player_currencies', 'player_card_unlocks', 'player_decks', 'player_progress', 'match_history',
    'raid_attempts', 'raid_week_attempts', 'ghost_decks', 'guilds', 'guild_members', 'card_overrides', 'reward_rules', 'world_events',
    'live_matches', 'live_queue', 'market_listings', 'match_invites', 'friendships', 'placeholder_decks', 'raid_bosses', 'raid_hit_log',
    'fight_sessions', 'coop_rooms'] loop
    execute format('revoke insert, update, delete, truncate on public.%I from anon', t);
  end loop;
end $$;
revoke select on public.card_overrides from anon;
grant select (id, data, deleted, deleted_snapshot, updated_at) on public.card_overrides to anon;
-- Rollback (S3):
--   grant select on public.card_overrides to anon;
--   do $$ declare t text; begin foreach t in array array['profiles','player_currencies','player_card_unlocks','player_decks','player_progress',
--     'match_history','raid_attempts','raid_week_attempts','ghost_decks','guilds','guild_members','card_overrides','reward_rules','world_events',
--     'live_matches','live_queue','market_listings','match_invites','friendships','placeholder_decks','raid_bosses','raid_hit_log',
--     'fight_sessions','coop_rooms'] loop execute format('grant insert, update, delete, truncate on public.%I to anon', t); end loop; end $$;

-- =====================================================================================================================================
-- S4. Realtime topics anyone can join (medium-low; inert until the client asks for private channels).
--   Evidence: realtime.messages has policies for 'coop-room-%' only. 'live-match-<match id>' (the host's snapshots, the peer's moves) and
--   'bw-coop-inv-<profile id>' (group dungeon invites) are public broadcast channels: anyone with the public key who knows a match id can
--   send a snapshot into a live match, and anyone can send an invite to any profile id (ids are public: profiles, raid rows). The client
--   (SECREV2) now cleans every live snapshot (netClean) and only shows invites "from" a friend, so this closes the channel itself.
--   These policies change nothing until the client subscribes with {config: {private: true}} (a later client package: try private, fall
--   back to public when the subscription is refused, as the group dungeon does with server4p).
drop policy if exists live_match_topic_read on realtime.messages;
create policy live_match_topic_read on realtime.messages for select to authenticated using (
  realtime.topic() like 'live-match-%' and exists (select 1 from public.live_matches m
    where m.id::text = substring(realtime.topic() from 12) and (select auth.uid()) in (m.player1_id, m.player2_id)));
drop policy if exists live_match_topic_write on realtime.messages;
create policy live_match_topic_write on realtime.messages for insert to authenticated with check (
  realtime.topic() like 'live-match-%' and exists (select 1 from public.live_matches m
    where m.id::text = substring(realtime.topic() from 12) and m.status = 'active' and (select auth.uid()) in (m.player1_id, m.player2_id)));
drop policy if exists coop_invite_topic_read on realtime.messages;
create policy coop_invite_topic_read on realtime.messages for select to authenticated using (
  realtime.topic() = 'bw-coop-inv-' || (select auth.uid())::text);
drop policy if exists coop_invite_topic_write on realtime.messages;
create policy coop_invite_topic_write on realtime.messages for insert to authenticated with check (
  realtime.topic() like 'bw-coop-inv-%' and exists (select 1 from public.friendships f where f.status = 'accepted'
    and ((f.requester_id = (select auth.uid()) and f.addressee_id::text = substring(realtime.topic() from 13))
      or (f.addressee_id = (select auth.uid()) and f.requester_id::text = substring(realtime.topic() from 13)))));
-- Rollback (S4):
--   drop policy if exists live_match_topic_read on realtime.messages; drop policy if exists live_match_topic_write on realtime.messages;
--   drop policy if exists coop_invite_topic_read on realtime.messages; drop policy if exists coop_invite_topic_write on realtime.messages;

-- =====================================================================================================================================
-- After applying (live, read-only): the checks in tools/secrev2/checks.sql run against the mock only (they write inside rolled-back blocks).
-- Live read-back:
--   select conname from pg_constraint where conname in ('profiles_display_name_len','match_history_log_size','player_decks_counts_size',
--     'raid_attempts_sizes','live_queue_sizes');                                                             -- 5 rows
--   select tgname from pg_trigger where tgname like 'secrev2_%';                                             -- 5 rows
--   select has_table_privilege('anon', 'public.profiles', 'UPDATE'), has_column_privilege('anon', 'public.card_overrides', 'updated_by', 'SELECT'),
--          has_column_privilege('anon', 'public.card_overrides', 'data', 'SELECT'), has_table_privilege('anon', 'public.feedback', 'INSERT');
--                                                                                                            -- false, false, true, true
--   select policyname from pg_policies where schemaname = 'realtime' order by 1;                             -- 6 rows
-- Then get_advisors security + performance, and the API logs for 4xx on feedback, match_history, player_decks, card_overrides.
