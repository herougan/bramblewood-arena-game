---
name: merge-and-test
description: Use when a finished Bramblewood Arena package branch (an agent's worktree branch) must be merged into the batch branch and checked, for example "merge branch X", "merge the packages", or after an agent reports done. Runs the package-reviewer first and stops on fix first, then tools/merge/merge_pkg.sh, then smoke and the package's own tests, reverts test-written screenshots, and removes the merged worktree. Does not push or deploy: that is the release skill.
---

# Merge a package branch and test it

One branch at a time, in the order the agents finished. Workflow: `docs/workflows/release.md` ("Merge the batch"); tests: `docs/guides/testing.md`. Merge only a branch whose agent reported `STATUS: DONE` (or `DONE_WITH_CONCERNS` after reading the concern) in the report format of `docs/briefs/TEMPLATE.md`; ask an agent that reported in another shape for that report first.

## 0. Review first (2026-12-15, AGENT2)
A package's own tests passing is not enough (MOBFIX1 and SYNC2 each had real bugs only the review found). Before `merge_pkg.sh`:
1. Run the `package-reviewer` agent on the branch (engine, balance or player-text packages: also the `interrogate` skill).
2. Record its verdict: `python3 tools/agent/queue.py review <ID> SHIP|FIX_FIRST|ASK_OWNER`.
3. **FIX FIRST: stop.** Send the findings to the package's agent; review again after its fixes. `merge_pkg.sh` refuses a branch whose recorded verdict is FIX_FIRST (exit 8). ASK OWNER: put the question in the report and do not merge.

## 0b. Deslop (2026-12-16, AICAP2; idea from pstack's deslop, `CREDITS.md`)
The noise a branch adds stays forever once merged. Before `merge_pkg.sh`:
```bash
python3 tools/merge/deslop.py <branch>      # candidates: narrate, dead, catch, debug, todo, unused, twin, undated
```
About 4 in 10 candidates are real (measured on MOBFIX1 and SYNC2): mostly a helper copied into two new tests (use `tests/lib/` or `tools/audit/lib.js`) and `try{ }catch(e){}` around calls that cannot throw (`console.warn`, an assignment). Keep a catch that guards a real browser failure (localStorage, audio resume, a cyclic JSON). Send the real ones to the package's agent with the review findings (or cut a mechanical one yourself on the branch), rerun the package's tests, and revert any cut that turns a test red. One line in the report: candidates / cut.

## 1. Merge
```bash
git status --short                                   # clean tree first
MERGE_TITLE="package XX (what)" COMMIT_TRAILER="<the attribution lines of this session>" bash tools/merge/merge_pkg.sh <branch>
```
The script resolves generated files (takes ours: `index.html`, `version.json`, `assets/lang/*.js`, `docs/game-texts.xlsx`), regenerates `docs/code-map.md` and `docs/guides/arena-app-index.md` with `tools/code_map.py`, merges `lang/*.json` and `canonical/cards.json` by key and field, unions `docs/CHANGELOG.md`, `tests/run-all.sh` and new `TEXT` keys, rebuilds, and checks JSON, unique card ids and the build pair.

| Exit | Meaning | Do |
|---|---|---|
| 0 | merged and committed | go on |
| 1 | another merge is open, or git refused to start | finish or `git merge --abort`; look for untracked files in the way |
| 2 | `NEEDS HAND RESOLUTION: <files>` (a `.js` file, usually) | resolve by hand, `git add`, rerun the same command to resume; or `git merge --abort` and ask the package's agent to run `git merge <batch branch>` itself. Never union `.js` files |
| 3 | build failed | `python3 assemble_arena.py` alone, read the traceback |
| 4 / 5 | bad JSON / duplicate card id or numericId | fix the named file or id (parallel packages collide on ids) |
| 6 | `index.html` and `version.json` come from different builds | rebuild and commit both together; never revert `version.json` alone |
| 7 | `tools/code_map.py` failed | fix the cause, rerun to resume |
| 8 | the queue's review verdict for this branch is FIX_FIRST | step 0: fixes, a new review, `queue.py review <ID> SHIP` |
| 9 | `tools/hooks/guard.py --branch`: the branch adds a token / credentials file, or a `.js` file that does not parse | fix it on the branch |

## 2. Test (smallest set first)
```bash
node tests/run.js --smoke                            # after every merge
node tests/run.js --list --only '<regex>'            # preview: cached or run
node tests/run.js --only '<package tests>'           # the package's own tests (its new tests/<pkg>-<date>.js, plus affected areas)
```
- Never the full suite between merges; the release runs it once.
- The pass cache is shared by every worktree (`git rev-parse --git-common-dir` + `/bw-test-cache`; `node tests/run.js --cache-dir` prints it). A skipped test is reported as "cached", never "passed".
- A timeout under load is not a failure: `node tests/run.js --only '^tests/<name>'` alone before reporting it.

## 3. Stray pictures (2026-12-15, AGENT2)
Tests write pictures to `tests/out/` only (gitignored); `docs/screens` holds WebP keepers (`docs/screens/README.md`). Before any commit, or any `git add -A`:
```bash
git status --short | grep -E '\.(png|jpg|jpeg|gif)$'      # a stray picture: an old script still writing into the repo
```
Delete or revert what you see there (only those paths); a picture worth keeping goes in as WebP: `python3 tools/agent/webp.py <file> --to docs/screens/<pkg>`. `tests/size-budget-2026-12-15.js` fails on a PNG / JPG / GIF in `docs/screens`.

## 4. Clean up
```bash
git merge-base --is-ancestor <branch> HEAD && git worktree remove --force <worktree path> && git branch -D <branch>
```
Remove only after the merge commit exists. No bare `git stash` (the stack is shared with other sessions): set work aside as a WIP commit.

## Report (under 8 lines)
Branch merged, hand resolutions (file and how), the runner's lines (passed / failed / cached), failures with a one-line cause. Do not push: `release` does that, once per batch, on the owner's approval.
