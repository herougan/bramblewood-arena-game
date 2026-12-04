# Card value per budget point (global-b15, 2026-12-04)

Package TOOLS1 (T1). `node tools/bench/bench.js contrib --all --games 200` (tools/bench/bench.js contrib 1.0.0 (2026-10-28, TOOLS1)); game fingerprint `ab8ee98b62dd`.

## How it is measured

- 200 fights a card. Fight i: an opponent deck and a rest of 14 cards, both random and legal from the 887-card pool, and one of 418 fields. The slot (6 copies) completes the rest into 20 cards: once with the card, once with 6 Blanks (0/1, 0 Lumber, no skill). Same fights, same engine seeds, the same deck order: a paired difference.
- Level 1, both brambles a plain 30 Health, the Smart CPU on both sides, seats swapped every other fight (BAL6's fair mirror).
- **Contribution**: win-rate points the copies add over Blanks. **Per copy**: / 6. **Value per budget point**: per copy / N (N at the level played, `bramblewood-budget.js`), in hundredths of a point. **Index**: value per budget point / the median (1.00 = a typical card).
- **Fair line**: per copy = +5.8 + -0.100 x N points, fitted over these cards. **vs fair line**: a card's per-copy contribution minus the line at its N; z = that over its standard error. Positive: stronger than its budget buys; negative: weaker.
- Median 95% interval of a contribution: ±6.8 points. Random decks: a card that needs partners reads low.

## Most value per budget point (above the fair line)

| Card | Rarity | Lumber | A/H | Skills | N | Contribution (95%) | Per copy | Value / budget pt | Index | vs fair line | z |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Sperm Whale Elder | epic | 1 | 6/18 | huge, tsunami | 42.52 | +46.5 ± 7.1 | +7.8 | 0.18 | 2.25 | +6.4 | 10.69 |
| Crimson Wing Duelmaster | epic | 1 | 4/12 | flying, pierce, twinStrike | 37.56 | +48.5 ± 7.3 | +8.1 | 0.22 | 2.75 | +6.2 | 9.98 |
| Gold-throated Acolyte | uncommon | 0 | 3/12 | ambush, evasive, flying | 32.07 | +50.0 ± 6.9 | +8.3 | 0.26 | 3.25 | +5.9 | 10.03 |
| Ice Fish | epic | 1 | 6/18 | absoluteZero | 40.19 | +43.5 ± 7.2 | +7.2 | 0.18 | 2.25 | +5.7 | 9.34 |
| Prefect of Rivergate | superrare | 1 | 5/14 | armor, liege | 36.22 | +45.5 ± 7.2 | +7.6 | 0.21 | 2.625 | +5.6 | 9.16 |
| Ford Giant Salamander | veryrare | 1 | 5/20 | regen, tide | 39.43 | +40.5 ± 7.4 | +6.8 | 0.17 | 2.125 | +5.1 | 8.14 |
| Gilded Swan Knight | superrare | 1 | 5/15 | inspiring | 38.73 | +36.5 ± 7.3 | +6.1 | 0.16 | 2 | +4.4 | 7.07 |
| Ür-Elk | veryrare | 1 | 5/17 | overwhelm, sturdy | 38.09 | +35.0 ± 7.6 | +5.8 | 0.15 | 1.875 | +4.0 | 6.26 |
| Sunspire Choirmother | veryrare | 1 | 3/9 | diurnal, esprit, flying | 32.42 | +38.0 ± 7.7 | +6.3 | 0.20 | 2.5 | +4.0 | 6.05 |
| Guano Beetle | common | 0 | 3/9 | carrion, forestry | 24.19 | +42.5 ± 7.1 | +7.1 | 0.29 | 3.625 | +3.8 | 6.33 |
| Pressure Blobfish | common | 0 | 4/12 | slow, sturdy | 28.57 | +39.5 ± 6.9 | +6.6 | 0.23 | 2.875 | +3.8 | 6.44 |
| Giant Cave Huntsman | rare | 1 | 4/12 | pounce, speed | 34.29 | +34.0 ± 6.9 | +5.7 | 0.17 | 2.125 | +3.5 | 5.98 |
| Snow Owl Sentinel | superrare | 1 | 4/10 | expose, flying, nocturnal | 29.44 | +37.0 ± 7.8 | +6.2 | 0.21 | 2.625 | +3.5 | 5.26 |
| Beetle Battering-Ram | veryrare | 1 | 4/14 | nocturnal, puncture | 37.33 | +32.0 ± 7.4 | +5.3 | 0.14 | 1.75 | +3.5 | 5.48 |
| Pangolin Roller | rare | 1 | 4/15 | sturdy | 31.78 | +34.0 ± 7.5 | +5.7 | 0.18 | 2.25 | +3.2 | 5.03 |
| Optio of the Ford | veryrare | 1 | 4/12 | armor, guardian | 28.04 | +35.5 ± 7.1 | +5.9 | 0.21 | 2.625 | +3.1 | 5.14 |
| Dust-devil Kestrel | veryrare | 1 | 4/12 | expose, flying, pounce | 32.19 | +31.5 ± 6.9 | +5.3 | 0.16 | 2 | +2.9 | 4.87 |
| Geode Scorpion | rare | 1 | 5/15 | crystallise | 34.06 | +30.0 ± 7.2 | +5.0 | 0.15 | 1.875 | +2.8 | 4.55 |
| Ghost Crayfish | uncommon | 1 | 4/12 | armor, regen | 32.89 | +29.5 ± 7.7 | +4.9 | 0.15 | 1.875 | +2.6 | 3.95 |
| Ibex Rockcaller | veryrare | 1 | 4/13 | daunt, sturdy | 33.59 | +29.0 ± 7.7 | +4.8 | 0.14 | 1.75 | +2.6 | 3.93 |

## Least value per budget point (below the fair line)

| Card | Rarity | Lumber | A/H | Skills | N | Contribution (95%) | Per copy | Value / budget pt | Index | vs fair line | z |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Irradiated Glow Wyrm | rare | 1 | 4/16 | irradiated | 29.62 | -10.5 ± 6.6 | -1.8 | -0.06 | -0.75 | -4.4 | -7.92 |
| Clinging Leech | uncommon | 1 | 3/12 | parasite, thanatosis | 22.67 | -3.5 ± 6.9 | -0.6 | -0.03 | -0.375 | -4.0 | -6.82 |
| Blowfly Maggots | common | 3 | 5/15 | parasite, triggers | 33.59 | -9.5 ± 6.9 | -1.6 | -0.05 | -0.625 | -3.8 | -6.55 |
| Cape Buffalo | common | 3 | 5/19 | exploit | 36.86 | -7.0 ± 6.6 | -1.2 | -0.03 | -0.375 | -3.1 | -5.5 |
| Vampire Roost | common | 2 | 0/30 | nocturnal, onDeathSpawn | 40.3 | -9.0 ± 6.8 | -1.5 | -0.04 | -0.5 | -3.0 | -5.24 |
| Gaboon Viper | common | 3 | 6/19 | immunity | 38.79 | -8.0 ± 7.0 | -1.3 | -0.03 | -0.375 | -3.0 | -5.11 |
| Humpback Elder | common | 3 | 4/16 | inspiring, tide, wave | 39.95 | -8.5 ± 6.6 | -1.4 | -0.04 | -0.5 | -3.0 | -5.34 |
| Dromedary | uncommon | 1 | 3/12 | dry, guardian, triggers | 28.45 | -1.0 ± 6.7 | -0.2 | -0.01 | -0.125 | -3.0 | -5.22 |
| Elderhorn Monarch | common | 3 | 5/21 | guardian, sweep | 42.46 | -9.5 ± 6.6 | -1.6 | -0.04 | -0.5 | -2.9 | -5.18 |
| Giant Pacific Octopus | common | 3 | 4/15 | fork, guardian | 34.99 | -4.5 ± 7.0 | -0.8 | -0.02 | -0.25 | -2.9 | -4.81 |
| Meadow Rabbit | starter | 0 | 1/5 | - | 12.34 | +10.0 ± 5.0 | +1.7 | 0.14 | 1.75 | -2.8 | -6.56 |
| Black Caiman | common | 1 | 3/11 | guardian, strangle | 25.88 | +2.0 ± 6.4 | +0.3 | 0.01 | 0.125 | -2.7 | -5.04 |
| Glacier Yak | common | 3 | 4/16 | triggers | 32.48 | -2.0 ± 7.2 | -0.3 | -0.01 | -0.125 | -2.7 | -4.4 |
| War Elephant | superrare | 3 | 0/41 | arrow | 51.16 | -13.5 ± 6.9 | -2.3 | -0.04 | -0.5 | -2.7 | -4.55 |
| Grey Seal Bull | uncommon | 1 | 3/12 | guardian, regen, tide | 25.65 | +2.5 ± 6.7 | +0.4 | 0.02 | 0.25 | -2.7 | -4.65 |
| Orca Vanguard | common | 3 | 5/17 | pack, tide, wave | 44.39 | -9.0 ± 6.7 | -1.5 | -0.03 | -0.375 | -2.6 | -4.63 |
| Old-Growth Tortoise | common | 1 | 3/11 | slow, tide, triggers | 31.72 | -1.0 ± 6.4 | -0.2 | -0.01 | -0.125 | -2.6 | -4.84 |
| Elder Willow | common | 3 | 0/42 | forestry | 48.59 | -11.5 ± 6.8 | -1.9 | -0.04 | -0.5 | -2.6 | -4.49 |
| Meerkat Wayfarer | common | 0 | 1/5 | inspiring, reach | 16.72 | +9.0 ± 5.4 | +1.5 | 0.09 | 1.125 | -2.5 | -5.48 |
| Tundra Musk Ox | common | 2 | 4/14 | guardian, harden, thorns | 32.77 | +0.0 ± 6.7 | +0.0 | 0.00 | 0 | -2.3 | -4.13 |

## Every card

Sorted by distance from the fair line.

| Card | Rarity | Lumber | A/H | Skills | N | Contribution (95%) | Per copy | Value / budget pt | Index | vs fair line | z |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Sperm Whale Elder | epic | 1 | 6/18 | huge, tsunami | 42.52 | +46.5 ± 7.1 | +7.8 | 0.18 | 2.25 | +6.4 | 10.69 |
| Crimson Wing Duelmaster | epic | 1 | 4/12 | flying, pierce, twinStrike | 37.56 | +48.5 ± 7.3 | +8.1 | 0.22 | 2.75 | +6.2 | 9.98 |
| Gold-throated Acolyte | uncommon | 0 | 3/12 | ambush, evasive, flying | 32.07 | +50.0 ± 6.9 | +8.3 | 0.26 | 3.25 | +5.9 | 10.03 |
| Ice Fish | epic | 1 | 6/18 | absoluteZero | 40.19 | +43.5 ± 7.2 | +7.2 | 0.18 | 2.25 | +5.7 | 9.34 |
| Prefect of Rivergate | superrare | 1 | 5/14 | armor, liege | 36.22 | +45.5 ± 7.2 | +7.6 | 0.21 | 2.625 | +5.6 | 9.16 |
| Ford Giant Salamander | veryrare | 1 | 5/20 | regen, tide | 39.43 | +40.5 ± 7.4 | +6.8 | 0.17 | 2.125 | +5.1 | 8.14 |
| Gilded Swan Knight | superrare | 1 | 5/15 | inspiring | 38.73 | +36.5 ± 7.3 | +6.1 | 0.16 | 2 | +4.4 | 7.07 |
| Ür-Elk | veryrare | 1 | 5/17 | overwhelm, sturdy | 38.09 | +35.0 ± 7.6 | +5.8 | 0.15 | 1.875 | +4.0 | 6.26 |
| Sunspire Choirmother | veryrare | 1 | 3/9 | diurnal, esprit, flying | 32.42 | +38.0 ± 7.7 | +6.3 | 0.20 | 2.5 | +4.0 | 6.05 |
| Guano Beetle | common | 0 | 3/9 | carrion, forestry | 24.19 | +42.5 ± 7.1 | +7.1 | 0.29 | 3.625 | +3.8 | 6.33 |
| Pressure Blobfish | common | 0 | 4/12 | slow, sturdy | 28.57 | +39.5 ± 6.9 | +6.6 | 0.23 | 2.875 | +3.8 | 6.44 |
| Giant Cave Huntsman | rare | 1 | 4/12 | pounce, speed | 34.29 | +34.0 ± 6.9 | +5.7 | 0.17 | 2.125 | +3.5 | 5.98 |
| Snow Owl Sentinel | superrare | 1 | 4/10 | expose, flying, nocturnal | 29.44 | +37.0 ± 7.8 | +6.2 | 0.21 | 2.625 | +3.5 | 5.26 |
| Beetle Battering-Ram | veryrare | 1 | 4/14 | nocturnal, puncture | 37.33 | +32.0 ± 7.4 | +5.3 | 0.14 | 1.75 | +3.5 | 5.48 |
| Pangolin Roller | rare | 1 | 4/15 | sturdy | 31.78 | +34.0 ± 7.5 | +5.7 | 0.18 | 2.25 | +3.2 | 5.03 |
| Optio of the Ford | veryrare | 1 | 4/12 | armor, guardian | 28.04 | +35.5 ± 7.1 | +5.9 | 0.21 | 2.625 | +3.1 | 5.14 |
| Dust-devil Kestrel | veryrare | 1 | 4/12 | expose, flying, pounce | 32.19 | +31.5 ± 6.9 | +5.3 | 0.16 | 2 | +2.9 | 4.87 |
| Geode Scorpion | rare | 1 | 5/15 | crystallise | 34.06 | +30.0 ± 7.2 | +5.0 | 0.15 | 1.875 | +2.8 | 4.55 |
| Ghost Crayfish | uncommon | 1 | 4/12 | armor, regen | 32.89 | +29.5 ± 7.7 | +4.9 | 0.15 | 1.875 | +2.6 | 3.95 |
| Ibex Rockcaller | veryrare | 1 | 4/13 | daunt, sturdy | 33.59 | +29.0 ± 7.7 | +4.8 | 0.14 | 1.75 | +2.6 | 3.93 |
| Bobbit Worm | uncommon | 1 | 5/13 | ambush, gash | 32.89 | +29.0 ± 7.3 | +4.8 | 0.15 | 1.875 | +2.5 | 4.03 |
| Marching Elephant | rare | 1 | 5/15 | armor | 34.58 | +27.5 ± 7.5 | +4.6 | 0.13 | 1.625 | +2.4 | 3.83 |
| Nightgrazer Tapir | uncommon | 1 | 5/16 | guardian, triggers | 32.89 | +28.0 ± 7.1 | +4.7 | 0.14 | 1.75 | +2.3 | 3.87 |
| Greenland Shark | rare | 1 | 4/16 | carrion, sturdy, tide | 36.92 | +25.0 ± 7.3 | +4.2 | 0.11 | 1.375 | +2.3 | 3.64 |
| Barrel Cactus | rare | 1 | 3/12 | thorns, triggers | 31.25 | +28.5 ± 7.1 | +4.8 | 0.15 | 1.875 | +2.3 | 3.71 |
| Ironback Gorilla | rare | 1 | 5/17 | intimidate, triggers | 40.13 | +22.5 ± 7.4 | +3.8 | 0.09 | 1.125 | +2.2 | 3.46 |
| Snowshoe Hare | common | 0 | 2/8 | evasive, offspring | 17.83 | +36.5 ± 7.1 | +6.1 | 0.34 | 4.25 | +2.2 | 3.6 |
| Giant Clam | common | 1 | 3/11 | armor, delivery, tide | 27.28 | +30.3 ± 7.5 | +5.0 | 0.18 | 2.25 | +2.1 | 3.35 |
| Honeyjoe Brewer | uncommon | 0 | 2/4 | flying, kinship | 15.49 | +37.0 ± 7.1 | +6.2 | 0.40 | 5 | +2.0 | 3.33 |
| Siege Rhino | veryrare | 1 | 5/16 | pounce, siege | 35.75 | +24.0 ± 7.3 | +4.0 | 0.11 | 1.375 | +2.0 | 3.19 |
| Snail Mail | uncommon | 0 | 0/18 | triggers | 25.3 | +30.5 ± 7.5 | +5.1 | 0.20 | 2.5 | +2.0 | 3.07 |
| Obsidian Scorpion | rare | 1 | 3/9 | armor, poison | 27.11 | +29.0 ± 6.9 | +4.8 | 0.18 | 2.25 | +1.9 | 3.24 |
| Meerkat Burrower | common | 1 | 4/15 | keenSense | 29.44 | +26.5 ± 7.3 | +4.4 | 0.15 | 1.875 | +1.7 | 2.79 |
| Archerfish | uncommon | 1 | 3/11 | arrow, dogfighter | 25.94 | +28.5 ± 7.0 | +4.8 | 0.18 | 2.25 | +1.7 | 2.86 |
| Lone Grey Wolf | veryrare | 1 | 4/11 | loneWolf | 32.89 | +24.0 ± 7.1 | +4.0 | 0.12 | 1.5 | +1.7 | 2.76 |
| Walrus Icebreaker | veryrare | 1 | 5/14 | pulverise | 32.89 | +24.0 ± 7.3 | +4.0 | 0.12 | 1.5 | +1.7 | 2.71 |
| Polar Bear | veryrare | 1 | 4/16 | ambush, offspring | 32.89 | +24.0 ± 7.0 | +4.0 | 0.12 | 1.5 | +1.7 | 2.81 |
| Saddle Tapir | uncommon | 1 | 4/14 | tide, triggers | 32.89 | +24.0 ± 7.3 | +4.0 | 0.12 | 1.5 | +1.7 | 2.71 |
| Whale Shark | rare | 1 | 4/13 | armor, daunt, tide | 34.58 | +22.5 ± 7.1 | +3.8 | 0.11 | 1.375 | +1.6 | 2.64 |
| Leopard Seal | rare | 1 | 5/14 | hunter | 31.49 | +24.0 ± 7.1 | +4.0 | 0.13 | 1.625 | +1.5 | 2.53 |
| Glass Octopus | rare | 1 | 4/10 | stealth | 29.62 | +25.0 ± 6.9 | +4.2 | 0.14 | 1.75 | +1.5 | 2.55 |
| Stripeleg Okapi | uncommon | 1 | 4/16 | confuse, keenSense | 32.89 | +23.0 ± 7.0 | +3.8 | 0.12 | 1.5 | +1.5 | 2.51 |
| Cone-cutter Squirrel | common | 0 | 3/8 | triggers | 21.62 | +30.0 ± 7.1 | +5.0 | 0.23 | 2.875 | +1.5 | 2.48 |
| Arc Bat | rare | 1 | 3/8 | electricity, enfeeble, flying, nocturnal | 31.49 | +23.5 ± 7.2 | +3.9 | 0.12 | 1.5 | +1.5 | 2.36 |
| Hercules Beetle | rare | 1 | 4/11 | armor, pounce | 30.79 | +23.5 ± 6.8 | +3.9 | 0.13 | 1.625 | +1.4 | 2.37 |
| Mossback Kakapo | rare | 1 | 4/15 | nocturnal, triggers | 34.06 | +21.5 ± 7.1 | +3.6 | 0.11 | 1.375 | +1.4 | 2.28 |
| Gloomcanopy Harpy | epic | 2 | 5/15 | exploit, flying, pounce | 41.18 | +17.0 ± 7.1 | +2.8 | 0.07 | 0.875 | +1.4 | 2.27 |
| Echidna Quillshot | superrare | 1 | 4/10 | volley | 33.59 | +21.5 ± 6.6 | +3.6 | 0.11 | 1.375 | +1.3 | 2.34 |
| Quicksand Queen | veryrare | 1 | 4/15 | strangle, trap | 32.42 | +22.0 ± 7.1 | +3.7 | 0.11 | 1.375 | +1.3 | 2.13 |
| Owl Sentinel | common | 1 | 3/11 | expose, flying, keenSense, nocturnal | 29.15 | +24.0 ± 7.4 | +4.0 | 0.14 | 1.75 | +1.3 | 2.04 |
| Mangrove Manatee | rare | 1 | 5/13 | guardian, regen, tide | 34.58 | +20.5 ± 7.1 | +3.4 | 0.10 | 1.25 | +1.3 | 2.09 |
| Secretary Bird Stomper | rare | 2 | 5/17 | encore | 35.4 | +20.0 ± 7.1 | +3.3 | 0.09 | 1.125 | +1.3 | 2.09 |
| Millipede Hauler | uncommon | 1 | 3/12 | onDeathSpawn | 27.52 | +24.5 ± 6.7 | +4.1 | 0.15 | 1.875 | +1.2 | 2.08 |
| Nutria Reedcutter | common | 0 | 3/8 | forestry, plunder | 22.73 | +27.5 ± 7.2 | +4.6 | 0.20 | 2.5 | +1.2 | 1.94 |
| Beluga | rare | 1 | 4/12 | inspiring, tide | 31.49 | +21.8 ± 7.2 | +3.6 | 0.12 | 1.5 | +1.2 | 1.89 |
| Bee Drone | uncommon | 0 | 1/4 | flying, triggers | 14.09 | +32.5 ± 7.1 | +5.4 | 0.38 | 4.75 | +1.1 | 1.88 |
| Yeti Snarer | rare | 1 | 3/9 | bola, pounce | 31.49 | +21.5 ± 6.5 | +3.6 | 0.11 | 1.375 | +1.1 | 2.01 |
| Nautiloid | rare | 1 | 4/11 | armor, pierce | 29.62 | +22.5 ± 7.5 | +3.8 | 0.13 | 1.625 | +1.1 | 1.68 |
| Testudo Tortoise | rare | 2 | 5/17 | armor, guardian | 39.78 | +16.0 ± 7.0 | +2.7 | 0.07 | 0.875 | +1.1 | 1.78 |
| Cape Buffalo Bulwark | rare | 2 | 6/16 | triggers | 39.78 | +16.0 ± 6.9 | +2.7 | 0.07 | 0.875 | +1.1 | 1.82 |
| Marshal of Rivergate | epic | 2 | 5/17 | sweep | 41.18 | +15.0 ± 7.1 | +2.5 | 0.06 | 0.75 | +1.0 | 1.73 |
| Truce Heron | rare | 1 | 3/15 | flying, guardian | 29.85 | +22.0 ± 7.4 | +3.7 | 0.12 | 1.5 | +1.0 | 1.63 |
| Strangler Fig Sapling | uncommon | 1 | 4/15 | strangle, triggers | 31.72 | +20.5 ± 7.3 | +3.4 | 0.11 | 1.375 | +1.0 | 1.57 |
| Pearl Mussel Anchorer | uncommon | 1 | 5/14 | anchor | 31.72 | +20.5 ± 7.1 | +3.4 | 0.11 | 1.375 | +1.0 | 1.6 |
| Spectral Tarsier | common | 0 | 3/10 | ambush, backstab, nocturnal, sunshy | 20.4 | +27.5 ± 7.3 | +4.6 | 0.22 | 2.75 | +0.9 | 1.52 |
| Komodo Hatchling | superrare | 2 | 5/13 | pounce | 40.01 | +15.0 ± 6.8 | +2.5 | 0.06 | 0.75 | +0.9 | 1.6 |
| Bombardier Beetle | uncommon | 1 | 3/10 | armor, poisonBarbs | 27.05 | +22.5 ± 7.1 | +3.8 | 0.14 | 1.75 | +0.8 | 1.34 |
| Shoal Shark | uncommon | 1 | 3/11 | overwhelm, speed, tide | 28.45 | +21.5 ± 7.6 | +3.6 | 0.13 | 1.625 | +0.8 | 1.22 |
| Fathom Leviathan | legendary | 4 | 7/25 | tide, tsunami | 59.4 | +1.5 ± 6.7 | +0.3 | 0.00 | 0 | +0.7 | 1.21 |
| Anaconda Coil | rare | 1 | 3/12 | regen, strangle | 28.22 | +21.0 ± 7.2 | +3.5 | 0.12 | 1.5 | +0.7 | 1.11 |
| Blue-ringed Octopus | rare | 1 | 3/8 | octolash, poison | 30.32 | +19.5 ± 6.5 | +3.3 | 0.11 | 1.375 | +0.7 | 1.18 |
| Chamois Leaper | uncommon | 1 | 3/11 | anchor, pounce | 26.88 | +21.5 ± 6.6 | +3.6 | 0.13 | 1.625 | +0.6 | 1.1 |
| Muskrat Lodgekeeper | uncommon | 1 | 4/11 | delivery, guardian, tide | 28.69 | +20.0 ± 7.3 | +3.3 | 0.12 | 1.5 | +0.6 | 0.9 |
| The Magnate Duck | epic | 4 | 9/27 | triggers | 62.66 | -1.5 ± 6.6 | -0.3 | 0.00 | 0 | +0.5 | 0.95 |
| Caustic Scorpion | uncommon | 1 | 4/12 | pounce, triggers | 28.45 | +19.5 ± 6.8 | +3.3 | 0.11 | 1.375 | +0.5 | 0.8 |
| Cassowary | veryrare | 2 | 5/14 | pierce, pounce | 34.47 | +15.5 ± 6.4 | +2.6 | 0.07 | 0.875 | +0.4 | 0.77 |
| Nightshade Moth | common | 2 | 2/8 | backstab, flying, nocturnal, paralysisPowder | 24.6 | +21.0 ± 6.7 | +3.5 | 0.14 | 1.75 | +0.3 | 0.54 |
| Bar-headed Goose Leader | uncommon | 1 | 3/7 | flying, triggers | 25.94 | +20.0 ± 6.4 | +3.3 | 0.13 | 1.625 | +0.3 | 0.52 |
| Sling-jaw Goblin Shark | rare | 2 | 6/19 | gash | 42.64 | +9.5 ± 7.2 | +1.6 | 0.04 | 0.5 | +0.3 | 0.44 |
| Old Sturgeon | uncommon | 1 | 4/12 | armor, overwhelm, tide | 30.61 | +16.5 ± 6.8 | +2.8 | 0.09 | 1.125 | +0.2 | 0.31 |
| Goliath Tentacle | epic | 2 | 5/15 | sweep, tide | 41.71 | +9.5 ± 6.4 | +1.6 | 0.04 | 0.5 | +0.2 | 0.31 |
| Fire Hawk | rare | 1 | 4/16 | slashBurn | 29.62 | +17.0 ± 6.8 | +2.8 | 0.10 | 1.25 | +0.2 | 0.28 |
| Cave Warlord | common | 4 | 7/25 | daunt, triggers | 60.62 | -2.5 ± 6.6 | -0.4 | -0.01 | -0.125 | +0.1 | 0.27 |
| Lion's Mane Jelly | uncommon | 1 | 3/11 | poisonBarbs, reach | 28.45 | +17.5 ± 7.4 | +2.9 | 0.10 | 1.25 | +0.1 | 0.21 |
| Quillguard | rare | 1 | 3/15 | guardian, thorns | 28.92 | +17.0 ± 7.0 | +2.8 | 0.10 | 1.25 | +0.1 | 0.15 |
| Alligator Gar | rare | 1 | 3/10 | bleed, tide | 28.22 | +17.0 ± 7.1 | +2.8 | 0.10 | 1.25 | +0.0 | 0.02 |
| Stalactite Pill Bug | common | 2 | 5/18 | armor, guardian | 37.74 | +10.5 ± 6.9 | +1.8 | 0.05 | 0.625 | -0.1 | -0.12 |
| Greater Siren | rare | 1 | 3/12 | intimidate, regen, tide | 28.22 | +16.5 ± 7.6 | +2.8 | 0.10 | 1.25 | -0.1 | -0.11 |
| Ribbonking Oarfish | rare | 2 | 5/17 | loneWolf | 42.64 | +7.0 ± 6.7 | +1.2 | 0.03 | 0.375 | -0.1 | -0.24 |
| Shoebill | rare | 1 | 4/13 | stunOnHit | 28.22 | +16.0 ± 6.6 | +2.7 | 0.09 | 1.125 | -0.1 | -0.27 |
| Marula Elephant | uncommon | 2 | 4/15 | guardian, regen | 32.07 | +13.5 ± 6.8 | +2.3 | 0.07 | 0.875 | -0.2 | -0.28 |
| Moonlit Opah | rare | 2 | 5/18 | heat, tide | 37.68 | +10.0 ± 7.2 | +1.7 | 0.04 | 0.5 | -0.2 | -0.26 |
| Barnacle Bulwark | rare | 2 | 4/15 | armor, guardian | 33.24 | +12.5 ± 6.8 | +2.1 | 0.06 | 0.75 | -0.2 | -0.36 |
| Kelpmask Sea Dragon | uncommon | 1 | 4/10 | evasive | 28.45 | +15.5 ± 6.5 | +2.6 | 0.09 | 1.125 | -0.2 | -0.38 |
| Kamchatka Bear | veryrare | 2 | 4/16 | pounce, triggers | 34 | +12.0 ± 6.3 | +2.0 | 0.06 | 0.75 | -0.2 | -0.39 |
| Boar Rampager | rare | 1 | 3/11 | overwhelm, sweep | 28.22 | +15.5 ± 6.2 | +2.6 | 0.09 | 1.125 | -0.2 | -0.45 |
| Tidefolk Harpooner | rare | 1 | 4/15 | pierce, reach, tide | 29.62 | +14.5 ± 7.5 | +2.4 | 0.08 | 1 | -0.3 | -0.39 |
| Octopus Tactician | uncommon | 2 | 4/10 | octolash, tide | 31.14 | +13.5 ± 6.5 | +2.3 | 0.07 | 0.875 | -0.3 | -0.47 |
| Scree Goat | uncommon | 1 | 4/13 | landslide | 30.32 | +14.0 ± 6.4 | +2.3 | 0.08 | 1 | -0.3 | -0.5 |
| Bumblebee Queen | epic | 2 | 4/14 | nursing, prepare | 38.61 | +8.5 ± 6.8 | +1.4 | 0.04 | 0.5 | -0.3 | -0.54 |
| Talus Pika | common | 0 | 1/4 | evasive, triggers | 17.83 | +21.5 ± 6.4 | +3.6 | 0.20 | 2.5 | -0.3 | -0.59 |
| Matamata | uncommon | 1 | 4/10 | armor, pounce | 27.05 | +15.5 ± 6.8 | +2.6 | 0.10 | 1.25 | -0.4 | -0.62 |
| Abyss Lantern Squid | uncommon | 1 | 4/13 | shock, tide | 28.45 | +14.5 ± 7.0 | +2.4 | 0.08 | 1 | -0.4 | -0.62 |
| Balloon Archer | uncommon | 1 | 2/8 | arrow, flying | 28.45 | +14.5 ± 6.7 | +2.4 | 0.08 | 1 | -0.4 | -0.65 |
| Glacier Wolf Pack | common | 2 | 3/11 | bleed, brittle | 28.39 | +14.5 ± 6.3 | +2.4 | 0.09 | 1.125 | -0.4 | -0.71 |
| Pika Hoarder | common | 0 | 2/4 | delivery | 14.56 | +23.0 ± 6.5 | +3.8 | 0.26 | 3.25 | -0.4 | -0.75 |
| Swordfish Spearman | rare | 1 | 4/13 | trident | 29.62 | +13.0 ± 7.0 | +2.2 | 0.07 | 0.875 | -0.5 | -0.84 |
| Rodent King | uncommon | 2 | 3/15 | forestry, guardian | 29.5 | +13.0 ± 6.4 | +2.2 | 0.07 | 0.875 | -0.5 | -0.94 |
| Spitting Cobra | rare | 1 | 4/13 | expose, snipe | 30.55 | +12.0 ± 6.7 | +2.0 | 0.07 | 0.875 | -0.6 | -0.99 |
| Marshal Tuskwell | epic | 4 | 7/22 | inspiring | 52.86 | -2.0 ± 6.7 | -0.3 | -0.01 | -0.125 | -0.6 | -1.01 |
| Stag Beetle | rare | 1 | 3/11 | armor, sweep | 28.22 | +13.5 ± 6.5 | +2.3 | 0.08 | 1 | -0.6 | -1.04 |
| River Mink | uncommon | 1 | 3/11 | pierce, tide, triggers | 24.07 | +16.0 ± 6.9 | +2.7 | 0.11 | 1.375 | -0.6 | -0.99 |
| Timber Wolf Pack Leader | common | 1 | 3/11 | ambush, momentum | 24.77 | +15.5 ± 6.2 | +2.6 | 0.10 | 1.25 | -0.6 | -1.13 |
| Otter Shieldback | uncommon | 1 | 4/14 | - | 26.93 | +14.0 ± 6.5 | +2.3 | 0.09 | 1.125 | -0.6 | -1.12 |
| Margay | rare | 2 | 5/13 | shadow | 33.24 | +10.0 ± 6.5 | +1.7 | 0.05 | 0.625 | -0.6 | -1.12 |
| Amber Cicada | uncommon | 1 | 4/13 | sleepPowder | 32.48 | +10.5 ± 6.7 | +1.8 | 0.05 | 0.625 | -0.6 | -1.08 |
| River Warden | rare | 2 | 4/14 | tide, wave | 29.56 | +12.0 ± 6.3 | +2.0 | 0.07 | 0.875 | -0.7 | -1.27 |
| Firetail Trickster | rare | 1 | 2/8 | evasive, pounce | 20.04 | +17.5 ± 6.1 | +2.9 | 0.15 | 1.875 | -0.8 | -1.44 |
| Pinecone Sapper | common | 0 | 0/17 | sturdy, triggers | 21.62 | +16.5 ± 7.1 | +2.8 | 0.13 | 1.625 | -0.8 | -1.27 |
| Strangler Fig | rare | 1 | 3/8 | strangle, thorns | 29.39 | +11.5 ± 6.5 | +1.9 | 0.07 | 0.875 | -0.8 | -1.38 |
| Ironclaw Fiddler | rare | 2 | 5/16 | crabClaws, intimidate, tide | 38.2 | +6.0 ± 6.9 | +1.0 | 0.03 | 0.375 | -0.8 | -1.31 |
| Inland Taipan | rare | 2 | 4/10 | greaterPoison, poison | 33.24 | +9.0 ± 6.3 | +1.5 | 0.05 | 0.625 | -0.8 | -1.49 |
| Man o' War | rare | 1 | 4/10 | poisonBarbs, tide | 27.75 | +12.5 ± 6.7 | +2.1 | 0.08 | 1 | -0.8 | -1.39 |
| Berserker Boar | common | 2 | 4/10 | recoil, twinStrike | 28.39 | +12.0 ± 6.0 | +2.0 | 0.07 | 0.875 | -0.8 | -1.57 |
| Boreal Elk | common | 2 | 3/11 | sturdy, sweep | 28.39 | +12.0 ± 6.2 | +2.0 | 0.07 | 0.875 | -0.8 | -1.53 |
| Anvilwhisker Otter | uncommon | 2 | 4/13 | triggers | 31.43 | +10.0 ± 6.2 | +1.7 | 0.05 | 0.625 | -0.8 | -1.53 |
| Cottonmouth Matriarch | rare | 1 | 4/12 | triggers | 28.22 | +12.0 ± 6.6 | +2.0 | 0.07 | 0.875 | -0.8 | -1.46 |
| Mantis Shrimp | rare | 2 | 4/12 | crabClaws, pierce, pounce | 28.86 | +11.5 ± 6.2 | +1.9 | 0.07 | 0.875 | -0.8 | -1.57 |
| Cinder Hornet | common | 2 | 3/6 | daunt, flying, swarm | 24.6 | +14.0 ± 6.4 | +2.3 | 0.09 | 1.125 | -0.9 | -1.59 |
| Ventplume Tube Worm | rare | 2 | 6/17 | dry | 42.41 | +2.5 ± 7.0 | +0.4 | 0.01 | 0.125 | -0.9 | -1.53 |
| Acacia Giraffe | common | 2 | 4/11 | pounce, reach | 30.9 | +9.5 ± 6.3 | +1.6 | 0.05 | 0.625 | -1.0 | -1.79 |
| Vampire Squid | rare | 2 | 4/14 | bleed | 33.24 | +8.0 ± 6.1 | +1.3 | 0.04 | 0.5 | -1.0 | -1.85 |
| Great Horned Owl | common | 2 | 4/13 | backstab, flying, nocturnal, triggers | 38.67 | +4.5 ± 6.8 | +0.8 | 0.02 | 0.25 | -1.0 | -1.67 |
| Badger Sapper | common | 2 | 3/11 | puncture, siege | 35.34 | +6.5 ± 6.2 | +1.1 | 0.03 | 0.375 | -1.0 | -1.87 |
| Rabbit Kit | common | 0 | 2/4 | evasive | 12.92 | +20.5 ± 6.4 | +3.4 | 0.26 | 3.25 | -1.0 | -1.82 |
| Lodge Engineer | uncommon | 2 | 4/13 | delivery | 30.44 | +9.5 ± 6.6 | +1.6 | 0.05 | 0.625 | -1.0 | -1.78 |
| Gilded Roadwarden | common | 4 | 6/19 | pounce, sweep | 47.02 | -1.0 ± 6.7 | -0.2 | 0.00 | 0 | -1.0 | -1.8 |
| Frillneck Duelist | rare | 2 | 3/10 | intimidate, speed | 30.26 | +9.5 ± 6.3 | +1.6 | 0.05 | 0.625 | -1.0 | -1.9 |
| Coral Reef Shark | uncommon | 2 | 4/12 | overwhelm, pierce, tide | 27.69 | +11.0 ± 6.3 | +1.8 | 0.07 | 0.875 | -1.0 | -1.93 |
| Voltaic Eel | rare | 2 | 2/8 | electricity, speed, tide | 25.07 | +12.5 ± 6.4 | +2.1 | 0.08 | 1 | -1.1 | -1.96 |
| Bloodscent Shark | uncommon | 2 | 5/14 | hemorrhage | 32.07 | +8.0 ± 6.6 | +1.3 | 0.04 | 0.5 | -1.1 | -1.93 |
| Rootworm Colony | common | 1 | 3/8 | poisonBarbs, triggers | 22.21 | +14.0 ± 6.1 | +2.3 | 0.11 | 1.375 | -1.1 | -2.16 |
| Ancient Sloth Titan | common | 3 | 8/28 | bulwark, slow | 62.78 | -11.5 ± 7.1 | -1.9 | -0.03 | -0.375 | -1.1 | -1.87 |
| Rivergate Tribune | heroic | 3 | 7/22 | armor | 48.3 | -2.5 ± 7.3 | -0.4 | -0.01 | -0.125 | -1.1 | -1.84 |
| Crocodile Ambusher | common | 2 | 4/12 | bleed, strangle | 34.47 | +6.0 ± 6.5 | +1.0 | 0.03 | 0.375 | -1.2 | -2.11 |
| Quillback Elder | common | 2 | 4/11 | arrow, crack | 32.77 | +7.0 ± 6.4 | +1.2 | 0.04 | 0.5 | -1.2 | -2.13 |
| Reefback Turtle | veryrare | 2 | 4/19 | guardian, shell | 34.41 | +5.5 ± 7.3 | +0.9 | 0.03 | 0.375 | -1.3 | -2.03 |
| Wild Yak | common | 3 | 6/24 | bulwark, daunt | 53.5 | -6.5 ± 7.2 | -1.1 | -0.02 | -0.25 | -1.3 | -2.05 |
| Badger Trench Digger | common | 2 | 5/19 | guardian, lastStand | 37.44 | +3.5 ± 7.0 | +0.6 | 0.02 | 0.25 | -1.3 | -2.13 |
| Fungal Colossus | uncommon | 2 | 3/14 | bloomCopy, guardian | 35.63 | +4.5 ± 6.1 | +0.8 | 0.02 | 0.25 | -1.3 | -2.49 |
| Hammerhead Shark | common | 2 | 4/12 | overwhelm, pounce, tide | 30.9 | +7.5 ± 6.4 | +1.3 | 0.04 | 0.5 | -1.3 | -2.39 |
| Thunder Lizard | epic | 3 | 7/20 | electricity, overwhelm | 50 | -4.5 ± 7.0 | -0.8 | -0.01 | -0.125 | -1.3 | -2.17 |
| Griffon Vulture | common | 2 | 4/15 | pounce, triggers | 32.31 | +6.5 ± 6.4 | +1.1 | 0.03 | 0.375 | -1.3 | -2.42 |
| Corpse-flower Beetle | rare | 1 | 4/11 | carrion, triggers | 28.22 | +9.0 ± 7.1 | +1.5 | 0.05 | 0.625 | -1.3 | -2.18 |
| Grizzly Vanguard | common | 2 | 3/15 | guardian, twinStrike | 34.47 | +5.0 ± 6.3 | +0.8 | 0.02 | 0.25 | -1.3 | -2.47 |
| Fox Warchief | common | 2 | 3/11 | overwhelm, sweep | 27.87 | +9.0 ± 6.7 | +1.5 | 0.05 | 0.625 | -1.4 | -2.38 |
| Trident Caiman | uncommon | 1 | 4/11 | pierce, reach | 27.05 | +9.5 ± 6.9 | +1.6 | 0.06 | 0.75 | -1.4 | -2.32 |
| Sand Widow | common | 2 | 4/10 | poison, trap | 30.9 | +7.0 ± 6.3 | +1.2 | 0.04 | 0.5 | -1.4 | -2.56 |
| Frost Thistle Lynx | common | 2 | 3/9 | bleed, thorns | 28.39 | +8.5 ± 6.2 | +1.4 | 0.05 | 0.625 | -1.4 | -2.63 |
| Sea Turtle Elder | common | 2 | 4/11 | armor, inspiring, tide | 32.83 | +5.5 ± 6.4 | +0.9 | 0.03 | 0.375 | -1.4 | -2.6 |
| Dhole Matriarch | veryrare | 2 | 5/18 | guardian, packLeader | 34.41 | +4.5 ± 7.4 | +0.8 | 0.02 | 0.25 | -1.4 | -2.26 |
| Fennec Fox | uncommon | 1 | 3/9 | dry, expose, trap | 24.07 | +11.0 ± 6.3 | +1.8 | 0.08 | 1 | -1.4 | -2.64 |
| Land Tiller | common | 0 | 1/5 | forestry | 12.92 | +17.5 ± 6.3 | +2.9 | 0.23 | 2.875 | -1.5 | -2.79 |
| Goliath Broodmother | legendary | 3 | 6/22 | inspiring | 49.29 | -5.5 ± 7.1 | -0.9 | -0.02 | -0.25 | -1.5 | -2.55 |
| Constrictor Coil | common | 2 | 4/11 | strangle | 29.5 | +6.5 ± 6.4 | +1.1 | 0.04 | 0.5 | -1.6 | -2.95 |
| Barkplate Beetle | uncommon | 2 | 4/13 | armor, recoil, thorns | 30.67 | +5.5 ± 6.5 | +0.9 | 0.03 | 0.375 | -1.6 | -2.95 |
| Warhorse Charger | common | 2 | 4/13 | pounce | 27.87 | +7.0 ± 6.4 | +1.2 | 0.04 | 0.5 | -1.7 | -3.06 |
| Swamp Alligator | common | 2 | 3/9 | armor, bleed, intimidate | 29.5 | +6.0 ± 6.2 | +1.0 | 0.03 | 0.375 | -1.7 | -3.21 |
| Silverback Brawler | common | 2 | 4/16 | guardian, sweep | 35.87 | +2.0 ± 6.7 | +0.3 | 0.01 | 0.125 | -1.7 | -2.98 |
| Great Crested Grebe | common | 1 | 3/7 | evasive, tide | 19.87 | +12.0 ± 6.2 | +2.0 | 0.10 | 1.25 | -1.7 | -3.23 |
| Iron Badger | epic | 1 | 0/41 | hoard | 44.86 | -3.8 ± 6.8 | -0.6 | -0.01 | -0.125 | -1.7 | -2.94 |
| Riverworks Bastion | common | 2 | 0/40 | armor, guardian | 45.91 | -4.5 ± 7.1 | -0.8 | -0.02 | -0.25 | -1.7 | -2.84 |
| Eyrie Warden | common | 3 | 4/13 | bulwark, flying, pounce | 41.82 | -2.0 ± 6.8 | -0.3 | -0.01 | -0.125 | -1.7 | -2.99 |
| Gaur | rare | 2 | 7/27 | recoil, triggers | 48.19 | -6.0 ± 7.2 | -1.0 | -0.02 | -0.25 | -1.7 | -2.84 |
| Reef Shark | common | 2 | 5/14 | bleed, pierce, tide | 35.87 | +1.5 ± 7.0 | +0.3 | 0.01 | 0.125 | -1.8 | -2.97 |
| Buck Brawler | common | 2 | 4/15 | overwhelm | 27.87 | +6.5 ± 6.4 | +1.1 | 0.04 | 0.5 | -1.8 | -3.27 |
| Komodo Warlord | common | 3 | 6/19 | gash, poison | 49.94 | -7.5 ± 6.8 | -1.3 | -0.03 | -0.375 | -1.8 | -3.11 |
| Rock Pool Starfish | common | 0 | 2/5 | diurnal, regen, tide | 17.65 | +12.5 ± 6.5 | +2.1 | 0.12 | 1.5 | -1.8 | -3.33 |
| Eagle Sharpshooter | common | 2 | 2/6 | arrow, flying | 24.66 | +8.0 ± 6.0 | +1.3 | 0.05 | 0.625 | -1.9 | -3.67 |
| Land Iguana | rare | 2 | 4/19 | dry, guardian | 37.21 | -1.0 ± 6.9 | -0.2 | 0.00 | 0 | -2.1 | -3.47 |
| Cave Bear | common | 3 | 5/15 | mighty, siege | 36.86 | -1.0 ± 6.8 | -0.2 | 0.00 | 0 | -2.1 | -3.6 |
| Ironmaw Warwolf | epic | 3 | 6/15 | pack | 42.7 | -5.0 ± 6.9 | -0.8 | -0.02 | -0.25 | -2.1 | -3.62 |
| Otter Riverguard | common | 2 | 3/8 | armor | 23.49 | +7.0 ± 6.0 | +1.2 | 0.05 | 0.625 | -2.1 | -4.21 |
| Bog Behemoth | common | 3 | 5/22 | guardian, taunt, triggers | 44.1 | -6.0 ± 7.0 | -1.0 | -0.02 | -0.25 | -2.2 | -3.61 |
| Honey Fungus | rare | 2 | 2/5 | bloomCopy, sleepPowder | 25.82 | +4.5 ± 6.1 | +0.8 | 0.03 | 0.375 | -2.3 | -4.48 |
| Tundra Musk Ox | common | 2 | 4/14 | guardian, harden, thorns | 32.77 | +0.0 ± 6.7 | +0.0 | 0.00 | 0 | -2.3 | -4.13 |
| Meerkat Wayfarer | common | 0 | 1/5 | inspiring, reach | 16.72 | +9.0 ± 5.4 | +1.5 | 0.09 | 1.125 | -2.5 | -5.48 |
| Elder Willow | common | 3 | 0/42 | forestry | 48.59 | -11.5 ± 6.8 | -1.9 | -0.04 | -0.5 | -2.6 | -4.49 |
| Old-Growth Tortoise | common | 1 | 3/11 | slow, tide, triggers | 31.72 | -1.0 ± 6.4 | -0.2 | -0.01 | -0.125 | -2.6 | -4.84 |
| Orca Vanguard | common | 3 | 5/17 | pack, tide, wave | 44.39 | -9.0 ± 6.7 | -1.5 | -0.03 | -0.375 | -2.6 | -4.63 |
| Grey Seal Bull | uncommon | 1 | 3/12 | guardian, regen, tide | 25.65 | +2.5 ± 6.7 | +0.4 | 0.02 | 0.25 | -2.7 | -4.65 |
| War Elephant | superrare | 3 | 0/41 | arrow | 51.16 | -13.5 ± 6.9 | -2.3 | -0.04 | -0.5 | -2.7 | -4.55 |
| Glacier Yak | common | 3 | 4/16 | triggers | 32.48 | -2.0 ± 7.2 | -0.3 | -0.01 | -0.125 | -2.7 | -4.4 |
| Black Caiman | common | 1 | 3/11 | guardian, strangle | 25.88 | +2.0 ± 6.4 | +0.3 | 0.01 | 0.125 | -2.7 | -5.04 |
| Meadow Rabbit | starter | 0 | 1/5 | - | 12.34 | +10.0 ± 5.0 | +1.7 | 0.14 | 1.75 | -2.8 | -6.56 |
| Giant Pacific Octopus | common | 3 | 4/15 | fork, guardian | 34.99 | -4.5 ± 7.0 | -0.8 | -0.02 | -0.25 | -2.9 | -4.81 |
| Elderhorn Monarch | common | 3 | 5/21 | guardian, sweep | 42.46 | -9.5 ± 6.6 | -1.6 | -0.04 | -0.5 | -2.9 | -5.18 |
| Dromedary | uncommon | 1 | 3/12 | dry, guardian, triggers | 28.45 | -1.0 ± 6.7 | -0.2 | -0.01 | -0.125 | -3.0 | -5.22 |
| Humpback Elder | common | 3 | 4/16 | inspiring, tide, wave | 39.95 | -8.5 ± 6.6 | -1.4 | -0.04 | -0.5 | -3.0 | -5.34 |
| Gaboon Viper | common | 3 | 6/19 | immunity | 38.79 | -8.0 ± 7.0 | -1.3 | -0.03 | -0.375 | -3.0 | -5.11 |
| Vampire Roost | common | 2 | 0/30 | nocturnal, onDeathSpawn | 40.3 | -9.0 ± 6.8 | -1.5 | -0.04 | -0.5 | -3.0 | -5.24 |
| Cape Buffalo | common | 3 | 5/19 | exploit | 36.86 | -7.0 ± 6.6 | -1.2 | -0.03 | -0.375 | -3.1 | -5.5 |
| Blowfly Maggots | common | 3 | 5/15 | parasite, triggers | 33.59 | -9.5 ± 6.9 | -1.6 | -0.05 | -0.625 | -3.8 | -6.55 |
| Clinging Leech | uncommon | 1 | 3/12 | parasite, thanatosis | 22.67 | -3.5 ± 6.9 | -0.6 | -0.03 | -0.375 | -4.0 | -6.82 |
| Irradiated Glow Wyrm | rare | 1 | 4/16 | irradiated | 29.62 | -10.5 ± 6.6 | -1.8 | -0.06 | -0.75 | -4.4 | -7.92 |
