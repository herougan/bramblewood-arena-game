# EVAL2: the road against the Fave set (eval2-fave-b, Map reference eval2-map-b)

Fave set: 8 player-like decks a map (docs/balance/eval2/fave-decks.json), 400 games a fight (each deck an eighth), seeds K + 37g, K = 13100. Map reference on the same seeds.

A second reading beside the Map reference, which stays the headline and the tuning target (owner 12-18: "Nothing changes. It's just a different way for us to measure balance"). It shows where for-fun players stand on the road; it drives no retune.

**Anchors (EVAL2-2)** measured on Maps 0-20's main fights: first 54.1, last 21.7, mini-boss null, boss 8.9 (113 line fights, 0 mini-bosses, 20 bosses). Used: **54 / 22 / 15 / 10**, flat at every map, band +/- 8.

| Part | Fave: in band / within 10 / beyond 20 | Map reference (the headline) | trivial (Map ref > 90, boss > 70) |
|---|---|---|---|
| Maps 0-20 main | 49 / 69 / 28 of 142 | 131 / 132 / 0 of 142 | 19 |
| Maps 0-20 side | 7 / 8 / 2 of 15 | 14 / 14 / 1 of 15 | 2 |
| Maps 21-40 main | 19 / 33 / 79 of 139 | 61 / 66 / 51 of 139 | 33 |
| Maps 21-40 side | 3 / 3 / 2 of 8 | 3 / 4 / 3 of 8 | 0 |

## Per main map

| Map | fights | Fave mean | Fave line | gap | in band | Map ref mean | Map ref gap | in band (Map ref) | trivial |
|---|---|---|---|---|---|---|---|---|---|
| 0 Bramblewood Outskirts | 4 | 62.3 | 32.3 | +30.1 | 0 | 63.5 | -4 | 3 | 0-1 |
| 1 Thistlewood | 5 | 45 | 39.4 | +5.6 | 1 | 79.4 | +4.4 | 3 | 1-1 1-2 |
| 2 Clovermead | 5 | 46.5 | 32.4 | +14.1 | 2 | 77.3 | +9.3 | 3 | 2-2 2-1 |
| 3 Pebble Beach | 5 | 19.9 | 32.4 | -12.5 | 2 | 70.9 | +2.9 | 5 | 3-1 |
| 4 Lilypad Reach | 7 | 40.1 | 34 | +6.1 | 3 | 66.7 | -3.3 | 6 | - |
| 5 Gannet Cliffs | 7 | 38.2 | 34 | +4.2 | 6 | 70.1 | +0.1 | 7 | 5-1 |
| 6 Gatorback Swamp | 7 | 22.4 | 32.6 | -10.2 | 1 | 75.1 | +6.6 | 5 | 6-1 6-2 |
| 7 Sable Swampmire | 8 | 36.9 | 34.5 | +2.4 | 3 | 71.1 | +0.4 | 8 | 7-1 |
| 8 The Morel Hollow | 6 | 38.9 | 33.3 | +5.6 | 4 | 68.1 | -1.1 | 6 | - |
| 9 Caves & Alcoves | 8 | 26.9 | 33.3 | -6.4 | 4 | 70.2 | +0.8 | 8 | 9-1 |
| 10 Briar Garden | 7 | 42.9 | 32.6 | +10.3 | 2 | 68.2 | -0.4 | 7 | - |
| 11 Windfall Orchard | 7 | 36.9 | 34 | +2.9 | 3 | 72.3 | +2.3 | 6 | 11-2 |
| 12 Redwood Giants | 8 | 34.8 | 34.5 | +0.3 | 3 | 71.1 | +0.5 | 8 | 12-1 |
| 13 Mangrove Shallows | 7 | 40.4 | 32.6 | +7.9 | 1 | 68.2 | -0.3 | 7 | - |
| 14 The Sea Grotto | 6 | 25.6 | 33.3 | -7.8 | 2 | 69.6 | +0.4 | 6 | 14-1 |
| 15 Coral Current | 9 | 47.2 | 34.9 | +12.3 | 2 | 71.7 | +0.6 | 9 | 15-1 |
| 16 The Long Grass | 7 | 28 | 34 | -6 | 4 | 72.9 | +2.9 | 7 | 16-2 |
| 17 Savanna Reaches | 8 | 25.3 | 34.5 | -9.2 | 2 | 66.9 | -3.7 | 6 | - |
| 18 The Canopy | 5 | 21 | 32.4 | -11.4 | 2 | 67.1 | -0.9 | 5 | 18-1 |
| 19 The Singing Dunes | 7 | 21.3 | 32.6 | -11.3 | 2 | 68 | -0.6 | 7 | 19-1 |
| 20 The Pale Desert | 9 | 15.2 | 33.8 | -18.6 | 0 | 70.8 | +0.8 | 9 | 20-1 |
| 21 The Pinewood Taiga | 7 | 14.5 | 32.6 | -18 | 2 | 61.7 | -5.6 | 4 | - |
| 22 Frostbitten Shore | 7 | 10.9 | 34 | -23.1 | 1 | 68 | +0.5 | 5 | - |
| 23 The Tide Pools | 7 | 7 | 34 | -27 | 1 | 65.2 | -1.1 | 4 | 23-1 |
| 24 The Scout Camp | 4 | 8 | 28.5 | -20.6 | 1 | 64.2 | +5.4 | 2 | - |
| 25 Storm Reef | 7 | 57 | 34 | +23 | 0 | 88.8 | +25.2 | 1 | 25-5 25-7 25-1 25-2 25-3 |
| 26 Copper Quarry | 7 | 10.4 | 34 | -23.6 | 0 | 81.7 | +19.5 | 2 | 26-3 26-4 26-6 |
| 27 The Border Skirmish | 7 | 23.8 | 34 | -10.2 | 4 | 75.7 | +14.9 | 3 | 27-3 27-5 |
| 28 Painted Canyon | 7 | 6 | 34 | -28 | 0 | 74.9 | +15.6 | 2 | 28-4 |
| 29 Death Valley | 7 | 9.5 | 30.7 | -21.2 | 0 | 48.8 | -5.6 | 6 | - |
| 30 The Tar Pits | 7 | 22.4 | 34 | -11.6 | 2 | 85.4 | +29.2 | 2 | 30-1 30-4 30-6 30-7 |
| 31 Bone Canyon | 7 | 24.2 | 34 | -9.8 | 0 | 59.2 | +4.6 | 3 | 31-2 31-1 |
| 32 The Watchtowers | 7 | 41.6 | 34 | +7.6 | 2 | 80.3 | +27.3 | 2 | 32-5 32-6 32-1 32-2 |
| 33 Kelp Forest | 7 | 4.8 | 34 | -29.2 | 0 | 50.6 | -0.7 | 6 | - |
| 34 The Jungle | 7 | 6.9 | 34 | -27.1 | 0 | 52.5 | +2.8 | 6 | - |
| 35 The Cenote | 7 | 8 | 34 | -26 | 0 | 63.5 | +15.5 | 4 | 35-7 |
| 36 The Broken Siege | 7 | 34.9 | 34 | +0.9 | 1 | 74.3 | +28 | 2 | 36-1 36-2 36-3 36-5 |
| 37 The Frozen Fjord | 7 | 10.9 | 34 | -23.1 | 2 | 59.2 | +14.7 | 4 | 37-1 37-5 |
| 38 The Frozen Crown | 6 | 9 | 33.3 | -24.3 | 0 | 66.8 | +24.6 | 0 | 38-6 |
| 39 Ashen Slopes | 7 | 8.3 | 34 | -25.7 | 1 | 70.8 | +29.8 | 0 | 39-6 |
| 40 The Sundered Peak | 10 | 14.5 | 32.9 | -18.4 | 2 | 66.9 | +28.2 | 3 | 40-1 40-10 |

## Field bite (EVAL2-3)

Bite: the field taken out minus as built, over the decks under half counter cards. Swap: the prepared deck (counter cards to half the deck from what the player holds, its weakest copies out) minus as built. Counterplay: the swap's gain with the field minus its gain with the field taken out (what preparing gains because of the field). Flags: bite under 8 = defanged even unprepared; counterplay under 5 = no counterplay.

| Group | fights | bite (SE) | swap | counterplay (SE) | counter copies: as built -> prepared (mean of 20) | decks holding a counter | flags | e.g. |
|---|---|---|---|---|---|---|---|---|
| haunt | 27 | -5.7 (1) | - | - (-) | 0 -> 0 | 0% | defanged even unprepared, no counter card held | 26-7 7-2 31-2 28-4 31-3 7-MM-1 |
| poison | 19 | -3.3 (1.7) | -12.9 | -2.3 (0.8) | 0 -> 3 | 100% | defanged even unprepared, no counterplay | 8-A-3 8-A-4 8-3 6-A-4 8-4 8-5 |
| cold | 24 | -2.5 (0.9) | +16.1 | +4.7 (2.1) | 0.1 -> 2.4 | 42% | defanged even unprepared, no counterplay | 20-8 37-3 22-2 38-5 22-3 20-1 |
| ash | 8 | -2.1 (0.8) | +6 | +2.3 (0.9) | 0.2 -> 10 | 100% | defanged even unprepared, no counterplay | 36-7 39-2 39-4 39-5 39-6 36-1 |
| roots | 23 | -0.8 (0.7) | +6.5 | +0.1 (0.6) | 2.8 -> 10.2 | 100% | defanged even unprepared, no counterplay | 35-4 13-7 34-1 34-4 6-3 34-6 |
| boon:hiveChorus | 1 | 0 (-) | +7.7 | 0 (-) | 3.9 -> 10.4 | 100% | defanged even unprepared, no counterplay | 8-A-2 |
| boon:snowVeil | 1 | 0 (-) | -1.1 | -0.3 (-) | 0.1 -> 1 | 88% | defanged even unprepared, no counterplay | 21-3 |
| depths | 4 | +0.5 (1.4) | +6.1 | +1.4 (2.1) | 5.3 -> 10.3 | 100% | defanged even unprepared, no counterplay | 9-B-1 9-B-2 9-B-3 9-B-4 |
| sand | 10 | +0.6 (1.1) | +4.8 | +0.9 (1.4) | 0.5 -> 10 | 100% | defanged even unprepared, no counterplay | 29-6 29-7 19-5 19-6 19-7 29-1 |
| heat | 45 | +1.7 (0.7) | +9.2 | +1.6 (0.5) | 0.1 -> 9.9 | 100% | defanged even unprepared, no counterplay | 17-8 40-2 20-9 29-7 40-3 28-3 |
| falls | 15 | +1.8 (1.2) | +16.7 | +4 (1.9) | 2.2 -> 10.2 | 100% | defanged even unprepared, no counterplay | 9-7 12-5 26-7 9-8 5-5 5-6 |
| fumes | 16 | +2.5 (1.9) | +26 | +8.8 (1.1) | 2 -> 10.1 | 100% | defanged even unprepared | 9-7 36-7 9-1 9-3 9-6 30-1 |
| boon:skyAmbush | 2 | +2.5 (2.2) | +7.4 | -4 (0.3) | 4.6 -> 10.9 | 100% | defanged even unprepared, no counterplay | 9-A-3 24-1 |
| boon:sandVeil | 2 | +3.8 (3.8) | +0.6 | -0.4 (0.4) | 0.8 -> 10 | 100% | defanged even unprepared, no counterplay | 20-3 19-4 |
| boon:secondBurrow | 1 | +4.9 (-) | -2 | -2.3 (-) | 4.1 -> 11.3 | 100% | defanged even unprepared, no counterplay | 10-3 |
| dark | 23 | +5.6 (2.9) | +21.1 | +18.1 (1.9) | 2 -> 9.5 | 100% | defanged even unprepared | 8-A-3 9-8 8-A-4 14-2 3-A-1 3-A-2 |
| boon:risingTide | 2 | +9.1 (9.1) | +10.3 | +0.8 (0.7) | 3 -> 10 | 100% | no counterplay | 13-4 6-A-2 |
| boon:emberBorn | 1 | +11 (-) | +19 | -1.5 (-) | 1 -> 10 | 100% | no counterplay | 40-A-1 |
| boon:venomGlands | 1 | +11.3 (-) | +1 | -0.2 (-) | 1.9 -> 10 | 100% | no counterplay | 6-3 |
| boon:blindFury | 1 | +17.5 (-) | +7.3 | +5.8 (-) | 0.5 -> 10 | 100% | - | 9-5 |

- poison (fights on Maps 6-8): prepared decks hold only about 3 counter copies, not 10: the players hold few such cards by then (swap -12.9, counterplay -2.3).
- cold (fights on Maps 20-38): prepared decks hold only about 2 counter copies, not 10: the players hold few such cards by then (swap +16.1, counterplay +4.7).
- boon:snowVeil (fights on Map 21): prepared decks hold only about 1 counter copy, not 10: the players hold few such cards by then (swap -1.1, counterplay -0.3).
