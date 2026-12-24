# SPREAD1 (pointer: briefed, not yet launched) — DoD check for the spread row
Brief in force: /home/claude/briefs/spread1.md. Matrix row P1: /home/claude/briefs/dod-matrix.md.
## Cells it must close
- **UI:** the chart (docs/design/spread1-2026-12-25.md + PNG) covering skills / keyword families, fields / weather, RPG places (Camp, Shop, Forge, dungeons, raids, chests, puzzles, notices) and Expedition activities over Maps 0-49 and Expedition rounds 1-20; the hub can show it (say how).
- **Rules:** PREMDENSITY-1, PREMIER2-1/2, SKSPREAD2-1, one card per skill and the puzzle placements checked by a tool, with every break listed.
- **Balance:** fixes we own made with measures (activity weights `EX.RD.ACTS`, puzzle order, placement through the existing tools); owner calls as YET decisions with options.
- **Tests:** a test that fails on a new clump or gap (e.g. tests/spread1-2026-12-25.js reading the chart's data), plus skspread1 / skspread2; re-point uifin check 6 to the owner's MAP_FOCUS_SKILLS derivation (TESTDEBT5-B6) if it is in reach.
## Sequence
Placement fixes through skirmish_pass / map lists go after gd4kit merges (same road data). Puzzle-order fixes go into canonical/puzzles.json only after PUZZLE2 creates it; before that, write them in the doc.
