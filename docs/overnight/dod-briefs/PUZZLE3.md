# PUZZLE3: 🧩 Paths (turn tiles to join water, light, rails or ice)
**Core built (PUZZLE-CORE 12-25):** data, rules, save, texts and tests are done: read `docs/design/puzzle-core-2026-12-25.md` (canonical/puzzles.json, bramblewood-puzzle.js `BramblewoodPuzzle`, 163 `ui.pz-*` texts in 12 packs, tests/puzzle-core-2026-12-25.js). Wire screens only; do not re-make the registry, the save key or the texts. The tile engine is `BramblewoodPuzzle.paths` (flow, tap, tapsTo); the 8 layouts with their answers and par are in canonical/puzzles.json.
Owner 12-16 22:39: "🧩 Paths (the 2D puzzle)" is one of his three kinds; 12-25 03:12: "Finish the puzzles too." Design: docs/design/puzzle1-2026-12-16.md (sections 1-3: 5x5-6x6 tiles at 60 px, tap to turn, Undo / Reset in the thumb zone; skins: water channels Maps 3, 14, 19, 23; light beam 9, 35; ore-cart rails 26; thin-ice cracks 37); mockup docs/design/puzzle1-mock/paths.html.
Matrix row R14 (all cells): /home/claude/briefs/dod-matrix.md.
**Agent:** ui-ux (engine-architect for the solver). **Touches arena_app.js:** yes (the PUZZLE2 frame's kind handler); a pure module for the tile engine + solver (e.g. bramblewood-paths.js, DOM-free, testable). Runs after PUZZLE2 merges. Common rules: /home/claude/briefs/_common.md (worktree /home/claude/wt-puzzle3, branch puzzle3).
## Do
1. Tile engine: straights, corners, tees, crossings, fixed rocks, two sources, one-way tiles (by the ramp); a solver that proves each layout has an answer and counts the minimum turns (stars).
2. The 8 Paths placements from the doc with layouts that follow the ramp (4x4-5x5 on Maps 1-10 ... 6x6 with crossings on 21-40).
3. Art: four skins on the battle floors as backdrops; ~10 tile-skin candidates on the canvas if the look is a real choice (/home/claude/r4canvas/project (round-4 canvas, slug eaa83cfa-9f8d-4968-bd21-fd825613a55b)), existing art first, free credits only.
4. Feel: the flow moment (water rushes / beam lights the path), reduced motion / Low / None. Texts in 12 packs, a tip line.
## Tests
tests/puzzle3-2026-12-25.js: every layout solvable (solver), minimum turns stable, a seeded scramble never starts solved, Undo / Reset; a Playwright step solving Map 3's puzzle at 390 (taps only, no drag); smoke.
## Done looks like
8 Paths puzzles playable; shots at 390 and 1366 in docs/screens/puzzle3/; CHANGELOG; R14 to D except Review.
