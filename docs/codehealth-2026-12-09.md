# Code health 2026-12-09 (package CODEAI1)

Classic scanners first, then every finding read in the code; the database read-only (advisors and SQL). Builds on AUDIT1 (`docs/audit/audit-2026-12-06.md`: bytes, coverage, hot loops).
Rerun: `bash tools/codehealth/run.sh` (steps one at a time; JSON in `/tmp/codehealth-<date>`, counts from `node tools/codehealth/summary.js <dir>`). Issue texts: `docs/codehealth-issues-2026-12-09.md` (not filed: AIPIPE1-1).

## Tools and counts (commit cd3672f2e)
| Tool | Counts | Read and kept |
|---|---|---|
| `deps.js` (script order; knip and madge need imports, the page has none) | 35 scripts and the template's inline script in 4 blocks, 44 cross-file edges, 1 cycle (arena_app ↔ skillfx / ui-story / ui-world / ui-places, calls at run time), 0 load-order risks, 0 duplicate top-level names, 0 browser-name clashes | clean |
| Unused functions (AUDIT1 static pass) | 62 never referenced (19 KB), 27 only by tests | #18 |
| ESLint, page scripts | complexity > 20: 501 (34 over 100), no-unused-vars 141, max-depth > 5: 41, max-lines > 150: 23, no-undef 22, no-dupe-keys 14, no-func-assign 12, no-unreachable 2, no-constant-binary-expression 2, no-redeclare 1 | #5 #6 #8 #10 #11 #15 #17 #18 |
| ESLint, tools + tests (bug rules) | no-undef 207 (Effects Lab / hub harness globals), no-self-compare 40, unused directives 25, other 7 | 0 |
| jscpd (12+ lines, all page scripts) | 16 clones, 413 lines (0.36% of 115,335) | #13 |
| Semgrep (semgrep-rules `javascript/browser` + `lang`; the registry is blocked here) | 7,987 matches, 0 scan errors (arena_app.js in 18 parts): `{…}` without `$` inside a template literal 3,614, HTML in template 3,002, innerHTML / document methods 1,059, stringify keys 126, dynamic method 75, native dialogs 32, other 79 | 0 (32 native `confirm` / `alert` noted) |
| Load (headless Chromium, 390 px, 4x CPU, built page, no network throttle; medians of 3) | cold: 4.16 MB in 78 requests (app 1.71 MB, engine 0.78 MB, emoji atlas 0.65 MB, index.html 0.52 MB, 60 art files 0.50 MB); FCP 484 ms, DOMContentLoaded 2,328 ms, main-thread task 3,780 ms (script 1,668 ms); warm: 522 KB, DOMContentLoaded 2,662 ms; 0 page errors; load average 6.8 on 2 cores (unthrottled check: DOMContentLoaded 1.5 s) | #1 |
| Supabase advisors | security 46 (34 SECURITY DEFINER RPCs callable when signed in, 11 RLS tables with no policy, leaked-password check off); performance 31 (14 unindexed FKs, 7 tables without a PK, 10 unused indexes); per-row RLS (`auth_rls_initplan`) 0 | #2-4 #9 #12 #16 #19 #20 |

Dropped after reading: no-func-assign (the `bwGate` lazy loaders, the tutorial and `?tod=` overrides), no-self-compare (seeded replays compared twice on purpose), no-undef in Node-only branches or behind `typeof` for names that exist (8 of 22), 11 of 14 duplicate keys (same value twice; `shieldCall` in the Effects Lab table is a retired skill), the fx-a..h prelude clone (copied on purpose: "no batch depends on another"), Semgrep's matches (CSS inside template literals, innerHTML fed by escaped or built-in text, internal-key assignments). Player names reach HTML escaped (7 of 7 `display_name` templates).

## Top 20 (player impact, then risk, then effort)
| # | Where | What, and why it matters | Fix sketch | Size |
|---|---|---|---|---|
| 1 | built page (app 8.3 MB, engine 3.1 MB raw) | first visit: 4.16 MB before the game starts; the CPU part is 2.3 s at 4x, but the bytes add about 3.3 s at 10 Mbit/s (21 s on Lighthouse's slow 4G), so the 3 s p75 goal fails on bytes first | AUDIT1 package 2: defer editors, Admin, co-op, raid claim, pack animation (3.0 MB of app functions the tour never ran); see whether the 0.65 MB emoji atlas can follow the first screen | L |
| 2 | Supabase `profiles`; `arena_app.js:66210` | INSERT may set `rating` (no CHECK); an anonymous account inserts 99999 and tops the unfiltered top-50 Ranking | revoke INSERT (rating); default 1500 (owner) | S |
| 3 | Supabase `raid_week_attempts` | client-written damage rows (≤ 10,000 each), no per-player limit; the week's boss and board are their sum, so one script ends the raid | per-owner / per-cycle guard trigger, or insert via a fight-session RPC (owner) | M |
| 4 | Supabase `player_card_unlocks` | `own unlocks write` (ALL), no guard trigger (currencies have three): any card at any level by REST; the market trusts it | guard trigger with a daily budget, then RPC-only unlocks (owner) | L |
| 5 | `arena_app.js:66631` | guild Join error calls `showMsg`, a local of `:15628`: ReferenceError, button stuck on "Joining…", no message | the Create path's `msgEl` + toast, re-enable | S |
| 6 | `arena_app.js:25765` | node 12-4 has `rules` twice; the later `{bishopPath}` wins, Grasping Briars (ENG10) never applies on a Map 0-20 fight | keep one (or merge), rerun Map 12's road measure | S |
| 7 | `arena_app.js:5522`; `card_overrides` | 283 live rows (264 KB) re-read in full by every player after each release (cache keyed to `BUILD_ID`) | fold into `canonical/cards.json` and clear (standing permission) | S |
| 8 | `arena_app.js:42883` | `replayCardLike` sets `rallyBonus` then `rallyBonus:0`: rallied units show base Attack during round playback | delete the second key | S |
| 9 | RPC `report_live_match_result` | the host alone names the ranked winner (ratings ±24); `live_matches` is empty, so fix before launch | both report and agree, or a server transcript check (owner) | M |
| 10 | `arena_app.js:14661` `:34409` `:68335` +4 | 7 guarded calls to names that exist nowhere: top bar not refreshed after a claim, Collection stale after a hatch, level never recorded | point at the real refresh or delete | S |
| 11 | `arena_app.js:56541` | `snd` is local elsewhere: the trap / burn-away cue throws inside its `try`, never plays | inline the `SoundKit` call | S |
| 12 | RPC `decrement_raid_boss_hp`; `arena_app.js:39957` | legacy Online Raid: any account takes up to a boss's HQ HP a minute, no fight needed; 0 rows ever in its tables | revoke EXECUTE, delete the path (owner) | S |
| 13 | `bramblewood-engine.js:5327` `:5375` `:5843` | arrival copied 3x and drifted: the Test Lab's `debugSpawnCard` skips the Vanguard event and `consterned` | one `arriveOnBoard()` | M |
| 14 | page shell | no `error` / `unhandledrejection` hook, no real-user timing: the SLOs below are unmeasurable | 20-line beacon into `feedback` (category `error` / `vitals`) | S |
| 15 | `arena_app.js:21376` vs `:25286` | two `localDayKey` (unpadded / padded; the later wins); deleting the wrong one resets every day key | delete `:21376`, pin the format in a test | S |
| 16 | `player_card_unlocks` | 16 MB heap for 968 rows (427,543 writes, mostly before NET1); sign-in read 115 ms mean, upserts 194 / 593 ms | `vacuum full` at a quiet hour; reset `pg_stat_statements` after the release (owner) | S |
| 17 | `arena_app.js:58709` `:48671` `:53091`; engine `:11707` | complexity 1099 (`renderVfxForEvent`), 711 (`resolveRoundCore`), 448 (`logText`), 432 (`resolveCombatInner`) | event-kind handler tables, one kind at a time | L |
| 18 | `arena_app.js:28594` `:65665` `:62130` `:62833` | 62 unreferenced functions (19 KB), a body dead since 10-14 with translated text, `if(true ||`, `const sb = null` | one sweep with `unused.json`; drop their TX keys | M |
| 19 | 8 backup tables | `card_overrides_backup_*` x7 + `player_progress_backup`: 1.4 MB, no PK, RLS with no policy | export to `supabase/backups/`, drop (owner) | S |
| 20 | schema `public` | 34 SECURITY DEFINER RPCs open to signed-in users (all reference `auth.uid()` / `is_app_admin()`); new ones ship open by default | closed default privileges, explicit grants, reviewer check (owner) | S |

## Database (read-only)
- **RLS cost:** every policy wraps `auth.uid()` in `(select ...)`; no per-row re-evaluation, no duplicate permissive policies.
- **Indexes:** the 14 unindexed foreign keys and 10 unused indexes sit on small tables (at most 435 rows) or unlaunched modes (guilds, co-op, market, live matches): index the FKs when those modes get players; add `profiles(rating desc)` before the Ranking passes ~1k accounts (19,808 sequential scans today, 4 rows).
- **Unused tables:** 7 backups and `player_progress_backup` (#19); `raid_attempts`, `raid_hit_log`, `live_queue`, `live_matches`, `guild_*`, `gain_budgets` hold 0 rows (unlaunched modes or guards; keep).
- **Hot queries:** `card_overrides` full read 26,310 calls x 5.2 ms; `last_seen_at` heartbeat (2 min) 16,548 writes x 4.4 ms; `start_fight` 48 ms mean.

## SLO proposal (one page, checked each release)
| SLO | Target | Measure with what we have |
|---|---|---|
| First load, p75 | FCP ≤ 1.8 s, DOMContentLoaded ≤ 3 s on a mid phone | lab each release: `node tools/audit/measure.js 3 4` (4x CPU); field: #14's `vitals` rows, p75 by SQL. Vercel Speed Insights is not on the page (a plan question for the owner; nothing bought) |
| Client error rate | < 1% of sessions with an uncaught error | #14's `error` rows / `vitals` sessions, per build id |
| Supabase query time | p95 < 300 ms for fight RPCs and saves; sign-in collection read < 150 ms | `pg_stat_statements` mean / max per statement, reset after each release (owner); Supabase API logs for REST p95 |
| Availability | 99.5% a month (free tiers carry no SLA) | Vercel and Supabase status pages; the release smoke test |

## Suggested packages
1. **SECDB1** (owner "apply it"; SQL in `supabase/proposed/`): #2, #3, #4, #9, #12, #19, #20.
2. **BUGS1** (code, S each): #5, #6, #8, #10, #11, #15, plus a test that fails if page `no-undef` (outside `typeof`) or `no-dupe-keys` rise.
3. **OBS1**: #14 and a `docs/slo.md` filled each release; #7 (fold and clear), #16 (vacuum, owner).
4. **LOAD2**: #1 (AUDIT1 package 2), measured at 4x CPU.
5. **MAINT1**: #13, #17, #18.
