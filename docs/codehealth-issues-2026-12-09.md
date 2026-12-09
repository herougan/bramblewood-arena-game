# Code health issues 2026-12-09 (package CODEAI1): ready to file

Not filed: filing waits on the tracker choice (decision AIPIPE1-1, GitHub Issues recommended). Each block is one issue: the title line, the labels, then the body.
Ranked as in `docs/codehealth-2026-12-09.md` (player impact, then risk, then effort). Lines are as of commit cd3672f2e. "Owner" marks a change that needs the owner's "apply it" (schema, RLS / auth, player data, rewards).

---
### 1. First visit on a mid phone: 4.2 MB before the game starts
Labels: `performance`, `area:ui`, `size:L`, `codehealth`

**Where:** the built page; boot scripts `assets/js/app.*.js` (8.3 MB raw) and `engine.*.js` (3.1 MB raw).
**What:** cold load in headless Chromium at 4x CPU (medians of 3, no network throttle): 4.16 MB in 78 requests (app 1.71 MB and engine 0.78 MB brotli, emoji atlas 0.65 MB, index.html 0.52 MB, 60 art files 0.50 MB); FCP 484 ms, DOMContentLoaded 2,328 ms, main-thread task 3,780 ms (script 1,668 ms). The bytes alone take about 3.3 s at 10 Mbit/s and about 21 s on Lighthouse's slow 4G (1.6 Mbit/s). Warm visits are fine (522 KB, the scripts come from cache).
**Why it matters:** every player pays it on every cold visit; the plan's target is first load under 3 s at p75 on a mid phone.
**Fix sketch:** AUDIT1's package 2: cut the screens the first minute never runs (editors, Admin, co-op, raid claim, pack animation; 3.0 MB of app functions the tour never reached) into deferred scripts loaded on first open, the entry left as a stub; see whether the emoji atlas can load after the first screen. Guard with `tools/audit/budget.json` and `node tools/audit/measure.js 3 4`.
**Found by:** `tools/codehealth/run.sh load` (tools/audit/measure.js at 4x CPU), AUDIT1 coverage.

---
### 2. Any new account can put itself first on the Ranking
Labels: `security`, `area:db`, `size:S`, `owner-decision`, `codehealth`

**Where:** Supabase `public.profiles` (column grants: `authenticated` may INSERT `rating`; no CHECK); read by `arena_app.js:66210` (top 50 by rating, no filter).
**What:** players cannot UPDATE `rating`, but the profile INSERT (policy `own profile insert`) accepts any rating. An anonymous sign-in plus one REST insert with `rating: 99999` lands at #1.
**Why it matters:** the public leaderboard is the ranked mode's face; one script spoils it for everyone.
**Fix sketch:** `revoke insert (rating) on public.profiles from authenticated, anon;` (the column default gives 1500), or a BEFORE INSERT trigger that sets `new.rating := 1500` unless `is_app_admin()`. Owner.
**Found by:** read-only SQL on `information_schema.column_privileges`.

---
### 3. One account can finish the weekly raid and top its board
Labels: `security`, `area:db`, `size:M`, `owner-decision`, `codehealth`

**Where:** Supabase `public.raid_week_attempts` (policy `insert own raid attempt`; CHECK `damage between 0 and 10000`; trigger `check_raid_attempt_instance` checks only the instance).
**What:** the client inserts its own damage rows; nothing limits how many. The week's damage is the sum of these rows (`admin_raid_damage` deals damage by inserting them), so a loop of 10,000-damage inserts kills the boss and fills the board. Guild seeds are capped (`credit_guild_seeds`), the board and the boss are not.
**Why it matters:** the raid is shared by every player for the week.
**Fix sketch:** a BEFORE INSERT guard: at most N rows per owner per boss per cycle and one per fight time (`fought_at` at least 30 s apart), or insert only through an RPC tied to a `fight_sessions` row like `submit_fight`. Owner.
**Found by:** Supabase policies, constraints and trigger bodies (read-only).

---
### 4. Any player can unlock and level any card through the REST API
Labels: `security`, `area:db`, `size:L`, `owner-decision`, `codehealth`

**Where:** Supabase `public.player_card_unlocks` (policy `own unlocks write`, ALL; only CHECK `card_copies_ok(copies)`; no guard trigger).
**What:** `player_currencies` has guard triggers and gain budgets; card unlocks have none, so a signed-in player can upsert every card at any level.
**Why it matters:** the collection and the market (`create_listing_v2` trusts the saved collection) depend on it; fights already go through `start_fight` / `claim_fight_reward`.
**Fix sketch:** a guard trigger like `guard_currency_write` (new cards and level-ups only within a per-day budget, admins exempt), then unlocks through RPCs. Owner (rewards).
**Found by:** Supabase advisors context, policies, triggers (read-only).

---
### 5. A failed guild join leaves the button stuck on "Joining…"
Labels: `bug`, `area:ui`, `size:S`, `codehealth`

**Where:** `arena_app.js:66631`
**What:** `showMsg(res.error, true)` runs in the guild browser, but `showMsg` is a local of another function (`arena_app.js:15628`). A join error throws a ReferenceError before `b.disabled = false`, so the button stays disabled and no message shows.
**Why it matters:** a player who hits a full or closed guild sees nothing happen and cannot retry without leaving the tab.
**Fix sketch:** do what the Create path does three lines up: `msgEl.textContent = res.error; msgEl.classList.add('is-err'); showToast(res.error, 'error');`, then re-enable the button. One smoke test with a stubbed `joinGuild` error.
**Found by:** ESLint `no-undef` (scope-aware).

---
### 6. Map node 12-4 loses its Grasping Briars rule
Labels: `bug`, `area:content`, `size:S`, `codehealth`

**Where:** `arena_app.js:25765` (Map 12, node `12-4`)
**What:** the node's object literal has `rules` twice: `{graspingBriars:true}` (ENG10, 10-26) and, later on the line, `{"bishopPath":true}` written by a tune tool. The later key wins, so Grasping Briars never applies.
**Why it matters:** a road fight inside Maps 0-20 plays with a different rule than its design and its tune record say.
**Fix sketch:** decide the intended rule (or merge `{graspingBriars:true, bishopPath:true}`), keep one key, rerun the road measure for Map 12.
**Found by:** ESLint `no-dupe-keys`.

---
### 7. Every release re-downloads all card overrides for every player
Labels: `performance`, `area:db`, `size:S`, `codehealth`

**Where:** `arena_app.js:5522` (`net1OvrLoadRows`, cache keyed by `BUILD_ID`); Supabase `card_overrides` (283 live rows, 264 KB).
**What:** the overrides cache is dropped on each build, so the first boot after a release reads the whole table (26,310 full reads since 10-02).
**Why it matters:** a slower first boot after each release for everyone; and the rows are inputs that belong in `canonical/cards.json`.
**Fix sketch:** fold the 283 rows into `canonical/cards.json` with the fold tools and clear them (standing permission: back up, SQL in `supabase/proposed/`, report). Optional: keep the cache across builds and refetch only rows newer than its `at`.
**Found by:** `pg_stat_statements`, `pg_stat_user_tables` (read-only).

---
### 8. Rallied units show their base Attack while a round plays back
Labels: `bug`, `area:ui`, `size:S`, `codehealth`

**Where:** `arena_app.js:42883` (`replayCardLike`)
**What:** the snapshot object sets `rallyBonus: rc.rallyBonus||0` and, further along the same literal, `rallyBonus:0`. The later key wins, so `boardCardHTML` (`arena_app.js:45355`, Attack = atk + rallyBonus + ...) draws rallied units without their bonus during the round animation.
**Why it matters:** the Attack plate flickers to a wrong number in every round with a Rally unit.
**Fix sketch:** delete the second `rallyBonus:0`; check with a Rally fight screenshot mid-round.
**Found by:** ESLint `no-dupe-keys`.

---
### 9. Ranked live matches: the host alone names the winner
Labels: `security`, `area:db`, `size:M`, `owner-decision`, `codehealth`

**Where:** Supabase RPC `report_live_match_result` (SECURITY DEFINER).
**What:** only the host may report; ratings are clamped to ±24 and pushed toward the named winner, but the winner is whatever the host sends.
**Why it matters:** a dishonest host gains 24 rating per ranked match. `live_matches` has 0 rows, so this is before launch: the cheapest moment to fix.
**Fix sketch:** both players report and must agree (else void), or the server checks a transcript as `submit_fight` does. Owner.
**Found by:** Supabase advisor `authenticated_security_definer_function_executable`, function body (read-only).

---
### 10. Seven calls point at functions that do not exist (features silently missing)
Labels: `bug`, `area:ui`, `size:S`, `codehealth`

**Where:** `arena_app.js:14661` and `:14675` (`renderTopbar`: the top bar is not refreshed after an achievement claim), `:34409` (`renderCollection`: the Collection stays stale after an egg hatches), `:68335` (`playerLevel`: the level is never recorded), `:24667` and `:34071` (`confettiBurst`), `:63177` (`syncActiveDeckFromCounts`), `:4464` (`mySightedCardIds`), `:62833` (`updateEnergyHud`, inside the dead block of #18).
**What:** each call sits behind a `typeof` or `window.X &&` guard, so nothing throws; the names exist nowhere in the page, so the branch never runs.
**Why it matters:** small UI refreshes players expect quietly do not happen.
**Fix sketch:** for each, decide what it meant and point it there or delete the branch: the level has `levelFromXp` (`arena_app.js:24033`); no top-bar or collection re-render exists under any similar name, so those two need the screen's own refresh found first.
**Found by:** ESLint `no-undef` (the names `deps.js` found in no script).

---
### 11. The trap and burn-away sound never plays
Labels: `bug`, `area:ui`, `size:S`, `codehealth`

**Where:** `arena_app.js:56541`
**What:** `snd(ev.kind === 'trap' ? 'bite' : 'burnAway')` calls a `snd` that is local to other functions (`:7672`, `:57027`); here it throws and the `try` swallows it.
**Why it matters:** a missing cue on a visible board event.
**Fix sketch:** `try{ SoundKit[k] && SoundKit[k](); }catch(e){}` inline, or define the same one-line `snd` in this function.
**Found by:** ESLint `no-undef`.

---
### 12. The old Online Raid RPC lets any account drain a raid boss
Labels: `security`, `area:db`, `size:S`, `owner-decision`, `codehealth`

**Where:** Supabase RPC `decrement_raid_boss_hp`; caller `arena_app.js:39957` (`logRaidAttempt`, the legacy Online Raid).
**What:** no proof of a fight: any signed-in account may take up to the boss's HQ HP once a minute. `raid_attempts` and `raid_hit_log` hold 0 rows ever, so the path is unused.
**Why it matters:** an exploitable endpoint for a mode nobody plays.
**Fix sketch:** `revoke execute on function public.decrement_raid_boss_hp(text, integer) from authenticated;` then delete `logRaidAttempt` and the Online Raid entry (`arena_app.js:39930`) once confirmed unreachable. Owner (RPC grant).
**Found by:** Supabase advisor, `pg_stat_user_tables`, `grep`.

---
### 13. The Test Lab spawns cards with fewer arrival steps than real fights
Labels: `tech-debt`, `area:engine`, `size:M`, `codehealth`

**Where:** `bramblewood-engine.js:5327` (play from hand), `:5375` (`debugSpawnCard`), `:5843` (`summonLeader`)
**What:** the arrival sequence (stats, play event, Ready, coin, chains) is copied three times and has drifted: only the hand path emits the Vanguard event and `consterned`.
**Why it matters:** Lab results the owner balances with can differ from real fights; every new arrival rule must be added three times.
**Fix sketch:** one `arriveOnBoard(players, sideOf, playerId, card, stats, events, opts)` used by all three; the engine scenarios and card matrix as the guard.
**Found by:** jscpd (20 and 13 lines), then reading the three paths.

---
### 14. Client errors and real load times are not measured
Labels: `observability`, `area:ui`, `size:S`, `codehealth`

**Where:** `arena_template.html` / `arena_app.js`: no `window` `error` or `unhandledrejection` handler; no real-user timing.
**What:** the SLOs in `docs/codehealth-2026-12-09.md` (load p75, error rate) cannot be measured today.
**Why it matters:** regressions reach players unseen; the release check has only lab numbers.
**Fix sketch:** about 20 lines: count errors per session, send the first 3 (message, file:line, build id) and a 10% sample of navigation timings (FCP, DOMContentLoaded, device memory) as `feedback` rows with `category` `error` / `vitals` (the table already takes anon inserts; no schema change); the Admin feedback view filters them out.
**Found by:** `grep`.

---
### 15. Two `localDayKey` functions with different formats
Labels: `tech-debt`, `area:ui`, `size:S`, `codehealth`

**Where:** `arena_app.js:21376` (returns `2026-12-9`) and `arena_app.js:25286` (returns `2026-12-09`; wins by hoisting)
**What:** every caller gets the padded form today; the first copy is dead and misleading.
**Why it matters:** deleting the wrong copy changes every day key at once (daily claims, streaks).
**Fix sketch:** delete `:21376`; a test that pins `localDayKey(new Date(2026, 0, 5)) === '2026-01-05'`.
**Found by:** ESLint `no-redeclare`.

---
### 16. `player_card_unlocks` is 16 MB for 968 rows
Labels: `performance`, `area:db`, `size:S`, `owner-decision`, `codehealth`

**Where:** Supabase `public.player_card_unlocks`
**What:** 427,543 writes (mostly before NET1's diff-only saves) left a 16 MB heap; the sign-in read averages 115 ms (max 327 ms), the upserts 194 ms and 593 ms on average.
**Why it matters:** sign-in and save latency for every signed-in player.
**Fix sketch:** `vacuum full public.player_card_unlocks;` at a quiet hour (locks the table for seconds), then `select pg_stat_statements_reset();` after the next release to measure NET1's effect. Owner (maintenance write).
**Found by:** `pg_stat_user_tables`, `pg_stat_statements` (read-only).

---
### 17. Complexity hotspots in the fight renderer and resolver
Labels: `tech-debt`, `area:engine`, `size:L`, `codehealth`

**Where:** `arena_app.js:58709` `renderVfxForEvent` (cyclomatic complexity 1099), `:48671` `resolveRoundCore` (711), `:53091` `logText` (448), `bramblewood-engine.js:11707` `resolveCombatInner` (432); 34 functions over 100.
**What:** one switch-like body per event kind.
**Why it matters:** each new skill edits the same huge functions; regressions hide in them.
**Fix sketch:** an event-kind to handler table, moving one kind at a time, starting with `renderVfxForEvent`; the effects tests and screenshots as the guard.
**Found by:** ESLint `complexity`.

---
### 18. Dead code: 62 unreferenced functions and disabled blocks
Labels: `tech-debt`, `size:M`, `codehealth`

**Where:** largest `battleRecommendation` `arena_app.js:28594`; `factionPackShelfHTML` `arena_app.js:65665` (returns `''` since 10-14, its translated body unreachable); `if(true || ...)` `arena_app.js:62130`; `const sb = null; if(sb)` `arena_app.js:62833`; 141 unused locals.
**What:** 19 KB of never-called functions plus blocks switched off in place.
**Why it matters:** parse cost, misleading reads, and translations paid 13 times for text nobody sees.
**Fix sketch:** one sweep with `/tmp/codehealth-<date>/unused.json` as the list; delete the TX keys and their 12 pack rows with them.
**Found by:** AUDIT1 static pass, ESLint `no-unreachable`, `no-constant-binary-expression`, `no-unused-vars`.

---
### 19. Eight old backup tables in the live database
Labels: `tech-debt`, `area:db`, `size:S`, `owner-decision`, `codehealth`

**Where:** Supabase `card_overrides_backup_20261019`, `_20261021`, `_20261106`, `_20261119`, `_20261201_maporder1a`, `_fold9_20261206`, `_fold9b_20261206`, `player_progress_backup`.
**What:** about 1.4 MB, no primary key, RLS on with no policy (advisor notices 0004 and 0008).
**Why it matters:** advisor noise hides real notices; old player data kept for no reason.
**Fix sketch:** export each to `supabase/backups/` (JSON), then drop. Owner (schema).
**Found by:** Supabase advisors, `pg_stat_user_tables`.

---
### 20. New database functions are open to every signed-in player by default
Labels: `security`, `area:db`, `size:S`, `owner-decision`, `codehealth`

**Where:** Supabase schema `public`: 34 SECURITY DEFINER functions executable by `authenticated` (advisor 0029).
**What:** all 34 reference `auth.uid()` or `is_app_admin()` (checked by query); seven were read in full: the five `admin_*` check `is_app_admin()` first, and #9 and #12 are the weak ones. Nothing stops the next function from shipping open.
**Why it matters:** one forgotten check in a future SECURITY DEFINER function is a hole for every player account.
**Fix sketch:** make new functions closed by default (`alter default privileges in schema public revoke execute on functions from public, anon, authenticated;`), grant each RPC explicitly in its migration, and add a check to the package reviewer: a new SECURITY DEFINER function needs its `auth.uid()` / `is_app_admin()` line and its grant. Owner (auth).
**Found by:** Supabase advisors, function bodies (read-only).
