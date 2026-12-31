# FIRSTHOUR2 log (2026-12-31): the first fifteen minutes on today's game

Brief: play it, list what a new player stumbles over, fix the worst. Branch `firsthour2` (worktree wt-opt5), from batch-1023e.

## Rules for this package
- Mine: texts, timing, order of messages, layout, what opens when.
- Not mine: the tutorial's decks, Health and rewards. The live game reads them from the server row `__cfg:tutorial` (written 2026-12-30 03:49 UTC), which wins over `TUTORIAL_CFG_DEFAULT`; that row is live data. Wishes go under "Proposals" here.
- Not mine: enemy decks and cards, rewards, `bramblewood-village.js`, materials.
- Before the hand-back: merge batch-1023e (FOLD11, VISUI1, TRANSIT1), rebuild, test again.

## Steps
1. Build of the branch: done.
2. `docs/design/firsthour2/walk.js`: the walk from a fresh save (written; runs below).

## Proposals (live tutorial row; for the coordinator)
None yet.
