# Architecture and tech notes

Moved here from the action items by TRIAGE1 (2026-12-14; owner 23:12: "Architecture, tech etc - put as docs."). This file holds facts and notes; work still to build has a short item with a package id in `docs/action-items.md`. The diagrams sit beside this file; `tools/diagram/render.sh` redraws them from their `.mmd` sources (skill: `.claude/skills/diagram`).

## The system at a glance
- One page built from many scripts: `python3 assemble_arena.py` writes `index.html`; pushing `main` deploys it on Vercel. Supabase holds sign-in, the REST / RPC layer, realtime, row policies and server functions. GitHub Actions run the tests, the road measures and CodeQL. Claude agents work in worktrees from briefs; the master hub is a Claude artifact built by `tools/hub/build.py`.
- There is no separate API gateway: Supabase's REST / RPC layer, sign-in and realtime play that role, and the row policies plus the server functions do the checks. The fight-check server function is still a proposal (dashed in the diagrams). (IMPROVE-4, 12-14)
- Admin is a hidden view inside the game, open only to app admins.
- Diagrams: `services.svg` (services), `surfaces.svg` (game, hub, Supabase, Vercel, GitHub Actions, agents), `request-paths.svg` (what calls what), `use-cases.svg` (admin vs player), `memory-workflow.svg` (how Claude keeps state).

## Memory and workflow (IMPROVE-2, 12-14; docs/design/improve2-memory-and-workflow-2026-12-14.md)
- What matters most: the owner's decisions and permissions (CLAUDE.md, `docs/decisions.json`), then the state of running work.
- The weak spot: briefs and the work queue live outside the repo, so a server restart loses "what was running". Decided (IMPROVE2-1 b, 12-14): the queue file in the repo, briefs stay private, a resume script, check-ins every 2 hours (owner 23:14). Built in AGENT2; guard hooks in HOOKS1.
- Agent tools adopted (AGENTTOOLS1, docs/design/agenttools1-2026-12-14.md): ast-grep commands to find functions, callers and the tests for a change.

## Code health (CODEAI1, 12-09; docs/codehealth-2026-12-09.md)
- Tools: `tools/codehealth` (ESLint, jscpd, Semgrep in chunks, script order, unused functions, load at 4x CPU).
- Its suggested packages: **OBS1** (an `error` / `vitals` beacon into `feedback`, item #14; a `docs/slo.md` filled each release; #7 fold and clear; #16 vacuum by the owner), **LOAD2** (shipped 12-09: the Admin / editor group and the pack animation load on first use), **MAINT1** (#13 one `arriveOnBoard()` for the three copied arrival paths; #17 event-kind handler tables for `renderVfxForEvent`, `resolveRoundCore`, `logText`, `resolveCombatInner`; #18 the unused-function sweep).
- **FOLD:** Supabase `card_overrides` rows are re-read after every release, folded into `canonical/cards.json` with the fold tools and cleared (CLAUDE.md).
- SLO proposal: first load p75 FCP <= 1.8 s and DOMContentLoaded <= 3 s on a mid phone; under 1% of sessions with an uncaught error.

## Load and speed facts
- Measure with `node tools/audit/run.js` (load, a coverage tour, the static pass; writes `docs/audit/audit-<date>.md`), `node tools/audit/measure.js 3 4` (4x CPU) and the probes in `tools/perf/` (`startup3.js`, `perfcodex.js`, `fight3_profile.js`, `leak3.js`). PERFSCAN1 turns them into one ranked slowdown report (action items).
- First load 4.16 MB on 12-09 (misses the 3 s goal). LOAD2: app 8.02 -> 7.64 MB raw; at 390 px 1x, script 1236 -> 1000 ms, DOMContentLoaded 1861 -> 1584 ms. Upkeep: a test calling a moved function needs its name in `load_groups.json` `testCalls`; release-only e2e tests may need `ensureGroup`.
- Codex (PERFCODEX, PERFCODEX2): at 4x CPU, cold first frame 1366 px 2181 -> 1671 ms; style recalc is still the biggest slice (about 600 ms cold).
- The Tidelock Vault travel raised the mean frame over its banner in headless Chromium 20 -> 28 ms (390 px) and 25 -> 37 ms (1366 px); not yet checked on a phone.
- Art under `art/` is loaded by content-hashed URLs from `assemble_arena.py` (ARTCACHE1), so a replaced picture never shows stale.

## Network and hosting (NET1)
- First limits after NET1: Supabase Free realtime (200 connections, about 200 players signed in at once) and Vercel Hobby's 100 GB a month (about 650 daily players at one release a day); quoted from memory, re-check on the providers' pages.
- Alert points (NET1-2 a, 12-14): about 150 players online or 80 GB a month, Claude tells the owner; buying a plan stays his.
- **NET2** (NET1-3 a; docs/design/dec19-builds-2026-11-19.json): realtime opened only on the Friends, Arena and co-op screens; `index.html` split into cached hashed files (PERF6's next step); the server picks ghost opponents (SQL in `supabase/proposed/` only). Not built; its split is part of LOADCUT1 stage 2.
- Parked DEC19 builds: DEC19-BUDGET2 (SKW1-3, SKW1-4) after 1.0; no 1.0 build for ECONSK1-1, SKN1-5..9, SKN1-14, SKN1-17.

## Database (Supabase)
- Live writes follow the CLAUDE.md hard rules (clears, folds and flags by Claude with a backup; everything else waits for the owner's "apply it").
- SECDB1 applied 12-09 (CHEAT2 block A, #12, #2, #20, #3, #4, #9). Left: #19 backup tables (only 2 of 7 in the repo dumps: export from the dashboard or move to a private schema); #16 `vacuum full` of `player_card_unlocks` at a quiet hour (owner).
- Approved 12-14 23:12 ("Apply it"), applied by APPLY1 after a check against live: CHEAT2 blocks B-E and G (never F: SECDB1 #9 covers it); TRACK1's private analytics schema (insert-only through one rate-limited function, daily rollups, a 90-day purge by pg_cron, "Delete my stats").
- TRACK1's own notes for the owner: the Supabase region and EU data terms; a contact address for the privacy note.

## Tests and CI
- GitHub full unit run: 83 failing at redesign-1210 956bee84f, 87 at batch-1214 (TESTDEBT2 works through them; causes in `docs/test-debt-2026-12-11.md`).
- Regenerate `canonical/unit-themes.json` with `node tools/unit_themes.js`; re-run `tools/content16_pack_plan_2026_11_07.js` after list changes (`canonical/pack-plan.json`); after a card change, `tools/tests_for_cards.sh <ids>` lists the tests that name those cards.
- The fresh-profile default deck (the `loadMyDeck` fallback) still holds 20 cards a new player does not own; fixing it needs the 54 fight tests to set their own deck first.
- `live_check.js` cannot reach vercel.app from the container; the GitHub Deploy check is the release signal there.

## Builds
- The desktop app runs the game fully offline (single-player). Steam demo scope (DESK2-1 a, 12-14): Maps 0-5 and their side maps. XPLAT1 updates the cross-platform builds with a release.

## Security
- CodeQL runs on every push to `main`; the last full security review was 2026-10-08. SECREV2 (action items) is the next one: row policies and RPCs, the CSP, saves and anti-cheat, dependency and secret scanning, the Supabase advisors (read-only).
