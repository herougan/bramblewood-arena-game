# Card value per budget point (global-b15, 2026-12-04)

Package TOOLS1 (T1). `node tools/bench/bench.js contrib --all --games 200` (tools/bench/bench.js contrib 1.0.0 (2026-10-28, TOOLS1)); game fingerprint `ab8ee98b62dd`.

## How it is measured

- 200 fights a card. Fight i: an opponent deck and a rest of 14 cards, both random and legal from the 887-card pool, and one of 418 fields. The slot (6 copies) completes the rest into 20 cards: once with the card, once with 6 Blanks (0/1, 0 Lumber, no skill). Same fights, same engine seeds, the same deck order: a paired difference.
- Level 10, both brambles a plain 30 Health, the Smart CPU on both sides, seats swapped every other fight (BAL6's fair mirror).
- **Contribution**: win-rate points the copies add over Blanks. **Per copy**: / 6. **Value per budget point**: per copy / N (N at the level played, `bramblewood-budget.js`), in hundredths of a point. **Index**: value per budget point / the median (1.00 = a typical card).
- **Fair line**: per copy = +7.1 + -0.100 x N points, fitted over these cards. **vs fair line**: a card's per-copy contribution minus the line at its N; z = that over its standard error. Positive: stronger than its budget buys; negative: weaker.
- Median 95% interval of a contribution: ±7.0 points. Random decks: a card that needs partners reads low.

## Most value per budget point (above the fair line)

| Card | Rarity | Lumber | A/H | Skills | N | Contribution (95%) | Per copy | Value / budget pt | Index | vs fair line | z |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Crimson Wing Duelmaster | epic | 1 | 4/12 | flying, pierce, twinStrike | 49.37 | +54.0 ± 7.1 | +9.0 | 0.18 | 3 | +6.9 | 11.48 |
| Sperm Whale Elder | epic | 1 | 6/18 | huge, tsunami | 55.77 | +48.5 ± 7.5 | +8.1 | 0.14 | 2.3333 | +6.6 | 10.38 |
| Ice Fish | epic | 1 | 6/18 | absoluteZero | 52.76 | +49.0 ± 7.2 | +8.2 | 0.15 | 2.5 | +6.4 | 10.43 |
| Gold-throated Acolyte | uncommon | 0 | 3/12 | ambush, evasive, flying | 42.29 | +53.0 ± 6.9 | +8.8 | 0.21 | 3.5 | +6.0 | 10.17 |
| Prefect of Rivergate | superrare | 1 | 5/14 | armor, liege | 47.64 | +46.0 ± 7.3 | +7.7 | 0.16 | 2.6667 | +5.4 | 8.63 |
| Ford Giant Salamander | veryrare | 1 | 5/20 | regen, tide | 51.78 | +41.5 ± 7.4 | +6.9 | 0.13 | 2.1667 | +5.1 | 8.04 |
| Pangolin Roller | rare | 1 | 4/15 | sturdy | 41.91 | +46.0 ± 7.3 | +7.7 | 0.18 | 3 | +4.8 | 7.7 |
| Ür-Elk | veryrare | 1 | 5/17 | overwhelm, sturdy | 50.05 | +41.0 ± 7.3 | +6.8 | 0.14 | 2.3333 | +4.8 | 7.75 |
| Gilded Swan Knight | superrare | 1 | 5/15 | inspiring | 50.88 | +39.5 ± 7.3 | +6.6 | 0.13 | 2.1667 | +4.6 | 7.41 |
| Pressure Blobfish | common | 0 | 4/12 | slow, sturdy | 37.77 | +46.0 ± 7.2 | +7.7 | 0.20 | 3.3333 | +4.4 | 7.18 |
| Bee Drone | uncommon | 0 | 1/4 | flying, triggers | 19.08 | +55.0 ± 6.9 | +9.2 | 0.48 | 8 | +4.0 | 6.8 |
| Sunspire Choirmother | veryrare | 1 | 3/9 | diurnal, esprit, flying | 42.74 | +40.5 ± 7.5 | +6.8 | 0.16 | 2.6667 | +4.0 | 6.24 |
| Ibex Rockcaller | veryrare | 1 | 4/13 | daunt, sturdy | 44.25 | +38.5 ± 7.2 | +6.4 | 0.15 | 2.5 | +3.8 | 6.21 |
| Glass Octopus | rare | 1 | 4/10 | stealth | 39.12 | +41.0 ± 7.6 | +6.8 | 0.17 | 2.8333 | +3.7 | 5.68 |
| Snow Owl Sentinel | superrare | 1 | 4/10 | expose, flying, nocturnal | 38.9 | +40.5 ± 7.2 | +6.8 | 0.17 | 2.8333 | +3.6 | 5.82 |
| Beetle Battering-Ram | veryrare | 1 | 4/14 | nocturnal, puncture | 49.07 | +34.0 ± 7.3 | +5.7 | 0.12 | 2 | +3.5 | 5.71 |
| Hercules Beetle | rare | 1 | 4/11 | armor, pounce | 40.63 | +37.0 ± 7.3 | +6.2 | 0.15 | 2.5 | +3.2 | 5.16 |
| Optio of the Ford | veryrare | 1 | 4/12 | armor, guardian | 37.09 | +39.0 ± 7.1 | +6.5 | 0.18 | 3 | +3.1 | 5.25 |
| Guano Beetle | common | 0 | 3/9 | carrion, forestry | 32.12 | +42.0 ± 7.1 | +7.0 | 0.22 | 3.6667 | +3.1 | 5.19 |
| Ghost Crayfish | uncommon | 1 | 4/12 | armor, regen | 43.34 | +34.5 ± 7.3 | +5.8 | 0.13 | 2.1667 | +3.0 | 4.89 |

## Least value per budget point (below the fair line)

| Card | Rarity | Lumber | A/H | Skills | N | Contribution (95%) | Per copy | Value / budget pt | Index | vs fair line | z |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Irradiated Glow Wyrm | rare | 1 | 4/16 | irradiated | 39.12 | -7.0 ± 6.6 | -1.2 | -0.03 | -0.5 | -4.3 | -7.71 |
| Blowfly Maggots | common | 3 | 5/15 | parasite, triggers | 44.25 | -8.5 ± 7.2 | -1.4 | -0.03 | -0.5 | -4.0 | -6.62 |
| Clinging Leech | uncommon | 1 | 3/12 | parasite, thanatosis | 30.16 | +3.5 ± 6.4 | +0.6 | 0.02 | 0.3333 | -3.5 | -6.35 |
| Fennec Fox | uncommon | 1 | 3/9 | dry, expose, trap | 31.97 | +2.5 ± 6.9 | +0.4 | 0.01 | 0.1667 | -3.5 | -5.91 |
| Honey Fungus | rare | 2 | 2/5 | bloomCopy, sleepPowder | 34.23 | +2.5 ± 6.3 | +0.4 | 0.01 | 0.1667 | -3.2 | -6.04 |
| Gaboon Viper | common | 3 | 6/19 | immunity | 50.95 | -7.5 ± 6.9 | -1.3 | -0.02 | -0.3333 | -3.2 | -5.42 |
| Elderhorn Monarch | common | 3 | 5/21 | guardian, sweep | 55.7 | -10.0 ± 6.8 | -1.7 | -0.03 | -0.5 | -3.1 | -5.45 |
| Giant Pacific Octopus | common | 3 | 4/15 | fork, guardian | 46.05 | -4.0 ± 6.8 | -0.7 | -0.01 | -0.1667 | -3.1 | -5.41 |
| Eagle Sharpshooter | common | 2 | 2/6 | arrow, flying | 32.72 | +4.0 ± 6.4 | +0.7 | 0.02 | 0.3333 | -3.1 | -5.78 |
| Elder Willow | common | 3 | 0/42 | forestry | 63.61 | -14.0 ± 6.8 | -2.3 | -0.04 | -0.6667 | -3.0 | -5.19 |
| Meerkat Wayfarer | common | 0 | 1/5 | inspiring, reach | 22.47 | +11.0 ± 6.0 | +1.8 | 0.08 | 1.3333 | -3.0 | -5.86 |
| Humpback Elder | common | 3 | 4/16 | inspiring, tide, wave | 52.46 | -7.0 ± 7.0 | -1.2 | -0.02 | -0.3333 | -3.0 | -4.98 |
| Cape Buffalo | common | 3 | 5/19 | exploit | 48.46 | -4.5 ± 7.3 | -0.8 | -0.02 | -0.3333 | -3.0 | -4.8 |
| Otter Riverguard | common | 2 | 3/8 | armor | 31.21 | +6.0 ± 6.5 | +1.0 | 0.03 | 0.5 | -2.9 | -5.35 |
| Cave Bear | common | 3 | 5/15 | mighty, siege | 48.46 | -4.0 ± 7.2 | -0.7 | -0.01 | -0.1667 | -2.9 | -4.71 |
| Black Caiman | common | 1 | 3/11 | guardian, strangle | 34.3 | +4.5 ± 6.6 | +0.8 | 0.02 | 0.3333 | -2.9 | -5.16 |
| Riverworks Bastion | common | 2 | 0/40 | armor, guardian | 60.14 | -10.5 ± 6.7 | -1.8 | -0.03 | -0.5 | -2.8 | -4.86 |
| War Elephant | superrare | 3 | 0/41 | arrow | 66.92 | -14.5 ± 7.0 | -2.4 | -0.04 | -0.6667 | -2.8 | -4.64 |
| Bog Behemoth | common | 3 | 5/22 | guardian, taunt, triggers | 57.81 | -9.0 ± 7.0 | -1.5 | -0.03 | -0.5 | -2.8 | -4.65 |
| Dromedary | uncommon | 1 | 3/12 | dry, guardian, triggers | 37.62 | +3.5 ± 6.6 | +0.6 | 0.02 | 0.3333 | -2.7 | -4.87 |

## Every card

Sorted by distance from the fair line.

| Card | Rarity | Lumber | A/H | Skills | N | Contribution (95%) | Per copy | Value / budget pt | Index | vs fair line | z |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Crimson Wing Duelmaster | epic | 1 | 4/12 | flying, pierce, twinStrike | 49.37 | +54.0 ± 7.1 | +9.0 | 0.18 | 3 | +6.9 | 11.48 |
| Sperm Whale Elder | epic | 1 | 6/18 | huge, tsunami | 55.77 | +48.5 ± 7.5 | +8.1 | 0.14 | 2.3333 | +6.6 | 10.38 |
| Ice Fish | epic | 1 | 6/18 | absoluteZero | 52.76 | +49.0 ± 7.2 | +8.2 | 0.15 | 2.5 | +6.4 | 10.43 |
| Gold-throated Acolyte | uncommon | 0 | 3/12 | ambush, evasive, flying | 42.29 | +53.0 ± 6.9 | +8.8 | 0.21 | 3.5 | +6.0 | 10.17 |
| Prefect of Rivergate | superrare | 1 | 5/14 | armor, liege | 47.64 | +46.0 ± 7.3 | +7.7 | 0.16 | 2.6667 | +5.4 | 8.63 |
| Ford Giant Salamander | veryrare | 1 | 5/20 | regen, tide | 51.78 | +41.5 ± 7.4 | +6.9 | 0.13 | 2.1667 | +5.1 | 8.04 |
| Pangolin Roller | rare | 1 | 4/15 | sturdy | 41.91 | +46.0 ± 7.3 | +7.7 | 0.18 | 3 | +4.8 | 7.7 |
| Ür-Elk | veryrare | 1 | 5/17 | overwhelm, sturdy | 50.05 | +41.0 ± 7.3 | +6.8 | 0.14 | 2.3333 | +4.8 | 7.75 |
| Gilded Swan Knight | superrare | 1 | 5/15 | inspiring | 50.88 | +39.5 ± 7.3 | +6.6 | 0.13 | 2.1667 | +4.6 | 7.41 |
| Pressure Blobfish | common | 0 | 4/12 | slow, sturdy | 37.77 | +46.0 ± 7.2 | +7.7 | 0.20 | 3.3333 | +4.4 | 7.18 |
| Bee Drone | uncommon | 0 | 1/4 | flying, triggers | 19.08 | +55.0 ± 6.9 | +9.2 | 0.48 | 8 | +4.0 | 6.8 |
| Sunspire Choirmother | veryrare | 1 | 3/9 | diurnal, esprit, flying | 42.74 | +40.5 ± 7.5 | +6.8 | 0.16 | 2.6667 | +4.0 | 6.24 |
| Ibex Rockcaller | veryrare | 1 | 4/13 | daunt, sturdy | 44.25 | +38.5 ± 7.2 | +6.4 | 0.15 | 2.5 | +3.8 | 6.21 |
| Glass Octopus | rare | 1 | 4/10 | stealth | 39.12 | +41.0 ± 7.6 | +6.8 | 0.17 | 2.8333 | +3.7 | 5.68 |
| Snow Owl Sentinel | superrare | 1 | 4/10 | expose, flying, nocturnal | 38.9 | +40.5 ± 7.2 | +6.8 | 0.17 | 2.8333 | +3.6 | 5.82 |
| Beetle Battering-Ram | veryrare | 1 | 4/14 | nocturnal, puncture | 49.07 | +34.0 ± 7.3 | +5.7 | 0.12 | 2 | +3.5 | 5.71 |
| Hercules Beetle | rare | 1 | 4/11 | armor, pounce | 40.63 | +37.0 ± 7.3 | +6.2 | 0.15 | 2.5 | +3.2 | 5.16 |
| Optio of the Ford | veryrare | 1 | 4/12 | armor, guardian | 37.09 | +39.0 ± 7.1 | +6.5 | 0.18 | 3 | +3.1 | 5.25 |
| Guano Beetle | common | 0 | 3/9 | carrion, forestry | 32.12 | +42.0 ± 7.1 | +7.0 | 0.22 | 3.6667 | +3.1 | 5.19 |
| Ghost Crayfish | uncommon | 1 | 4/12 | armor, regen | 43.34 | +34.5 ± 7.3 | +5.8 | 0.13 | 2.1667 | +3.0 | 4.89 |
| Arc Bat | rare | 1 | 3/8 | electricity, enfeeble, flying, nocturnal | 41.53 | +35.5 ± 7.2 | +5.9 | 0.14 | 2.3333 | +3.0 | 4.92 |
| Giant Cave Huntsman | rare | 1 | 4/12 | pounce, speed | 45.15 | +33.3 ± 7.3 | +5.5 | 0.12 | 2 | +3.0 | 4.84 |
| Meerkat Burrower | common | 1 | 4/15 | keenSense | 38.9 | +37.0 ± 7.5 | +6.2 | 0.16 | 2.6667 | +3.0 | 4.69 |
| Pearl Mussel Anchorer | uncommon | 1 | 5/14 | anchor | 41.84 | +35.0 ± 7.6 | +5.8 | 0.14 | 2.3333 | +3.0 | 4.59 |
| Geode Scorpion | rare | 1 | 5/15 | crystallise | 44.85 | +33.0 ± 7.4 | +5.5 | 0.12 | 2 | +2.9 | 4.68 |
| Ironback Gorilla | rare | 1 | 5/17 | intimidate, triggers | 52.68 | +28.0 ± 7.4 | +4.7 | 0.09 | 1.5 | +2.9 | 4.61 |
| Greenland Shark | rare | 1 | 4/16 | carrion, sturdy, tide | 48.54 | +30.5 ± 7.4 | +5.1 | 0.10 | 1.6667 | +2.9 | 4.6 |
| Stripeleg Okapi | uncommon | 1 | 4/16 | confuse, keenSense | 43.34 | +33.0 ± 7.2 | +5.5 | 0.13 | 2.1667 | +2.8 | 4.52 |
| Mossback Kakapo | rare | 1 | 4/15 | nocturnal, triggers | 44.85 | +32.0 ± 7.4 | +5.3 | 0.12 | 2 | +2.8 | 4.36 |
| Strangler Fig Sapling | uncommon | 1 | 4/15 | strangle, triggers | 41.84 | +33.5 ± 7.5 | +5.6 | 0.13 | 2.1667 | +2.7 | 4.23 |
| Lone Grey Wolf | veryrare | 1 | 4/11 | loneWolf | 43.34 | +32.5 ± 7.6 | +5.4 | 0.12 | 2 | +2.7 | 4.18 |
| Honeyjoe Brewer | uncommon | 0 | 2/4 | flying, kinship | 20.89 | +45.5 ± 6.9 | +7.6 | 0.36 | 6 | +2.6 | 4.4 |
| Walrus Icebreaker | veryrare | 1 | 5/14 | pulverise | 43.34 | +31.5 ± 7.4 | +5.3 | 0.12 | 2 | +2.5 | 4.01 |
| Dust-devil Kestrel | veryrare | 1 | 4/12 | expose, flying, pounce | 42.44 | +32.0 ± 7.3 | +5.3 | 0.13 | 2.1667 | +2.5 | 4.05 |
| Snail Mail | uncommon | 0 | 0/18 | triggers | 33.55 | +37.0 ± 7.8 | +6.2 | 0.18 | 3 | +2.5 | 3.72 |
| Leopard Seal | rare | 1 | 5/14 | hunter | 41.53 | +31.5 ± 7.4 | +5.3 | 0.13 | 2.1667 | +2.4 | 3.72 |
| Bobbit Worm | uncommon | 1 | 5/13 | ambush, gash | 43.34 | +30.0 ± 7.6 | +5.0 | 0.12 | 2 | +2.3 | 3.53 |
| Nightgrazer Tapir | uncommon | 1 | 5/16 | guardian, triggers | 43.34 | +30.0 ± 7.1 | +5.0 | 0.12 | 2 | +2.3 | 3.79 |
| Quicksand Queen | veryrare | 1 | 4/15 | strangle, trap | 42.74 | +30.0 ± 7.3 | +5.0 | 0.12 | 2 | +2.2 | 3.55 |
| Obsidian Scorpion | rare | 1 | 3/9 | armor, poison | 35.88 | +34.0 ± 7.3 | +5.7 | 0.16 | 2.6667 | +2.2 | 3.56 |
| Blue-ringed Octopus | rare | 1 | 3/8 | octolash, poison | 40.03 | +31.5 ± 7.3 | +5.3 | 0.13 | 2.1667 | +2.2 | 3.53 |
| Snowshoe Hare | common | 0 | 2/8 | evasive, offspring | 23.91 | +41.0 ± 7.0 | +6.8 | 0.29 | 4.8333 | +2.1 | 3.62 |
| Archerfish | uncommon | 1 | 3/11 | arrow, dogfighter | 34.38 | +34.5 ± 7.6 | +5.8 | 0.17 | 2.8333 | +2.1 | 3.3 |
| Giant Clam | common | 1 | 3/11 | armor, delivery, tide | 36.11 | +33.0 ± 7.1 | +5.5 | 0.15 | 2.5 | +2.1 | 3.4 |
| Polar Bear | veryrare | 1 | 4/16 | ambush, offspring | 43.34 | +28.5 ± 7.5 | +4.8 | 0.11 | 1.8333 | +2.0 | 3.17 |
| Barrel Cactus | rare | 1 | 3/12 | thorns, triggers | 41.23 | +29.5 ± 7.2 | +4.9 | 0.12 | 2 | +2.0 | 3.25 |
| Marching Elephant | rare | 1 | 5/15 | armor | 45.53 | +26.5 ± 7.3 | +4.4 | 0.10 | 1.6667 | +1.9 | 3.1 |
| Nutria Reedcutter | common | 0 | 3/8 | forestry, plunder | 30.23 | +35.0 ± 7.2 | +5.8 | 0.19 | 3.1667 | +1.8 | 2.93 |
| Secretary Bird Stomper | rare | 2 | 5/17 | encore | 46.58 | +25.0 ± 7.1 | +4.2 | 0.09 | 1.5 | +1.8 | 2.95 |
| Talus Pika | common | 0 | 1/4 | evasive, triggers | 23.91 | +38.5 ± 7.2 | +6.4 | 0.27 | 4.5 | +1.7 | 2.85 |
| Saddle Tapir | uncommon | 1 | 4/14 | tide, triggers | 43.34 | +26.5 ± 7.4 | +4.4 | 0.10 | 1.6667 | +1.7 | 2.7 |
| Swordfish Spearman | rare | 1 | 4/13 | trident | 39.12 | +28.5 ± 7.3 | +4.8 | 0.12 | 2 | +1.6 | 2.59 |
| Fire Hawk | rare | 1 | 4/16 | slashBurn | 39.12 | +28.5 ± 7.3 | +4.8 | 0.12 | 2 | +1.6 | 2.59 |
| Bar-headed Goose Leader | uncommon | 1 | 3/7 | flying, triggers | 34.38 | +31.0 ± 7.1 | +5.2 | 0.15 | 2.5 | +1.5 | 2.54 |
| Whale Shark | rare | 1 | 4/13 | armor, daunt, tide | 45.53 | +24.0 ± 7.4 | +4.0 | 0.09 | 1.5 | +1.5 | 2.39 |
| Owl Sentinel | common | 1 | 3/11 | expose, flying, keenSense, nocturnal | 38.52 | +28.0 ± 7.6 | +4.7 | 0.12 | 2 | +1.5 | 2.25 |
| Beluga | rare | 1 | 4/12 | inspiring, tide | 41.53 | +26.0 ± 7.1 | +4.3 | 0.10 | 1.6667 | +1.4 | 2.36 |
| Scree Goat | uncommon | 1 | 4/13 | landslide | 40.03 | +26.0 ± 7.1 | +4.3 | 0.11 | 1.8333 | +1.3 | 2.1 |
| Muskrat Lodgekeeper | uncommon | 1 | 4/11 | delivery, guardian, tide | 37.92 | +27.0 ± 7.3 | +4.5 | 0.12 | 2 | +1.2 | 1.98 |
| Marshal of Rivergate | epic | 2 | 5/17 | sweep | 54.04 | +17.0 ± 6.8 | +2.8 | 0.05 | 0.8333 | +1.2 | 2.05 |
| Millipede Hauler | uncommon | 1 | 3/12 | onDeathSpawn | 36.41 | +26.5 ± 7.4 | +4.4 | 0.12 | 2 | +1.0 | 1.59 |
| The Magnate Duck | epic | 4 | 9/27 | triggers | 81.76 | -1.0 ± 6.8 | -0.2 | 0.00 | 0 | +1.0 | 1.69 |
| Kelpmask Sea Dragon | uncommon | 1 | 4/10 | evasive | 37.62 | +25.5 ± 7.6 | +4.3 | 0.11 | 1.8333 | +0.9 | 1.47 |
| Shoebill | rare | 1 | 4/13 | stunOnHit | 37.32 | +25.5 ± 7.5 | +4.3 | 0.11 | 1.8333 | +0.9 | 1.45 |
| Fathom Leviathan | legendary | 4 | 7/25 | tide, tsunami | 77.54 | +1.0 ± 6.7 | +0.2 | 0.00 | 0 | +0.9 | 1.59 |
| Shoal Shark | uncommon | 1 | 3/11 | overwhelm, speed, tide | 37.62 | +25.0 ± 7.6 | +4.2 | 0.11 | 1.8333 | +0.9 | 1.35 |
| Truce Heron | rare | 1 | 3/15 | flying, guardian | 39.42 | +23.5 ± 7.2 | +3.9 | 0.10 | 1.6667 | +0.8 | 1.3 |
| Cone-cutter Squirrel | common | 0 | 3/8 | triggers | 28.8 | +29.5 ± 7.2 | +4.9 | 0.17 | 2.8333 | +0.7 | 1.19 |
| Caustic Scorpion | uncommon | 1 | 4/12 | pounce, triggers | 37.62 | +24.0 ± 7.3 | +4.0 | 0.11 | 1.8333 | +0.7 | 1.14 |
| Echidna Quillshot | superrare | 1 | 4/10 | volley | 44.25 | +20.0 ± 6.9 | +3.3 | 0.08 | 1.3333 | +0.7 | 1.19 |
| Spectral Tarsier | common | 0 | 3/10 | ambush, backstab, nocturnal, sunshy | 27.22 | +30.3 ± 7.3 | +5.0 | 0.19 | 3.1667 | +0.7 | 1.1 |
| Cave Warlord | common | 4 | 7/25 | daunt, triggers | 79.13 | -1.5 ± 6.7 | -0.3 | 0.00 | 0 | +0.6 | 1.12 |
| Yeti Snarer | rare | 1 | 3/9 | bola, pounce | 41.53 | +21.0 ± 7.2 | +3.5 | 0.08 | 1.3333 | +0.6 | 0.98 |
| Siege Rhino | veryrare | 1 | 5/16 | pounce, siege | 47.03 | +17.0 ± 7.1 | +2.8 | 0.06 | 1 | +0.5 | 0.8 |
| Gloomcanopy Harpy | epic | 2 | 5/15 | exploit, flying, pounce | 54.04 | +12.5 ± 6.7 | +2.1 | 0.04 | 0.6667 | +0.4 | 0.78 |
| Quillguard | rare | 1 | 3/15 | guardian, thorns | 38.22 | +22.0 ± 7.4 | +3.7 | 0.10 | 1.6667 | +0.4 | 0.69 |
| Mangrove Manatee | rare | 1 | 5/13 | guardian, regen, tide | 45.53 | +17.5 ± 7.1 | +2.9 | 0.06 | 1 | +0.4 | 0.69 |
| Bumblebee Queen | epic | 2 | 4/14 | nursing, prepare | 50.72 | +14.0 ± 6.5 | +2.3 | 0.05 | 0.8333 | +0.4 | 0.63 |
| Testudo Tortoise | rare | 2 | 5/17 | armor, guardian | 52.23 | +13.0 ± 7.1 | +2.2 | 0.04 | 0.6667 | +0.3 | 0.56 |
| Spitting Cobra | rare | 1 | 4/13 | expose, snipe | 40.33 | +20.0 ± 7.3 | +3.3 | 0.08 | 1.3333 | +0.3 | 0.48 |
| Komodo Hatchling | superrare | 2 | 5/13 | pounce | 52.53 | +12.5 ± 6.4 | +2.1 | 0.04 | 0.6667 | +0.3 | 0.52 |
| Abyss Lantern Squid | uncommon | 1 | 4/13 | shock, tide | 37.62 | +21.5 ± 7.1 | +3.6 | 0.10 | 1.6667 | +0.3 | 0.47 |
| Balloon Archer | uncommon | 1 | 2/8 | arrow, flying | 37.62 | +21.0 ± 6.4 | +3.5 | 0.09 | 1.5 | +0.2 | 0.36 |
| Amber Cicada | uncommon | 1 | 4/13 | sleepPowder | 42.81 | +17.5 ± 6.9 | +2.9 | 0.07 | 1.1667 | +0.1 | 0.24 |
| Corpse-flower Beetle | rare | 1 | 4/11 | carrion, triggers | 37.32 | +20.8 ± 7.4 | +3.5 | 0.09 | 1.5 | +0.1 | 0.21 |
| Nautiloid | rare | 1 | 4/11 | armor, pierce | 39.12 | +19.5 ± 7.3 | +3.3 | 0.08 | 1.3333 | +0.1 | 0.16 |
| Chamois Leaper | uncommon | 1 | 3/11 | anchor, pounce | 35.58 | +21.5 ± 6.9 | +3.6 | 0.10 | 1.6667 | +0.1 | 0.14 |
| Strangler Fig | rare | 1 | 3/8 | strangle, thorns | 38.82 | +19.5 ± 6.9 | +3.3 | 0.08 | 1.3333 | +0.1 | 0.12 |
| Otter Shieldback | uncommon | 1 | 4/14 | - | 35.7 | +20.5 ± 7.4 | +3.4 | 0.10 | 1.6667 | -0.1 | -0.11 |
| Goliath Tentacle | epic | 2 | 5/15 | sweep, tide | 54.72 | +9.0 ± 6.8 | +1.5 | 0.03 | 0.5 | -0.1 | -0.12 |
| Cassowary | veryrare | 2 | 5/14 | pierce, pounce | 45.38 | +14.5 ± 6.7 | +2.4 | 0.05 | 0.8333 | -0.1 | -0.17 |
| Berserker Boar | common | 2 | 4/10 | recoil, twinStrike | 37.54 | +19.0 ± 6.6 | +3.2 | 0.08 | 1.3333 | -0.1 | -0.25 |
| Ancient Sloth Titan | common | 3 | 8/28 | bulwark, slow | 81.91 | -8.0 ± 6.4 | -1.3 | -0.02 | -0.3333 | -0.2 | -0.29 |
| Octopus Tactician | uncommon | 2 | 4/10 | octolash, tide | 41.08 | +16.5 ± 6.8 | +2.8 | 0.07 | 1.1667 | -0.2 | -0.35 |
| Marshal Tuskwell | epic | 4 | 7/22 | inspiring | 69.11 | -0.5 ± 6.7 | -0.1 | 0.00 | 0 | -0.2 | -0.35 |
| Tidefolk Harpooner | rare | 1 | 4/15 | pierce, reach, tide | 39.12 | +17.5 ± 7.5 | +2.9 | 0.07 | 1.1667 | -0.2 | -0.36 |
| Kamchatka Bear | veryrare | 2 | 4/16 | pounce, triggers | 44.77 | +14.0 ± 7.0 | +2.3 | 0.05 | 0.8333 | -0.3 | -0.42 |
| Ribbonking Oarfish | rare | 2 | 5/17 | loneWolf | 55.92 | +7.0 ± 7.2 | +1.2 | 0.02 | 0.3333 | -0.3 | -0.46 |
| Lodge Engineer | uncommon | 2 | 4/13 | delivery | 40.18 | +16.5 ± 7.1 | +2.8 | 0.07 | 1.1667 | -0.3 | -0.48 |
| Cape Buffalo Bulwark | rare | 2 | 6/16 | triggers | 52.23 | +9.0 ± 6.7 | +1.5 | 0.03 | 0.5 | -0.3 | -0.58 |
| Old Sturgeon | uncommon | 1 | 4/12 | armor, overwhelm, tide | 40.4 | +16.0 ± 7.2 | +2.7 | 0.07 | 1.1667 | -0.4 | -0.58 |
| Lion's Mane Jelly | uncommon | 1 | 3/11 | poisonBarbs, reach | 37.62 | +17.5 ± 7.3 | +2.9 | 0.08 | 1.3333 | -0.4 | -0.61 |
| Boar Rampager | rare | 1 | 3/11 | overwhelm, sweep | 37.32 | +17.5 ± 7.0 | +2.9 | 0.08 | 1.3333 | -0.4 | -0.69 |
| Cottonmouth Matriarch | rare | 1 | 4/12 | triggers | 37.32 | +17.5 ± 7.1 | +2.9 | 0.08 | 1.3333 | -0.4 | -0.68 |
| Alligator Gar | rare | 1 | 3/10 | bleed, tide | 37.32 | +17.0 ± 7.1 | +2.8 | 0.08 | 1.3333 | -0.5 | -0.83 |
| Acacia Giraffe | common | 2 | 4/11 | pounce, reach | 40.78 | +14.5 ± 6.7 | +2.4 | 0.06 | 1 | -0.6 | -0.98 |
| Land Tiller | common | 0 | 1/5 | forestry | 17.58 | +28.5 ± 6.9 | +4.8 | 0.27 | 4.5 | -0.6 | -0.98 |
| Rivergate Tribune | heroic | 3 | 7/22 | armor | 63.23 | +0.5 ± 7.4 | +0.1 | 0.00 | 0 | -0.6 | -1.02 |
| Anaconda Coil | rare | 1 | 3/12 | regen, strangle | 37.32 | +16.0 ± 7.0 | +2.7 | 0.07 | 1.1667 | -0.7 | -1.11 |
| Thunder Lizard | epic | 3 | 7/20 | electricity, overwhelm | 65.41 | -1.0 ± 7.3 | -0.2 | 0.00 | 0 | -0.7 | -1.07 |
| River Mink | uncommon | 1 | 3/11 | pierce, tide, triggers | 31.97 | +19.0 ± 7.4 | +3.2 | 0.10 | 1.6667 | -0.7 | -1.11 |
| Gilded Roadwarden | common | 4 | 6/19 | pounce, sweep | 61.57 | +1.0 ± 6.7 | +0.2 | 0.00 | 0 | -0.7 | -1.25 |
| Marula Elephant | uncommon | 2 | 4/15 | guardian, regen | 42.29 | +12.5 ± 6.5 | +2.1 | 0.05 | 0.8333 | -0.8 | -1.36 |
| Mantis Shrimp | rare | 2 | 4/12 | crabClaws, pierce, pounce | 38.14 | +15.0 ± 6.3 | +2.5 | 0.07 | 1.1667 | -0.8 | -1.39 |
| Pinecone Sapper | common | 0 | 0/17 | sturdy, triggers | 28.8 | +20.5 ± 7.8 | +3.4 | 0.12 | 2 | -0.8 | -1.16 |
| Sling-jaw Goblin Shark | rare | 2 | 6/19 | gash | 55.92 | +4.0 ± 6.5 | +0.7 | 0.01 | 0.1667 | -0.8 | -1.41 |
| Timber Wolf Pack Leader | common | 1 | 3/11 | ambush, momentum | 32.87 | +18.0 ± 7.4 | +3.0 | 0.09 | 1.5 | -0.8 | -1.23 |
| Nightshade Moth | common | 2 | 2/8 | backstab, flying, nocturnal, paralysisPowder | 32.64 | +18.0 ± 7.1 | +3.0 | 0.09 | 1.5 | -0.8 | -1.33 |
| Firetail Trickster | rare | 1 | 2/8 | evasive, pounce | 26.77 | +21.5 ± 6.4 | +3.6 | 0.13 | 2.1667 | -0.8 | -1.5 |
| Anvilwhisker Otter | uncommon | 2 | 4/13 | triggers | 41.46 | +12.5 ± 6.5 | +2.1 | 0.05 | 0.8333 | -0.8 | -1.5 |
| Grizzly Vanguard | common | 2 | 3/15 | guardian, twinStrike | 45.38 | +10.0 ± 6.7 | +1.7 | 0.04 | 0.6667 | -0.9 | -1.5 |
| Wild Yak | common | 3 | 6/24 | bulwark, daunt | 69.93 | -5.0 ± 6.6 | -0.8 | -0.01 | -0.1667 | -0.9 | -1.54 |
| Rabbit Kit | common | 0 | 2/4 | evasive | 17.58 | +26.5 ± 6.7 | +4.4 | 0.25 | 4.1667 | -0.9 | -1.57 |
| Goliath Broodmother | legendary | 3 | 6/22 | inspiring | 64.51 | -2.0 ± 7.2 | -0.3 | -0.01 | -0.1667 | -0.9 | -1.5 |
| Moonlit Opah | rare | 2 | 5/18 | heat, tide | 49.52 | +7.0 ± 6.1 | +1.2 | 0.02 | 0.3333 | -0.9 | -1.78 |
| River Warden | rare | 2 | 4/14 | tide, wave | 39.05 | +13.0 ± 5.9 | +2.2 | 0.06 | 1 | -1.0 | -1.94 |
| Ironclaw Fiddler | rare | 2 | 5/16 | crabClaws, intimidate, tide | 50.2 | +6.0 ± 6.9 | +1.0 | 0.02 | 0.3333 | -1.0 | -1.76 |
| Greater Siren | rare | 1 | 3/12 | intimidate, regen, tide | 37.32 | +13.5 ± 7.0 | +2.3 | 0.06 | 1 | -1.1 | -1.81 |
| Bombardier Beetle | uncommon | 1 | 3/10 | armor, poisonBarbs | 35.81 | +13.8 ± 6.5 | +2.3 | 0.06 | 1 | -1.2 | -2.16 |
| Eyrie Warden | common | 3 | 4/13 | bulwark, flying, pounce | 54.87 | +2.0 ± 7.2 | +0.3 | 0.01 | 0.1667 | -1.2 | -2.01 |
| Trident Caiman | uncommon | 1 | 4/11 | pierce, reach | 35.81 | +13.5 ± 6.9 | +2.3 | 0.06 | 1 | -1.2 | -2.1 |
| Glacier Wolf Pack | common | 2 | 3/11 | bleed, brittle | 37.54 | +12.0 ± 6.6 | +2.0 | 0.05 | 0.8333 | -1.3 | -2.33 |
| Ventplume Tube Worm | rare | 2 | 6/17 | dry | 55.62 | +1.0 ± 6.2 | +0.2 | 0.00 | 0 | -1.3 | -2.48 |
| Badger Sapper | common | 2 | 3/11 | puncture, siege | 46.51 | +6.5 ± 6.4 | +1.1 | 0.02 | 0.3333 | -1.3 | -2.44 |
| Rodent King | uncommon | 2 | 3/15 | forestry, guardian | 38.97 | +11.0 ± 6.8 | +1.8 | 0.05 | 0.8333 | -1.3 | -2.31 |
| Vampire Squid | rare | 2 | 4/14 | bleed | 43.79 | +8.0 ± 6.4 | +1.3 | 0.03 | 0.5 | -1.4 | -2.47 |
| Margay | rare | 2 | 5/13 | shadow | 43.79 | +7.5 ± 6.2 | +1.3 | 0.03 | 0.5 | -1.4 | -2.71 |
| Crocodile Ambusher | common | 2 | 4/12 | bleed, strangle | 45.38 | +6.5 ± 6.1 | +1.1 | 0.02 | 0.3333 | -1.4 | -2.79 |
| Hammerhead Shark | common | 2 | 4/12 | overwhelm, pounce, tide | 40.78 | +9.0 ± 6.3 | +1.5 | 0.04 | 0.6667 | -1.5 | -2.78 |
| Matamata | uncommon | 1 | 4/10 | armor, pounce | 35.81 | +12.0 ± 6.7 | +2.0 | 0.06 | 1 | -1.5 | -2.58 |
| Quillback Elder | common | 2 | 4/11 | arrow, crack | 43.19 | +7.5 ± 6.8 | +1.3 | 0.03 | 0.5 | -1.5 | -2.58 |
| Stag Beetle | rare | 1 | 3/11 | armor, sweep | 37.32 | +11.0 ± 6.5 | +1.8 | 0.05 | 0.8333 | -1.5 | -2.72 |
| Stalactite Pill Bug | common | 2 | 5/18 | armor, guardian | 49.59 | +3.5 ± 6.4 | +0.6 | 0.01 | 0.1667 | -1.5 | -2.76 |
| Great Horned Owl | common | 2 | 4/13 | backstab, flying, nocturnal, triggers | 50.8 | +2.5 ± 6.3 | +0.4 | 0.01 | 0.1667 | -1.6 | -2.91 |
| Boreal Elk | common | 2 | 3/11 | sturdy, sweep | 37.54 | +10.5 ± 6.6 | +1.8 | 0.05 | 0.8333 | -1.6 | -2.79 |
| Barnacle Bulwark | rare | 2 | 4/15 | armor, guardian | 43.79 | +6.5 ± 6.5 | +1.1 | 0.02 | 0.3333 | -1.6 | -2.88 |
| Man o' War | rare | 1 | 4/10 | poisonBarbs, tide | 36.71 | +10.5 ± 6.6 | +1.8 | 0.05 | 0.8333 | -1.6 | -2.94 |
| Komodo Warlord | common | 3 | 6/19 | gash, poison | 65.34 | -7.0 ± 7.0 | -1.2 | -0.02 | -0.3333 | -1.7 | -2.8 |
| Cinder Hornet | common | 2 | 3/6 | daunt, flying, swarm | 32.64 | +12.5 ± 6.4 | +2.1 | 0.06 | 1 | -1.7 | -3.19 |
| Sand Widow | common | 2 | 4/10 | poison, trap | 40.78 | +7.5 ± 6.2 | +1.3 | 0.03 | 0.5 | -1.7 | -3.27 |
| Iron Badger | epic | 1 | 0/41 | hoard | 58.79 | -3.8 ± 6.7 | -0.6 | -0.01 | -0.1667 | -1.8 | -3.1 |
| Pika Hoarder | common | 0 | 2/4 | delivery | 19.69 | +20.0 ± 6.4 | +3.3 | 0.17 | 2.8333 | -1.8 | -3.29 |
| Badger Trench Digger | common | 2 | 5/19 | guardian, lastStand | 49.22 | +2.0 ± 6.4 | +0.3 | 0.01 | 0.1667 | -1.8 | -3.32 |
| Bloodscent Shark | uncommon | 2 | 5/14 | hemorrhage | 42.29 | +6.0 ± 6.5 | +1.0 | 0.02 | 0.3333 | -1.8 | -3.33 |
| Rock Pool Starfish | common | 0 | 2/5 | diurnal, regen, tide | 23.68 | +17.0 ± 6.2 | +2.8 | 0.12 | 2 | -1.9 | -3.53 |
| Fox Warchief | common | 2 | 3/11 | overwhelm, sweep | 36.86 | +9.0 ± 6.3 | +1.5 | 0.04 | 0.6667 | -1.9 | -3.54 |
| Meadow Rabbit | starter | 0 | 1/5 | - | 16.87 | +21.0 ± 6.2 | +3.5 | 0.21 | 3.5 | -1.9 | -3.61 |
| Sea Turtle Elder | common | 2 | 4/11 | armor, inspiring, tide | 43.27 | +5.0 ± 6.3 | +0.8 | 0.02 | 0.3333 | -1.9 | -3.53 |
| Reefback Turtle | veryrare | 2 | 4/19 | guardian, shell | 45.3 | +3.5 ± 6.3 | +0.6 | 0.01 | 0.1667 | -1.9 | -3.64 |
| Ironmaw Warwolf | epic | 3 | 6/15 | pack | 56 | -3.0 ± 7.1 | -0.5 | -0.01 | -0.1667 | -1.9 | -3.24 |
| Coral Reef Shark | uncommon | 2 | 4/12 | overwhelm, pierce, tide | 36.64 | +8.5 ± 6.5 | +1.4 | 0.04 | 0.6667 | -2.0 | -3.59 |
| Reef Shark | common | 2 | 5/14 | bleed, pierce, tide | 47.18 | +2.0 ± 6.5 | +0.3 | 0.01 | 0.1667 | -2.0 | -3.61 |
| Great Crested Grebe | common | 1 | 3/7 | evasive, tide | 26.54 | +14.5 ± 7.0 | +2.4 | 0.09 | 1.5 | -2.0 | -3.36 |
| Inland Taipan | rare | 2 | 4/10 | greaterPoison, poison | 43.79 | +4.0 ± 6.0 | +0.7 | 0.02 | 0.3333 | -2.0 | -3.92 |
| Fungal Colossus | uncommon | 2 | 3/14 | bloomCopy, guardian | 46.88 | +2.0 ± 6.8 | +0.3 | 0.01 | 0.1667 | -2.0 | -3.51 |
| Frillneck Duelist | rare | 2 | 3/10 | intimidate, speed | 39.95 | +6.0 ± 6.5 | +1.0 | 0.03 | 0.5 | -2.1 | -3.75 |
| Constrictor Coil | common | 2 | 4/11 | strangle | 38.97 | +6.5 ± 6.2 | +1.1 | 0.03 | 0.5 | -2.1 | -3.92 |
| Barkplate Beetle | uncommon | 2 | 4/13 | armor, recoil, thorns | 40.48 | +5.5 ± 6.3 | +0.9 | 0.02 | 0.3333 | -2.1 | -3.93 |
| Warhorse Charger | common | 2 | 4/13 | pounce | 36.86 | +7.5 ± 6.0 | +1.3 | 0.03 | 0.5 | -2.1 | -4.15 |
| Griffon Vulture | common | 2 | 4/15 | pounce, triggers | 42.59 | +4.0 ± 6.4 | +0.7 | 0.02 | 0.3333 | -2.1 | -3.94 |
| Frost Thistle Lynx | common | 2 | 3/9 | bleed, thorns | 37.54 | +7.0 ± 6.6 | +1.2 | 0.03 | 0.5 | -2.1 | -3.82 |
| Swamp Alligator | common | 2 | 3/9 | armor, bleed, intimidate | 38.97 | +6.0 ± 6.5 | +1.0 | 0.03 | 0.5 | -2.2 | -3.93 |
| Voltaic Eel | rare | 2 | 2/8 | electricity, speed, tide | 33.25 | +9.5 ± 6.3 | +1.6 | 0.05 | 0.8333 | -2.2 | -4.02 |
| Land Iguana | rare | 2 | 4/19 | dry, guardian | 48.92 | +0.0 ± 6.7 | +0.0 | 0.00 | 0 | -2.2 | -3.81 |
| Rootworm Colony | common | 1 | 3/8 | poisonBarbs, triggers | 29.56 | +11.5 ± 7.0 | +1.9 | 0.06 | 1 | -2.2 | -3.69 |
| Gaur | rare | 2 | 7/27 | recoil, triggers | 63.08 | -9.0 ± 6.8 | -1.5 | -0.02 | -0.3333 | -2.2 | -3.83 |
| Grey Seal Bull | uncommon | 1 | 3/12 | guardian, regen, tide | 34 | +8.5 ± 6.6 | +1.4 | 0.04 | 0.6667 | -2.2 | -3.98 |
| Glacier Yak | common | 3 | 4/16 | triggers | 42.81 | +2.5 ± 7.3 | +0.4 | 0.01 | 0.1667 | -2.4 | -3.82 |
| Tundra Musk Ox | common | 2 | 4/14 | guardian, harden, thorns | 43.19 | +2.0 ± 6.5 | +0.3 | 0.01 | 0.1667 | -2.4 | -4.36 |
| Dhole Matriarch | veryrare | 2 | 5/18 | guardian, packLeader | 45.3 | +0.5 ± 6.1 | +0.1 | 0.00 | 0 | -2.4 | -4.68 |
| Orca Vanguard | common | 3 | 5/17 | pack, tide, wave | 58.18 | -7.5 ± 7.2 | -1.3 | -0.02 | -0.3333 | -2.5 | -4.04 |
| Vampire Roost | common | 2 | 0/30 | nocturnal, onDeathSpawn | 52.91 | -4.5 ± 7.0 | -0.8 | -0.01 | -0.1667 | -2.5 | -4.22 |
| Buck Brawler | common | 2 | 4/15 | overwhelm | 36.86 | +5.0 ± 6.5 | +0.8 | 0.02 | 0.3333 | -2.5 | -4.62 |
| Silverback Brawler | common | 2 | 4/16 | guardian, sweep | 47.18 | -1.5 ± 6.6 | -0.3 | -0.01 | -0.1667 | -2.6 | -4.61 |
| Old-Growth Tortoise | common | 1 | 3/11 | slow, tide, triggers | 41.84 | +1.5 ± 6.9 | +0.3 | 0.01 | 0.1667 | -2.6 | -4.48 |
| Dromedary | uncommon | 1 | 3/12 | dry, guardian, triggers | 37.62 | +3.5 ± 6.6 | +0.6 | 0.02 | 0.3333 | -2.7 | -4.87 |
| Bog Behemoth | common | 3 | 5/22 | guardian, taunt, triggers | 57.81 | -9.0 ± 7.0 | -1.5 | -0.03 | -0.5 | -2.8 | -4.65 |
| War Elephant | superrare | 3 | 0/41 | arrow | 66.92 | -14.5 ± 7.0 | -2.4 | -0.04 | -0.6667 | -2.8 | -4.64 |
| Riverworks Bastion | common | 2 | 0/40 | armor, guardian | 60.14 | -10.5 ± 6.7 | -1.8 | -0.03 | -0.5 | -2.8 | -4.86 |
| Black Caiman | common | 1 | 3/11 | guardian, strangle | 34.3 | +4.5 ± 6.6 | +0.8 | 0.02 | 0.3333 | -2.9 | -5.16 |
| Cave Bear | common | 3 | 5/15 | mighty, siege | 48.46 | -4.0 ± 7.2 | -0.7 | -0.01 | -0.1667 | -2.9 | -4.71 |
| Otter Riverguard | common | 2 | 3/8 | armor | 31.21 | +6.0 ± 6.5 | +1.0 | 0.03 | 0.5 | -2.9 | -5.35 |
| Cape Buffalo | common | 3 | 5/19 | exploit | 48.46 | -4.5 ± 7.3 | -0.8 | -0.02 | -0.3333 | -3.0 | -4.8 |
| Humpback Elder | common | 3 | 4/16 | inspiring, tide, wave | 52.46 | -7.0 ± 7.0 | -1.2 | -0.02 | -0.3333 | -3.0 | -4.98 |
| Meerkat Wayfarer | common | 0 | 1/5 | inspiring, reach | 22.47 | +11.0 ± 6.0 | +1.8 | 0.08 | 1.3333 | -3.0 | -5.86 |
| Elder Willow | common | 3 | 0/42 | forestry | 63.61 | -14.0 ± 6.8 | -2.3 | -0.04 | -0.6667 | -3.0 | -5.19 |
| Eagle Sharpshooter | common | 2 | 2/6 | arrow, flying | 32.72 | +4.0 ± 6.4 | +0.7 | 0.02 | 0.3333 | -3.1 | -5.78 |
| Giant Pacific Octopus | common | 3 | 4/15 | fork, guardian | 46.05 | -4.0 ± 6.8 | -0.7 | -0.01 | -0.1667 | -3.1 | -5.41 |
| Elderhorn Monarch | common | 3 | 5/21 | guardian, sweep | 55.7 | -10.0 ± 6.8 | -1.7 | -0.03 | -0.5 | -3.1 | -5.45 |
| Gaboon Viper | common | 3 | 6/19 | immunity | 50.95 | -7.5 ± 6.9 | -1.3 | -0.02 | -0.3333 | -3.2 | -5.42 |
| Honey Fungus | rare | 2 | 2/5 | bloomCopy, sleepPowder | 34.23 | +2.5 ± 6.3 | +0.4 | 0.01 | 0.1667 | -3.2 | -6.04 |
| Fennec Fox | uncommon | 1 | 3/9 | dry, expose, trap | 31.97 | +2.5 ± 6.9 | +0.4 | 0.01 | 0.1667 | -3.5 | -5.91 |
| Clinging Leech | uncommon | 1 | 3/12 | parasite, thanatosis | 30.16 | +3.5 ± 6.4 | +0.6 | 0.02 | 0.3333 | -3.5 | -6.35 |
| Blowfly Maggots | common | 3 | 5/15 | parasite, triggers | 44.25 | -8.5 ± 7.2 | -1.4 | -0.03 | -0.5 | -4.0 | -6.62 |
| Irradiated Glow Wyrm | rare | 1 | 4/16 | irradiated | 39.12 | -7.0 ± 6.6 | -1.2 | -0.03 | -0.5 | -4.3 | -7.71 |
