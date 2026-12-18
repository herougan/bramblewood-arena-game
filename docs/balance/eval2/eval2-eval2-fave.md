# EVAL2: the road against the Fave set (eval2-fave, Map reference eval2-map)

Fave set: 8 player-like decks a map (docs/balance/eval2/fave-decks.json), 400 games a fight (each deck an eighth), seeds K + 37g, K = 11900. Map reference on the same seeds.

A second reading beside the Map reference, which stays the headline and the tuning target (owner 12-18: "Nothing changes. It's just a different way for us to measure balance"). It shows where for-fun players stand on the road; it drives no retune.

**Anchors (EVAL2-2)** measured on Maps 0-20's main fights: first 54, last 22.4, mini-boss null, boss 9.9 (113 line fights, 0 mini-bosses, 20 bosses). Used: **54 / 22 / 15 / 10**, flat at every map, band +/- 8.

| Part | Fave: in band / within 10 / beyond 20 | Map reference (the headline) | trivial (Map ref > 90, boss > 70) |
|---|---|---|---|
| Maps 0-20 main | 50 / 67 / 28 of 142 | 128 / 134 / 0 of 142 | 20 |
| Maps 0-20 side | 8 / 8 / 2 of 15 | 13 / 14 / 1 of 15 | 4 |
| Maps 21-40 main | 18 / 31 / 76 of 139 | 64 / 68 / 49 of 139 | 29 |
| Maps 21-40 side | 3 / 4 / 1 of 8 | 4 / 4 / 3 of 8 | 0 |

## Per main map

| Map | fights | Fave mean | Fave line | gap | in band | Map ref mean | Map ref gap | in band (Map ref) | trivial |
|---|---|---|---|---|---|---|---|---|---|
| 0 Bramblewood Outskirts | 4 | 63.8 | 32.3 | +31.5 | 0 | 63.9 | -3.6 | 4 | 0-1 |
| 1 Thistlewood | 5 | 44.4 | 39.4 | +5 | 1 | 79.8 | +4.8 | 3 | 1-1 1-2 |
| 2 Clovermead | 5 | 46.7 | 32.4 | +14.3 | 2 | 78.8 | +10.8 | 2 | 2-2 2-1 |
| 3 Pebble Beach | 5 | 21.5 | 32.4 | -10.9 | 2 | 71 | +3 | 5 | 3-1 |
| 4 Lilypad Reach | 7 | 44.2 | 34 | +10.2 | 4 | 67.5 | -2.5 | 6 | - |
| 5 Gannet Cliffs | 7 | 37.7 | 34 | +3.7 | 5 | 70.7 | +0.7 | 7 | 5-1 |
| 6 Gatorback Swamp | 7 | 21.6 | 32.6 | -10.9 | 1 | 76 | +7.5 | 3 | 6-1 6-2 |
| 7 Sable Swampmire | 8 | 33.9 | 34.5 | -0.6 | 2 | 71.3 | +0.7 | 8 | 7-1 |
| 8 The Morel Hollow | 6 | 42.4 | 33.3 | +9.1 | 2 | 70 | +0.8 | 6 | 8-1 |
| 9 Caves & Alcoves | 8 | 29.9 | 33.3 | -3.4 | 4 | 68.9 | -0.4 | 8 | 9-1 |
| 10 Briar Garden | 7 | 42.3 | 32.6 | +9.8 | 3 | 69.4 | +0.8 | 7 | 10-1 |
| 11 Windfall Orchard | 7 | 38.2 | 34 | +4.2 | 3 | 71.8 | +1.8 | 6 | 11-1 |
| 12 Redwood Giants | 8 | 33.7 | 34.5 | -0.8 | 4 | 71.9 | +1.2 | 7 | 12-1 |
| 13 Mangrove Shallows | 7 | 40.4 | 32.6 | +7.8 | 3 | 69.1 | +0.5 | 7 | - |
| 14 The Sea Grotto | 6 | 23.9 | 33.3 | -9.4 | 2 | 69.5 | +0.3 | 6 | - |
| 15 Coral Current | 9 | 47.2 | 34.9 | +12.3 | 2 | 74 | +2.9 | 9 | 15-1 15-2 |
| 16 The Long Grass | 7 | 27.1 | 34 | -6.9 | 3 | 70.6 | +0.6 | 7 | - |
| 17 Savanna Reaches | 8 | 26.4 | 34.5 | -8.1 | 2 | 66.4 | -4.2 | 6 | - |
| 18 The Canopy | 5 | 21 | 32.4 | -11.4 | 2 | 67.9 | -0.1 | 5 | 18-1 |
| 19 The Singing Dunes | 7 | 22 | 32.6 | -10.6 | 3 | 67.7 | -0.9 | 7 | 19-1 |
| 20 The Pale Desert | 9 | 13.9 | 33.8 | -19.9 | 0 | 72.5 | +2.5 | 9 | 20-1 |
| 21 The Pinewood Taiga | 7 | 14.3 | 32.6 | -18.2 | 2 | 62 | -5.3 | 4 | - |
| 22 Frostbitten Shore | 7 | 8.7 | 34 | -25.3 | 0 | 66.2 | -1.3 | 6 | - |
| 23 The Tide Pools | 7 | 6.6 | 34 | -27.4 | 0 | 66.7 | +0.5 | 5 | 23-1 |
| 24 The Scout Camp | 4 | 8.3 | 28.5 | -20.2 | 1 | 61.9 | +3.2 | 3 | - |
| 25 Storm Reef | 7 | 57.5 | 34 | +23.5 | 1 | 90.6 | +27 | 1 | 25-5 25-7 25-1 25-2 25-3 |
| 26 Copper Quarry | 7 | 10.8 | 34 | -23.2 | 2 | 81 | +18.8 | 3 | 26-3 26-4 26-6 |
| 27 The Border Skirmish | 7 | 23.7 | 34 | -10.3 | 2 | 76 | +15.3 | 3 | 27-3 27-5 |
| 28 Painted Canyon | 7 | 5.4 | 34 | -28.6 | 0 | 75.6 | +16.3 | 2 | 28-4 |
| 29 Death Valley | 7 | 9.6 | 30.7 | -21.1 | 1 | 50.7 | -3.6 | 6 | - |
| 30 The Tar Pits | 7 | 24.6 | 34 | -9.4 | 1 | 83.9 | +27.7 | 2 | 30-1 30-6 30-7 |
| 31 Bone Canyon | 7 | 23.6 | 34 | -10.4 | 0 | 60.1 | +5.4 | 5 | 31-2 31-1 |
| 32 The Watchtowers | 7 | 43.5 | 34 | +9.5 | 1 | 80.5 | +27.5 | 2 | 32-5 32-6 32-1 32-2 |
| 33 Kelp Forest | 7 | 4.8 | 34 | -29.2 | 0 | 51.4 | +0.1 | 6 | - |
| 34 The Jungle | 7 | 7.8 | 34 | -26.2 | 0 | 52.2 | +2.5 | 5 | - |
| 35 The Cenote | 7 | 7 | 34 | -27 | 0 | 64 | +15.9 | 3 | 35-7 |
| 36 The Broken Siege | 7 | 34.3 | 34 | +0.3 | 1 | 73.9 | +27.6 | 2 | 36-2 36-3 36-5 |
| 37 The Frozen Fjord | 7 | 9.7 | 34 | -24.3 | 1 | 60.2 | +15.6 | 4 | 37-1 37-5 |
| 38 The Frozen Crown | 6 | 9.8 | 33.3 | -23.6 | 1 | 63.8 | +21.6 | 0 | - |
| 39 Ashen Slopes | 7 | 9 | 34 | -25 | 1 | 70.5 | +29.5 | 0 | 39-6 |
| 40 The Sundered Peak | 10 | 15.8 | 32.9 | -17.1 | 3 | 66.5 | +27.8 | 2 | 40-1 |

## Field bite (EVAL2-3)

Bite: the field taken out minus as built, over the decks under half counter cards. Swap: the prepared deck (counter cards to half the deck from what the player holds, its weakest copies out) minus as built. Counterplay: the swap's gain with the field minus its gain with the field taken out (what preparing gains because of the field). Flags: bite under 8 = defanged even unprepared; counterplay under 5 = no counterplay.

| Group | fights | bite (SE) | swap | counterplay (SE) | counter copies: as built -> prepared (mean of 20) | decks holding a counter | flags | e.g. |
|---|---|---|---|---|---|---|---|---|
| haunt | 27 | -6 (1) | - | - (-) | 0 -> 0 | 0% | defanged even unprepared, no counter card held | 26-7 7-2 31-2 28-4 31-3 7-MM-1 |
| poison | 19 | -3.5 (1.9) | -13.1 | -13.1 (1.8) | 0 -> 3 | 100% | defanged even unprepared, no counterplay | 8-A-3 8-A-4 8-3 6-A-4 8-4 8-5 |
| ash | 8 | -2.8 (1.1) | +4.1 | +4.1 (1.4) | 0.2 -> 10 | 100% | defanged even unprepared, no counterplay | 36-7 39-2 39-4 39-5 39-6 36-1 |
| cold | 24 | -1.5 (0.9) | +17.6 | +17.6 (4.9) | 0.1 -> 2.4 | 42% | defanged even unprepared | 20-8 37-3 22-2 38-5 22-3 20-1 |
| roots | 23 | -0.8 (0.6) | +7.9 | +7.9 (1.1) | 2.8 -> 10.2 | 100% | defanged even unprepared | 35-4 13-7 34-1 34-4 6-3 34-6 |
| depths | 4 | -0.3 (1.4) | +5.2 | +5.2 (0.9) | 5.3 -> 10.3 | 100% | defanged even unprepared | 9-B-1 9-B-2 9-B-3 9-B-4 |
| boon:hiveChorus | 1 | 0 (-) | +7.7 | +7.7 (-) | 3.9 -> 10.4 | 100% | defanged even unprepared | 8-A-2 |
| sand | 10 | +0.1 (1.1) | +3.8 | +3.8 (1.1) | 0.5 -> 10 | 100% | defanged even unprepared, no counterplay | 29-6 29-7 19-5 19-6 19-7 29-1 |
| boon:snowVeil | 1 | +0.3 (-) | -1.1 | -1.1 (-) | 0.1 -> 1 | 88% | defanged even unprepared, no counterplay | 21-3 |
| fumes | 16 | +1.4 (2.1) | +24 | +24 (4.4) | 2 -> 10.1 | 100% | defanged even unprepared | 9-7 36-7 9-1 9-3 9-6 30-1 |
| falls | 15 | +1.4 (1) | +17.1 | +17.1 (5.3) | 2.2 -> 10.2 | 100% | defanged even unprepared | 9-7 12-5 26-7 9-8 5-5 5-6 |
| heat | 45 | +1.8 (0.8) | +8.4 | +8.4 (1.1) | 0.1 -> 9.9 | 100% | defanged even unprepared | 17-8 40-2 20-9 29-7 40-3 28-3 |
| boon:skyAmbush | 2 | +1.8 (1.5) | +8.7 | +8.7 (9.3) | 4.6 -> 10.9 | 100% | defanged even unprepared | 9-A-3 24-1 |
| dark | 23 | +4.6 (2.8) | +20.7 | +20.7 (1.9) | 2 -> 9.5 | 100% | defanged even unprepared | 8-A-3 9-8 8-A-4 14-2 3-A-1 3-A-2 |
| boon:sandVeil | 2 | +4.6 (4.6) | +3.6 | +3.6 (2.1) | 0.8 -> 10 | 100% | defanged even unprepared, no counterplay | 20-3 19-4 |
| boon:secondBurrow | 1 | +8.3 (-) | +2.3 | +2.3 (-) | 4.1 -> 11.3 | 100% | no counterplay | 10-3 |
| boon:risingTide | 2 | +9.6 (9.6) | +11.6 | +11.6 (0.1) | 3 -> 10 | 100% | - | 13-4 6-A-2 |
| boon:blindFury | 1 | +11.3 (-) | +5.3 | +5.3 (-) | 0.5 -> 10 | 100% | - | 9-5 |
| boon:venomGlands | 1 | +12 (-) | -0.2 | -0.2 (-) | 1.9 -> 10 | 100% | no counterplay | 6-3 |
| boon:emberBorn | 1 | +13.3 (-) | +9.3 | +9.3 (-) | 1 -> 10 | 100% | - | 40-A-1 |

- poison (fights on Maps 6-8): prepared decks hold only about 3 counter copies, not 10: the players hold few such cards by then (swap -13.1, counterplay -13.1).
- cold (fights on Maps 20-38): prepared decks hold only about 2 counter copies, not 10: the players hold few such cards by then (swap +17.6, counterplay +17.6).
- boon:snowVeil (fights on Map 21): prepared decks hold only about 1 counter copy, not 10: the players hold few such cards by then (swap -1.1, counterplay -1.1).
