# Focused decks: Map 31 Bone Canyon (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mbc --pool ammonite-fossil,badger-trench-digger,dire-wolf-fossil,ember-jackal,ent,fire-hawk,flagellant-vulture,night-watchman,ossuary-lammergeier,pangolin-roller,raptor-fossil,ravenous-wolverine,sabretooth-fossil,skull-vulture,tasmanian-devil,trilobite-fossil --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6720 games in 403 s.

- The list (16): Ammonite, Badger Trench Digger, Dire Wolf Bones, Ember Jackal, Barn Owl, Fire Hawk, Flagellant Vulture, Night Watchman, Lammergeier, Pangolin Roller, Raptor Skeleton, Wolverine, Sabre-tooth Skull, Skull Vulture, Tasmanian Devil, Trilobite.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 69-1 skirmish's deck; 69-2 skirmish's deck; 69-3 skirmish's deck; 69-4 skirmish's deck; 69-5 elite's deck; 69-6 elite's deck; 69-7 miniboss's deck; reference starter deck under 69-1's field; reference deck (Map 31) under 69-2's field; expected player deck (expectedPlayerDeck) under 69-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (17 copies at 1+ Lumber, average 0.8); economy (4 resource makers); flying x7 | 69% (63%-74%) | 0.85 | 0: 3, 1: 17 | 4x Flagellant Vulture, 4x Skull Vulture, 3x Ember Jackal, 3x Fire Hawk, 3x Night Watchman, 3x Pangolin Roller | 7 |
| 2 | open | big (17 copies at 1+ Lumber, average 0.8); economy (4 resource makers); flying x6 | 66% (61%-72%) | 0.85 | 0: 3, 1: 17 | 4x Flagellant Vulture, 4x Sabre-tooth Skull, 3x Ember Jackal, 3x Barn Owl, 3x Night Watchman, 3x Pangolin Roller | 0 |
| 3 | family:flying | big (17 copies at 1+ Lumber, average 1.1); flying x10 | 63% (57%-69%) | 1.05 | 0: 3, 1: 13, 2: 4 | 4x Badger Trench Digger, 4x Skull Vulture, 3x Barn Owl, 3x Fire Hawk, 3x Night Watchman, 3x Pangolin Roller | 11 |

## Per opponent

| Deck | fight:69-1 | fight:69-2 | fight:69-3 | fight:69-4 | fight:69-5 | fight:69-6 | fight:69-7 | ref:starter | ref:road31 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 58% | 50% | 63% | 67% | 83% | 83% | 92% | 96% | 25% | 71% |
| 2 open | 67% | 54% | 63% | 71% | 71% | 79% | 71% | 88% | 29% | 71% |
| 3 family:flying | 63% | 54% | 54% | 58% | 88% | 79% | 67% | 88% | 25% | 54% |
