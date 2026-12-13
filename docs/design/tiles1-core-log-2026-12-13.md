# TILES1-CORE log (2026-12-13)

Package 1 of TILESPLAN1 (plan: batch-1023e `docs/design/tiles-fields-plan-2026-12-13.md`, sections 1 and 5). Brief: `/home/claude/briefs/tiles1core.md`.
Branch batch-1214, worktree /home/claude/b1214 (start HEAD de112a315). Push after each commit, no force. Next batch: nothing ships before the owner's held release.
TILES1-1 is YET: its default (a) is used (skill tiles 3 rounds, field tiles all fight; on play / hit / death, enemy slot facing).
Full suite: `gh workflow run tests.yml --ref batch-1214`; compare with redesign-1210 run 49108526553 (83 failing).

## Steps
- [x] 1. Read the code (EQ floors, hazards, effectsOf grants, wind, callers of springHazards / layHazard)
- [x] 2. Engine: TILE_KINDS table, aliases, layTile placer, `once` / `hidden`, fight-long (`rounds: null`)
- [x] 3. Engine: `status` trigger action; standing grants (Stage, High Ground, Camouflage, Mud mask); Deep Water (Wet on entering + water damage, no inTheWater change needed)
- [x] 4. Engine: Trap folded into floors, springs on any entry; hazards table gone; wind clears
- [x] 5. Engine: `layTile` action in ACTION_KEYS
- [x] 6. App: icons, names, tips, log lines, board marks, vfx branches (eqVfx), Lay Tile in the editor, hidden filter
- [x] 7. Texts x12 (tools/i18n_2026-12-13_tiles1core.json, 28 added + 9 updated; xlsx export still to run)
- [x] 8. Tests: tests/tiles1-core-2026-12-13.js 105/105; card-matrix vs HEAD baseline: 0 diffs; still to run: build, smoke, package set, full unit tier, GitHub
- [x] 9. CHANGELOG written; GitHub full suite: run 49117437406 (dispatch on 465d26257), reference 49108526553 = 83 failing (names in /home/claude/tiles1-scratch/ref-fail.txt)

## Notes
- Card-matrix golden at HEAD was already off (70,858 "new" keys: cards added since the last --update shift the pairings). Baseline built at
  de112a315 with `--update` into `/home/claude/tiles1-scratch/cm-golden-head.json` (repo golden restored). Compare the package against it:
  copy it over tests/golden/card-matrix.json, run `node tests/card-matrix.js`, restore with `git checkout tests/golden/card-matrix.json`.
- Stored kinds keep EQ names (lava = Hot Coal, poison = Poison Pool); hotCoal / poisonPool / confusionSpores are aliases (tests read 'lava').
- Trap and Slash & Burn's 'scorch' are `once` tiles: hazardSet / hazardSprung kept (VIS5 pip, UI9 snap); getHazards() is a view of them.
  Once tiles last until sprung (as before), not 3 rounds.
- Tests at engine step: equipment-hazards 119/0, keywords-2026-10-16a pass, skills-sk2b pass, dn2 pass (source regex: hazardSprung + mods on one line).
- Scratch check: /home/claude/tiles1-scratch/quick.js.
- Card matrix after the engine step against the HEAD baseline: 0 diffs (duels place both units at the start; nothing moves onto a trap).
  The repo golden's drift vs HEAD: only key shifts (new cards) + 197 'match*' re-draws; no common duel or squad changed. Plan: one --update at the end.
- Package tests (runner): tiles1-core, equipment-hazards, eq2, skills-sk2b, dn2, scenarios, two-player, async-raid, i18n x3, game-texts: 7 passed + 5 cached, 0 failed.
- keywords|raid (39): 34 passed, 1 cached, 4 failed; the same 4 fail with the de112a315 engine/app/texts (keywords-2026-10-14e Spire cards, 10-15r lantern list,
  10-15w3 tower floors 48/49, raidgate Deep Dark map number): pre-existing, not this package. A raid test rewrites docs/screens/rw3/*.png: restored, not committed.
- hazardSet keeps side = the row's side (as before); bySide = who laid it (hidden check, log fallback).
- Card-matrix golden updated once at 465d26257: identical to the de112a315 baseline (0 keys differ), so the package moves no sampled fight.
- GitHub 49117437406 (465d26257): 87 failing vs 83 on redesign-1210 (49108526553). +7 here: animal-tags, cardpow1, codex-book, ne-2026-10-24,
  unit-themes (SUBFAC1's five cards / clan filter), trench, keywords-2026-10-15r: each fails the same with de112a315's engine or app (checked
  locally). -3 here: engprev1, mobile-nav, perf1205. None from TILES1-CORE; card-matrix passes. DONE.
