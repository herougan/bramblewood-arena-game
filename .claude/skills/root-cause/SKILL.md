---
name: root-cause
description: Use when a Bramblewood Arena test fails, a bug is reported or a number looks wrong and the cause is not yet known (a TESTDEBT item, a CI-only failure, a fight that went wrong, "why does X happen"). Builds a pass / fail loop first, tests the suspected cause directly, finds the commit and the first state that went wrong, and only then fixes. Not for a failure whose cause is already shown (re-point or fix it).
---

# Root cause: the loop first, then the first wrong place

Ideas adapted from mattpocock's `diagnosing-bugs` and pstack's principles (MIT, see `CREDITS.md`); the short rules are in `docs/workflows/engine.md` ("Debugging"). Keep a log line per step: the next agent after a restart starts from it.

## 1. The loop (most of the time goes here)
One command, under a minute, that is red on this failure and nothing else:
- a test's one check alone: `node tests/run.js --only '^tests/<name>'`, or a 10-line node script that loads `bramblewood-engine.js` / `tools/lib_bramble.js` and prints the one value the check reads;
- a fight: a seed (`tests/lib/harness.js` `scene`, the seeded `rnd`) or a journal (`node tools/debug/replay.js <journal.json>`);
- flaky or CI-only: make it fail here before anything else (the same seed, a loop of 20 runs, CPU throttling in the page, a `nice`d load beside it). A cause found without a red loop is a guess: say "not reproduced" instead.

## 2. The premise
Write the suspected cause as one sentence ("no early card carries Nocturnal any more"). Test it directly: print the state it names, read the data at the commit before (`git show <rev>:canonical/cards.json`). Two fixes failed on one idea: test the idea, not a third fix.

## 3. Where it first went wrong
- In time: `git bisect run <loop>` between a good and a bad commit, or a short loop over `git log --format=%h -- <file>` reading `git show <rev>:<file>` (no checkout: the disk stays small).
- In state: replay the seed and stop at the first event whose state is wrong. Fix there; a guard further down is a fix only if the state it guards is legal.

## 4. The class (as `docs/test-debt-2026-12-11.md`)
**stale pin** (the test pinned something changed on purpose: re-point it with a dated comment, never widen a bound) · **real bug** (fix it; the loop becomes the test, red before, green after, in `tests/run-all.sh`) · **flaky** (measure against a baseline taken in the same run) · **waits on work** (name the package or the owner's decision). One root cause, one line.

## 5. Report (5 lines)
The loop command · the cause in one sentence and the commit that brought it · the class · the fix, or who owns it · what still fails.

Never: widen a bound or drop a check to turn a test green; call a cause found without a red loop; edit a test another running package owns (`docs/queue.json`): hand it the finding.
