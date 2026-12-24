# Overnight queue (the checker launches from the top of each lane; the critic and self-check append)
Briefs: docs/overnight/dod-briefs/<ID>.md (DOD1, 03:40) unless a path is given. Lanes run one package at a time; C / D items run alongside anything.

- [ ] SELF1-1 LANESPLIT (lane A, next after CARDNAME1-FIX; replaces LOAD3; brief /home/claude/briefs/selfcheck-0535.md): Expedition UI -> bramblewood-expedition-ui.js, puzzle screens -> bramblewood-puzzle-ui.js (hooks + ensureGroup), puzzle data lazy via setData; >= 400 K chars headroom; then EXUI1 / EXFEEL1 (lane E) and PUZZLE2-4 (lane P) run beside lane A. Was LOAD3: win back app-script headroom (perf1205d ceiling 9e6, now ~8.98e6): move rarely opened screens into split groups (tools/build/load_groups.json, LOAD2's ensureGroup) and puzzle data out of the app script (fetched or grouped on first open); target >= 400 KB headroom, no ceiling raise

## Lane A: arena_app.js (one at a time)

- [ ] SPREAD1-APP: move the Stomping Grounds 21 -> 24 and the Test Lab 21 -> 27 (SPREAD1-1)
- [~] CARDNAME1-FIX FIXING 05:50 (beec47832: 9 px floor met 96/96; names clipped at the sides in the 79px Codex and 200px hover -> overflow check + wrap; 59px tile head rule): 308 card names fall under 8 px at 390; a 9 px floor; the pips' squeeze
- [ ] E2E-RPG-5: the NPC dialogue dock tappable over the guest's sign-in window
- [ ] EXFEEL1: Expedition effects and sound (artefacts, hearts, the 10th win, missions, Level-up)
- [ ] PUZZLE2: puzzle frame + Look closer + Who goes there? (docs/design/puzzle1-2026-12-16.md section 7)
- [ ] EXUI1
- [ ] CARDNAME2
- [ ] PUZZLE3: Paths
- [ ] PUZZLE4: Next round + Drill
- [ ] JUNIOR1-FACTION3
- [ ] GUARDZ1-FIX
- [ ] RANK2

## Lane R: bramblewood-rogue.js
- [ ] LABDOD1-SIM RUNNING 03:35 (/home/claude/briefs/labdod1.md)
- [ ] EXRULES1: a varied Campfire; EXA-CAMP / EXA-BOSS / EXA-ALTAR6 defaults
- [ ] EXAI2: sensible bot picks (leader, start, pick or pass, artefacts)
- [ ] EXBAL2: reach-10 to 20-30%; each boss goal met in 25-75%

## Lane B: cards.json / decks
- [ ] SPREAD1-CUR: curiosities for Maps 22-38
- [ ] SPREAD1-PACK: free packs on boss maps after Map 20 (with the economy measures)
- [ ] FACTIONKIT1 + GUESTDECK4 RUNNING 03:15 (/home/claude/briefs/gd4kit.md)
- [ ] NAME2
- [ ] SKMEASURE4 (AI level 3)

## C / D (alongside)
- [ ] SELF1-4 SPREAD1-RULES RUNNING 06:00: PREMDENSITY-1 / SKSPREAD2-1 checks, test fails on clumps / 9-map gaps, re-pick the Test Lab map (27 is a clump)
- [ ] SELF1-8 EXART1 RUNNING 06:00: ~10 art choices each for artefact tiers, twists, the 27 artTodo items, rank tiers (round-4 canvas)
- Standing (SELF1-2 / -5 / -6): perf1205d in every app-touching merge check + headroom in the log line; re-review after FIX FIRST; LABDOD1-SIM merges only with EXA-40..45 in decisions.json + CHANGELOG + RV check + fresh rogue tests; FACTIONKIT1 merges with a YET 'apply it' item for its tutorial SQL and the Maps 0-4 gap stated

- [~] ARTFIX1 HELD for the owner (04:10, branch artfix1 1ed9a1556, ARTFIX1-1 YET: 85 card arts changed, rule 11-13 'never replace card art unless rejected'); still to redo: oarfish, opah, obsidian-scorpion, savanna-cheetah, phoenix-fledgling, rockslide-ram, floors m21 / mt. Was (C): trim baked-in grey frames from scenes / battlefields and repaint flat grey card backgrounds (newt-doctor, river-carp) with the art workflow's tools; QA gate
- [x] LABDOD1-ART (03:55): 19 boards on the round-4 canvas, picks in LABDOD1-ART-1 (YET); art flaws seen: grey frames baked into art/scenes/mushroom-bg.png and some battlefields, flat grey background on art/cards/newt-doctor.png -> ARTFIX1 queued
- [x] SPREAD1 (04:00): chart docs/design/spread1-2026-12-25.png; puzzle placement after MAPSK3 (docs/design/spread1-puzzles-2026-12-25.json: PUZZLE2-4 build from it); SPREAD1-1 DONE, SPREAD1-2 / -3 YET
- [ ] CHEST4-FLAKE, NAME1, ALTART1-CODE (lane A when free)

## Done tonight
- PUZZLE-CORE (05:58, merged a096dac7b; perf1205d fresh pass; headroom ~22 K chars -> LANESPLIT next): 43 puzzles + BramblewoodPuzzle (nextAnswer, pinned answers)
- EXPASYNC5L-2 (04:35, merged): Trail Tree + Unlocks (Level bar opens them; only Start a run on the home), 159 earned looks wearable, Expedition Level + badges on the profile card; light / dark shots
- [x] DOD1 (03:40): docs/overnight/dod-matrix.md — 387 cells: done 153, partial 96, missing 87, n/a 51
- [x] CARDNAME1 (03:35): 10 looks on the canvas, CARDNAME1-1 YET
