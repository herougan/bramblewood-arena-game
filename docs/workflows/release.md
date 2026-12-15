# Workflow: testing, debugging and releases

A release is one push to `main`, which deploys the live site, plus one hub republish. Release once per finished batch.

## Merge the batch (one branch at a time)
1. For each finished package: `bash tools/merge/merge_pkg.sh <branch>` (it also regenerates `docs/code-map.md` and `docs/guides/arena-app-index.md`). If it stops on a `.js` conflict, resolve it by hand or `git merge --abort` and ask that package's agent to merge `main` itself.
2. After each merge: `node tests/run.js --smoke` and the package's own test (`--only`). Don't run the full suite between merges.
3. Remove the merged worktree: `git worktree remove --force <path> && git branch -D <branch>`.

## Release checks (once, after the last merge)
1. `node tests/run.js --full`. This is the one full unit run of the batch.
2. `node tests/card-matrix.js`: review the golden diffs. Then `node tests/card-matrix.js --update` and commit the golden file.
3. `node tests/run.js --e2e --only e2e`, or at least `ui_smoke`, `flows` and the e2e scripts of the packages in the batch.
4. Look at the changed screens with `python3 tools/shot.py`.

## Ship
1. `python3 tools/hooks/guard.py --release on 30`, `git push origin main`, `python3 tools/hooks/guard.py --release off` (the release override, below), then `bash tools/ci/deploy_status.sh` (the Deploy check run, below) until it reads `success`.
2. Live check (after the push, once Vercel reports the deploy ready; 2026-12-11, STACKS2): `node tools/release/live_check.js --wait 120` (or `--url <preview>`). It opens the live page in headless Chromium and checks the build id against the site's `version.json`, console errors (the known cloud noise ignored, as in `tests/console1-2026-11-19.js`), the home screen and that one fight starts. Exit 0 / 1, 5 lines for the release report. FAIL goes first in the report; the owner decides about a revert.
3. Hub: `python3 tools/hub/build.py` (see "The hub" below), then the coordinator publishes it with the Artifact tool. Publish only the files that changed.
4. Project: write only the canonical docs that changed (the backlog, decisions, and a release note if needed). Each write clears every chat's cache in the Project.
5. Record the package IDs that shipped in the CHANGELOG entry and move their items to "done" in `docs/action-items.md`.

## Off-machine runs: GitHub Actions (2026-11-16, package INFRA1)
Free on this public repo; nothing is bought, committed or deployed by them.
- **Tests** (`.github/workflows/tests.yml`): every push to `main` or a `batch-*` branch runs smoke, then the whole unit list in 8 shards (`node tests/run.js --full --shard i/8`), then a summary (passed counts, failing names). Pushing the batch branch is how to test a batch off this machine. Artifacts `tests-shard-<i>`: `ci.log` and `failures.txt`.
- **Road measure** (`road-measure.yml`): every push to `main` (400 games, tag `main-<sha>`) and by hand (games, seed, tag, `--only`): Maps 0-20 in 20 shards, merged. Fetch: `bash tools/ci/fetch_measure.sh <run-id|latest>` writes `docs/balance/skirmish-pass-<tag>.jsonl` and `-summary.md` (`tools/ci/road_summary.js`: main / side in band, within 10, beyond 20, worst 8).
- **Deploy check** (`deploy-check.yml`): after a push to `main`, waits up to 10 min for the live `version.json` to carry the pushed build stamp. `bash tools/ci/deploy_status.sh` prints the latest result; it replaces "check that Vercel finished" below.
- Locally, every run writes its failing names to `tests/.last-failures.txt`.

## Debugging
- Start with the smallest repro: one test file (`node tests/run.js --only <name>`), a harness board scenario, or a `tools/shot.py --js` call.
- The test runner records timings (`tests/out/test-timings.json`) and caches passes. `--full` ignores the cache.
- A slow or timed-out test under load is not a failure. Rerun it alone before you report it.

## The hub (any agent can build it; the coordinator publishes it)
The Master Hub is one page, `.hub/index.html` (gitignored), plus files beside it (`effects.html`, `playground.html`, `cards-thumbs.webp`, `lazy/` (with `lazy/vfx.json`, the VFX page's rows), `assets/`, `fonts/`). The artifact is https://claude.ai/artifact/45sGJuWwy9T6ocC1D4K99J. **Six tabs since HUB5X, five since HUB6b (2026-12-06, owner: "I expect 5-7 tabs only")**: 🎯 Actions, 🎴 Cards (with a Skills and costs view), 🗺️ Biomes (with Art queue and Battlefields), ✨ VFX, 📖 Docs. **HUB6b (2026-12-06, owner: "Art page and biomes page can be fused")**: five tabs, 🎨 Art queue and 🏞️ Battlefields are views of 🗺️ Biomes; your art flags come from `canonical/cards.json` (stamped `artReview`) and hide once the art changed. **HUB6 (2026-12-06, owner: "a human can only keep track of the most important 1-2 items")**: every view keeps 1-2 items (the Visual Library, Skill animations and Chips & FX views left the build) and ✨ VFX is one page of every effect tagged existing / proposed / previous, by type and by date added, from `tools/hub/vfx_data.py`; new proposals go in `docs/design/vfx-proposals-2026-12-06.json`. Review, Deck optimizer, Resources, Dialogues, Claude's guide, the Library and its dated history, the full changelog and the old balance dashboards were dropped (they stay in the repo); old tab links open their new home. The owner's editors live inside the tabs (HUB5Xb, 2026-12-06): card ✏️ Edit, the Skills and costs view's Cost editor and Budget constants, Biomes → Special monsters, Biomes → Battlefields picks; they write to the artifact's database (`cardEdits`, `skillCosts`, `budgetEdits`, `monsterEdits`, `battlefieldPicks`), so read those collections before folding the owner's hub edits.
- **Build and check, one command**: `python3 tools/hub/build.py`. It runs `tools/hub/build_hub.py` (with `HUB_URL` set and `PYTHONHASHSEED=0`, so two builds of the same inputs are byte-identical), then checks: **`index.html` under 1.5 MB** (`LIMIT` in `tools/hub/build.py`; it was 15 MB before HUB5X; the whole `.hub` size is printed), under 495 files, every view of the five tabs renders text at 1366 px and 390 px, the two framed pages (Effects Lab, VFX Playground) load, the VFX page lists effects and its status filter works, a card detail opens, the search finds results, the five tab buttons sit on one row, the art queue's thumbs are each card's own art, the art-flag hide rule holds, no page error (Playwright). `--no-shots` skips the browser; `--check-only` re-checks an existing `.hub/`. Exit code 0 ("hub check: ok") means ok. The check serves `.hub/` on localhost, because the page fetches files (below); a page opened as `file://` shows "Could not load" in the lazy views.
- **Where things come from.** `tools/hub/card_data.js` reads the card data from the built game (`index.html`, Chromium), `tools/hub/hub5x_data.py` builds the panels from `canonical/` and `docs/`. The gitignored `.fxcat` (Effects Lab) cache lives in the main checkout; a worktree finds it there. The Visual Library (`.vislib`) is no longer built into the hub (HUB6). **There is no Claude's guide tab any more**: no guide snapshot, no `.guide-src`, no `--refresh-guide`; a new chat reads `claude/START-HERE.md` in the Project instead.
- **Size.** Large blocks are files beside the page that it fetches when first needed (`search-index.json` when the search box is first used; `lazy/<id>.html` for every `<template class="lazy">` over `LAZY_MIN` bytes at the end of `build_hub.py`, stamped when its view opens; `lazy/cards-detail.json` when a card first opens). They do not count toward the page limit, are published with it, and are re-published only when their text changes. If the page grows toward 1.5 MB, move the next data block into a lazy file the same way.
- **Publish** (coordinator only): Artifact tool, `url` of the hub, `root: ".hub"`, `files` as a list of `{path}`. At most 255 files per publish, so send what changed (usually `index.html`, plus `cards-thumbs.webp` when art changed). Files left out are kept. Spot-check with `python3 tools/hub/build.py --check-only` before publishing.
- **Cards art** (HUB3): `cards-thumbs.webp` is a sheet of 80 px tiles (HUB5X; only the cards the hub lists) built from `assets/cards/` and `canonical/cards.json` art. It keeps the alpha of cut-out sprites; the page paints the game's art plate under it (rarity colour mixed into brown, as `.card-tile.art-framed`). Small pixel sprites are enlarged with nearest-neighbour, as the game's `image-rendering: pixelated` does.

## Build stamp (2026-11-07, UI27-1)
- `version.json` and `index.html` are one pair: never discard or revert `version.json` after a build. Commit both together.
- Before every push to `main`, run `bash tools/merge/check_build_pair.sh`; it fails when the two builds differ (that mismatch made every page ask to update forever). `merge_pkg.sh` runs it too.


## Guard hooks and the release override (2026-12-14, HOOKS1)
`.claude/settings.json` runs two hooks in Claude Code sessions started in this repo (a session loads them at its start):
- **`tools/hooks/guard.py`** (before a tool call) blocks, with the rule and the fix: Edit / Write of `index.html`, `assets/lang/*.js`, `docs/game-texts.xlsx`; `git push` to `main` (by name, `HEAD:main`, `:main`, `--all`, `--mirror`, or a bare `git push` whose target is `main`) and any force push (`-f`, `--force*`, `+ref`), unless the release override is on; reading `.env` or token / credential files (Read, Grep, or a Bash command naming an existing one); Supabase `execute_sql` / `apply_migration` through the MCP that writes and is not whole statements copied from a file in `supabase/proposed/`, `oneoff/`, `migrations/` or `backups/` (read-only SQL passes; when the hook cannot see the SQL it warns instead). Pushes of other branches pass. Blocks and warnings are logged to `.claude/hooks.log` (gitignored). A bug in the guard lets the call through.
- **`tools/hooks/syntax_check.sh`** (after Edit / Write of a `.js` file) runs `node --check` and tells Claude when the file no longer parses. It never blocks.
- **Release override**: `python3 tools/hooks/guard.py --release on [MINUTES]` writes `.claude/release-ok` (expires after MINUTES, default 120); `--release off` removes it; `--release status` prints it. `BW_RELEASE=1` in Claude Code's own environment does the same. Only the release step uses it, after the owner approved the batch.
- Check: `node tests/hooks1-2026-12-14.js` (sample calls through the guard, the syntax hook, `tools/ci/check_skills.py`).

## Performance scan before a release (2026-12-15, PERFSCAN1)
Before each release run `bash tools/pipeline/locked.sh node tools/perf/scan.js` (shards of under 10 minutes each: `--shard load,screens-390,...`; merge with `--report`; about 25 minutes alone on the box). It measures every main screen and fights on Maps 1 / 10 / 20 at 390 px with 4x CPU and at 1366 px, and writes `docs/perf/scan-<date>.md` / `.json` with the 15 worst slowdowns grouped under LAG1 (fights), CODEXLAG1 (Codex, deck, lists) and LOADCUT1 (load, page weight). Compare with the last scan: a regression of 20% on any top measure (cost, TBT, p95 frame, transfer kB) is reported in the release note. The box is noisy: compare CPU time and TBT, and note the load average in the shard file.

## Debug journal (2026-12-15, MOBFIX1): the admin's last games
- Admin accounts keep a journal of each game (moves, the CPU's, phases, errors, the tab hiding, the safety net) and send one `feedback` row a game: category `other` (the table's check allows no new one), `context.kind = 'debug-game'`, the journal gzipped in `context.z`; the account keeps its newest 20.
- Read the newest (read-only SQL): `select context from feedback where context->>'kind' = 'debug-game' order by created_at desc limit 1` (the brief's `category = 'debug-game'` is refused by the table's category check, so the kind sits in `context`).
- Save the result's JSON as a file, then `node tools/debug/replay.js <file>` (after a build of the journal's build): it plays the fight headless to the last move and prints where it stops and the journal's entries from there.
- The device keeps the last 3 games in full (`localStorage['bramblewood_debug_games_v1']`); replay.js reads that list too (`--game <id>`).
