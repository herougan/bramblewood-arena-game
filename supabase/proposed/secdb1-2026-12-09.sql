-- PROPOSED, NOT APPLIED (package SECDB1, 2026-12-09: the database risks of the code-health scan, docs/codehealth-2026-12-09.md #2 #3 #4 #9
-- #12 #16 #19 #20). Apply only after the owner's "apply it" (decision SECDB1-1; he may name sections). Notes: secdb1-2026-12-09.md beside
-- this file; summary docs/design/secdb1-2026-12-09.md.
--
-- Live state read 2026-12-09 (read-only: information_schema privileges, pg_policy, pg_constraint, pg_trigger, pg_proc bodies and ACLs,
-- pg_default_acl, pg_stat_user_tables, row counts, get_advisors security). Not applied: CHEAT2 (no cheat2_* triggers, the v1 market functions
-- still run their old bodies, report_live_match_result still on search_path 'public'). See "CHEAT2" below.
--
-- Order: #12, #2, #20, #3, #4, #9, #19 (one script, top to bottom). #16 is a separate owner-run step (VACUUM can't run in a transaction).
-- Every section is idempotent (safe to run twice). Only #19 removes rows (whole backup tables): it exports them first and drops a table only
-- if its row count still equals the one recorded here. No player row is changed by any other section (they change privileges, add triggers,
-- add two columns to the empty live_matches, replace functions), so no other backup table is needed. Each section ends with its rollback
-- (commented out) and its check; the write-checks run inside a DO block that always ends in an exception, so nothing they write can commit.
--
-- CHEAT2 (supabase/proposed/cheat2-2026-11-16.sql, decision CHEAT2-1, still YET):
--   * block A (the v1 market functions mint Maple Leaves) is still open live and is the most urgent fix of all; apply it first.
--   * block F replaces report_live_match_result with a host-only body: once #9 here is applied, do NOT apply CHEAT2 F (it would reopen #9).
--   * block G sets search_path '' on abandon_live_match and find_ranked_match: #9 here replaces both with search_path '' already; harmless.
--   * block E (burst flags) and the cheat_flags table work beside #3 and #4 (different trigger names).

-- =====================================================================================================================================
-- #12. The legacy Online Raid RPC drains a shared raid boss (S).
--   Evidence: decrement_raid_boss_hp(text, integer) is SECURITY DEFINER, ACL {postgres, authenticated, service_role}: any signed-in
--   (non-anonymous) account takes up to the boss's hqHp off raid_bosses.current_hp once a minute per boss, with no fight. It writes
--   raid_hit_log on every hit that lands, and raid_hit_log has 0 inserts ever (pg_stat_user_tables), raid_attempts 0: the path is unused.
--   Backup: none (no rows change). Client: logRaidAttempt (arena_app.js:39936-39965) ignores the error (data is not a number), so it keeps working.
revoke execute on function public.decrement_raid_boss_hp(text, integer) from public, anon, authenticated;
-- Rollback:
--   grant execute on function public.decrement_raid_boss_hp(text, integer) to authenticated;
-- Check:
--   select has_function_privilege('authenticated', 'public.decrement_raid_boss_hp(text, integer)', 'execute');   -- false

-- =====================================================================================================================================
-- #2. A new account can put any rating on its own profile (S).
--   Evidence: authenticated holds INSERT on the whole table public.profiles (information_schema.table_privileges), so INSERT covers rating;
--   anti-cheat tier 1 (migrations/20261008_anticheat_tier1.sql:7-8) revoked only UPDATE. Policy "own profile insert" checks id = auth.uid()
--   only; no CHECK on rating. The Ranking reads the top 50 by rating unfiltered (arena_app.js:66210).
--   Note: the scan's sketch "revoke insert (rating)" would change nothing while the table-level grant exists; the fix mirrors tier 1 instead.
--   Live: 4 profiles, ratings 1500..1542: nothing to reset, no backup.
--   Client: the only profile insert is the sign-in upsert {id, display_name} (arena_app.js:14870): unchanged. cloudPushRating
--   (arena_app.js:15436-15438) is already refused (no UPDATE on rating); a later package can delete it.
revoke insert on public.profiles from anon, authenticated;
grant insert (id, display_name, updated_at, last_seen_at) on public.profiles to authenticated;   -- rating, created_at, friend_code: defaults
-- Rollback:
--   revoke insert (id, display_name, updated_at, last_seen_at) on public.profiles from authenticated;
--   grant insert on public.profiles to anon, authenticated;
-- Check (read-only):
--   select has_table_privilege('authenticated', 'public.profiles', 'insert') as table_insert,                     -- false
--          has_column_privilege('authenticated', 'public.profiles', 'rating', 'insert') as rating_insert,          -- false
--          has_column_privilege('authenticated', 'public.profiles', 'display_name', 'insert') as name_insert;      -- true
-- Check (writes nothing; a fresh uuid has no auth user):
--   do $$
--   declare uid uuid := gen_random_uuid(); res text := '';
--   begin
--     perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
--     set local role authenticated;
--     begin insert into public.profiles (id, display_name, rating) values (uid, 'secdb1-probe', 99999); res := res || 'rating insert ACCEPTED (open); ';
--     exception when insufficient_privilege then res := res || 'rating insert refused (ok); '; when others then res := res || 'rating insert ' || sqlstate || '; '; end;
--     begin insert into public.profiles (id, display_name) values (uid, 'secdb1-probe'); res := res || 'plain insert stored?; ';
--     exception when foreign_key_violation then res := res || 'plain insert passed grants and RLS, stopped by the auth.users key (ok); ';
--       when others then res := res || 'plain insert ' || sqlstate || ' ' || sqlerrm || '; '; end;
--     raise exception 'SECDB1 #2: %', res;
--   end $$;

-- =====================================================================================================================================
-- #20. New database functions are open to every signed-in player by default (S).
--   Evidence: pg_default_acl for role postgres in schema public, functions: {postgres, anon, authenticated, service_role} = EXECUTE; and the
--   global default (no schema) still gives PUBLIC EXECUTE. 34 SECURITY DEFINER functions are executable by authenticated (advisor 0029); all
--   reference auth.uid() or is_app_admin(); none by anon (20261002_harden_public_rpcs revoked anon one by one).
--   Note: a per-schema REVOKE cannot remove what the global default grants (PostgreSQL adds the two), so the scan's one-line sketch would
--   leave PUBLIC (and so every role) able to execute; the global line below is the one that closes it.
--   Effect: existing functions keep their grants. A function CREATED by postgres from now on is executable only by postgres and
--   service_role until its migration grants it: every RPC needs "grant execute on function ... to authenticated;" (every function in this
--   file has its grant or revoke). Trigger functions need no grant. A new function used inside a policy or CHECK that players hit needs one.
--   Backup: none. Client: none.
alter default privileges for role postgres revoke execute on functions from public;
alter default privileges for role postgres in schema public revoke execute on functions from public, anon, authenticated;
-- Rollback:
--   alter default privileges for role postgres in schema public grant execute on functions to anon, authenticated;
--   alter default privileges for role postgres grant execute on functions to public;
-- Check (read-only):
--   select coalesce(n.nspname, '(global)') as schema, d.defaclacl from pg_default_acl d left join pg_namespace n on n.oid = d.defaclnamespace
--     where d.defaclrole = 'postgres'::regrole and d.defaclobjtype = 'f';     -- public: postgres + service_role only; global: no "=X/postgres" for PUBLIC
-- Check (creates nothing that can commit):
--   do $$
--   declare a boolean; p boolean;
--   begin
--     create function public._secdb1_probe() returns int language sql as 'select 1';
--     a := has_function_privilege('authenticated', 'public._secdb1_probe()', 'execute');
--     p := has_function_privilege('anon', 'public._secdb1_probe()', 'execute');
--     raise exception 'SECDB1 #20: authenticated % / anon % (want false / false), created by % (must be postgres)', a, p, current_user;
--   end $$;

-- =====================================================================================================================================
-- #3. One account can finish the weekly raid and top its board (M).
--   Evidence: raid_week_attempts is written by players (policy "insert own raid attempt": owner = auth.uid(), this or last week's cycle);
--   CHECK damage 0..10,000; trigger check_raid_attempt_instance checks only the instance, credit_guild_seeds caps only guild seeds (250 a week).
--   Nothing limits rows per player. The board and the boss are the sum of the rows. Goliath has 250,000 HP (canonical/raids.json: three parts
--   of 50,000 and a core of 100,000), so 25 inserts of 10,000 end the raid for everyone.
--   Honest play (live, 435 rows): 405 are admin_raid_damage chunks ('Admin', deck {}), 30 come from real fights of 2 accounts: at most 21 rows
--   per player per raid per week (16 on one part), the shortest gap between two of one player's rows 17 s. A fight scores at most
--   1,000 x the rank multiplier (bramblewood-raid.js contributionFor, SCORING_DEFAULTS cap / overwhelmCap 1,000; RAID_RANK_MULT SSS 2.0),
--   so 2,000 a row; tickets (RAID_POINTS_MAX 10, +1 a day, up to 9 bought) keep a week well under 40 fights.
--   Fix: a BEFORE INSERT guard for players (admins and server code without a JWT exempt): fought_at is the server's time, damage is clamped to
--   2,000 (never refused: a row from a raid tuned higher still records, capped), one row per player per 10 s, at most 40 rows per player per
--   raid per week. A refused row raises P0001. After it one account adds at most 80,000 a week (was unlimited); several accounts still add
--   up. The full answer is server-scored raid fights (fight_sessions + verify-fight), as for Conquest.
--   Raid scoring change: if a raid's scoring grows past 2,000 a fight, raise SECDB1_RAID_ROW_MAX below (one create or replace).
--   Backup: none (no existing row changes). Client: none needed. livePushRaidAttempt (arena_app.js:19867-19871) passes onDone(false) on an error;
--   the attempt stays on the device, unpushed (settleOfflineRaidAfterMatch :31180-31184, the part fight :33121).
create index if not exists raid_week_attempts_owner_cycle on public.raid_week_attempts (owner_id, cycle, fought_at desc);

create or replace function public.guard_raid_attempt() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  SECDB1_RAID_ROW_MAX constant int := 2000;    -- the most one honest fight scores (1,000 x SSS 2.0)
  SECDB1_RAID_WEEK_ROWS constant int := 40;    -- rows per player per raid per week (honest max seen: 21)
  v_raid text := split_part(new.boss_id, ':', 1);
  v_n int;
begin
  if (select auth.uid()) is null or public.is_app_admin() then return new; end if;   -- server code, SQL editor, admin tools (admin_raid_damage)
  perform pg_advisory_xact_lock(hashtextextended('secdb1-raid:' || new.owner_id::text, 0));
  new.fought_at := now();
  new.damage := least(greatest(coalesce(new.damage, 0), 0), SECDB1_RAID_ROW_MAX);
  if exists (select 1 from public.raid_week_attempts a
             where a.owner_id = new.owner_id and a.fought_at > now() - interval '10 seconds') then
    raise exception 'raid attempts too fast' using errcode = 'P0001';
  end if;
  select count(*) into v_n from public.raid_week_attempts a
    where a.owner_id = new.owner_id and a.cycle = new.cycle and split_part(a.boss_id, ':', 1) = v_raid;
  if v_n >= SECDB1_RAID_WEEK_ROWS then
    raise exception 'weekly raid attempt limit reached' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function public.guard_raid_attempt() from public, anon, authenticated;
drop trigger if exists guard_raid_attempt on public.raid_week_attempts;
create trigger guard_raid_attempt before insert on public.raid_week_attempts
  for each row execute function public.guard_raid_attempt();
-- Rollback:
--   drop trigger if exists guard_raid_attempt on public.raid_week_attempts;
--   drop function if exists public.guard_raid_attempt();
--   drop index if exists public.raid_week_attempts_owner_cycle;
-- Check (read-only):
--   select tgname from pg_trigger where tgrelid = 'public.raid_week_attempts'::regclass and not tgisinternal order by 1;
--     -- check_raid_attempt_instance, credit_guild_seeds, guard_raid_attempt
-- Check (rolled back: ends in an exception). A non-admin player, a probe raid id nobody plays:
--   do $$
--   declare uid uuid; cyc int := floor(extract(epoch from now()) / 604800)::int; d int; t timestamptz; res text := '';
--   begin
--     select u.id into uid from auth.users u where not exists (select 1 from public.app_admins a where a.user_id = u.id) limit 1;
--     perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
--     set local role authenticated;
--     insert into public.raid_week_attempts (boss_id, cycle, owner_id, display_name, deck, damage, fought_at)
--       values ('secdb1probe:core', cyc, uid, 'probe', '{"a":1}', 10000, now() - interval '3 days') returning damage, fought_at into d, t;
--     res := res || 'damage ' || d || ' (want 2000), back-dated fought_at ' || (t = now())::text || ' (want true); ';
--     begin insert into public.raid_week_attempts (boss_id, cycle, owner_id, display_name, deck, damage) values ('secdb1probe:core', cyc, uid, 'probe', '{"a":1}', 500);
--       res := res || 'second row within 10 s ACCEPTED; ';
--     exception when others then res := res || 'second row within 10 s refused (ok: ' || sqlerrm || '); '; end;
--     reset role; perform set_config('request.jwt.claims', '', true);                       -- the server: 40 older rows this week
--     insert into public.raid_week_attempts (boss_id, cycle, owner_id, display_name, deck, damage, fought_at)
--       select 'secdb1probe:left', cyc, uid, 'probe', '{}', 1000, now() - make_interval(mins => 5 + g) from generate_series(1, 40) g;
--     delete from public.raid_week_attempts where owner_id = uid and fought_at = now();       -- drop the first probe row (its 10 s window)
--     perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
--     set local role authenticated;
--     begin insert into public.raid_week_attempts (boss_id, cycle, owner_id, display_name, deck, damage) values ('secdb1probe:tail', cyc, uid, 'probe', '{"a":1}', 500);
--       res := res || '41st row ACCEPTED; ';
--     exception when others then res := res || '41st row refused (ok: ' || sqlerrm || '); '; end;
--     raise exception 'SECDB1 #3: %', res;
--   end $$;

-- =====================================================================================================================================
-- #4. Any player can unlock and level any card through the REST API (L; this step S-M).
--   Evidence: player_card_unlocks has one policy "own unlocks write" (ALL, auth.uid() = profile_id), CHECK card_copies_ok(copies) only, no
--   trigger at all (player_currencies has three guards). create_listing_v2 trusts the row's existence ("you do not own this card").
--   Honest play (live, 968 rows, 2 accounts): the admin took 357 new cards in a day (admin tools, exempt); the other account's busiest day was
--   44 new cards; levels 0..10 (castles reach 20, the hero 100: cardMaxLevel arena_app.js:16502). canonical/cards.json has 1,047 cards.
--   The client sends one upsert of every changed row (cloudPushCardLevels, arena_app.js:15130-15155; NET1 sends only rows the server lacks).
--   Fix: a guard on INSERT and UPDATE, modelled on guard_currency_write (admins and server grants exempt; bump_gain_budget counters):
--     * a player's first sync (no row older than this transaction): up to 1,500 rows and 3,000 level steps above Level 1, once per account;
--     * after that, per UTC day: 300 new cards and 300 level steps (a new card counts its levels above 1; a level-up counts its rise);
--     * unlocked_at is the server's time; a row can't be moved to another card or owner; lowering a level is free.
--   Over budget the whole push is refused (P0001) and NET1 sends it again on the next save: nothing is dropped. (Skipping rows would lose
--   them: the sign-in pull replaces the local set with the cloud's, arena_app.js:15075.) A single push of more than 300 new cards on an
--   existing account would be refused until the cap is raised; the client chunking below removes that edge.
--   Not covered: copies' own levels (the CHECK caps them at 25; no server feature trusts them yet); a brand-new account's first sync can
--   still bring every card once (needs a real account: the client pushes only when isSignedIn()). 4c and 4b below close more.
--   Backup: none (no existing row changes). Client: none needed (errors are already swallowed and retried). Recommended in the client
--   package: send new rows in chunks of 100 (arena_app.js:15150-15152).
create or replace function public.guard_card_unlock_write() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  k text := new.profile_id::text;
begin
  if (select auth.uid()) is null or public.is_app_admin() or public.is_server_grant() then return new; end if;
  -- 4c (optional, needs the client's refreshSession, see the notes): refuse anonymous sessions
  -- if coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) then raise exception 'sign in to save cards' using errcode = '42501'; end if;
  if tg_op = 'UPDATE' then
    if new.profile_id <> old.profile_id or new.card_id <> old.card_id then
      raise exception 'a card row keeps its card and owner' using errcode = '42501';
    end if;
    new.unlocked_at := old.unlocked_at;
    perform public.bump_gain_budget(k, 'card_levels_day', 300, interval '1 day', greatest(0, coalesce(new.level, 0) - coalesce(old.level, 0)));
    return new;
  end if;
  -- INSERT. An upsert of a card the player already has fires this first and then the UPDATE branch: it is counted there.
  if exists (select 1 from public.player_card_unlocks u where u.profile_id = new.profile_id and u.card_id = new.card_id) then
    return new;
  end if;
  new.unlocked_at := now();
  if not exists (select 1 from public.player_card_unlocks u where u.profile_id = new.profile_id and u.unlocked_at < now()) then
    -- first sync: a guest who just signed up brings the collection (rows of this same push have unlocked_at = now())
    perform public.bump_gain_budget(k, 'cards_first_sync', 1500, interval '100 years', 1);
    perform public.bump_gain_budget(k, 'card_levels_first_sync', 3000, interval '100 years', greatest(0, coalesce(new.level, 0) - 1));
    return new;
  end if;
  perform public.bump_gain_budget(k, 'cards_new_day', 300, interval '1 day', 1);
  perform public.bump_gain_budget(k, 'card_levels_day', 300, interval '1 day', greatest(0, coalesce(new.level, 0) - 1));
  return new;
end $$;
revoke all on function public.guard_card_unlock_write() from public, anon, authenticated;
drop trigger if exists guard_card_unlock_write on public.player_card_unlocks;
create trigger guard_card_unlock_write before insert or update on public.player_card_unlocks
  for each row execute function public.guard_card_unlock_write();
-- (bump_gain_budget's message says "hourly <bucket> limit reached" whatever the window; players never see it, socialErrText / the save
-- path swallow it. gain_budgets has no cleanup job, so the 100-year first-sync bucket holds for the account's life.)
--
-- 4b. The path to RPC-only unlocks (NOT part of this "apply it"; each step its own owner call):
--   1. Client: cloudPushCardLevels calls rpc('save_card_unlocks', {p_rows}) and falls back to the upsert while rpcMissing().
--   2. SQL: save_card_unlocks(p_rows jsonb) (security definer, search_path '', grant to authenticated) upserts the caller's rows through the
--      same guard (the trigger stays) and returns the card ids it refused, so the client can keep them and say so.
--   3. When packs and fight rewards grant cards on the server (CHEAT2 H3), the RPC sets bramblewood.server_grant only for granted cards, and:
--   -- revoke insert, update on public.player_card_unlocks from anon, authenticated;
-- Rollback:
--   drop trigger if exists guard_card_unlock_write on public.player_card_unlocks;
--   drop function if exists public.guard_card_unlock_write();
--   delete from public.gain_budgets where bucket in ('cards_first_sync', 'card_levels_first_sync', 'cards_new_day', 'card_levels_day');
-- Check (rolled back: ends in an exception). A non-admin player WITH card rows, then one WITHOUT (a first sync):
--   do $$
--   declare uid uuid; fresh uuid; cid text; lvl int; res text := '';
--   begin
--     select u.profile_id into uid from public.player_card_unlocks u where not exists (select 1 from public.app_admins a where a.user_id = u.profile_id) limit 1;
--     select p.id into fresh from public.profiles p where not exists (select 1 from public.player_card_unlocks u where u.profile_id = p.id)
--       and not exists (select 1 from public.app_admins a where a.user_id = p.id) limit 1;
--     select card_id, level into cid, lvl from public.player_card_unlocks where profile_id = uid limit 1;
--     perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
--     set local role authenticated;
--     insert into public.player_card_unlocks (profile_id, card_id, level) values (uid, cid, lvl)
--       on conflict (profile_id, card_id) do update set level = excluded.level;
--     res := res || 'same-level upsert ok; ';
--     begin update public.player_card_unlocks set level = lvl + 301 where profile_id = uid and card_id = cid; res := res || '+301 levels ACCEPTED; ';
--     exception when others then res := res || '+301 levels refused (ok); '; end;
--     begin insert into public.player_card_unlocks (profile_id, card_id, level) select uid, 'secdb1-probe-' || g, 1 from generate_series(1, 301) g;
--       res := res || '301 new cards ACCEPTED; ';
--     exception when others then res := res || '301 new cards refused (ok); '; end;
--     insert into public.player_card_unlocks (profile_id, card_id, level) select uid, 'secdb1-probe-' || g, 1 from generate_series(1, 5) g;
--     res := res || '5 new cards ok; ';
--     if fresh is not null then
--       perform set_config('request.jwt.claims', json_build_object('sub', fresh, 'role', 'authenticated')::text, true);
--       insert into public.player_card_unlocks (profile_id, card_id, level) select fresh, 'secdb1-probe-' || g, 1 from generate_series(1, 400) g;
--       res := res || 'first sync of 400 ok; ';
--     end if;
--     raise exception 'SECDB1 #4: %', res;
--   end $$;

-- =====================================================================================================================================
-- #9. Ranked live matches: the host alone names the winner (M).
--   Evidence: report_live_match_result (SECURITY DEFINER, search_path 'public') refuses everyone but host_id, then moves both ratings up to
--   24 toward whatever winner the host names (the client's proposed ratings are only clamped). A draw (no winner) falls into the else branch
--   and counts as player 2's win. abandon_live_match lets either player end an active match with no rating change. find_ranked_match returns
--   any active match of the caller, and nothing closes an old one. live_matches: 0 rows ever (ranked is not launched): no backup.
--   Fix: both players report; ratings are computed on the server (Elo, K 24, zero-sum).
--     * report_live_match_result_v2(match, winner) -> jsonb. Your first report stands. Both in and equal: settled ('agreed'); different: no
--       rating change ('disputed'); only yours: 'waiting', and a repeat call 120 s or more later settles on it ('single'). Friendly: settled at
--       once, no rating. A draw never moves ratings.
--     * report_live_match_result (v1, old clients): the same as v2 for the caller; the rating arguments are ignored. So an old host's report
--       alone no longer settles a ranked match: ranked results wait for the client package (0 matches today).
--     * abandon_live_match: leaving after the OTHER player reported settles on their report ('left-after-report'); else abandoned, as today.
--     * find_ranked_match: an active match older than 45 minutes is closed as 'stale' (no rating) instead of holding both players forever.
--   Limit: the host's engine decides the match and the peer copies its broadcast (applyLiveStateSnapshot, arena_app.js:19745), so a modified
--   host client can still show the peer a fake result that the peer then agrees to. This closes the cheap hole (one REST call names any
--   winner); the server transcript check (verify-fight) is the full answer. A loser can always force 'disputed' (no rating): counted in result_note.
--   Client (later package, see the notes): both players call _v2 at the end (the host at arena_app.js:49489-49519 in resolveRoundCore, the peer
--   when a snapshot first says over), retry once after 125 s on 'waiting', show the returned ratings; rpcMissing -> the host calls v1 as today.
alter table public.live_matches add column if not exists reports jsonb not null default '{}'::jsonb;   -- {"<uid>": {"w": "<uid>|draw", "at": ts}}
alter table public.live_matches add column if not exists result_note text;  -- friendly | agreed | disputed | single | left-after-report | abandoned | stale

create or replace function public.live_match_settle(p_match_id uuid, p_winner text, p_note text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  m public.live_matches;
  w uuid;
  r1 numeric; r2 numeric; e1 numeric; d numeric := 0;
begin
  select * into m from public.live_matches where id = p_match_id for update;
  if not found or m.status <> 'active' then return null; end if;
  w := case when p_winner is null or p_winner = 'draw' then null else p_winner::uuid end;
  if m.ranked and w is not null then
    select coalesce(p.rating, 1500) into r1 from public.profiles p where p.id = m.player1_id;
    select coalesce(p.rating, 1500) into r2 from public.profiles p where p.id = m.player2_id;
    r1 := coalesce(r1, 1500); r2 := coalesce(r2, 1500);
    e1 := 1 / (1 + power(10::numeric, (r2 - r1) / 400));
    d := round(24 * ((case when w = m.player1_id then 1 else 0 end) - e1));
    update public.profiles set rating = r1 + d, updated_at = now() where id = m.player1_id;
    update public.profiles set rating = r2 - d, updated_at = now() where id = m.player2_id;
  end if;
  update public.live_matches set status = 'done', winner_id = w, ended_at = now(), result_note = p_note where id = m.id;
  return jsonb_build_object('status', 'done', 'note', p_note, 'winner_id', w,
    'player1_rating', case when m.ranked and w is not null then r1 + d end,
    'player2_rating', case when m.ranked and w is not null then r2 - d end);
end $$;
revoke all on function public.live_match_settle(uuid, text, text) from public, anon, authenticated;

create or replace function public.report_live_match_result_v2(p_match_id uuid, p_winner_id uuid)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  m public.live_matches;
  other uuid;
  mine jsonb;
  theirs jsonb;
begin
  if me is null then raise exception 'sign in required'; end if;
  select * into m from public.live_matches where id = p_match_id for update;
  if not found then raise exception 'match not found'; end if;
  if me <> m.player1_id and me <> m.player2_id then raise exception 'not a participant in this match'; end if;
  if m.status <> 'active' then
    return jsonb_build_object('status', m.status, 'note', m.result_note, 'winner_id', m.winner_id, 'already', true);
  end if;
  if p_winner_id is not null and p_winner_id <> m.player1_id and p_winner_id <> m.player2_id then
    raise exception 'winner must be one of the two match players';
  end if;
  if not m.ranked then
    return public.live_match_settle(m.id, coalesce(p_winner_id::text, 'draw'), 'friendly');
  end if;
  other := case when me = m.player1_id then m.player2_id else m.player1_id end;
  mine := m.reports -> me::text;
  if mine is null then
    mine := jsonb_build_object('w', coalesce(p_winner_id::text, 'draw'), 'at', now());
    update public.live_matches set reports = m.reports || jsonb_build_object(me::text, mine) where id = m.id;
  end if;
  theirs := m.reports -> other::text;
  if theirs is not null then
    if theirs->>'w' = mine->>'w' then return public.live_match_settle(m.id, mine->>'w', 'agreed'); end if;
    return public.live_match_settle(m.id, 'draw', 'disputed');
  end if;
  if (mine->>'at')::timestamptz <= now() - interval '120 seconds' then
    return public.live_match_settle(m.id, mine->>'w', 'single');
  end if;
  return jsonb_build_object('status', 'waiting');
end $$;
revoke all on function public.report_live_match_result_v2(uuid, uuid) from public, anon;
grant execute on function public.report_live_match_result_v2(uuid, uuid) to authenticated;

create or replace function public.report_live_match_result(p_match_id uuid, p_winner_id uuid, p_player1_new_rating numeric, p_player2_new_rating numeric)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.report_live_match_result_v2(p_match_id, p_winner_id);   -- SECDB1: the caller's report; the rating arguments are ignored
end $$;
revoke all on function public.report_live_match_result(uuid, uuid, numeric, numeric) from public, anon;
grant execute on function public.report_live_match_result(uuid, uuid, numeric, numeric) to authenticated;

create or replace function public.abandon_live_match(p_match_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  m public.live_matches;
  theirs jsonb;
begin
  select * into m from public.live_matches where id = p_match_id for update;
  if not found or m.status <> 'active' then return; end if;
  if me is null or (me <> m.player1_id and me <> m.player2_id) then raise exception 'not a participant in this match'; end if;
  theirs := m.reports -> (case when me = m.player1_id then m.player2_id else m.player1_id end)::text;
  if m.ranked and theirs is not null then
    perform public.live_match_settle(m.id, theirs->>'w', 'left-after-report');
    return;
  end if;
  update public.live_matches set status = 'abandoned', ended_at = now(), result_note = 'abandoned' where id = p_match_id;
end $$;
revoke all on function public.abandon_live_match(uuid) from public, anon;
grant execute on function public.abandon_live_match(uuid) to authenticated;

create or replace function public.find_ranked_match(p_rating numeric, p_deck jsonb, p_character text, p_leader text)
returns public.live_matches
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  existing public.live_matches;
  opp public.live_queue;
  new_match public.live_matches;
  host uuid;
begin
  if me is null then
    raise exception 'not authenticated';
  end if;

  -- Already matched by someone else's call since we last checked? (SECDB1: an active match older than 45 minutes is closed as stale,
  -- no rating change, instead of pulling both players back into it on every queue)
  select * into existing from public.live_matches
    where status = 'active' and (player1_id = me or player2_id = me)
    order by created_at desc limit 1;
  if found then
    if existing.created_at > now() - interval '45 minutes' then
      return existing;
    end if;
    update public.live_matches set status = 'abandoned', ended_at = now(), result_note = 'stale'
      where status = 'active' and (player1_id = me or player2_id = me) and created_at <= now() - interval '45 minutes';
  end if;

  -- Make sure we're in the queue (upsert keeps rating/deck fresh on every poll).
  insert into public.live_queue (profile_id, rating, deck_counts, character_id, leader_id)
    values (me, p_rating, p_deck, p_character, p_leader)
    on conflict (profile_id) do update set
      rating = excluded.rating, deck_counts = excluded.deck_counts,
      character_id = excluded.character_id, leader_id = excluded.leader_id;

  -- Look for the closest-rated other waiting player, oldest first as a tiebreak.
  select * into opp from public.live_queue
    where profile_id <> me
    order by abs(rating - p_rating) asc, queued_at asc
    limit 1
    for update skip locked;

  if not found then
    return null; -- still waiting
  end if;

  delete from public.live_queue where profile_id in (me, opp.profile_id);

  -- Deterministic host pick (smaller uuid) so both clients agree on who runs the engine.
  host := least(me, opp.profile_id);

  if host = me then
    insert into public.live_matches (player1_id, player2_id, player1_rating, player2_rating,
      player1_deck, player2_deck, player1_character, player2_character, player1_leader, player2_leader, host_id)
      values (me, opp.profile_id, p_rating, opp.rating, p_deck, opp.deck_counts,
        p_character, opp.character_id, p_leader, opp.leader_id, host)
      returning * into new_match;
  else
    insert into public.live_matches (player1_id, player2_id, player1_rating, player2_rating,
      player1_deck, player2_deck, player1_character, player2_character, player1_leader, player2_leader, host_id)
      values (opp.profile_id, me, opp.rating, p_rating, opp.deck_counts, p_deck,
        opp.character_id, p_character, opp.leader_id, p_leader, host)
      returning * into new_match;
  end if;

  return new_match;
end $$;
revoke all on function public.find_ranked_match(numeric, jsonb, text, text) from public, anon;
grant execute on function public.find_ranked_match(numeric, jsonb, text, text) to authenticated;
-- Rollback (the live bodies of 2026-12-09, search_path 'public'; then drop what #9 added):
--   create or replace function public.report_live_match_result(p_match_id uuid, p_winner_id uuid, p_player1_new_rating numeric, p_player2_new_rating numeric)
--   returns void language plpgsql security definer set search_path to 'public' as $f$
--   declare m public.live_matches; r1 numeric; r2 numeric; n1 numeric; n2 numeric; k constant numeric := 24;
--   begin
--     select * into m from public.live_matches where id = p_match_id for update;
--     if not found then raise exception 'match not found'; end if;
--     if m.host_id <> auth.uid() then raise exception 'only the match host can report its result'; end if;
--     if m.status <> 'active' then return; end if;
--     if p_winner_id is not null and p_winner_id <> m.player1_id and p_winner_id <> m.player2_id then
--       raise exception 'winner must be one of the two match players'; end if;
--     if not m.ranked then
--       update public.live_matches set status = 'done', winner_id = p_winner_id, ended_at = now() where id = p_match_id; return; end if;
--     select coalesce(rating, 1500) into r1 from public.profiles where id = m.player1_id;
--     select coalesce(rating, 1500) into r2 from public.profiles where id = m.player2_id;
--     r1 := coalesce(r1, 1500); r2 := coalesce(r2, 1500);
--     n1 := least(r1 + k, greatest(r1 - k, coalesce(p_player1_new_rating, r1)));
--     n2 := least(r2 + k, greatest(r2 - k, coalesce(p_player2_new_rating, r2)));
--     if p_winner_id = m.player1_id then n1 := greatest(n1, r1); n2 := least(n2, r2);
--     else n2 := greatest(n2, r2); n1 := least(n1, r1); end if;
--     update public.live_matches set status = 'done', winner_id = p_winner_id, ended_at = now() where id = p_match_id;
--     update public.profiles set rating = n1, updated_at = now() where id = m.player1_id;
--     update public.profiles set rating = n2, updated_at = now() where id = m.player2_id;
--   end; $f$;
--   create or replace function public.abandon_live_match(p_match_id uuid)
--   returns void language plpgsql security definer set search_path to 'public' as $f$
--   declare m public.live_matches;
--   begin
--     select * into m from public.live_matches where id = p_match_id for update;
--     if not found or m.status <> 'active' then return; end if;
--     if auth.uid() <> m.player1_id and auth.uid() <> m.player2_id then raise exception 'not a participant in this match'; end if;
--     update public.live_matches set status = 'abandoned', ended_at = now() where id = p_match_id;
--   end; $f$;
--   find_ranked_match: the body above without the five SECDB1 lines after "if found then" (they become "return existing;"), search_path 'public'.
--   drop function if exists public.report_live_match_result_v2(uuid, uuid);
--   drop function if exists public.live_match_settle(uuid, text, text);
--   alter table public.live_matches drop column if exists reports, drop column if exists result_note;
-- Check (rolled back: ends in an exception). Two existing profiles, five probe matches:
--   do $$
--   declare a uuid; b uuid; ra numeric; rb numeric; m1 uuid; m2 uuid; m3 uuid; m4 uuid; m5 uuid; j jsonb; res text := '';
--   begin
--     select id into a from public.profiles order by id limit 1;
--     select id into b from public.profiles where id <> a order by id limit 1;
--     select rating into ra from public.profiles where id = a; select rating into rb from public.profiles where id = b;
--     insert into public.live_matches (player1_id, player2_id, host_id, ranked) values (a, b, a, true) returning id into m1;
--     insert into public.live_matches (player1_id, player2_id, host_id, ranked) values (a, b, a, true) returning id into m2;
--     insert into public.live_matches (player1_id, player2_id, host_id, ranked) values (a, b, a, true) returning id into m3;
--     insert into public.live_matches (player1_id, player2_id, host_id, ranked) values (a, b, a, true) returning id into m4;
--     insert into public.live_matches (player1_id, player2_id, host_id, ranked, created_at) values (a, b, a, true, now() - interval '50 minutes') returning id into m5;
--     set local role authenticated;
--     perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
--     j := public.report_live_match_result_v2(m1, a); res := res || 'm1 host: ' || (j->>'status') || ' (waiting); ';
--     perform public.report_live_match_result(m2, a, 9999, 0);                                   -- old host call
--     j := public.report_live_match_result_v2(m4, a);
--     perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
--     j := public.report_live_match_result_v2(m1, b); res := res || 'm1 peer disagrees: ' || (j->>'note') || ' (disputed); ';
--     j := public.report_live_match_result_v2(m2, a); res := res || 'm2 peer agrees: ' || (j->>'note') || ' ' || coalesce(j->>'player1_rating', '-') || '/' || coalesce(j->>'player2_rating', '-') || '; ';
--     j := public.report_live_match_result_v2(m3, b); perform public.abandon_live_match(m3);    -- reports itself, then leaves
--     perform public.abandon_live_match(m4);                                                   -- leaves after the other's report
--     reset role;
--     res := res || 'm3 ' || (select status || '/' || result_note from public.live_matches where id = m3) || ' (abandoned, no rating); ';
--     res := res || 'm4 ' || (select status || '/' || result_note from public.live_matches where id = m4) || ' (done/left-after-report); ';
--     perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
--     set local role authenticated;
--     perform public.find_ranked_match(1500, '{}'::jsonb, 'castle', null);
--     reset role;
--     res := res || 'm5 ' || (select status || '/' || result_note from public.live_matches where id = m5) || ' (abandoned/stale); ';
--     res := res || 'ratings before ' || ra || '/' || rb;
--     raise exception 'SECDB1 #9: %', res;
--   end $$;

-- =====================================================================================================================================
-- #19. Old backup tables in the live database (S).
--   Evidence (advisor 0008, pg_stat_user_tables): seven card_overrides_backup_* tables, RLS on, no policy, no primary key, no anon /
--   authenticated grants, 1.3 MB together: _20261019 (74 rows), _20261021 (18), _20261106 (68), _20261119 (267), _20261201_maporder1a (89),
--   _fold9_20261206 (25), _fold9b_20261206 (9). Same columns as card_overrides.
--   Correction to the scan: player_progress_backup is NOT a leftover. guard_progress_shrink (live since 11-02) writes the old blob there before
--   a shrinking save; dropping it would make those saves fail. It stays (0 rows today); a comment records why it has no policy.
--   Backup, step 1 (the coordinator, read-only, before the drop): save each table to supabase/backups/<table>.json with
--     select coalesce(jsonb_agg(to_jsonb(b) - 'updated_by' order by b.id), '[]'::jsonb) from public.<table> b;
--   (updated_by, an account id, is left out as in docs/balance/server-overrides/ dumps.) FOLD9's rollback then reads the JSON.
--   Step 2 (below): each table is dropped only if its row count still equals the count recorded above.
do $$
declare
  t record; n bigint;
begin
  for t in select * from (values
      ('card_overrides_backup_20261019', 74), ('card_overrides_backup_20261021', 18), ('card_overrides_backup_20261106', 68),
      ('card_overrides_backup_20261119', 267), ('card_overrides_backup_20261201_maporder1a', 89),
      ('card_overrides_backup_fold9_20261206', 25), ('card_overrides_backup_fold9b_20261206', 9)) v(tbl, n_rows) loop
    if to_regclass('public.' || t.tbl) is null then continue; end if;
    execute format('select count(*) from public.%I', t.tbl) into n;
    if n = t.n_rows then
      execute format('drop table public.%I', t.tbl);
    else
      raise notice 'SECDB1 #19: % has % rows, recorded %: kept', t.tbl, n, t.n_rows;
    end if;
  end loop;
end $$;
comment on table public.player_progress_backup is
  'Server-only: guard_progress_shrink writes the old progress blob here before a shrinking save. RLS on with no policy on purpose (SECDB1 2026-12-09).';
-- Rollback, per table (from its JSON file; RLS on, players revoked, as before):
--   create table public.card_overrides_backup_20261019 as
--     select * from jsonb_populate_recordset(null::public.card_overrides, '<contents of supabase/backups/card_overrides_backup_20261019.json>'::jsonb);
--   alter table public.card_overrides_backup_20261019 enable row level security;
--   revoke all on public.card_overrides_backup_20261019 from anon, authenticated;
-- Check (read-only):
--   select to_regclass('public.card_overrides_backup_20261119') as gone,             -- null
--          to_regclass('public.player_progress_backup') as kept;                     -- player_progress_backup

-- =====================================================================================================================================
-- #16. player_card_unlocks: 16 MB for 968 rows (S, owner-run maintenance; NOT part of the script above).
--   Evidence (pg_stat_user_tables): heap 16 MB, indexes 472 kB, 968 live rows, 0 dead rows (autovacuum 2026-12-08 15:33 made the space
--   reusable but never returns it), 2,981 inserts and 424,559 updates (mostly before NET1's diff-only saves, 11-12).
--   VACUUM can't run inside a transaction: the owner runs these one at a time in the dashboard's SQL editor, at a quiet hour. VACUUM FULL
--   rewrites the same rows (no row changes, no backup) under an exclusive lock: under a second for 968 rows; saves in that second wait.
--   1. vacuum (full, analyze) public.player_card_unlocks;
--   2. select pg_size_pretty(pg_relation_size('public.player_card_unlocks'));          -- expect well under 1 MB
--   3. after the next release (so its timings measure NET1 and SECDB1): select extensions.pg_stat_statements_reset();
--   Rollback: none needed (nothing to undo).

-- =====================================================================================================================================
-- After applying (read-only), then each section's checks above:
--   select tgname, tgrelid::regclass from pg_trigger where tgname in ('guard_raid_attempt', 'guard_card_unlock_write');
--   select proname, prosecdef, proconfig from pg_proc where pronamespace = 'public'::regnamespace and proname in
--     ('guard_raid_attempt', 'guard_card_unlock_write', 'live_match_settle', 'report_live_match_result_v2', 'report_live_match_result',
--      'abandon_live_match', 'find_ranked_match');                                     -- all prosecdef true, search_path=""
--   Normal play: the next real raid attempt, card save and sign-in in the API logs return 2xx (query_logs, edge_logs, status >= 400 on
--   /rest/v1/raid_week_attempts and /rest/v1/player_card_unlocks), and gain_budgets fills only with small counts.
--   Then get_advisors security: 0029 stays 34 (decrement_raid_boss_hp leaves, report_live_match_result_v2 joins); 0008 falls 11 -> 4.
--   And get_advisors performance: the new raid_week_attempts_owner_cycle index covers its owner_id foreign key.
