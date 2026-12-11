---
name: interrogate
description: Use before merging a finished Bramblewood Arena package that touched the engine, balance numbers or player text, when a read of the diff is not enough. Lists the package's claims and tries to break each with a command that runs; a finding counts only with its command and output. Read-only on the branch.
---

# Interrogate a package

Idea adapted from pstack's `interrogate` (see `CREDITS.md`). `package-reviewer` reads the diff; this skill runs things. The coordinator may run both on one package.

## When
Before `merge-and-test` for a package that touched `bramblewood-engine.js` (or raid / trench / autobattle), `bramblewood-budget.js`, card numbers, or player text. Skip it for docs, art and pure layout.

## Rules
- Read-only on the branch under review: no edits, no commits, no `--update` on goldens. Work in a scratch copy under `/tmp` if a run needs to write.
- Never run anything that writes to Supabase. Never buy anything.
- A finding counts only with the command and its output. "It looks wrong" is dropped.

## Steps
1. **List the claims.** From the brief, the CHANGELOG entry and the package report: each item, "tests pass", "no behaviour change", every number (win rates, golden diffs, budget use, counts). One line each.
2. **Try to break each claim with a run.** Pick the cheapest that could fail:
   - "tests pass": rerun the package's tests (`node tests/run.js --only '<regex>'`), not the cached result.
   - "no behaviour change": run the same seeded scenario or fight on `main` and on the branch and diff the output (`tests/lib/harness.js`, `tests/card-matrix.js` without `--update`).
   - an engine rule: a `node -e` one-liner that loads the engine, builds the edge case (empty deck, a dead unit, two skills on one trigger, both sides at once) and prints the state.
   - a number: re-measure on a fixed seed and compare to the report.
   - player text: `grep` the key in all 12 `lang/<code>.json` files; check no banned word reached the English.
3. **Rerun every finding yourself.** Keep it only if the output shows the failure and the failure breaks the claim. Merge findings with one root cause.
4. **Report** (under 15 lines): the claims, then for each broken one: the command, its output, the claim it breaks. Then how many claims held and how many findings you dropped. Name what you could not run.

Verdict words match `package-reviewer`: `SHIP`, `FIX FIRST`, `ASK OWNER`. Fixes go on the package branch, by the package's agent, not here.
