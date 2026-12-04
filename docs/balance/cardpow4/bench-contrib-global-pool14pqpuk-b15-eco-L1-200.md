# Card value per budget point (global-pool14pqpuk-b15, 2026-12-04)

Package TOOLS1 (T1). `node tools/bench/bench.js contrib --all --games 200` (tools/bench/bench.js contrib 1.0.0 (2026-10-28, TOOLS1)); game fingerprint `ab8ee98b62dd`.

## How it is measured

- 200 fights a card. Fight i: an opponent deck and a rest of 14 cards, both random and legal from the 738-card pool, and one of 418 fields. The slot (6 copies) completes the rest into 20 cards: once with the card, once with 6 Blanks (0/1, 0 Lumber, no skill). Same fights, same engine seeds, the same deck order: a paired difference.
- Level 1, both brambles a plain 30 Health, the Smart CPU on both sides, seats swapped every other fight (BAL6's fair mirror).
- **Contribution**: win-rate points the copies add over Blanks. **Per copy**: / 6. **Value per budget point**: per copy / N (N at the level played, `bramblewood-budget.js`), in hundredths of a point. **Index**: value per budget point / the median (1.00 = a typical card).
- **Fair line**: per copy = +5.9 + -0.120 x N points, fitted over these cards. **vs fair line**: a card's per-copy contribution minus the line at its N; z = that over its standard error. Positive: stronger than its budget buys; negative: weaker.
- Median 95% interval of a contribution: ±6.6 points. Random decks: a card that needs partners reads low.

## Most value per budget point (above the fair line)

| Card | Rarity | Lumber | A/H | Skills | N | Contribution (95%) | Per copy | Value / budget pt | Index | vs fair line | z |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Sperm Whale Elder | epic | 1 | 6/18 | huge, tsunami | 42.52 | +53.5 ± 7.1 | +8.9 | 0.21 | 3.5 | +8.1 | 13.38 |
| Gold-throated Acolyte | uncommon | 0 | 3/12 | ambush, evasive, flying | 32.07 | +58.0 ± 7.1 | +9.7 | 0.30 | 5 | +7.6 | 12.49 |
| Crimson Wing Duelmaster | epic | 1 | 4/12 | flying, pierce, twinStrike | 37.56 | +53.5 ± 7.3 | +8.9 | 0.24 | 4 | +7.5 | 11.98 |
| Ice Fish | epic | 1 | 6/18 | absoluteZero | 40.19 | +44.5 ± 7.7 | +7.4 | 0.18 | 3 | +6.3 | 9.59 |
| Prefect of Rivergate | superrare | 1 | 5/14 | armor, liege | 36.22 | +47.0 ± 7.8 | +7.8 | 0.22 | 3.6667 | +6.2 | 9.33 |
| Pressure Blobfish | common | 0 | 4/12 | slow, sturdy | 28.57 | +51.0 ± 7.2 | +8.5 | 0.30 | 5 | +6.0 | 9.78 |
| Gilded Swan Knight | superrare | 1 | 5/15 | inspiring | 38.73 | +42.0 ± 7.3 | +7.0 | 0.18 | 3 | +5.7 | 9.2 |
| Optio of the Ford | veryrare | 1 | 4/12 | armor, guardian | 28.04 | +47.0 ± 7.6 | +7.8 | 0.28 | 4.6667 | +5.3 | 8.13 |
| Ford Giant Salamander | veryrare | 1 | 5/20 | regen, tide | 39.43 | +37.5 ± 7.8 | +6.3 | 0.16 | 2.6667 | +5.0 | 7.59 |
| Guano Beetle | common | 0 | 3/9 | carrion, forestry | 24.19 | +48.0 ± 7.2 | +8.0 | 0.33 | 5.5 | +5.0 | 8.12 |
| Beetle Battering-Ram | veryrare | 1 | 4/14 | nocturnal, puncture | 37.33 | +36.0 ± 7.5 | +6.0 | 0.16 | 2.6667 | +4.5 | 7.1 |
| Giant Cave Huntsman | rare | 1 | 4/12 | pounce, speed | 34.29 | +37.0 ± 7.0 | +6.2 | 0.18 | 3 | +4.3 | 7.29 |
| Sunspire Choirmother | veryrare | 1 | 3/9 | diurnal, esprit, flying | 32.42 | +38.0 ± 8.1 | +6.3 | 0.20 | 3.3333 | +4.3 | 6.25 |
| Snow Owl Sentinel | superrare | 1 | 4/10 | expose, flying, nocturnal | 29.44 | +39.5 ± 8.0 | +6.6 | 0.22 | 3.6667 | +4.2 | 6.16 |
| Ür-Elk | veryrare | 1 | 5/17 | overwhelm, sturdy | 38.09 | +32.0 ± 7.4 | +5.3 | 0.14 | 2.3333 | +3.9 | 6.22 |
| Dust-devil Kestrel | veryrare | 1 | 4/12 | expose, flying, pounce | 32.19 | +35.5 ± 7.6 | +5.9 | 0.18 | 3 | +3.8 | 5.94 |
| Pangolin Roller | rare | 1 | 4/15 | sturdy | 31.78 | +35.5 ± 7.6 | +5.9 | 0.19 | 3.1667 | +3.8 | 5.86 |
| Giant Clam | common | 1 | 3/11 | armor, delivery, tide | 27.28 | +34.5 ± 7.9 | +5.8 | 0.21 | 3.5 | +3.1 | 4.58 |
| Honeyjoe Brewer | uncommon | 0 | 2/4 | flying, kinship | 15.49 | +42.5 ± 7.1 | +7.1 | 0.46 | 7.6667 | +3.0 | 5.01 |
| Ibex Rockcaller | veryrare | 1 | 4/13 | daunt, sturdy | 33.59 | +29.5 ± 7.1 | +4.9 | 0.15 | 2.5 | +3.0 | 5 |

## Least value per budget point (below the fair line)

| Card | Rarity | Lumber | A/H | Skills | N | Contribution (95%) | Per copy | Value / budget pt | Index | vs fair line | z |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Irradiated Glow Wyrm | rare | 1 | 4/16 | irradiated | 29.62 | -12.5 ± 5.5 | -2.1 | -0.07 | -1.1667 | -4.5 | -9.46 |
| Blowfly Maggots | common | 3 | 5/15 | parasite, triggers | 33.59 | -12.5 ± 5.5 | -2.1 | -0.06 | -1 | -4.0 | -8.48 |
| Giant Pacific Octopus | common | 3 | 4/15 | fork, guardian | 34.99 | -8.0 ± 6.0 | -1.3 | -0.04 | -0.6667 | -3.1 | -6.08 |
| Clinging Leech | uncommon | 1 | 3/12 | parasite, thanatosis | 22.67 | +1.0 ± 5.7 | +0.2 | 0.01 | 0.1667 | -3.0 | -6.23 |
| Grey Seal Bull | uncommon | 1 | 3/12 | guardian, regen, tide | 25.65 | -1.0 ± 6.1 | -0.2 | -0.01 | -0.1667 | -3.0 | -5.86 |
| Meadow Rabbit | starter | 0 | 1/5 | - | 12.34 | +8.5 ± 5.4 | +1.4 | 0.11 | 1.8333 | -3.0 | -6.57 |
| Elderhorn Monarch | common | 3 | 5/21 | guardian, sweep | 42.46 | -12.5 ± 5.9 | -2.1 | -0.05 | -0.8333 | -2.9 | -5.9 |
| Dromedary | uncommon | 1 | 3/12 | dry, guardian, triggers | 28.45 | -2.3 ± 6.4 | -0.4 | -0.01 | -0.1667 | -2.9 | -5.34 |
| Gaboon Viper | common | 3 | 6/19 | immunity | 38.79 | -9.5 ± 6.2 | -1.6 | -0.04 | -0.6667 | -2.9 | -5.5 |
| Honey Fungus | rare | 2 | 2/5 | bloomCopy, sleepPowder | 25.82 | +0.0 ± 5.7 | +0.0 | 0.00 | 0 | -2.8 | -5.82 |
| Glacier Yak | common | 3 | 4/16 | triggers | 32.48 | -4.5 ± 5.9 | -0.8 | -0.02 | -0.3333 | -2.8 | -5.54 |
| Cape Buffalo | common | 3 | 5/19 | exploit | 36.86 | -7.5 ± 6.0 | -1.3 | -0.03 | -0.5 | -2.8 | -5.42 |
| Otter Riverguard | common | 2 | 3/8 | armor | 23.49 | +2.0 ± 6.4 | +0.3 | 0.01 | 0.1667 | -2.8 | -5.11 |
| Humpback Elder | common | 3 | 4/16 | inspiring, tide, wave | 39.95 | -9.5 ± 6.2 | -1.6 | -0.04 | -0.6667 | -2.8 | -5.25 |
| Vampire Roost | common | 2 | 0/30 | nocturnal, onDeathSpawn | 40.3 | -9.5 ± 6.2 | -1.6 | -0.04 | -0.6667 | -2.7 | -5.18 |
| Buck Brawler | common | 2 | 4/15 | overwhelm | 27.87 | -0.5 ± 6.3 | -0.1 | 0.00 | 0 | -2.7 | -4.99 |
| Black Caiman | common | 1 | 3/11 | guardian, strangle | 25.88 | +1.5 ± 5.6 | +0.3 | 0.01 | 0.1667 | -2.6 | -5.35 |
| Barkplate Beetle | uncommon | 2 | 4/13 | armor, recoil, thorns | 30.67 | -1.5 ± 6.6 | -0.3 | -0.01 | -0.1667 | -2.5 | -4.48 |
| Warhorse Charger | common | 2 | 4/13 | pounce | 27.87 | +0.5 ± 6.1 | +0.1 | 0.00 | 0 | -2.5 | -4.81 |
| Dhole Matriarch | veryrare | 2 | 5/18 | guardian, packLeader | 34.41 | -4.0 ± 6.4 | -0.7 | -0.02 | -0.3333 | -2.5 | -4.61 |

## Every card

Sorted by distance from the fair line.

| Card | Rarity | Lumber | A/H | Skills | N | Contribution (95%) | Per copy | Value / budget pt | Index | vs fair line | z |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Sperm Whale Elder | epic | 1 | 6/18 | huge, tsunami | 42.52 | +53.5 ± 7.1 | +8.9 | 0.21 | 3.5 | +8.1 | 13.38 |
| Gold-throated Acolyte | uncommon | 0 | 3/12 | ambush, evasive, flying | 32.07 | +58.0 ± 7.1 | +9.7 | 0.30 | 5 | +7.6 | 12.49 |
| Crimson Wing Duelmaster | epic | 1 | 4/12 | flying, pierce, twinStrike | 37.56 | +53.5 ± 7.3 | +8.9 | 0.24 | 4 | +7.5 | 11.98 |
| Ice Fish | epic | 1 | 6/18 | absoluteZero | 40.19 | +44.5 ± 7.7 | +7.4 | 0.18 | 3 | +6.3 | 9.59 |
| Prefect of Rivergate | superrare | 1 | 5/14 | armor, liege | 36.22 | +47.0 ± 7.8 | +7.8 | 0.22 | 3.6667 | +6.2 | 9.33 |
| Pressure Blobfish | common | 0 | 4/12 | slow, sturdy | 28.57 | +51.0 ± 7.2 | +8.5 | 0.30 | 5 | +6.0 | 9.78 |
| Gilded Swan Knight | superrare | 1 | 5/15 | inspiring | 38.73 | +42.0 ± 7.3 | +7.0 | 0.18 | 3 | +5.7 | 9.2 |
| Optio of the Ford | veryrare | 1 | 4/12 | armor, guardian | 28.04 | +47.0 ± 7.6 | +7.8 | 0.28 | 4.6667 | +5.3 | 8.13 |
| Ford Giant Salamander | veryrare | 1 | 5/20 | regen, tide | 39.43 | +37.5 ± 7.8 | +6.3 | 0.16 | 2.6667 | +5.0 | 7.59 |
| Guano Beetle | common | 0 | 3/9 | carrion, forestry | 24.19 | +48.0 ± 7.2 | +8.0 | 0.33 | 5.5 | +5.0 | 8.12 |
| Beetle Battering-Ram | veryrare | 1 | 4/14 | nocturnal, puncture | 37.33 | +36.0 ± 7.5 | +6.0 | 0.16 | 2.6667 | +4.5 | 7.1 |
| Giant Cave Huntsman | rare | 1 | 4/12 | pounce, speed | 34.29 | +37.0 ± 7.0 | +6.2 | 0.18 | 3 | +4.3 | 7.29 |
| Sunspire Choirmother | veryrare | 1 | 3/9 | diurnal, esprit, flying | 32.42 | +38.0 ± 8.1 | +6.3 | 0.20 | 3.3333 | +4.3 | 6.25 |
| Snow Owl Sentinel | superrare | 1 | 4/10 | expose, flying, nocturnal | 29.44 | +39.5 ± 8.0 | +6.6 | 0.22 | 3.6667 | +4.2 | 6.16 |
| Ür-Elk | veryrare | 1 | 5/17 | overwhelm, sturdy | 38.09 | +32.0 ± 7.4 | +5.3 | 0.14 | 2.3333 | +3.9 | 6.22 |
| Dust-devil Kestrel | veryrare | 1 | 4/12 | expose, flying, pounce | 32.19 | +35.5 ± 7.6 | +5.9 | 0.18 | 3 | +3.8 | 5.94 |
| Pangolin Roller | rare | 1 | 4/15 | sturdy | 31.78 | +35.5 ± 7.6 | +5.9 | 0.19 | 3.1667 | +3.8 | 5.86 |
| Giant Clam | common | 1 | 3/11 | armor, delivery, tide | 27.28 | +34.5 ± 7.9 | +5.8 | 0.21 | 3.5 | +3.1 | 4.58 |
| Honeyjoe Brewer | uncommon | 0 | 2/4 | flying, kinship | 15.49 | +42.5 ± 7.1 | +7.1 | 0.46 | 7.6667 | +3.0 | 5.01 |
| Ibex Rockcaller | veryrare | 1 | 4/13 | daunt, sturdy | 33.59 | +29.5 ± 7.1 | +4.9 | 0.15 | 2.5 | +3.0 | 5 |
| Ghost Crayfish | uncommon | 1 | 4/12 | armor, regen | 32.89 | +30.0 ± 7.3 | +5.0 | 0.15 | 2.5 | +3.0 | 4.8 |
| Obsidian Scorpion | rare | 1 | 3/9 | armor, poison | 27.11 | +34.0 ± 7.2 | +5.7 | 0.21 | 3.5 | +3.0 | 4.92 |
| Bee Drone | uncommon | 0 | 1/4 | flying, triggers | 14.09 | +42.0 ± 7.0 | +7.0 | 0.50 | 8.3333 | +2.8 | 4.69 |
| Nightgrazer Tapir | uncommon | 1 | 5/16 | guardian, triggers | 32.89 | +28.5 ± 8.2 | +4.8 | 0.14 | 2.3333 | +2.8 | 3.97 |
| Glass Octopus | rare | 1 | 4/10 | stealth | 29.62 | +30.5 ± 7.1 | +5.1 | 0.17 | 2.8333 | +2.7 | 4.46 |
| Bobbit Worm | uncommon | 1 | 5/13 | ambush, gash | 32.89 | +27.0 ± 7.9 | +4.5 | 0.14 | 2.3333 | +2.5 | 3.7 |
| Stripeleg Okapi | uncommon | 1 | 4/16 | confuse, keenSense | 32.89 | +27.0 ± 7.3 | +4.5 | 0.14 | 2.3333 | +2.5 | 4.02 |
| Saddle Tapir | uncommon | 1 | 4/14 | tide, triggers | 32.89 | +27.0 ± 7.3 | +4.5 | 0.14 | 2.3333 | +2.5 | 4.02 |
| Snowshoe Hare | common | 0 | 2/8 | evasive, offspring | 17.83 | +37.5 ± 7.3 | +6.3 | 0.35 | 5.8333 | +2.5 | 4.01 |
| Mossback Kakapo | rare | 1 | 4/15 | nocturnal, triggers | 34.06 | +25.5 ± 7.2 | +4.3 | 0.12 | 2 | +2.4 | 3.9 |
| Marching Elephant | rare | 1 | 5/15 | armor | 34.58 | +25.0 ± 7.4 | +4.2 | 0.12 | 2 | +2.4 | 3.74 |
| Greenland Shark | rare | 1 | 4/16 | carrion, sturdy, tide | 36.92 | +23.0 ± 7.2 | +3.8 | 0.10 | 1.6667 | +2.3 | 3.79 |
| Millipede Hauler | uncommon | 1 | 3/12 | onDeathSpawn | 27.52 | +29.5 ± 7.1 | +4.9 | 0.18 | 3 | +2.3 | 3.82 |
| Ironback Gorilla | rare | 1 | 5/17 | intimidate, triggers | 40.13 | +20.5 ± 7.4 | +3.4 | 0.09 | 1.5 | +2.3 | 3.61 |
| Meerkat Burrower | common | 1 | 4/15 | keenSense | 29.44 | +28.0 ± 7.6 | +4.7 | 0.16 | 2.6667 | +2.3 | 3.5 |
| Geode Scorpion | rare | 1 | 5/15 | crystallise | 34.06 | +24.5 ± 7.9 | +4.1 | 0.12 | 2 | +2.2 | 3.3 |
| Barrel Cactus | rare | 1 | 3/12 | thorns, triggers | 31.25 | +26.0 ± 6.8 | +4.3 | 0.14 | 2.3333 | +2.1 | 3.68 |
| Siege Rhino | veryrare | 1 | 5/16 | pounce, siege | 35.75 | +22.5 ± 7.0 | +3.8 | 0.10 | 1.6667 | +2.1 | 3.5 |
| Blue-ringed Octopus | rare | 1 | 3/8 | octolash, poison | 30.32 | +26.0 ± 6.8 | +4.3 | 0.14 | 2.3333 | +2.0 | 3.49 |
| Archerfish | uncommon | 1 | 3/11 | arrow, dogfighter | 25.94 | +29.0 ± 7.2 | +4.8 | 0.19 | 3.1667 | +2.0 | 3.31 |
| Snail Mail | uncommon | 0 | 0/18 | triggers | 25.3 | +29.0 ± 7.7 | +4.8 | 0.19 | 3.1667 | +1.9 | 2.97 |
| Leopard Seal | rare | 1 | 5/14 | hunter | 31.49 | +24.5 ± 7.5 | +4.1 | 0.13 | 2.1667 | +1.9 | 2.99 |
| Walrus Icebreaker | veryrare | 1 | 5/14 | pulverise | 32.89 | +23.5 ± 7.3 | +3.9 | 0.12 | 2 | +1.9 | 3.07 |
| Spectral Tarsier | common | 0 | 3/10 | ambush, backstab, nocturnal, sunshy | 20.4 | +31.8 ± 7.4 | +5.3 | 0.26 | 4.3333 | +1.8 | 2.9 |
| Quicksand Queen | veryrare | 1 | 4/15 | strangle, trap | 32.42 | +23.0 ± 7.2 | +3.8 | 0.12 | 2 | +1.8 | 2.92 |
| Arc Bat | rare | 1 | 3/8 | electricity, enfeeble, flying, nocturnal | 31.49 | +23.5 ± 7.5 | +3.9 | 0.12 | 2 | +1.8 | 2.76 |
| Nautiloid | rare | 1 | 4/11 | armor, pierce | 29.62 | +24.0 ± 7.1 | +4.0 | 0.14 | 2.3333 | +1.6 | 2.68 |
| Swordfish Spearman | rare | 1 | 4/13 | trident | 29.62 | +23.5 ± 6.8 | +3.9 | 0.13 | 2.1667 | +1.5 | 2.66 |
| Whale Shark | rare | 1 | 4/13 | armor, daunt, tide | 34.58 | +20.0 ± 6.9 | +3.3 | 0.10 | 1.6667 | +1.5 | 2.59 |
| Yeti Snarer | rare | 1 | 3/9 | bola, pounce | 31.49 | +22.0 ± 6.5 | +3.7 | 0.12 | 2 | +1.5 | 2.71 |
| Owl Sentinel | common | 1 | 3/11 | expose, flying, keenSense, nocturnal | 29.15 | +23.5 ± 7.5 | +3.9 | 0.13 | 2.1667 | +1.5 | 2.32 |
| Nutria Reedcutter | common | 0 | 3/8 | forestry, plunder | 22.73 | +28.0 ± 7.5 | +4.7 | 0.21 | 3.5 | +1.5 | 2.32 |
| Strangler Fig Sapling | uncommon | 1 | 4/15 | strangle, triggers | 31.72 | +21.5 ± 7.5 | +3.6 | 0.11 | 1.8333 | +1.5 | 2.28 |
| Cone-cutter Squirrel | common | 0 | 3/8 | triggers | 21.62 | +28.5 ± 7.1 | +4.8 | 0.22 | 3.6667 | +1.4 | 2.36 |
| Polar Bear | veryrare | 1 | 4/16 | ambush, offspring | 32.89 | +20.5 ± 7.3 | +3.4 | 0.10 | 1.6667 | +1.4 | 2.3 |
| Lone Grey Wolf | veryrare | 1 | 4/11 | loneWolf | 32.89 | +20.0 ± 6.9 | +3.3 | 0.10 | 1.6667 | +1.3 | 2.25 |
| Bar-headed Goose Leader | uncommon | 1 | 3/7 | flying, triggers | 25.94 | +24.5 ± 6.9 | +4.1 | 0.16 | 2.6667 | +1.3 | 2.17 |
| Hercules Beetle | rare | 1 | 4/11 | armor, pounce | 30.79 | +21.0 ± 7.0 | +3.5 | 0.11 | 1.8333 | +1.3 | 2.11 |
| Echidna Quillshot | superrare | 1 | 4/10 | volley | 33.59 | +19.0 ± 6.6 | +3.2 | 0.09 | 1.5 | +1.3 | 2.24 |
| Gloomcanopy Harpy | epic | 2 | 5/15 | exploit, flying, pounce | 41.18 | +13.5 ± 7.4 | +2.3 | 0.05 | 0.8333 | +1.2 | 1.94 |
| Fathom Leviathan | legendary | 4 | 7/25 | tide, tsunami | 59.4 | +0.5 ± 6.4 | +0.1 | 0.00 | 0 | +1.2 | 2.19 |
| Beluga | rare | 1 | 4/12 | inspiring, tide | 31.49 | +20.0 ± 7.5 | +3.3 | 0.11 | 1.8333 | +1.2 | 1.84 |
| Chamois Leaper | uncommon | 1 | 3/11 | anchor, pounce | 26.88 | +23.0 ± 7.0 | +3.8 | 0.14 | 2.3333 | +1.1 | 1.89 |
| The Magnate Duck | epic | 4 | 9/27 | triggers | 62.66 | -2.5 ± 6.1 | -0.4 | -0.01 | -0.1667 | +1.1 | 2.07 |
| Truce Heron | rare | 1 | 3/15 | flying, guardian | 29.85 | +20.5 ± 7.5 | +3.4 | 0.11 | 1.8333 | +1.1 | 1.67 |
| Marshal of Rivergate | epic | 2 | 5/17 | sweep | 41.18 | +12.5 ± 7.2 | +2.1 | 0.05 | 0.8333 | +1.1 | 1.73 |
| Pearl Mussel Anchorer | uncommon | 1 | 5/14 | anchor | 31.72 | +19.0 ± 7.1 | +3.2 | 0.10 | 1.6667 | +1.0 | 1.71 |
| Bombardier Beetle | uncommon | 1 | 3/10 | armor, poisonBarbs | 27.05 | +22.0 ± 6.8 | +3.7 | 0.14 | 2.3333 | +1.0 | 1.71 |
| Secretary Bird Stomper | rare | 2 | 5/17 | encore | 35.4 | +16.0 ± 7.2 | +2.7 | 0.08 | 1.3333 | +1.0 | 1.59 |
| Testudo Tortoise | rare | 2 | 5/17 | armor, guardian | 39.78 | +12.0 ± 7.2 | +2.0 | 0.05 | 0.8333 | +0.8 | 1.33 |
| Old Sturgeon | uncommon | 1 | 4/12 | armor, overwhelm, tide | 30.61 | +18.5 ± 7.1 | +3.1 | 0.10 | 1.6667 | +0.8 | 1.34 |
| Mangrove Manatee | rare | 1 | 5/13 | guardian, regen, tide | 34.58 | +15.5 ± 7.2 | +2.6 | 0.07 | 1.1667 | +0.8 | 1.27 |
| Lion's Mane Jelly | uncommon | 1 | 3/11 | poisonBarbs, reach | 28.45 | +19.8 ± 6.8 | +3.3 | 0.12 | 2 | +0.8 | 1.34 |
| Cave Warlord | common | 4 | 7/25 | daunt, triggers | 60.62 | -4.0 ± 6.0 | -0.7 | -0.01 | -0.1667 | +0.6 | 1.15 |
| Shoal Shark | uncommon | 1 | 3/11 | overwhelm, speed, tide | 28.45 | +18.5 ± 7.4 | +3.1 | 0.11 | 1.8333 | +0.6 | 0.89 |
| Komodo Hatchling | superrare | 2 | 5/13 | pounce | 40.01 | +10.0 ± 6.7 | +1.7 | 0.04 | 0.6667 | +0.5 | 0.9 |
| Muskrat Lodgekeeper | uncommon | 1 | 4/11 | delivery, guardian, tide | 28.69 | +18.0 ± 6.9 | +3.0 | 0.10 | 1.6667 | +0.5 | 0.87 |
| Anaconda Coil | rare | 1 | 3/12 | regen, strangle | 28.22 | +17.5 ± 6.4 | +2.9 | 0.10 | 1.6667 | +0.4 | 0.68 |
| Greater Siren | rare | 1 | 3/12 | intimidate, regen, tide | 28.22 | +17.5 ± 6.6 | +2.9 | 0.10 | 1.6667 | +0.4 | 0.66 |
| Caustic Scorpion | uncommon | 1 | 4/12 | pounce, triggers | 28.45 | +17.0 ± 7.1 | +2.8 | 0.10 | 1.6667 | +0.3 | 0.51 |
| Kelpmask Sea Dragon | uncommon | 1 | 4/10 | evasive | 28.45 | +17.0 ± 6.8 | +2.8 | 0.10 | 1.6667 | +0.3 | 0.53 |
| Balloon Archer | uncommon | 1 | 2/8 | arrow, flying | 28.45 | +16.5 ± 6.8 | +2.8 | 0.10 | 1.6667 | +0.2 | 0.4 |
| Quillguard | rare | 1 | 3/15 | guardian, thorns | 28.92 | +16.0 ± 7.2 | +2.7 | 0.09 | 1.5 | +0.2 | 0.35 |
| Matamata | uncommon | 1 | 4/10 | armor, pounce | 27.05 | +17.0 ± 6.8 | +2.8 | 0.10 | 1.6667 | +0.1 | 0.26 |
| Boar Rampager | rare | 1 | 3/11 | overwhelm, sweep | 28.22 | +16.0 ± 6.4 | +2.7 | 0.09 | 1.5 | +0.1 | 0.22 |
| Cape Buffalo Bulwark | rare | 2 | 6/16 | triggers | 39.78 | +7.5 ± 6.9 | +1.3 | 0.03 | 0.5 | +0.1 | 0.1 |
| Scree Goat | uncommon | 1 | 4/13 | landslide | 30.32 | +13.5 ± 6.5 | +2.3 | 0.07 | 1.1667 | -0.1 | -0.09 |
| Amber Cicada | uncommon | 1 | 4/13 | sleepPowder | 32.48 | +12.0 ± 6.4 | +2.0 | 0.06 | 1 | -0.1 | -0.09 |
| Shoebill | rare | 1 | 4/13 | stunOnHit | 28.22 | +14.5 ± 6.1 | +2.4 | 0.09 | 1.5 | -0.1 | -0.25 |
| Fire Hawk | rare | 1 | 4/16 | slashBurn | 29.62 | +13.0 ± 6.7 | +2.2 | 0.07 | 1.1667 | -0.2 | -0.37 |
| Cottonmouth Matriarch | rare | 1 | 4/12 | triggers | 28.22 | +14.0 ± 6.2 | +2.3 | 0.08 | 1.3333 | -0.2 | -0.42 |
| Marshal Tuskwell | epic | 4 | 7/22 | inspiring | 52.86 | -3.5 ± 6.1 | -0.6 | -0.01 | -0.1667 | -0.2 | -0.44 |
| Pinecone Sapper | common | 0 | 0/17 | sturdy, triggers | 21.62 | +18.5 ± 6.8 | +3.1 | 0.14 | 2.3333 | -0.2 | -0.41 |
| Ribbonking Oarfish | rare | 2 | 5/17 | loneWolf | 42.64 | +3.5 ± 7.1 | +0.6 | 0.01 | 0.1667 | -0.3 | -0.45 |
| Spitting Cobra | rare | 1 | 4/13 | expose, snipe | 30.55 | +11.5 ± 6.8 | +1.9 | 0.06 | 1 | -0.4 | -0.6 |
| Sling-jaw Goblin Shark | rare | 2 | 6/19 | gash | 42.64 | +3.0 ± 7.2 | +0.5 | 0.01 | 0.1667 | -0.4 | -0.57 |
| Octopus Tactician | uncommon | 2 | 4/10 | octolash, tide | 31.14 | +11.0 ± 7.1 | +1.8 | 0.06 | 1 | -0.4 | -0.62 |
| Stag Beetle | rare | 1 | 3/11 | armor, sweep | 28.22 | +12.5 ± 5.7 | +2.1 | 0.07 | 1.1667 | -0.5 | -0.97 |
| Bumblebee Queen | epic | 2 | 4/14 | nursing, prepare | 38.61 | +5.0 ± 6.6 | +0.8 | 0.02 | 0.3333 | -0.5 | -0.89 |
| Timber Wolf Pack Leader | common | 1 | 3/11 | ambush, momentum | 24.77 | +14.5 ± 6.7 | +2.4 | 0.10 | 1.6667 | -0.5 | -0.93 |
| Alligator Gar | rare | 1 | 3/10 | bleed, tide | 28.22 | +12.0 ± 6.2 | +2.0 | 0.07 | 1.1667 | -0.5 | -1.05 |
| Tidefolk Harpooner | rare | 1 | 4/15 | pierce, reach, tide | 29.62 | +11.0 ± 7.2 | +1.8 | 0.06 | 1 | -0.5 | -0.9 |
| Ancient Sloth Titan | common | 3 | 8/28 | bulwark, slow | 62.78 | -12.5 ± 5.9 | -2.1 | -0.03 | -0.5 | -0.6 | -1.14 |
| Pika Hoarder | common | 0 | 2/4 | delivery | 14.56 | +21.0 ± 5.8 | +3.5 | 0.24 | 4 | -0.7 | -1.31 |
| Strangler Fig | rare | 1 | 3/8 | strangle, thorns | 29.39 | +10.5 ± 6.3 | +1.8 | 0.06 | 1 | -0.7 | -1.24 |
| Firetail Trickster | rare | 1 | 2/8 | evasive, pounce | 20.04 | +17.0 ± 6.4 | +2.8 | 0.14 | 2.3333 | -0.7 | -1.25 |
| Goliath Tentacle | epic | 2 | 5/15 | sweep, tide | 41.71 | +1.0 ± 6.5 | +0.2 | 0.00 | 0 | -0.8 | -1.43 |
| Kamchatka Bear | veryrare | 2 | 4/16 | pounce, triggers | 34 | +6.5 ± 6.7 | +1.1 | 0.03 | 0.5 | -0.8 | -1.39 |
| Gilded Roadwarden | common | 4 | 6/19 | pounce, sweep | 47.02 | -3.0 ± 6.2 | -0.5 | -0.01 | -0.1667 | -0.8 | -1.59 |
| Talus Pika | common | 0 | 1/4 | evasive, triggers | 17.83 | +17.5 ± 5.8 | +2.9 | 0.16 | 2.6667 | -0.9 | -1.72 |
| Corpse-flower Beetle | rare | 1 | 4/11 | carrion, triggers | 28.22 | +10.0 ± 6.2 | +1.7 | 0.06 | 1 | -0.9 | -1.67 |
| Cassowary | veryrare | 2 | 5/14 | pierce, pounce | 34.47 | +5.5 ± 6.3 | +0.9 | 0.03 | 0.5 | -0.9 | -1.67 |
| Iron Badger | epic | 1 | 0/41 | hoard | 44.86 | -2.0 ± 6.5 | -0.3 | -0.01 | -0.1667 | -0.9 | -1.66 |
| Stalactite Pill Bug | common | 2 | 5/18 | armor, guardian | 37.74 | +3.0 ± 7.1 | +0.5 | 0.01 | 0.1667 | -0.9 | -1.55 |
| Barnacle Bulwark | rare | 2 | 4/15 | armor, guardian | 33.24 | +6.0 ± 6.9 | +1.0 | 0.03 | 0.5 | -1.0 | -1.64 |
| Thunder Lizard | epic | 3 | 7/20 | electricity, overwhelm | 50 | -6.0 ± 6.8 | -1.0 | -0.02 | -0.3333 | -1.0 | -1.72 |
| Otter Shieldback | uncommon | 1 | 4/14 | - | 26.93 | +10.0 ± 6.1 | +1.7 | 0.06 | 1 | -1.0 | -2 |
| Nightshade Moth | common | 2 | 2/8 | backstab, flying, nocturnal, paralysisPowder | 24.6 | +11.5 ± 6.7 | +1.9 | 0.08 | 1.3333 | -1.1 | -1.85 |
| Moonlit Opah | rare | 2 | 5/18 | heat, tide | 37.68 | +2.0 ± 6.4 | +0.3 | 0.01 | 0.1667 | -1.1 | -2.03 |
| Glacier Wolf Pack | common | 2 | 3/11 | bleed, brittle | 28.39 | +8.0 ± 6.3 | +1.3 | 0.05 | 0.8333 | -1.2 | -2.25 |
| Ironclaw Fiddler | rare | 2 | 5/16 | crabClaws, intimidate, tide | 38.2 | +1.0 ± 6.7 | +0.2 | 0.00 | 0 | -1.2 | -2.12 |
| River Mink | uncommon | 1 | 3/11 | pierce, tide, triggers | 24.07 | +11.0 ± 7.2 | +1.8 | 0.08 | 1.3333 | -1.2 | -1.96 |
| Vampire Squid | rare | 2 | 4/14 | bleed | 33.24 | +4.5 ± 6.3 | +0.8 | 0.02 | 0.3333 | -1.2 | -2.28 |
| Abyss Lantern Squid | uncommon | 1 | 4/13 | shock, tide | 28.45 | +7.5 ± 6.4 | +1.3 | 0.04 | 0.6667 | -1.3 | -2.35 |
| Man o' War | rare | 1 | 4/10 | poisonBarbs, tide | 27.75 | +8.0 ± 6.1 | +1.3 | 0.05 | 0.8333 | -1.3 | -2.44 |
| Margay | rare | 2 | 5/13 | shadow | 33.24 | +4.0 ± 6.5 | +0.7 | 0.02 | 0.3333 | -1.3 | -2.34 |
| Rock Pool Starfish | common | 0 | 2/5 | diurnal, regen, tide | 17.65 | +15.0 ± 6.5 | +2.5 | 0.14 | 2.3333 | -1.3 | -2.34 |
| Cinder Hornet | common | 2 | 3/6 | daunt, flying, swarm | 24.6 | +10.0 ± 6.2 | +1.7 | 0.07 | 1.1667 | -1.3 | -2.46 |
| Great Horned Owl | common | 2 | 4/13 | backstab, flying, nocturnal, triggers | 38.67 | +0.0 ± 6.9 | +0.0 | 0.00 | 0 | -1.3 | -2.24 |
| Wild Yak | common | 3 | 6/24 | bulwark, daunt | 53.5 | -10.5 ± 6.0 | -1.8 | -0.03 | -0.5 | -1.3 | -2.62 |
| Rootworm Colony | common | 1 | 3/8 | poisonBarbs, triggers | 22.21 | +11.5 ± 5.9 | +1.9 | 0.09 | 1.5 | -1.3 | -2.64 |
| Land Tiller | common | 0 | 1/5 | forestry | 12.92 | +18.0 ± 5.9 | +3.0 | 0.23 | 3.8333 | -1.3 | -2.69 |
| Rivergate Tribune | heroic | 3 | 7/22 | armor | 48.3 | -7.0 ± 6.4 | -1.2 | -0.02 | -0.3333 | -1.4 | -2.48 |
| Ventplume Tube Worm | rare | 2 | 6/17 | dry | 42.41 | -3.0 ± 6.4 | -0.5 | -0.01 | -0.1667 | -1.4 | -2.56 |
| River Warden | rare | 2 | 4/14 | tide, wave | 29.56 | +6.0 ± 6.2 | +1.0 | 0.03 | 0.5 | -1.4 | -2.66 |
| Frillneck Duelist | rare | 2 | 3/10 | intimidate, speed | 30.26 | +5.5 ± 5.8 | +0.9 | 0.03 | 0.5 | -1.4 | -2.84 |
| Eyrie Warden | common | 3 | 4/13 | bulwark, flying, pounce | 41.82 | -3.0 ± 6.2 | -0.5 | -0.01 | -0.1667 | -1.5 | -2.75 |
| Berserker Boar | common | 2 | 4/10 | recoil, twinStrike | 28.39 | +6.5 ± 6.2 | +1.1 | 0.04 | 0.6667 | -1.5 | -2.74 |
| Swamp Alligator | common | 2 | 3/9 | armor, bleed, intimidate | 29.5 | +5.5 ± 6.5 | +0.9 | 0.03 | 0.5 | -1.5 | -2.66 |
| Anvilwhisker Otter | uncommon | 2 | 4/13 | triggers | 31.43 | +4.0 ± 6.2 | +0.7 | 0.02 | 0.3333 | -1.5 | -2.85 |
| Marula Elephant | uncommon | 2 | 4/15 | guardian, regen | 32.07 | +3.5 ± 6.7 | +0.6 | 0.02 | 0.3333 | -1.5 | -2.64 |
| Rabbit Kit | common | 0 | 2/4 | evasive | 12.92 | +17.0 ± 6.5 | +2.8 | 0.22 | 3.6667 | -1.5 | -2.72 |
| Boreal Elk | common | 2 | 3/11 | sturdy, sweep | 28.39 | +6.0 ± 6.5 | +1.0 | 0.04 | 0.6667 | -1.5 | -2.78 |
| Badger Sapper | common | 2 | 3/11 | puncture, siege | 35.34 | +1.0 ± 6.4 | +0.2 | 0.00 | 0 | -1.5 | -2.84 |
| Badger Trench Digger | common | 2 | 5/19 | guardian, lastStand | 37.44 | -0.5 ± 6.0 | -0.1 | 0.00 | 0 | -1.5 | -3.03 |
| Lodge Engineer | uncommon | 2 | 4/13 | delivery | 30.44 | +4.0 ± 6.4 | +0.7 | 0.02 | 0.3333 | -1.6 | -3 |
| Goliath Broodmother | legendary | 3 | 6/22 | inspiring | 49.29 | -9.5 ± 6.3 | -1.6 | -0.03 | -0.5 | -1.7 | -3.07 |
| Meerkat Wayfarer | common | 0 | 1/5 | inspiring, reach | 16.72 | +13.5 ± 5.8 | +2.3 | 0.13 | 2.1667 | -1.7 | -3.32 |
| Great Crested Grebe | common | 1 | 3/7 | evasive, tide | 19.87 | +11.0 ± 6.3 | +1.8 | 0.09 | 1.5 | -1.7 | -3.16 |
| Inland Taipan | rare | 2 | 4/10 | greaterPoison, poison | 33.24 | +1.5 ± 5.8 | +0.3 | 0.01 | 0.1667 | -1.7 | -3.47 |
| Quillback Elder | common | 2 | 4/11 | arrow, crack | 32.77 | +1.5 ± 6.3 | +0.3 | 0.01 | 0.1667 | -1.8 | -3.29 |
| Gaur | rare | 2 | 7/27 | recoil, triggers | 48.19 | -9.5 ± 6.7 | -1.6 | -0.03 | -0.5 | -1.8 | -3.1 |
| Fox Warchief | common | 2 | 3/11 | overwhelm, sweep | 27.87 | +4.5 ± 6.4 | +0.8 | 0.03 | 0.5 | -1.8 | -3.38 |
| Reefback Turtle | veryrare | 2 | 4/19 | guardian, shell | 34.41 | -0.5 ± 6.3 | -0.1 | 0.00 | 0 | -1.9 | -3.55 |
| Voltaic Eel | rare | 2 | 2/8 | electricity, speed, tide | 25.07 | +6.0 ± 5.8 | +1.0 | 0.04 | 0.6667 | -1.9 | -3.87 |
| Ironmaw Warwolf | epic | 3 | 6/15 | pack | 42.7 | -6.5 ± 6.1 | -1.1 | -0.03 | -0.5 | -1.9 | -3.74 |
| Fennec Fox | uncommon | 1 | 3/9 | dry, expose, trap | 24.07 | +6.5 ± 6.4 | +1.1 | 0.05 | 0.8333 | -1.9 | -3.6 |
| Komodo Warlord | common | 3 | 6/19 | gash, poison | 49.94 | -12.0 ± 6.0 | -2.0 | -0.04 | -0.6667 | -2.0 | -3.91 |
| Griffon Vulture | common | 2 | 4/15 | pounce, triggers | 32.31 | +0.5 ± 6.3 | +0.1 | 0.00 | 0 | -2.0 | -3.72 |
| Bloodscent Shark | uncommon | 2 | 5/14 | hemorrhage | 32.07 | +0.5 ± 6.6 | +0.1 | 0.00 | 0 | -2.0 | -3.59 |
| Frost Thistle Lynx | common | 2 | 3/9 | bleed, thorns | 28.39 | +3.0 ± 6.0 | +0.5 | 0.02 | 0.3333 | -2.0 | -3.95 |
| Grizzly Vanguard | common | 2 | 3/15 | guardian, twinStrike | 34.47 | -1.5 ± 6.4 | -0.3 | -0.01 | -0.1667 | -2.1 | -3.76 |
| Land Iguana | rare | 2 | 4/19 | dry, guardian | 37.21 | -3.5 ± 6.1 | -0.6 | -0.02 | -0.3333 | -2.1 | -3.98 |
| Cave Bear | common | 3 | 5/15 | mighty, siege | 36.86 | -3.5 ± 6.1 | -0.6 | -0.02 | -0.3333 | -2.1 | -4.06 |
| Crocodile Ambusher | common | 2 | 4/12 | bleed, strangle | 34.47 | -2.0 ± 6.1 | -0.3 | -0.01 | -0.1667 | -2.1 | -4.16 |
| Mantis Shrimp | rare | 2 | 4/12 | crabClaws, pierce, pounce | 28.86 | +2.0 ± 6.5 | +0.3 | 0.01 | 0.1667 | -2.1 | -3.87 |
| Acacia Giraffe | common | 2 | 4/11 | pounce, reach | 30.9 | +0.5 ± 6.1 | +0.1 | 0.00 | 0 | -2.1 | -4.12 |
| Trident Caiman | uncommon | 1 | 4/11 | pierce, reach | 27.05 | +3.0 ± 6.2 | +0.5 | 0.02 | 0.3333 | -2.2 | -4.14 |
| Coral Reef Shark | uncommon | 2 | 4/12 | overwhelm, pierce, tide | 27.69 | +2.5 ± 6.4 | +0.4 | 0.02 | 0.3333 | -2.2 | -4.01 |
| Riverworks Bastion | common | 2 | 0/40 | armor, guardian | 45.91 | -10.5 ± 6.4 | -1.8 | -0.04 | -0.6667 | -2.2 | -4.06 |
| Bog Behemoth | common | 3 | 5/22 | guardian, taunt, triggers | 44.1 | -9.3 ± 5.7 | -1.5 | -0.03 | -0.5 | -2.2 | -4.59 |
| Reef Shark | common | 2 | 5/14 | bleed, pierce, tide | 35.87 | -3.5 ± 6.6 | -0.6 | -0.02 | -0.3333 | -2.2 | -3.99 |
| Rodent King | uncommon | 2 | 3/15 | forestry, guardian | 29.5 | +1.0 ± 6.7 | +0.2 | 0.01 | 0.1667 | -2.2 | -3.94 |
| Sand Widow | common | 2 | 4/10 | poison, trap | 30.9 | +0.0 ± 6.1 | +0.0 | 0.00 | 0 | -2.2 | -4.33 |
| Sea Turtle Elder | common | 2 | 4/11 | armor, inspiring, tide | 32.83 | -1.5 ± 6.3 | -0.3 | -0.01 | -0.1667 | -2.3 | -4.21 |
| Fungal Colossus | uncommon | 2 | 3/14 | bloomCopy, guardian | 35.63 | -3.5 ± 6.1 | -0.6 | -0.02 | -0.3333 | -2.3 | -4.35 |
| War Elephant | superrare | 3 | 0/41 | arrow | 51.16 | -14.5 ± 5.8 | -2.4 | -0.05 | -0.8333 | -2.3 | -4.6 |
| Eagle Sharpshooter | common | 2 | 2/6 | arrow, flying | 24.66 | +4.0 ± 6.0 | +0.7 | 0.03 | 0.5 | -2.3 | -4.46 |
| Constrictor Coil | common | 2 | 4/11 | strangle | 29.5 | +0.5 ± 5.8 | +0.1 | 0.00 | 0 | -2.3 | -4.69 |
| Orca Vanguard | common | 3 | 5/17 | pack, tide, wave | 44.39 | -10.0 ± 6.4 | -1.7 | -0.04 | -0.6667 | -2.3 | -4.28 |
| Tundra Musk Ox | common | 2 | 4/14 | guardian, harden, thorns | 32.77 | -2.0 ± 6.4 | -0.3 | -0.01 | -0.1667 | -2.3 | -4.32 |
| Hammerhead Shark | common | 2 | 4/12 | overwhelm, pounce, tide | 30.9 | -1.0 ± 6.2 | -0.2 | -0.01 | -0.1667 | -2.4 | -4.54 |
| Old-Growth Tortoise | common | 1 | 3/11 | slow, tide, triggers | 31.72 | -2.0 ± 5.9 | -0.3 | -0.01 | -0.1667 | -2.5 | -4.92 |
| Silverback Brawler | common | 2 | 4/16 | guardian, sweep | 35.87 | -5.0 ± 6.5 | -0.8 | -0.02 | -0.3333 | -2.5 | -4.5 |
| Elder Willow | common | 3 | 0/42 | forestry | 48.59 | -14.0 ± 5.9 | -2.3 | -0.05 | -0.8333 | -2.5 | -4.94 |
| Dhole Matriarch | veryrare | 2 | 5/18 | guardian, packLeader | 34.41 | -4.0 ± 6.4 | -0.7 | -0.02 | -0.3333 | -2.5 | -4.61 |
| Warhorse Charger | common | 2 | 4/13 | pounce | 27.87 | +0.5 ± 6.1 | +0.1 | 0.00 | 0 | -2.5 | -4.81 |
| Barkplate Beetle | uncommon | 2 | 4/13 | armor, recoil, thorns | 30.67 | -1.5 ± 6.6 | -0.3 | -0.01 | -0.1667 | -2.5 | -4.48 |
| Black Caiman | common | 1 | 3/11 | guardian, strangle | 25.88 | +1.5 ± 5.6 | +0.3 | 0.01 | 0.1667 | -2.6 | -5.35 |
| Buck Brawler | common | 2 | 4/15 | overwhelm | 27.87 | -0.5 ± 6.3 | -0.1 | 0.00 | 0 | -2.7 | -4.99 |
| Vampire Roost | common | 2 | 0/30 | nocturnal, onDeathSpawn | 40.3 | -9.5 ± 6.2 | -1.6 | -0.04 | -0.6667 | -2.7 | -5.18 |
| Humpback Elder | common | 3 | 4/16 | inspiring, tide, wave | 39.95 | -9.5 ± 6.2 | -1.6 | -0.04 | -0.6667 | -2.8 | -5.25 |
| Otter Riverguard | common | 2 | 3/8 | armor | 23.49 | +2.0 ± 6.4 | +0.3 | 0.01 | 0.1667 | -2.8 | -5.11 |
| Cape Buffalo | common | 3 | 5/19 | exploit | 36.86 | -7.5 ± 6.0 | -1.3 | -0.03 | -0.5 | -2.8 | -5.42 |
| Glacier Yak | common | 3 | 4/16 | triggers | 32.48 | -4.5 ± 5.9 | -0.8 | -0.02 | -0.3333 | -2.8 | -5.54 |
| Honey Fungus | rare | 2 | 2/5 | bloomCopy, sleepPowder | 25.82 | +0.0 ± 5.7 | +0.0 | 0.00 | 0 | -2.8 | -5.82 |
| Gaboon Viper | common | 3 | 6/19 | immunity | 38.79 | -9.5 ± 6.2 | -1.6 | -0.04 | -0.6667 | -2.9 | -5.5 |
| Dromedary | uncommon | 1 | 3/12 | dry, guardian, triggers | 28.45 | -2.3 ± 6.4 | -0.4 | -0.01 | -0.1667 | -2.9 | -5.34 |
| Elderhorn Monarch | common | 3 | 5/21 | guardian, sweep | 42.46 | -12.5 ± 5.9 | -2.1 | -0.05 | -0.8333 | -2.9 | -5.9 |
| Meadow Rabbit | starter | 0 | 1/5 | - | 12.34 | +8.5 ± 5.4 | +1.4 | 0.11 | 1.8333 | -3.0 | -6.57 |
| Grey Seal Bull | uncommon | 1 | 3/12 | guardian, regen, tide | 25.65 | -1.0 ± 6.1 | -0.2 | -0.01 | -0.1667 | -3.0 | -5.86 |
| Clinging Leech | uncommon | 1 | 3/12 | parasite, thanatosis | 22.67 | +1.0 ± 5.7 | +0.2 | 0.01 | 0.1667 | -3.0 | -6.23 |
| Giant Pacific Octopus | common | 3 | 4/15 | fork, guardian | 34.99 | -8.0 ± 6.0 | -1.3 | -0.04 | -0.6667 | -3.1 | -6.08 |
| Blowfly Maggots | common | 3 | 5/15 | parasite, triggers | 33.59 | -12.5 ± 5.5 | -2.1 | -0.06 | -1 | -4.0 | -8.48 |
| Irradiated Glow Wyrm | rare | 1 | 4/16 | irradiated | 29.62 | -12.5 ± 5.5 | -2.1 | -0.07 | -1.1667 | -4.5 | -9.46 |
