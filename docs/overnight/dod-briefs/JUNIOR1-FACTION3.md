# JUNIOR1 + FACTION3: World 1's junior achievements and the faction stacking rule
Owner 12-16 22:39: "We shall design or use unassigned cards as some of the reward pool for these puzzles AND achievements. (For all puzzles and junior achievements, they will count under World 1, 0-40)." His faction rule (verbatim, PUZZLE1-4): "The 2nd faction pool only unlocks at Map 41 onwards. If somehow the player fully unlocks the pool, the rewards stack up first, until they unlock it at 41." Design: docs/design/puzzle1-2026-12-16.md sections 4-6.
Matrix rows R17, R18 (all cells): /home/claude/briefs/dod-matrix.md.
**Agent:** ui-ux for the achievement rows; card-data-editor for the card sources (one agent can do both, top model for FACTION3's reward logic). **Touches arena_app.js:** yes (`claimAchievement` ~L15328, `ACHIEVEMENT_DEFS` / `ACHV_CATS`, the UI36 card row, `factionReward` ~L68967, `FACTION2` code) and canonical/cards.json (`source.kind` puzzle / achievement). Runs after PUZZLE2-4 (the counters) and NAME2 (cards.json). Common rules: /home/claude/briefs/_common.md (worktree /home/claude/wt-junior1, branch junior1).
## Do
1. JUNIOR1: the 21 junior achievements as a 🌱 World 1 group; `claimAchievement` grants `def.cardIds` (a fixed card); the row shows the face-down card tinted by its rarity; puzzle counters (finds, solves, stars) from PUZZLE2's save key; the 4 capstones pay Leaves and Dust until his card ideas land (say so in the row). Card sources: `cardObtainableFrom`, `cardObtainMap` know puzzle / achievement cards.
2. FACTION3: a dry faction draw is counted, not skipped ("🚩 N faction cards waiting" on the faction page and the row that owed it); it pays first from the next released World 1 faction cards, the rest on Map 41. Re-measure when draws run dry (FACTION2 estimated ~Map 16) with the econ sim and record the number.
3. Texts in 12 packs; Feel: DOPA1 achvPop / DOPA2 achvStamp already exist, use them.
## Tests
tests/junior1-2026-12-25.js (each goal reachable on Maps 0-40, the card granted once, counters merge), faction2 extended (a dry draw is owed, paid on the next release / Map 41, never twice), achv2, i18n-ui; smoke.
## Done looks like
Shots of the World 1 achievements row at 390 and 1366 in docs/screens/junior1/; decisions for any numbers; CHANGELOG; R17 / R18 to D except Review.
