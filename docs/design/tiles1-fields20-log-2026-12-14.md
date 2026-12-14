# TILES1-FIELDS20 log (2026-12-14)

Package 2 of TILESPLAN1 (plan: batch-1023e `docs/design/tiles-fields-plan-2026-12-13.md`, section 3 and row 2 of section 5;
owner session `docs/design/design-session-2026-12-13.md`). Brief: `/home/claude/briefs/tiles1fields20.md`.
Branch batch-1214, worktree /home/claude/b1214 (start HEAD 5d83a82e6, after PERFCD1). Push after each commit, no force.
TILES1-8 and TILES1-9 are YET: TILES1-8's default (a) is used for the six fields ('2 slots' = 2 a side on mirrored columns, plan odds);
the orchard trio (Map 11: Windfall, Harvest Moon, Wasp Nest) waits for TILES1-8 / -9 to be answered (not built).

## Steps
- [x] 0. Road before: GitHub run 49205649910 (tag fields20-0, 200 games, HEAD 5d83a82e6): main 142 fights, 87 in band, 98 within 10, 5 beyond 20 (rows: /home/claude/tf20-scratch/skirmish-pass-fields20-0.jsonl; `bash tools/ci/fetch_measure.sh 49205649910` refetches)
- [x] 1. Read the code (fieldEffects2Tick, columnBurst, caveIn, field upkeep / frost, tide, map-fields, field3 tool, FIELD2 / FIELD_AS)
- [x] 2. Engine: field tiles (Gator Channels, High Branches at the start; Mud Flats at Ebb), Stalactites, Timberfall, Desert Chill
- [x] 3. Data: field3 design JSON + tools/field3_apply.py (pools of Maps 1, 6, 8, 9, 12, 13-16, 18, 20), Briar Garden
- [x] 4. App: FIELD2 / FIELD_AS rows, grade numeral, fieldTick looks, log lines
- [x] 5. Texts x12 (tools/i18n_add.py)
- [x] 6. Art list /home/claude/briefs/art-fields20.json
- [x] 7. Tests: tests/tiles1-fields20-2026-12-14.js; field3, field4, biome3, maps3, field-effects, tiles1-core, cd1; smoke; card-matrix
- [x] 8. Road after (tag fields20-1), compare; CHANGELOG

## Notes
- Baseline at 5d83a82e6 (before any change): field3, maps3, field-effects, tiles1-core, cd1 pass (2 of them cached); field4 fails 2 checks
  (sulphurFumes names Dry on Map 9, undergrowth / fernThicket name Evasive on Maps 10 / 12) and biome3 fails 3 (19 maps without a field of
  their own, 6 renamed fields on two maps, Tunnel Wind): pre-existing (MAPS3 / RD1), kept in /home/claude/tf20-scratch/base-f4-b3.txt.
- Design calls (TILES1-8 a): columns picked once per field from the five middle columns (-2..2) with the fight's seed, the same on both sides;
  Rubble a fall leaves lasts EQ_DEF.hazardRounds (3), Gator Channels / High Branches all fight, Mud Flats' mud for its Ebb round (a unit
  standing there sinks in: Mud's Wait +1); Flyers and Mountain Climbers are under nothing that falls (as Cave-in / Landslide).
- 41f223de0: engine + data (tools/tiles1f20_fields_2026_12_14.py) + app (FIELD2 rows, grade numerals, tf20LogText / tf20Vfx, 5 SoundKit cues,
  FX.A.landslide spire / log shapes) + 36 TX keys x12 (tools/i18n_2026-12-14_tiles1f20.json, --no-export: xlsx export still to run).
  Next: build, tests (field3/field4/biome3 re-points: ×N -> II), new test file, Lab entry + catalogue, art JSON, i18n_ui prune (Tall Grass literal).
- 7c6ee9694 / 88b968689 / 71f01f85d: Lab manifest/tf20.js + catalogue; tests/tiles1-fields20-2026-12-14.js 132/132; the six field lines under 20 words
  (tests/d-2026-10-19: package D's rule; details moved to the Codex lines), x12; rebuilt. Art list: /home/claude/briefs/art-fields20.json (6 pictures).
- Tests (local): field3, maps3, field-effects, tiles1-core, cd1, d, i18n x3, game-texts, tiles1-fields20 pass; field4 (2 checks) and biome3 (3 checks)
  fail as at the baseline (biome3: 17 maps without an own field, was 19: Maps 18 and 20 gained theirs). Smoke: 4 passed + 3 cached.
  Package set scenarios|card-matrix|two-player|async-raid|raid|keywords: 37 passed, 2 cached, 3 failed (keywords-2026-10-14e, keywords-2026-10-15w3,
  raidgate: pre-existing, named in the TILES1-CORE log). card-matrix passes against the golden: no --update.
  13 more tests that read the maps / fields fail identically at 5d83a82e6 (worktree /home/claude/tf20-base): node-ids, level-curve, pale-desert,
  rewards-pass, df3, winrate-panel, content4, content18, content17, side1, bal7 (same failure lines).
- Road after: GitHub 49210460225 (tag fields20-1, HEAD 88b968689): main 79 in band (was 87), 92 within 10 (98), 12 beyond 20 (5). The 123 fights whose
  fields did not change moved 0.0. Moved >10: 7-5 +27.5, 5-7 +21, 9-6 +19.5, 10-8 +17.5, 13-7 -16.5, 5-1 +16, 5-3 +16, 5-5 +15.5, 9-5 +15.5, 10-5 +12.5,
  1-5 +12 (CHANGELOG lists names). Rows: /home/claude/tf20-scratch/skirmish-pass-fields20-1.jsonl. Re-tune: balance-analyst.
- Owner call filed: TILES1-13 (Rubble from a fall: 3 rounds, default a). decisions.md regenerated (it was behind decisions.json).
- GitHub unit tier: run 49210929267 (push of 71f01f85d): 88 failing vs 83 in CD1's run 49200458026 (783e7d142; 5d83a82e6's own run stopped at
  Playwright). +6 there: adminreq1, perf1205c (pass locally, at base too: runner noise), audit1 (engine-text budget), fx1207 (climbsPast count),
  vfx1207 (FIELD_AS 29), vfx5 (5-1's Swamp Fever): the last four were this package's, fixed / re-pointed in 3092ad149. -1: perf1205.
  Failing names: /home/claude/tf20-scratch/cur-fail.txt, reference ref-fail-cd1.txt; helper fails.sh <run-id>. Re-run on 3092ad149: see below.
- adea2d576: cosmetics rows say Briar Garden. 08189c5e3 / 0834d5bb2: the channels / branches lay at the first round start (a resumed fight's
  new engine lays them again; same RNG order at round 1, so the road is unchanged); test 134/134.
- GitHub unit tier on 0834d5bb2 (run 49215209760): 83 failing, as CD1's reference 49200458026 (83). New there: tiles1-core (its CHANGELOG
  window: fixed in 7da424d00) and adminreq1 (passes locally at 5d83a82e6 and at HEAD: runner noise); fixed there: mobile-nav, perf1205 (noise).
- 7da424d00: cue sheet; tiles1-core re-pointed. Final GitHub unit tier, run 49218055796: 82 failing vs 83 in CD1's reference 49200458026,
  none new (perf1205 passes: noise). The base worktree /home/claude/tf20-base was removed after use. DONE.
