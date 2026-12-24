# PUZZLE2: the puzzle frame, 🔍 Look closer and 🦉 Who goes there? (20 of the 43 puzzles)
**Core built (PUZZLE-CORE 12-25):** data, rules, save, texts and tests are done: read `docs/design/puzzle-core-2026-12-25.md` (canonical/puzzles.json, bramblewood-puzzle.js `BramblewoodPuzzle`, 163 `ui.pz-*` texts in 12 packs, tests/puzzle-core-2026-12-25.js). Wire screens only; do not re-make the registry, the save key or the texts. Item 1 (frame) is now: register `BramblewoodPuzzle.KEY` on the progress blob, map stops from `isOpen`, `record()` -> `playRewardReveal`, the Codex page from `codex()`.
Owner 12-25 03:12: "Finish the puzzles too." Owner 12-16 22:39 (verbatim in docs/design/puzzle1-2026-12-16.md). Design and decisions: that doc sections 1-3 and 7, PUZZLE1-1..4 DONE; mockups docs/design/puzzle1-mock/ (hidden.html, riddle.html, sheet-390.webp).
Matrix rows R12, R13 (all cells), R10 UI (the Codex Puzzles page): /home/claude/briefs/dod-matrix.md. Today: no puzzle code at all.
**Agent:** ui-ux (top model for the frame), engine-architect review. **Touches arena_app.js:** yes (map stops via `FEATURE_SPOTS` ~L21966, the Codex sub-tab, `playRewardReveal` ~L54785, a new PUZZLE2 block). Runs after EXPASYNC5L-2, CARDNAME1-FIX, EXFEEL1 in the arena_app lane. Common rules: /home/claude/briefs/_common.md (worktree /home/claude/wt-puzzle2, branch puzzle2).
## Do
1. Frame: a puzzle registry (canonical/puzzles.json: id, map, kind, after-fight, reward, stars), one synced save key (SYNC3 pattern, rides the progress blob), map stops that appear after the premiering fight's first clear, a Home note once, the Codex "Puzzles" page (from Map 7; solved, stars, no spoilers), the reward reveal (`playRewardReveal`, once per puzzle).
2. 🔍 Look closer: glints on the map art (44 px targets, `pos` in %), 1/3 chip on the map bar, the first one with a dock tip; day / night / Fog variants from Map 21.
3. 🦉 Who goes there?: a round CSS crop of the portrait, three clue chips (close-up, flavour line from lang/cards, skills), four (later six) name buttons; fewer clues more stars.
4. UI: build the mockup look; if a layout is a real choice, put ~10 options on the design canvas (/home/claude/r4canvas/project (round-4 canvas, slug eaa83cfa-9f8d-4968-bd21-fd825613a55b), design5-common.md rules) and build the best; shots at 390 and 1366, light and dark.
5. Art: Look closer sprites from existing art first (art/areas, card portraits cut small); a reward card per placement as section 3 lists (pool cards only; no card-data changes beyond `source.kind: 'puzzle'`).
6. Feel: the glint found / the zoom-out reveal, inside reduced motion / Low / None. Texts: ~20 titles + UI strings in 12 packs (add-texts); one tip line each.
## Tests
tests/puzzle2-2026-12-25.js (registry valid, placements match the doc, save merge, reward once, no spoilers) + a Playwright step: clear Map 1's fight, find 3 glints, get the card; Map 2's riddle answered. `--only 'codex|map-2026|sync3|savefast1'`, smoke.
## Done looks like
20 puzzles playable on Maps 1-40 per the doc; shots in docs/screens/puzzle2/; decisions DONE for layout picks; CHANGELOG; R12 / R13 rows to D except Review.
