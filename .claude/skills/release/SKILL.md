---
name: release
description: Use only when the owner or coordinator has approved a finished Bramblewood Arena batch for release ("release it", "push and deploy", "ship the batch"). Pushes main (Vercel deploys the live site), builds and publishes the hub, then runs the full suite and card matrix in the background. Once per finished batch, never per package. Never run on your own initiative.
---

# Release a batch

Workflow: `docs/workflows/release.md` (hub details, build stamp). Owner 2026-11-09: deploy first, test after; testing runs off-Claude in the background and never leaves the machine idle.

## Before the push
1. All packages merged (`merge-and-test`), tree clean, on `main` as the owner approved.
2. `node tests/run.js --smoke` and the batch's package tests (`--only '<their names>'`). Report skipped tests as "cached".
3. `bash tools/merge/check_build_pair.sh`: `index.html` and `version.json` must come from one build. Commit both together.

## Ship
The guard (`tools/hooks/guard.py`: the Claude hook in `.claude/settings.json` where a session loads it, and git's pre-push hook everywhere, 2026-12-15) blocks pushes to `main` and force pushes. Only after the owner approved this batch, open the release override for the push and close it right after:
```bash
python3 tools/hooks/guard.py --release on 30          # flag file .claude/release-ok, expires in 30 min (default 120)
git push origin main                                  # deploys https://bramblewood-arena.vercel.app
python3 tools/hooks/guard.py --release off
```
`BW_RELEASE=1` in the environment Claude Code starts with does the same for a whole session (the owner's choice, not an agent's).
Check the deploy finished: Vercel `list_deployments` / `get_deployment` (read-only), or `bash tools/ci/deploy_status.sh` until it reads `success`.

## Live check (once Vercel reports the deploy ready)
```bash
node tools/release/live_check.js --wait 120      # live URL; `--url <preview>` for a preview; exit 0 pass, 1 fail
```
It opens the live site and checks: the page's build id equals the site's `version.json`, no console errors (the tests' known Supabase / network noise ignored), the home screen draws, one fight starts. Put its 5 lines in the release report.
Then the canary (2026-12-16, AICAP2), the key screens against the build that was live before:
```bash
bash tools/pipeline/locked.sh --class ui python3 tools/release/canary.py --live-rev <new deploy's sha> --base <previous deploy's sha> --live-build <build>
```
The two shas: Vercel `list_deployments` (project bramblewood-arena, target production, state READY), `meta.githubCommitSha` of the newest two. The build: the live `version.json` (`web_fetch_vercel_url` when this shell cannot reach the site); the canary checks the live commit builds the same id, so the screens it serves from git are what players get. Where the shell reaches the site, add `--url https://bramblewood-arena.vercel.app` to shoot the live page itself. A screen that fails is shot once more on both builds and counts only if it fails again ("passed on the retry" is a pass; say so). FAIL (a new error, a blank screen, an old build that drew nothing, a build mismatch) goes first in the report; changed screens are for a look (`tests/out/canary/sheet.webp`), not a failure. On FAIL say so first; the owner decides about a revert. If the shell cannot reach the site (the cloud shell's proxy refuses vercel.app, 2026-12-11), say so; do not call it passed. Then at least read the live `version.json` and `/` through the Vercel connector (`web_fetch_vercel_url`) and compare the build id with the pushed `version.json`, and report that as "build id checked via Vercel; the browser part of the live check not run". Idea adapted from gstack's `canary` (`CREDITS.md`).

## Hub (the Master Hub artifact, https://claude.ai/artifact/45sGJuWwy9T6ocC1D4K99J)
1. `python3 tools/hub/build.py`: builds `.hub/`, then checks the size (fails above 15.0 MB), the file count (under 495) and that every tab renders. Exit 0 is ok; `--check-only` re-checks an existing `.hub/`.
2. Publish with the Artifact tool: `url` of the hub, `root: ".hub"`, `files` as a list of `{path}`, **only files that changed** (usually `index.html`, plus `cards-thumbs.webp` after art changes, `effects.html`, `search-index.json` or `lazy/*.html` when their text changed). Never the whole folder; at most 255 files per publish. Files left out are kept.
3. If the game's chips, statuses or card looks changed, run `node tools/hub/chips_inventory.js` first. If effects changed, see the `add-effect` skill.

## After the push, in the background (`run_in_background`)
```bash
node tests/run.js --full                              # the one full unit run of the batch
node tests/card-matrix.js                             # review golden diffs, then --update once and commit tests/golden/card-matrix.json.gz
node tests/run.js --e2e --only e2e                    # or at least ui_smoke, flows and the batch's e2e scripts
```
Wait for the completion notice; do not poll with `tail`. Failures are fixed in the next batch. Revert test-written screenshots before committing (see `merge-and-test`, step 3). Then `python3 tools/shot.py` on the changed screens.

## Close the batch
- `docs/CHANGELOG.md`: the entry names the package ids that shipped. Move their items to done in `docs/action-items.md` (`grep -n "<ID>"`).
- Project docs (`project_write`): only canonical docs that changed. Every write clears the cache of every chat in the Project.
- Decisions the batch raised go into `docs/decisions.json` (body and options under 100 words).

## Never
Push without approval, push per package, force-push `main`, leave the release override on after the push, edit generated files by hand, buy or upgrade anything (Vercel, Supabase, GitHub), print tokens, apply SQL (needs the owner's "apply it").

## Report (under 12 lines)
Commit pushed and deploy state, the runner's lines, hub built (size) and what was published, what runs in the background, failures with a one-line cause, then the balancing status line (road fights in band / within 10 / beyond 20, worst maps, open balance decisions, what runs next).
