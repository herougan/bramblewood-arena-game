# Focused decks: Map 30 The Tar Pits (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mtr --pool barrow-leech-bat,basalt-boar,bison-bulldozer,carrion-crow,corpse-flower-beetle,dire-wolf-fossil,dune-packrat,flagellant-vulture,grindstone-boar,raven-scout,sabretooth-fossil,sandstorm-roc,skull-vulture,timber-wolf-pack --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6940 games in 379 s.

- The list (14): Common Vampire Bat, Wild Boar, Bison, Carrion Crow, Burying Beetle, Dire Wolf Bones, Dune Packrat, Flagellant Vulture, Grindstone Boar, Raven Scout, Sabre-tooth Skull, Vulture, Skull Vulture, Grey Wolf.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 68-1 skirmish's deck; 68-2 skirmish's deck; 68-3 skirmish's deck; 68-4 skirmish's deck; 68-5 elite's deck; 68-6 elite's deck; 68-7 boss's deck; reference starter deck under 68-1's field; reference deck (Map 30) under 68-2's field; expected player deck (expectedPlayerDeck) under 68-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:flying | big (14 copies at 1+ Lumber, average 0.7); economy (7 resource makers); flying x9 | 63% (57%-69%) | 0.7 | 0: 6, 1: 14 | 4x Flagellant Vulture, 4x Grindstone Boar, 3x Wild Boar, 3x Carrion Crow, 3x Raven Scout, 3x Skull Vulture | 9 |
| 2 | big | big (14 copies at 1+ Lumber, average 0.7); flying x6 | 60% (55%-66%) | 0.7 | 0: 6, 1: 14 | 4x Grindstone Boar, 4x Sabre-tooth Skull, 3x Wild Boar, 3x Carrion Crow, 3x Dune Packrat, 3x Raven Scout | 12 |
| 3 | open | big (14 copies at 1+ Lumber, average 0.7); flying x10 | 58% (53%-64%) | 0.7 | 0: 6, 1: 14 | 4x Burying Beetle, 4x Skull Vulture, 4x Grey Wolf, 3x Carrion Crow, 3x Raven Scout, 2x Grindstone Boar | 0 |
| 4 | economy | big (17 copies at 1+ Lumber, average 0.8); economy (7 resource makers); flying x6 | 52% (46%-57%) | 0.85 | 0: 3, 1: 17 | 4x Burying Beetle, 4x Flagellant Vulture, 3x Wild Boar, 3x Bison, 3x Carrion Crow, 3x Skull Vulture | 10 |

## Per opponent

| Deck | fight:68-1 | fight:68-2 | fight:68-3 | fight:68-4 | fight:68-5 | fight:68-6 | fight:68-7 | ref:starter | ref:road30 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:flying | 67% | 71% | 83% | 50% | 83% | 67% | 54% | 83% | 17% | 54% |
| 2 big | 67% | 58% | 83% | 63% | 88% | 50% | 54% | 83% | 17% | 42% |
| 3 open | 58% | 63% | 79% | 54% | 67% | 67% | 50% | 83% | 17% | 46% |
| 4 economy | 42% | 54% | 71% | 46% | 75% | 54% | 50% | 71% | 4% | 50% |
