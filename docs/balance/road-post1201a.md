# Road measure post1201a: after the map rebuild (MAPORDER1-F step 1, 2026-12-01)

Run: `nice -n 10 node tools/skirmish_pass.js measure 400 <0|1> 2 --tag=post1201a --maxmap=20` (default seeds, 9100), on batch-1023e at 1b15d6983 (maps reordered to MAPORDER2, lists, packs, skill lines, boss EXP, FIELD3 fields). Result: `docs/balance/skirmish-pass-post1201a.jsonl` (158 fights, 400 games each). Totals: `tools/bal16/road_totals_2026_11_05.js post1201a`.

Tool check: `skirmish_pass.js` numbers maps with the game's `G.mapNumberOf` / `mapUnlockNumberOf` and keys fights by map id; `road_totals` reads `mapNo` from the rows. `list --maxmap=20` gives Maps 0-20 = Outskirts ... Pale Desert in MAPORDER2 order, plus side maps Smugglers' Grotto (4-A), Sunken Grove (7-A), Mycelium Deep (9-A). No tool change needed.

| 151 road fights with a target, Maps 0-20 (136 main, 15 side) | post1201a |
|---|---|
| in band (target +-8) | 38 |
| within 10 | 51 |
| beyond 20 | 72 (45 too hard, 27 too easy) |
| 10-20 off | 28 (10 too hard, 18 too easy) |
| mean win | 65.4 |

Not comparable with post1130a (179 / 181 / 6 of 208): the fight set and the maps under each number changed.

Mean gap by map (in band / fights): 0 +0.4 (1/4), 1 +11.8 (1/5), 2 +16.9 (1/5), 3 +20.4 (1/7), 4 -3.0 (4/5), 4-A -28.5 (1/6), 5 -29.5 (0/7), 6 +23.3 (1/7), 7 +11.9 (4/7), 7-A -19.6 (1/4), 8 +15.1 (3/8), 9 -22.3 (0/6), 9-A -20.6 (1/5), 10 -25.4 (1/7), 11 +10.0 (1/8), 12 +14.6 (1/4), 13 -1.6 (3/7), 14 +11.6 (1/6), 15 -19.7 (3/9), 16 -14.5 (0/5), 17 -32.0 (2/8), 18 -20.5 (2/5), 19 +1.2 (2/7), 20 +8.6 (3/9).
Too hard as a map (mean gap under -20): 4-A, 5, 9, 9-A, 10, 17, 18. Too easy (over +20): 3, 6. Last fights too easy: 3-7, 8-8, 19-7, 20-9 (40 targets won 86-96%).

The 15 fights furthest from target:

| Code | Map | Fight | Win % | Target | Gap |
|---|---|---|---|---|---|
| 17-4 | 17 Savanna Reaches | skirmish Toucan Watch | 12.0 | 75 | -63 |
| 19-7 | 19 The Glass Dunes | miniboss The Sand Widow Queen | 96.3 | 40 | +56 |
| 4-A-3 | 4 Smugglers' Grotto | elite The Glowing Pool | 19.0 | 75 | -56 |
| 5-6 | 5 Gannet Cliffs | elite Avalanche Pass | 6.5 | 60 | -54 |
| 17-3 | 17 Savanna Reaches | skirmish Howler Canopy | 28.0 | 80 | -52 |
| 3-7 | 3 The Long Grass | elite The Horse-Lord | 91.0 | 40 | +51 |
| 4-A-5 | 4 Smugglers' Grotto | skirmish Bubble Beast | 9.3 | 60 | -51 |
| 9-4 | 9 The Morel Hollow | skirmish Moonlit Gills | 17.3 | 67.5 | -50 |
| 9-5 | 9 The Morel Hollow | elite The Oath Ring | 9.8 | 60 | -50 |
| 5-5 | 5 Gannet Cliffs | elite Eagle Stoop | 16.3 | 66 | -50 |
| 18-4 | 18 The Canopy | elite Drum Circle | 10.8 | 60 | -49 |
| 15-2 | 15 Coral Current | skirmish Moray Ambush | 37.5 | 85.7 | -48 |
| 20-9 | 20 The Pale Desert | worldboss The Quicksand Queen | 87.0 | 40 | +47 |
| 8-8 | 8 Sable Swampmire | miniboss The Alligator King | 86.0 | 40 | +46 |
| 17-6 | 17 Savanna Reaches | elite Jaguar Run | 19.8 | 65 | -45 |

No retune in this step.
