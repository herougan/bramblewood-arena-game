# PUZZLE4: 🔮 Next round and 🎖️ Drill
**Core built (PUZZLE-CORE 12-25):** data, rules, save, texts and tests are done: read `docs/design/puzzle-core-2026-12-25.md` (canonical/puzzles.json, bramblewood-puzzle.js `BramblewoodPuzzle`, 163 `ui.pz-*` texts in 12 packs, tests/puzzle-core-2026-12-25.js). Wire screens only; do not re-make the registry, the save key or the texts. The 7 Next round boards and 8 drills are in canonical/puzzles.json; `BramblewoodPuzzle.nextAnswer(p, makeEngine)` is the reference replay (answers pinned in the test).
Owner 12-16 22:39: "Drill" is his (a set deck against a set foe and field); "Next round" is ours (read a frozen board, tap what happens: docs/feelings.md feeling 5, the forecast principle). 12-25 03:12: "Finish the puzzles too." Design: docs/design/puzzle1-2026-12-16.md (sections 1-3); mockups docs/design/puzzle1-mock/nextround.html, drill.html.
Matrix rows R15, R16 (all cells): /home/claude/briefs/dod-matrix.md.
**Agent:** engine-architect (top model: saved engine states, set decks) + ui-ux for the screens. **Touches arena_app.js:** yes (the PUZZLE2 frame's kind handlers; the fight start for Drill via `fightRules` with a node's map fields and a fixed deck like the tutorial's). Engine untouched except reading a saved state. Runs after PUZZLE3 (same frame). Common rules: /home/claude/briefs/_common.md (worktree /home/claude/wt-puzzle4, branch puzzle4).
## Do
1. Next round: 9 placements; each a saved board state the engine plays one round from, so the answer is always the rules' own (re-derived, never stored); the question in one line; tap units / a column / the bramble, Check; the Skill Codex link explains why.
2. Drill: 8 placements; a briefing card (orders, field chips, the set deck, the foe, three stars), then the normal fight (seeded draw, CPU level by the ramp, round limit, keep-alive star). AI: the CPU plays the foe; balance each drill to a stated win target with the set deck (sims, record a decision).
3. Feel: the "gotcha" reveal for Next round; Drill reuses the fight's results. Texts in 12 packs, tip lines.
## Tests
tests/puzzle4-2026-12-25.js: each Next round's answer replayed through the engine matches; each Drill deck legal, deterministic with its seed, and won by the reference line at the stated rate (headless); a Playwright step for Map 4 (Next round) and Map 6 (Drill); smoke.
## Done looks like
17 puzzles playable (with PUZZLE2 / 3: all 43); shots in docs/screens/puzzle4/; decisions for drill targets; CHANGELOG; R15 / R16 to D except Review.
