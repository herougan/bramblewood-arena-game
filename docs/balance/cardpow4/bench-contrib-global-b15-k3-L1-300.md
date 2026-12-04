# Card value per budget point (global-b15, 2026-12-04)

Package TOOLS1 (T1). `node tools/bench/bench.js contrib --all --games 300` (tools/bench/bench.js contrib 1.0.0 (2026-10-28, TOOLS1)); game fingerprint `ab8ee98b62dd`.

## How it is measured

- 300 fights a card. Fight i: an opponent deck and a rest of 17 cards, both random and legal from the 887-card pool, and one of 418 fields. The slot (3 copies) completes the rest into 20 cards: once with the card, once with 3 Blanks (0/1, 0 Lumber, no skill). Same fights, same engine seeds, the same deck order: a paired difference.
- Level 1, both brambles a plain 30 Health, the Smart CPU on both sides, seats swapped every other fight (BAL6's fair mirror).
- **Contribution**: win-rate points the copies add over Blanks. **Per copy**: / 3. **Value per budget point**: per copy / N (N at the level played, `bramblewood-budget.js`), in hundredths of a point. **Index**: value per budget point / the median (1.00 = a typical card).
- **Fair line**: per copy = +6.3 + -0.120 x N points, fitted over these cards. **vs fair line**: a card's per-copy contribution minus the line at its N; z = that over its standard error. Positive: stronger than its budget buys; negative: weaker.
- Median 95% interval of a contribution: ±4.7 points. Random decks: a card that needs partners reads low.

## Most value per budget point (above the fair line)

| Card | Rarity | Lumber | A/H | Skills | N | Contribution (95%) | Per copy | Value / budget pt | Index | vs fair line | z |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Sperm Whale Elder | epic | 1 | 6/18 | huge, tsunami | 42.52 | +26.7 ± 5.7 | +8.9 | 0.21 | 2.625 | +7.8 | 8.06 |
| Crimson Wing Duelmaster | epic | 1 | 4/12 | flying, pierce, twinStrike | 37.56 | +28.3 ± 5.7 | +9.4 | 0.25 | 3.125 | +7.7 | 8 |
| Ice Fish | epic | 1 | 6/18 | absoluteZero | 40.19 | +26.0 ± 5.6 | +8.7 | 0.22 | 2.75 | +7.3 | 7.59 |
| Prefect of Rivergate | superrare | 1 | 5/14 | armor, liege | 36.22 | +24.7 ± 5.4 | +8.2 | 0.23 | 2.875 | +6.3 | 6.89 |
| Guano Beetle | common | 0 | 3/9 | carrion, forestry | 24.19 | +28.7 ± 5.4 | +9.6 | 0.40 | 5 | +6.2 | 6.69 |
| Gold-throated Acolyte | uncommon | 0 | 3/12 | ambush, evasive, flying | 32.07 | +25.3 ± 5.4 | +8.4 | 0.26 | 3.25 | +6.0 | 6.54 |
| Ford Giant Salamander | veryrare | 1 | 5/20 | regen, tide | 39.43 | +22.0 ± 5.6 | +7.3 | 0.19 | 2.375 | +5.8 | 6.1 |
| Ür-Elk | veryrare | 1 | 5/17 | overwhelm, sturdy | 38.09 | +19.7 ± 5.5 | +6.6 | 0.17 | 2.125 | +4.9 | 5.2 |
| Snail Mail | uncommon | 0 | 0/18 | triggers | 25.3 | +23.3 ± 5.5 | +7.8 | 0.31 | 3.875 | +4.5 | 4.82 |
| Optio of the Ford | veryrare | 1 | 4/12 | armor, guardian | 28.04 | +21.0 ± 5.1 | +7.0 | 0.25 | 3.125 | +4.1 | 4.71 |
| Gilded Swan Knight | superrare | 1 | 5/15 | inspiring | 38.73 | +16.7 ± 5.1 | +5.6 | 0.14 | 1.75 | +4.0 | 4.62 |
| Sunspire Choirmother | veryrare | 1 | 3/9 | diurnal, esprit, flying | 32.42 | +18.7 ± 5.3 | +6.2 | 0.19 | 2.375 | +3.9 | 4.29 |
| Dust-devil Kestrel | veryrare | 1 | 4/12 | expose, flying, pounce | 32.19 | +18.3 ± 5.1 | +6.1 | 0.19 | 2.375 | +3.7 | 4.28 |
| Snow Owl Sentinel | superrare | 1 | 4/10 | expose, flying, nocturnal | 29.44 | +19.3 ± 5.3 | +6.4 | 0.22 | 2.75 | +3.7 | 4.15 |
| Giant Cave Huntsman | rare | 1 | 4/12 | pounce, speed | 34.29 | +17.3 ± 4.9 | +5.8 | 0.17 | 2.125 | +3.6 | 4.42 |
| Pressure Blobfish | common | 0 | 4/12 | slow, sturdy | 28.57 | +18.7 ± 5.1 | +6.2 | 0.22 | 2.75 | +3.4 | 3.94 |
| Beetle Battering-Ram | veryrare | 1 | 4/14 | nocturnal, puncture | 37.33 | +15.3 ± 5.0 | +5.1 | 0.14 | 1.75 | +3.4 | 3.93 |
| Nutria Reedcutter | common | 0 | 3/8 | forestry, plunder | 22.73 | +20.7 ± 5.4 | +6.9 | 0.30 | 3.75 | +3.4 | 3.62 |
| Pangolin Roller | rare | 1 | 4/15 | sturdy | 31.78 | +16.3 ± 4.9 | +5.4 | 0.17 | 2.125 | +3.0 | 3.63 |
| Cone-cutter Squirrel | common | 0 | 3/8 | triggers | 21.62 | +19.7 ± 5.0 | +6.6 | 0.30 | 3.75 | +2.9 | 3.42 |

## Least value per budget point (below the fair line)

| Card | Rarity | Lumber | A/H | Skills | N | Contribution (95%) | Per copy | Value / budget pt | Index | vs fair line | z |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Irradiated Glow Wyrm | rare | 1 | 4/16 | irradiated | 29.62 | -4.7 ± 4.3 | -1.6 | -0.05 | -0.625 | -4.3 | -5.81 |
| Blowfly Maggots | common | 3 | 5/15 | parasite, triggers | 33.59 | -6.0 ± 5.0 | -2.0 | -0.06 | -0.75 | -4.2 | -4.95 |
| Clinging Leech | uncommon | 1 | 3/12 | parasite, thanatosis | 22.67 | -0.7 ± 4.7 | -0.2 | -0.01 | -0.125 | -3.8 | -4.69 |
| Honey Fungus | rare | 2 | 2/5 | bloomCopy, sleepPowder | 25.82 | -1.0 ± 4.2 | -0.3 | -0.01 | -0.125 | -3.5 | -4.89 |
| Gaboon Viper | common | 3 | 6/19 | immunity | 38.79 | -5.3 ± 4.7 | -1.8 | -0.05 | -0.625 | -3.4 | -4.22 |
| Humpback Elder | common | 3 | 4/16 | inspiring, tide, wave | 39.95 | -5.7 ± 4.8 | -1.9 | -0.05 | -0.625 | -3.3 | -4.08 |
| Sea Turtle Elder | common | 2 | 4/11 | armor, inspiring, tide | 32.83 | -3.0 ± 4.7 | -1.0 | -0.03 | -0.375 | -3.3 | -4.1 |
| Vampire Roost | common | 2 | 0/30 | nocturnal, onDeathSpawn | 40.3 | -5.7 ± 4.9 | -1.9 | -0.05 | -0.625 | -3.3 | -3.95 |
| Elderhorn Monarch | common | 3 | 5/21 | guardian, sweep | 42.46 | -6.0 ± 4.9 | -2.0 | -0.05 | -0.625 | -3.1 | -3.74 |
| Old-Growth Tortoise | common | 1 | 3/11 | slow, tide, triggers | 31.72 | -2.0 ± 4.4 | -0.7 | -0.02 | -0.25 | -3.1 | -4.14 |
| Cape Buffalo | common | 3 | 5/19 | exploit | 36.86 | -3.3 ± 4.7 | -1.1 | -0.03 | -0.375 | -2.9 | -3.66 |
| Orca Vanguard | common | 3 | 5/17 | pack, tide, wave | 44.39 | -6.0 ± 4.8 | -2.0 | -0.05 | -0.625 | -2.9 | -3.52 |
| Otter Riverguard | common | 2 | 3/8 | armor | 23.49 | +1.7 ± 4.2 | +0.6 | 0.02 | 0.25 | -2.9 | -4.05 |
| Crocodile Ambusher | common | 2 | 4/12 | bleed, strangle | 34.47 | -2.3 ± 4.4 | -0.8 | -0.02 | -0.25 | -2.9 | -3.87 |
| Gaur | rare | 2 | 7/27 | recoil, triggers | 48.19 | -7.3 ± 5.5 | -2.4 | -0.05 | -0.625 | -2.9 | -3.09 |
| Meerkat Wayfarer | common | 0 | 1/5 | inspiring, reach | 16.72 | +4.3 ± 3.8 | +1.4 | 0.09 | 1.125 | -2.8 | -4.33 |
| Silverback Brawler | common | 2 | 4/16 | guardian, sweep | 35.87 | -2.7 ± 4.4 | -0.9 | -0.02 | -0.25 | -2.8 | -3.76 |
| Frost Thistle Lynx | common | 2 | 3/9 | bleed, thorns | 28.39 | +0.3 ± 4.3 | +0.1 | 0.00 | 0 | -2.7 | -3.75 |
| Bog Behemoth | common | 3 | 5/22 | guardian, taunt, triggers | 44.1 | -5.3 ± 4.9 | -1.8 | -0.04 | -0.5 | -2.7 | -3.24 |
| Meadow Rabbit | starter | 0 | 1/5 | - | 12.34 | +6.3 ± 3.7 | +2.1 | 0.17 | 2.125 | -2.7 | -4.31 |

## Every card

Sorted by distance from the fair line.

| Card | Rarity | Lumber | A/H | Skills | N | Contribution (95%) | Per copy | Value / budget pt | Index | vs fair line | z |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Sperm Whale Elder | epic | 1 | 6/18 | huge, tsunami | 42.52 | +26.7 ± 5.7 | +8.9 | 0.21 | 2.625 | +7.8 | 8.06 |
| Crimson Wing Duelmaster | epic | 1 | 4/12 | flying, pierce, twinStrike | 37.56 | +28.3 ± 5.7 | +9.4 | 0.25 | 3.125 | +7.7 | 8 |
| Ice Fish | epic | 1 | 6/18 | absoluteZero | 40.19 | +26.0 ± 5.6 | +8.7 | 0.22 | 2.75 | +7.3 | 7.59 |
| Prefect of Rivergate | superrare | 1 | 5/14 | armor, liege | 36.22 | +24.7 ± 5.4 | +8.2 | 0.23 | 2.875 | +6.3 | 6.89 |
| Guano Beetle | common | 0 | 3/9 | carrion, forestry | 24.19 | +28.7 ± 5.4 | +9.6 | 0.40 | 5 | +6.2 | 6.69 |
| Gold-throated Acolyte | uncommon | 0 | 3/12 | ambush, evasive, flying | 32.07 | +25.3 ± 5.4 | +8.4 | 0.26 | 3.25 | +6.0 | 6.54 |
| Ford Giant Salamander | veryrare | 1 | 5/20 | regen, tide | 39.43 | +22.0 ± 5.6 | +7.3 | 0.19 | 2.375 | +5.8 | 6.1 |
| Ür-Elk | veryrare | 1 | 5/17 | overwhelm, sturdy | 38.09 | +19.7 ± 5.5 | +6.6 | 0.17 | 2.125 | +4.9 | 5.2 |
| Snail Mail | uncommon | 0 | 0/18 | triggers | 25.3 | +23.3 ± 5.5 | +7.8 | 0.31 | 3.875 | +4.5 | 4.82 |
| Optio of the Ford | veryrare | 1 | 4/12 | armor, guardian | 28.04 | +21.0 ± 5.1 | +7.0 | 0.25 | 3.125 | +4.1 | 4.71 |
| Gilded Swan Knight | superrare | 1 | 5/15 | inspiring | 38.73 | +16.7 ± 5.1 | +5.6 | 0.14 | 1.75 | +4.0 | 4.62 |
| Sunspire Choirmother | veryrare | 1 | 3/9 | diurnal, esprit, flying | 32.42 | +18.7 ± 5.3 | +6.2 | 0.19 | 2.375 | +3.9 | 4.29 |
| Dust-devil Kestrel | veryrare | 1 | 4/12 | expose, flying, pounce | 32.19 | +18.3 ± 5.1 | +6.1 | 0.19 | 2.375 | +3.7 | 4.28 |
| Snow Owl Sentinel | superrare | 1 | 4/10 | expose, flying, nocturnal | 29.44 | +19.3 ± 5.3 | +6.4 | 0.22 | 2.75 | +3.7 | 4.15 |
| Giant Cave Huntsman | rare | 1 | 4/12 | pounce, speed | 34.29 | +17.3 ± 4.9 | +5.8 | 0.17 | 2.125 | +3.6 | 4.42 |
| Pressure Blobfish | common | 0 | 4/12 | slow, sturdy | 28.57 | +18.7 ± 5.1 | +6.2 | 0.22 | 2.75 | +3.4 | 3.94 |
| Beetle Battering-Ram | veryrare | 1 | 4/14 | nocturnal, puncture | 37.33 | +15.3 ± 5.0 | +5.1 | 0.14 | 1.75 | +3.4 | 3.93 |
| Nutria Reedcutter | common | 0 | 3/8 | forestry, plunder | 22.73 | +20.7 ± 5.4 | +6.9 | 0.30 | 3.75 | +3.4 | 3.62 |
| Pangolin Roller | rare | 1 | 4/15 | sturdy | 31.78 | +16.3 ± 4.9 | +5.4 | 0.17 | 2.125 | +3.0 | 3.63 |
| Cone-cutter Squirrel | common | 0 | 3/8 | triggers | 21.62 | +19.7 ± 5.0 | +6.6 | 0.30 | 3.75 | +2.9 | 3.42 |
| Bee Drone | uncommon | 0 | 1/4 | flying, triggers | 14.09 | +22.3 ± 5.1 | +7.4 | 0.53 | 6.625 | +2.9 | 3.3 |
| Ghost Crayfish | uncommon | 1 | 4/12 | armor, regen | 32.89 | +15.3 ± 5.1 | +5.1 | 0.16 | 2 | +2.8 | 3.23 |
| Bobbit Worm | uncommon | 1 | 5/13 | ambush, gash | 32.89 | +15.2 ± 5.2 | +5.1 | 0.15 | 1.875 | +2.8 | 3.14 |
| Blue-ringed Octopus | rare | 1 | 3/8 | octolash, poison | 30.32 | +15.7 ± 4.6 | +5.2 | 0.17 | 2.125 | +2.6 | 3.32 |
| Marching Elephant | rare | 1 | 5/15 | armor | 34.58 | +14.0 ± 5.2 | +4.7 | 0.13 | 1.625 | +2.6 | 2.93 |
| Ibex Rockcaller | veryrare | 1 | 4/13 | daunt, sturdy | 33.59 | +14.3 ± 4.9 | +4.8 | 0.14 | 1.75 | +2.6 | 3.05 |
| Testudo Tortoise | rare | 2 | 5/17 | armor, guardian | 39.78 | +12.0 ± 5.1 | +4.0 | 0.10 | 1.25 | +2.5 | 2.91 |
| Snowshoe Hare | common | 0 | 2/8 | evasive, offspring | 17.83 | +20.0 ± 5.2 | +6.7 | 0.37 | 4.625 | +2.5 | 2.89 |
| Geode Scorpion | rare | 1 | 5/15 | crystallise | 34.06 | +13.7 ± 5.3 | +4.6 | 0.13 | 1.625 | +2.4 | 2.67 |
| Nightgrazer Tapir | uncommon | 1 | 5/16 | guardian, triggers | 32.89 | +14.0 ± 5.1 | +4.7 | 0.14 | 1.75 | +2.4 | 2.75 |
| Ironback Gorilla | rare | 1 | 5/17 | intimidate, triggers | 40.13 | +11.3 ± 5.0 | +3.8 | 0.09 | 1.125 | +2.4 | 2.78 |
| Greenland Shark | rare | 1 | 4/16 | carrion, sturdy, tide | 36.92 | +12.3 ± 5.2 | +4.1 | 0.11 | 1.375 | +2.3 | 2.61 |
| Siege Rhino | veryrare | 1 | 5/16 | pounce, siege | 35.75 | +12.7 ± 4.9 | +4.2 | 0.12 | 1.5 | +2.3 | 2.7 |
| Secretary Bird Stomper | rare | 2 | 5/17 | encore | 35.4 | +12.3 ± 5.0 | +4.1 | 0.12 | 1.5 | +2.1 | 2.48 |
| Obsidian Scorpion | rare | 1 | 3/9 | armor, poison | 27.11 | +15.0 ± 4.6 | +5.0 | 0.18 | 2.25 | +2.0 | 2.52 |
| Mossback Kakapo | rare | 1 | 4/15 | nocturnal, triggers | 34.06 | +12.3 ± 5.1 | +4.1 | 0.12 | 1.5 | +1.9 | 2.25 |
| Walrus Icebreaker | veryrare | 1 | 5/14 | pulverise | 32.89 | +12.7 ± 5.1 | +4.2 | 0.13 | 1.625 | +1.9 | 2.21 |
| Strangler Fig Sapling | uncommon | 1 | 4/15 | strangle, triggers | 31.72 | +13.0 ± 5.1 | +4.3 | 0.14 | 1.75 | +1.9 | 2.19 |
| Spectral Tarsier | common | 0 | 3/10 | ambush, backstab, nocturnal, sunshy | 20.4 | +17.0 ± 4.7 | +5.7 | 0.28 | 3.5 | +1.8 | 2.28 |
| Marshal of Rivergate | epic | 2 | 5/17 | sweep | 41.18 | +9.3 ± 4.9 | +3.1 | 0.08 | 1 | +1.8 | 2.2 |
| Owl Sentinel | common | 1 | 3/11 | expose, flying, keenSense, nocturnal | 29.15 | +13.7 ± 5.0 | +4.6 | 0.16 | 2 | +1.8 | 2.13 |
| Glass Octopus | rare | 1 | 4/10 | stealth | 29.62 | +13.3 ± 4.8 | +4.4 | 0.15 | 1.875 | +1.7 | 2.11 |
| Archerfish | uncommon | 1 | 3/11 | arrow, dogfighter | 25.94 | +14.7 ± 4.7 | +4.9 | 0.19 | 2.375 | +1.7 | 2.17 |
| Gloomcanopy Harpy | epic | 2 | 5/15 | exploit, flying, pounce | 41.18 | +9.0 ± 5.1 | +3.0 | 0.07 | 0.875 | +1.7 | 1.97 |
| Giant Clam | common | 1 | 3/11 | armor, delivery, tide | 27.28 | +14.0 ± 4.8 | +4.7 | 0.17 | 2.125 | +1.7 | 2.05 |
| Leopard Seal | rare | 1 | 5/14 | hunter | 31.49 | +12.3 ± 5.1 | +4.1 | 0.13 | 1.625 | +1.6 | 1.89 |
| Saddle Tapir | uncommon | 1 | 4/14 | tide, triggers | 32.89 | +11.7 ± 5.0 | +3.9 | 0.12 | 1.5 | +1.6 | 1.86 |
| Honeyjoe Brewer | uncommon | 0 | 2/4 | flying, kinship | 15.49 | +18.0 ± 4.7 | +6.0 | 0.39 | 4.875 | +1.6 | 1.97 |
| Millipede Hauler | uncommon | 1 | 3/12 | onDeathSpawn | 27.52 | +13.3 ± 4.5 | +4.4 | 0.16 | 2 | +1.5 | 1.95 |
| Polar Bear | veryrare | 1 | 4/16 | ambush, offspring | 32.89 | +11.3 ± 4.9 | +3.8 | 0.11 | 1.375 | +1.5 | 1.78 |
| Stripeleg Okapi | uncommon | 1 | 4/16 | confuse, keenSense | 32.89 | +11.3 ± 4.9 | +3.8 | 0.11 | 1.375 | +1.5 | 1.78 |
| Truce Heron | rare | 1 | 3/15 | flying, guardian | 29.85 | +12.3 ± 4.8 | +4.1 | 0.14 | 1.75 | +1.4 | 1.76 |
| Hercules Beetle | rare | 1 | 4/11 | armor, pounce | 30.79 | +12.0 ± 4.8 | +4.0 | 0.13 | 1.625 | +1.4 | 1.76 |
| Pearl Mussel Anchorer | uncommon | 1 | 5/14 | anchor | 31.72 | +11.7 ± 4.9 | +3.9 | 0.12 | 1.5 | +1.4 | 1.71 |
| Arc Bat | rare | 1 | 3/8 | electricity, enfeeble, flying, nocturnal | 31.49 | +11.7 ± 5.0 | +3.9 | 0.12 | 1.5 | +1.4 | 1.66 |
| Quicksand Queen | veryrare | 1 | 4/15 | strangle, trap | 32.42 | +11.3 ± 5.1 | +3.8 | 0.12 | 1.5 | +1.4 | 1.64 |
| Anaconda Coil | rare | 1 | 3/12 | regen, strangle | 28.22 | +12.7 ± 4.5 | +4.2 | 0.15 | 1.875 | +1.4 | 1.77 |
| Nautiloid | rare | 1 | 4/11 | armor, pierce | 29.62 | +12.0 ± 4.8 | +4.0 | 0.14 | 1.75 | +1.3 | 1.59 |
| Whale Shark | rare | 1 | 4/13 | armor, daunt, tide | 34.58 | +10.0 ± 4.9 | +3.3 | 0.10 | 1.25 | +1.2 | 1.46 |
| Fathom Leviathan | legendary | 4 | 7/25 | tide, tsunami | 59.4 | +0.7 ± 4.8 | +0.2 | 0.00 | 0 | +1.1 | 1.41 |
| Beluga | rare | 1 | 4/12 | inspiring, tide | 31.49 | +10.8 ± 4.9 | +3.6 | 0.11 | 1.375 | +1.1 | 1.36 |
| Komodo Hatchling | superrare | 2 | 5/13 | pounce | 40.01 | +7.7 ± 5.0 | +2.6 | 0.06 | 0.75 | +1.1 | 1.33 |
| Mangrove Manatee | rare | 1 | 5/13 | guardian, regen, tide | 34.58 | +9.7 ± 5.1 | +3.2 | 0.09 | 1.125 | +1.1 | 1.3 |
| Talus Pika | common | 0 | 1/4 | evasive, triggers | 17.83 | +15.7 ± 4.4 | +5.2 | 0.29 | 3.625 | +1.1 | 1.43 |
| Yeti Snarer | rare | 1 | 3/9 | bola, pounce | 31.49 | +10.3 ± 4.5 | +3.4 | 0.11 | 1.375 | +1.0 | 1.26 |
| Muskrat Lodgekeeper | uncommon | 1 | 4/11 | delivery, guardian, tide | 28.69 | +11.3 ± 5.0 | +3.8 | 0.13 | 1.625 | +1.0 | 1.13 |
| The Magnate Duck | epic | 4 | 9/27 | triggers | 62.66 | -1.3 ± 5.0 | -0.4 | -0.01 | -0.125 | +0.9 | 1.05 |
| Lone Grey Wolf | veryrare | 1 | 4/11 | loneWolf | 32.89 | +9.3 ± 4.9 | +3.1 | 0.09 | 1.125 | +0.8 | 0.98 |
| Barrel Cactus | rare | 1 | 3/12 | thorns, triggers | 31.25 | +9.7 ± 4.6 | +3.2 | 0.10 | 1.25 | +0.7 | 0.91 |
| Echidna Quillshot | superrare | 1 | 4/10 | volley | 33.59 | +8.7 ± 4.6 | +2.9 | 0.09 | 1.125 | +0.7 | 0.86 |
| Bar-headed Goose Leader | uncommon | 1 | 3/7 | flying, triggers | 25.94 | +11.3 ± 4.5 | +3.8 | 0.15 | 1.875 | +0.6 | 0.81 |
| Matamata | uncommon | 1 | 4/10 | armor, pounce | 27.05 | +10.7 ± 4.7 | +3.6 | 0.13 | 1.625 | +0.5 | 0.67 |
| Cave Warlord | common | 4 | 7/25 | daunt, triggers | 60.62 | -1.7 ± 4.9 | -0.6 | -0.01 | -0.125 | +0.5 | 0.62 |
| Swordfish Spearman | rare | 1 | 4/13 | trident | 29.62 | +9.7 ± 4.5 | +3.2 | 0.11 | 1.375 | +0.5 | 0.67 |
| Tidefolk Harpooner | rare | 1 | 4/15 | pierce, reach, tide | 29.62 | +9.7 ± 4.9 | +3.2 | 0.11 | 1.375 | +0.5 | 0.62 |
| Meerkat Burrower | common | 1 | 4/15 | keenSense | 29.44 | +9.7 ± 4.8 | +3.2 | 0.11 | 1.375 | +0.5 | 0.61 |
| Bombardier Beetle | uncommon | 1 | 3/10 | armor, poisonBarbs | 27.05 | +10.3 ± 4.3 | +3.4 | 0.13 | 1.625 | +0.4 | 0.57 |
| Chamois Leaper | uncommon | 1 | 3/11 | anchor, pounce | 26.88 | +10.3 ± 4.4 | +3.4 | 0.13 | 1.625 | +0.4 | 0.53 |
| Caustic Scorpion | uncommon | 1 | 4/12 | pounce, triggers | 28.45 | +9.7 ± 5.1 | +3.2 | 0.11 | 1.375 | +0.4 | 0.44 |
| Cape Buffalo Bulwark | rare | 2 | 6/16 | triggers | 39.78 | +5.3 ± 4.7 | +1.8 | 0.04 | 0.5 | +0.3 | 0.4 |
| Fire Hawk | rare | 1 | 4/16 | slashBurn | 29.62 | +9.0 ± 4.6 | +3.0 | 0.10 | 1.25 | +0.3 | 0.39 |
| Quillguard | rare | 1 | 3/15 | guardian, thorns | 28.92 | +9.0 ± 4.9 | +3.0 | 0.10 | 1.25 | +0.2 | 0.25 |
| Bumblebee Queen | epic | 2 | 4/14 | nursing, prepare | 38.61 | +5.3 ± 4.6 | +1.8 | 0.05 | 0.625 | +0.2 | 0.22 |
| Scree Goat | uncommon | 1 | 4/13 | landslide | 30.32 | +8.3 ± 4.4 | +2.8 | 0.09 | 1.125 | +0.2 | 0.21 |
| Kelpmask Sea Dragon | uncommon | 1 | 4/10 | evasive | 28.45 | +8.7 ± 4.2 | +2.9 | 0.10 | 1.25 | +0.1 | 0.07 |
| Marshal Tuskwell | epic | 4 | 7/22 | inspiring | 52.86 | -0.3 ± 4.8 | -0.1 | 0.00 | 0 | +0.0 | 0.02 |
| Greater Siren | rare | 1 | 3/12 | intimidate, regen, tide | 28.22 | +8.7 ± 4.6 | +2.9 | 0.10 | 1.25 | +0.0 | 0.03 |
| Old Sturgeon | uncommon | 1 | 4/12 | armor, overwhelm, tide | 30.61 | +7.7 ± 4.9 | +2.6 | 0.08 | 1 | -0.0 | -0.02 |
| Otter Shieldback | uncommon | 1 | 4/14 | - | 26.93 | +8.7 ± 4.4 | +2.9 | 0.11 | 1.375 | -0.1 | -0.19 |
| Barnacle Bulwark | rare | 2 | 4/15 | armor, guardian | 33.24 | +6.3 ± 4.4 | +2.1 | 0.06 | 0.75 | -0.1 | -0.2 |
| Kamchatka Bear | veryrare | 2 | 4/16 | pounce, triggers | 34 | +6.0 ± 4.8 | +2.0 | 0.06 | 0.75 | -0.2 | -0.21 |
| Nightshade Moth | common | 2 | 2/8 | backstab, flying, nocturnal, paralysisPowder | 24.6 | +9.3 ± 4.6 | +3.1 | 0.13 | 1.625 | -0.2 | -0.26 |
| Shoebill | rare | 1 | 4/13 | stunOnHit | 28.22 | +8.0 ± 4.7 | +2.7 | 0.09 | 1.125 | -0.2 | -0.25 |
| Cassowary | veryrare | 2 | 5/14 | pierce, pounce | 34.47 | +5.7 ± 5.0 | +1.9 | 0.05 | 0.625 | -0.2 | -0.26 |
| Ironclaw Fiddler | rare | 2 | 5/16 | crabClaws, intimidate, tide | 38.2 | +4.3 ± 5.2 | +1.4 | 0.04 | 0.5 | -0.2 | -0.25 |
| Sling-jaw Goblin Shark | rare | 2 | 6/19 | gash | 42.64 | +2.7 ± 5.0 | +0.9 | 0.02 | 0.25 | -0.2 | -0.26 |
| Ribbonking Oarfish | rare | 2 | 5/17 | loneWolf | 42.64 | +2.3 ± 5.1 | +0.8 | 0.02 | 0.25 | -0.3 | -0.38 |
| Boar Rampager | rare | 1 | 3/11 | overwhelm, sweep | 28.22 | +7.5 ± 4.5 | +2.5 | 0.09 | 1.125 | -0.4 | -0.49 |
| Spitting Cobra | rare | 1 | 4/13 | expose, snipe | 30.55 | +6.7 ± 4.6 | +2.2 | 0.07 | 0.875 | -0.4 | -0.48 |
| Strangler Fig | rare | 1 | 3/8 | strangle, thorns | 29.39 | +7.0 ± 4.0 | +2.3 | 0.08 | 1 | -0.4 | -0.59 |
| Abyss Lantern Squid | uncommon | 1 | 4/13 | shock, tide | 28.45 | +7.3 ± 4.7 | +2.4 | 0.09 | 1.125 | -0.4 | -0.5 |
| Marula Elephant | uncommon | 2 | 4/15 | guardian, regen | 32.07 | +6.0 ± 4.6 | +2.0 | 0.06 | 0.75 | -0.4 | -0.51 |
| Octopus Tactician | uncommon | 2 | 4/10 | octolash, tide | 31.14 | +6.3 ± 4.4 | +2.1 | 0.07 | 0.875 | -0.4 | -0.54 |
| Land Tiller | common | 0 | 1/5 | forestry | 12.92 | +13.0 ± 4.3 | +4.3 | 0.34 | 4.25 | -0.4 | -0.56 |
| Alligator Gar | rare | 1 | 3/10 | bleed, tide | 28.22 | +7.3 ± 4.4 | +2.4 | 0.09 | 1.125 | -0.4 | -0.57 |
| Firetail Trickster | rare | 1 | 2/8 | evasive, pounce | 20.04 | +10.3 ± 4.3 | +3.4 | 0.17 | 2.125 | -0.4 | -0.58 |
| Stalactite Pill Bug | common | 2 | 5/18 | armor, guardian | 37.74 | +3.7 ± 4.9 | +1.2 | 0.03 | 0.375 | -0.5 | -0.59 |
| Rivergate Tribune | heroic | 3 | 7/22 | armor | 48.3 | -0.3 ± 4.9 | -0.1 | 0.00 | 0 | -0.5 | -0.65 |
| Goliath Tentacle | epic | 2 | 5/15 | sweep, tide | 41.71 | +2.0 ± 4.6 | +0.7 | 0.02 | 0.25 | -0.6 | -0.71 |
| Pinecone Sapper | common | 0 | 0/17 | sturdy, triggers | 21.62 | +9.3 ± 5.1 | +3.1 | 0.14 | 1.75 | -0.6 | -0.65 |
| Balloon Archer | uncommon | 1 | 2/8 | arrow, flying | 28.45 | +6.7 ± 4.2 | +2.2 | 0.08 | 1 | -0.6 | -0.87 |
| River Warden | rare | 2 | 4/14 | tide, wave | 29.56 | +6.2 ± 4.5 | +2.1 | 0.07 | 0.875 | -0.7 | -0.84 |
| Corpse-flower Beetle | rare | 1 | 4/11 | carrion, triggers | 28.22 | +6.7 ± 4.6 | +2.2 | 0.08 | 1 | -0.7 | -0.84 |
| Cottonmouth Matriarch | rare | 1 | 4/12 | triggers | 28.22 | +6.7 ± 4.7 | +2.2 | 0.08 | 1 | -0.7 | -0.82 |
| Lion's Mane Jelly | uncommon | 1 | 3/11 | poisonBarbs, reach | 28.45 | +6.5 ± 4.7 | +2.2 | 0.08 | 1 | -0.7 | -0.84 |
| Shoal Shark | uncommon | 1 | 3/11 | overwhelm, speed, tide | 28.45 | +6.3 ± 4.6 | +2.1 | 0.07 | 0.875 | -0.7 | -0.93 |
| Timber Wolf Pack Leader | common | 1 | 3/11 | ambush, momentum | 24.77 | +7.7 ± 4.4 | +2.6 | 0.10 | 1.25 | -0.7 | -0.97 |
| Pika Hoarder | common | 0 | 2/4 | delivery | 14.56 | +11.3 ± 4.4 | +3.8 | 0.26 | 3.25 | -0.8 | -1.03 |
| Amber Cicada | uncommon | 1 | 4/13 | sleepPowder | 32.48 | +4.7 ± 4.6 | +1.6 | 0.05 | 0.625 | -0.8 | -1.01 |
| Stag Beetle | rare | 1 | 3/11 | armor, sweep | 28.22 | +6.0 ± 4.5 | +2.0 | 0.07 | 0.875 | -0.9 | -1.14 |
| Great Horned Owl | common | 2 | 4/13 | backstab, flying, nocturnal, triggers | 38.67 | +2.2 ± 4.9 | +0.7 | 0.02 | 0.25 | -0.9 | -1.05 |
| Mantis Shrimp | rare | 2 | 4/12 | crabClaws, pierce, pounce | 28.86 | +5.7 ± 4.6 | +1.9 | 0.07 | 0.875 | -0.9 | -1.14 |
| Gilded Roadwarden | common | 4 | 6/19 | pounce, sweep | 47.02 | -1.0 ± 4.5 | -0.3 | -0.01 | -0.125 | -0.9 | -1.19 |
| Ventplume Tube Worm | rare | 2 | 6/17 | dry | 42.41 | +0.7 ± 4.9 | +0.2 | 0.01 | 0.125 | -0.9 | -1.1 |
| Iron Badger | epic | 1 | 0/41 | hoard | 44.86 | -0.3 ± 4.7 | -0.1 | 0.00 | 0 | -0.9 | -1.2 |
| Berserker Boar | common | 2 | 4/10 | recoil, twinStrike | 28.39 | +5.7 ± 4.5 | +1.9 | 0.07 | 0.875 | -1.0 | -1.25 |
| Glacier Wolf Pack | common | 2 | 3/11 | bleed, brittle | 28.39 | +5.7 ± 4.1 | +1.9 | 0.07 | 0.875 | -1.0 | -1.36 |
| Goliath Broodmother | legendary | 3 | 6/22 | inspiring | 49.29 | -2.0 ± 4.9 | -0.7 | -0.01 | -0.125 | -1.0 | -1.16 |
| Griffon Vulture | common | 2 | 4/15 | pounce, triggers | 32.31 | +3.7 ± 4.7 | +1.2 | 0.04 | 0.5 | -1.1 | -1.45 |
| Margay | rare | 2 | 5/13 | shadow | 33.24 | +3.3 ± 4.5 | +1.1 | 0.03 | 0.375 | -1.1 | -1.49 |
| Thunder Lizard | epic | 3 | 7/20 | electricity, overwhelm | 50 | -3.0 ± 4.9 | -1.0 | -0.02 | -0.25 | -1.2 | -1.46 |
| Trident Caiman | uncommon | 1 | 4/11 | pierce, reach | 27.05 | +5.3 ± 5.0 | +1.8 | 0.07 | 0.875 | -1.2 | -1.45 |
| Vampire Squid | rare | 2 | 4/14 | bleed | 33.24 | +3.0 ± 4.3 | +1.0 | 0.03 | 0.375 | -1.3 | -1.73 |
| Inland Taipan | rare | 2 | 4/10 | greaterPoison, poison | 33.24 | +3.0 ± 4.3 | +1.0 | 0.03 | 0.375 | -1.3 | -1.73 |
| Man o' War | rare | 1 | 4/10 | poisonBarbs, tide | 27.75 | +5.0 ± 4.4 | +1.7 | 0.06 | 0.75 | -1.3 | -1.67 |
| Rock Pool Starfish | common | 0 | 2/5 | diurnal, regen, tide | 17.65 | +8.7 ± 4.6 | +2.9 | 0.16 | 2 | -1.3 | -1.62 |
| Badger Sapper | common | 2 | 3/11 | puncture, siege | 35.34 | +2.0 ± 4.2 | +0.7 | 0.02 | 0.25 | -1.3 | -1.85 |
| Ancient Sloth Titan | common | 3 | 8/28 | bulwark, slow | 62.78 | -8.0 ± 5.0 | -2.7 | -0.04 | -0.5 | -1.3 | -1.57 |
| Komodo Warlord | common | 3 | 6/19 | gash, poison | 49.94 | -3.3 ± 4.9 | -1.1 | -0.02 | -0.25 | -1.3 | -1.61 |
| Frillneck Duelist | rare | 2 | 3/10 | intimidate, speed | 30.26 | +3.7 ± 4.0 | +1.2 | 0.04 | 0.5 | -1.4 | -2.08 |
| Dhole Matriarch | veryrare | 2 | 5/18 | guardian, packLeader | 34.41 | +2.0 ± 4.8 | +0.7 | 0.02 | 0.25 | -1.5 | -1.78 |
| Reefback Turtle | veryrare | 2 | 4/19 | guardian, shell | 34.41 | +2.0 ± 4.7 | +0.7 | 0.02 | 0.25 | -1.5 | -1.81 |
| Wild Yak | common | 3 | 6/24 | bulwark, daunt | 53.5 | -5.0 ± 4.7 | -1.7 | -0.03 | -0.375 | -1.5 | -1.82 |
| Voltaic Eel | rare | 2 | 2/8 | electricity, speed, tide | 25.07 | +5.3 ± 4.0 | +1.8 | 0.07 | 0.875 | -1.5 | -2.19 |
| River Mink | uncommon | 1 | 3/11 | pierce, tide, triggers | 24.07 | +5.7 ± 4.4 | +1.9 | 0.08 | 1 | -1.5 | -1.97 |
| Fennec Fox | uncommon | 1 | 3/9 | dry, expose, trap | 24.07 | +5.7 ± 4.5 | +1.9 | 0.08 | 1 | -1.5 | -1.94 |
| Boreal Elk | common | 2 | 3/11 | sturdy, sweep | 28.39 | +4.0 ± 4.3 | +1.3 | 0.05 | 0.625 | -1.5 | -2.07 |
| Badger Trench Digger | common | 2 | 5/19 | guardian, lastStand | 37.44 | +0.7 ± 4.7 | +0.2 | 0.01 | 0.125 | -1.5 | -1.9 |
| Cinder Hornet | common | 2 | 3/6 | daunt, flying, swarm | 24.6 | +5.3 ± 4.3 | +1.8 | 0.07 | 0.875 | -1.5 | -2.1 |
| Eyrie Warden | common | 3 | 4/13 | bulwark, flying, pounce | 41.82 | -1.0 ± 4.6 | -0.3 | -0.01 | -0.125 | -1.5 | -1.97 |
| Acacia Giraffe | common | 2 | 4/11 | pounce, reach | 30.9 | +3.0 ± 4.5 | +1.0 | 0.03 | 0.375 | -1.6 | -2.04 |
| Cave Bear | common | 3 | 5/15 | mighty, siege | 36.86 | +0.7 ± 4.6 | +0.2 | 0.01 | 0.125 | -1.6 | -2.03 |
| Rootworm Colony | common | 1 | 3/8 | poisonBarbs, triggers | 22.21 | +6.0 ± 3.8 | +2.0 | 0.09 | 1.125 | -1.6 | -2.5 |
| Moonlit Opah | rare | 2 | 5/18 | heat, tide | 37.68 | +0.3 ± 4.9 | +0.1 | 0.00 | 0 | -1.6 | -1.92 |
| Bloodscent Shark | uncommon | 2 | 5/14 | hemorrhage | 32.07 | +2.3 ± 4.4 | +0.8 | 0.02 | 0.25 | -1.6 | -2.17 |
| Sand Widow | common | 2 | 4/10 | poison, trap | 30.9 | +2.7 ± 4.3 | +0.9 | 0.03 | 0.375 | -1.7 | -2.25 |
| Ironmaw Warwolf | epic | 3 | 6/15 | pack | 42.7 | -1.7 ± 4.7 | -0.6 | -0.01 | -0.125 | -1.7 | -2.11 |
| Land Iguana | rare | 2 | 4/19 | dry, guardian | 37.21 | +0.3 ± 4.6 | +0.1 | 0.00 | 0 | -1.7 | -2.14 |
| Rodent King | uncommon | 2 | 3/15 | forestry, guardian | 29.5 | +3.0 ± 4.7 | +1.0 | 0.03 | 0.375 | -1.7 | -2.17 |
| Tundra Musk Ox | common | 2 | 4/14 | guardian, harden, thorns | 32.77 | +1.7 ± 4.5 | +0.6 | 0.02 | 0.25 | -1.8 | -2.31 |
| Swamp Alligator | common | 2 | 3/9 | armor, bleed, intimidate | 29.5 | +2.7 ± 4.7 | +0.9 | 0.03 | 0.375 | -1.8 | -2.29 |
| Rabbit Kit | common | 0 | 2/4 | evasive | 12.92 | +8.7 ± 4.3 | +2.9 | 0.22 | 2.75 | -1.8 | -2.51 |
| Eagle Sharpshooter | common | 2 | 2/6 | arrow, flying | 24.66 | +4.3 ± 4.2 | +1.4 | 0.06 | 0.75 | -1.9 | -2.65 |
| Quillback Elder | common | 2 | 4/11 | arrow, crack | 32.77 | +1.3 ± 4.3 | +0.4 | 0.01 | 0.125 | -1.9 | -2.55 |
| Great Crested Grebe | common | 1 | 3/7 | evasive, tide | 19.87 | +6.0 ± 4.2 | +2.0 | 0.10 | 1.25 | -1.9 | -2.65 |
| Lodge Engineer | uncommon | 2 | 4/13 | delivery | 30.44 | +2.0 ± 4.5 | +0.7 | 0.02 | 0.25 | -1.9 | -2.51 |
| Riverworks Bastion | common | 2 | 0/40 | armor, guardian | 45.91 | -3.7 ± 5.1 | -1.2 | -0.03 | -0.375 | -1.9 | -2.24 |
| Black Caiman | common | 1 | 3/11 | guardian, strangle | 25.88 | +3.7 ± 4.5 | +1.2 | 0.05 | 0.625 | -1.9 | -2.55 |
| Hammerhead Shark | common | 2 | 4/12 | overwhelm, pounce, tide | 30.9 | +1.7 ± 4.5 | +0.6 | 0.02 | 0.25 | -2.0 | -2.61 |
| Anvilwhisker Otter | uncommon | 2 | 4/13 | triggers | 31.43 | +1.3 ± 4.2 | +0.4 | 0.01 | 0.125 | -2.0 | -2.83 |
| Grizzly Vanguard | common | 2 | 3/15 | guardian, twinStrike | 34.47 | +0.0 ± 4.3 | +0.0 | 0.00 | 0 | -2.1 | -2.86 |
| Glacier Yak | common | 3 | 4/16 | triggers | 32.48 | +0.7 ± 4.4 | +0.2 | 0.01 | 0.125 | -2.1 | -2.83 |
| Barkplate Beetle | uncommon | 2 | 4/13 | armor, recoil, thorns | 30.67 | +1.3 ± 4.8 | +0.4 | 0.01 | 0.125 | -2.1 | -2.61 |
| Elder Willow | common | 3 | 0/42 | forestry | 48.59 | -5.7 ± 5.4 | -1.9 | -0.04 | -0.5 | -2.3 | -2.49 |
| Dromedary | uncommon | 1 | 3/12 | dry, guardian, triggers | 28.45 | +1.7 ± 4.4 | +0.6 | 0.02 | 0.25 | -2.3 | -3.05 |
| War Elephant | superrare | 3 | 0/41 | arrow | 51.16 | -6.7 ± 5.3 | -2.2 | -0.04 | -0.5 | -2.3 | -2.57 |
| Coral Reef Shark | uncommon | 2 | 4/12 | overwhelm, pierce, tide | 27.69 | +1.7 ± 4.7 | +0.6 | 0.02 | 0.25 | -2.4 | -3 |
| Constrictor Coil | common | 2 | 4/11 | strangle | 29.5 | +1.0 ± 4.2 | +0.3 | 0.01 | 0.125 | -2.4 | -3.35 |
| Grey Seal Bull | uncommon | 1 | 3/12 | guardian, regen, tide | 25.65 | +2.3 ± 4.5 | +0.8 | 0.03 | 0.375 | -2.4 | -3.16 |
| Fox Warchief | common | 2 | 3/11 | overwhelm, sweep | 27.87 | +1.3 ± 4.1 | +0.4 | 0.02 | 0.25 | -2.5 | -3.53 |
| Warhorse Charger | common | 2 | 4/13 | pounce | 27.87 | +1.3 ± 4.4 | +0.4 | 0.02 | 0.25 | -2.5 | -3.29 |
| Buck Brawler | common | 2 | 4/15 | overwhelm | 27.87 | +1.3 ± 4.4 | +0.4 | 0.02 | 0.25 | -2.5 | -3.29 |
| Fungal Colossus | uncommon | 2 | 3/14 | bloomCopy, guardian | 35.63 | -1.7 ± 4.3 | -0.6 | -0.02 | -0.25 | -2.5 | -3.47 |
| Reef Shark | common | 2 | 5/14 | bleed, pierce, tide | 35.87 | -2.0 ± 4.5 | -0.7 | -0.02 | -0.25 | -2.6 | -3.39 |
| Giant Pacific Octopus | common | 3 | 4/15 | fork, guardian | 34.99 | -1.7 ± 4.6 | -0.6 | -0.02 | -0.25 | -2.6 | -3.35 |
| Meadow Rabbit | starter | 0 | 1/5 | - | 12.34 | +6.3 ± 3.7 | +2.1 | 0.17 | 2.125 | -2.7 | -4.31 |
| Bog Behemoth | common | 3 | 5/22 | guardian, taunt, triggers | 44.1 | -5.3 ± 4.9 | -1.8 | -0.04 | -0.5 | -2.7 | -3.24 |
| Frost Thistle Lynx | common | 2 | 3/9 | bleed, thorns | 28.39 | +0.3 ± 4.3 | +0.1 | 0.00 | 0 | -2.7 | -3.75 |
| Silverback Brawler | common | 2 | 4/16 | guardian, sweep | 35.87 | -2.7 ± 4.4 | -0.9 | -0.02 | -0.25 | -2.8 | -3.76 |
| Meerkat Wayfarer | common | 0 | 1/5 | inspiring, reach | 16.72 | +4.3 ± 3.8 | +1.4 | 0.09 | 1.125 | -2.8 | -4.33 |
| Gaur | rare | 2 | 7/27 | recoil, triggers | 48.19 | -7.3 ± 5.5 | -2.4 | -0.05 | -0.625 | -2.9 | -3.09 |
| Crocodile Ambusher | common | 2 | 4/12 | bleed, strangle | 34.47 | -2.3 ± 4.4 | -0.8 | -0.02 | -0.25 | -2.9 | -3.87 |
| Otter Riverguard | common | 2 | 3/8 | armor | 23.49 | +1.7 ± 4.2 | +0.6 | 0.02 | 0.25 | -2.9 | -4.05 |
| Orca Vanguard | common | 3 | 5/17 | pack, tide, wave | 44.39 | -6.0 ± 4.8 | -2.0 | -0.05 | -0.625 | -2.9 | -3.52 |
| Cape Buffalo | common | 3 | 5/19 | exploit | 36.86 | -3.3 ± 4.7 | -1.1 | -0.03 | -0.375 | -2.9 | -3.66 |
| Old-Growth Tortoise | common | 1 | 3/11 | slow, tide, triggers | 31.72 | -2.0 ± 4.4 | -0.7 | -0.02 | -0.25 | -3.1 | -4.14 |
| Elderhorn Monarch | common | 3 | 5/21 | guardian, sweep | 42.46 | -6.0 ± 4.9 | -2.0 | -0.05 | -0.625 | -3.1 | -3.74 |
| Vampire Roost | common | 2 | 0/30 | nocturnal, onDeathSpawn | 40.3 | -5.7 ± 4.9 | -1.9 | -0.05 | -0.625 | -3.3 | -3.95 |
| Sea Turtle Elder | common | 2 | 4/11 | armor, inspiring, tide | 32.83 | -3.0 ± 4.7 | -1.0 | -0.03 | -0.375 | -3.3 | -4.1 |
| Humpback Elder | common | 3 | 4/16 | inspiring, tide, wave | 39.95 | -5.7 ± 4.8 | -1.9 | -0.05 | -0.625 | -3.3 | -4.08 |
| Gaboon Viper | common | 3 | 6/19 | immunity | 38.79 | -5.3 ± 4.7 | -1.8 | -0.05 | -0.625 | -3.4 | -4.22 |
| Honey Fungus | rare | 2 | 2/5 | bloomCopy, sleepPowder | 25.82 | -1.0 ± 4.2 | -0.3 | -0.01 | -0.125 | -3.5 | -4.89 |
| Clinging Leech | uncommon | 1 | 3/12 | parasite, thanatosis | 22.67 | -0.7 ± 4.7 | -0.2 | -0.01 | -0.125 | -3.8 | -4.69 |
| Blowfly Maggots | common | 3 | 5/15 | parasite, triggers | 33.59 | -6.0 ± 5.0 | -2.0 | -0.06 | -0.75 | -4.2 | -4.95 |
| Irradiated Glow Wyrm | rare | 1 | 4/16 | irradiated | 29.62 | -4.7 ± 4.3 | -1.6 | -0.05 | -0.625 | -4.3 | -5.81 |
