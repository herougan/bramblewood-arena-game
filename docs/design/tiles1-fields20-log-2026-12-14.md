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
- [~] 4. App: FIELD2 / FIELD_AS rows, grade numeral, fieldTick looks, log lines
- [x] 5. Texts x12 (tools/i18n_add.py)
- [ ] 6. Art list /home/claude/briefs/art-fields20.json
- [ ] 7. Tests: tests/tiles1-fields20-2026-12-14.js; field3, field4, biome3, maps3, field-effects, tiles1-core, cd1; smoke; card-matrix
- [ ] 8. Road after (tag fields20-1), compare; CHANGELOG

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
