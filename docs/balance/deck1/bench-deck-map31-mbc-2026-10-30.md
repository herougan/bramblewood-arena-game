# Focused decks: Map 31 Bone Canyon (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mbc --pool ammonite-fossil,ashwing-ptarmigan,badger-trench-digger,beetle-battering-ram,dire-wolf-fossil,dust-devil-kestrel,ember-jackal,ent,fennec-fox,fire-hawk,flagellant-vulture,frillneck-duelist,horned-lizard,night-watchman,ossuary-lammergeier,pangolin-roller,prospector-mole,raptor-fossil,ravenous-wolverine,roadrunner-courier,sabretooth-fossil,skull-vulture,squires-mount,stoat-cutthroat,tasmanian-devil,trilobite-fossil,walrus-icebreaker,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed deck1 --focus big,family:flying,open --anchor ammonite-fossil,badger-trench-digger,dire-wolf-fossil,ember-jackal,ent,fire-hawk,flagellant-vulture,night-watchman,ossuary-lammergeier,pangolin-roller,raptor-fossil,ravenous-wolverine,sabretooth-fossil,skull-vulture,tasmanian-devil,trilobite-fossil --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6620 games in 219 s.

- The list (28): Ammonite, Rock Ptarmigan, Badger Trench Digger, Beetle Battering-Ram, Dire Wolf Bones, Common Kestrel, Ember Jackal, Barn Owl, Fennec Fox, Fire Hawk, Flagellant Vulture, Frilled Lizard, Horned Lizard, Night Watchman, Lammergeier, Pangolin Roller, Prospector Mole, Raptor Skeleton, Wolverine, Roadrunner, Sabre-tooth Skull, Skull Vulture, Squire's Mount, Stoat, Tasmanian Devil, Trilobite, Walrus, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 69-1 skirmish's deck; 69-2 skirmish's deck; 69-3 skirmish's deck; 69-4 skirmish's deck; 69-5 elite's deck; 69-6 elite's deck; 69-7 miniboss's deck; reference starter deck under 69-1's field; reference deck (Map 31) under 69-2's field; expected player deck (expectedPlayerDeck) under 69-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (17 copies at 1+ Lumber, average 0.8); flying x6 | 83% (79%-88%) | 0.85 | 0: 3, 1: 17 | 4x Roadrunner, 4x Sabre-tooth Skull, 3x Barn Owl, 3x Night Watchman, 3x Pangolin Roller, 3x Wolf Spider | 0 |
| 2 | big | big (20 copies at 1+ Lumber, average 1.0); economy (4 resource makers) | 67% (61%-73%) | 1 | 1: 20 | 4x Ammonite, 4x Flagellant Vulture, 3x Ember Jackal, 3x Pangolin Roller, 3x Squire's Mount, 3x Wolf Spider | 14 |
| 3 | family:flying | big (17 copies at 1+ Lumber, average 0.8); flying x10 | 66% (61%-72%) | 0.85 | 0: 3, 1: 17 | 4x Ammonite, 4x Skull Vulture, 3x Rock Ptarmigan, 3x Night Watchman, 3x Pangolin Roller, 3x Prospector Mole | 14 |

## Per opponent

| Deck | fight:69-1 | fight:69-2 | fight:69-3 | fight:69-4 | fight:69-5 | fight:69-6 | fight:69-7 | ref:starter | ref:road31 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 83% | 83% | 92% | 71% | 92% | 83% | 96% | 96% | 42% | 96% |
| 2 big | 75% | 67% | 71% | 67% | 75% | 75% | 63% | 83% | 25% | 71% |
| 3 family:flying | 67% | 50% | 88% | 79% | 83% | 71% | 71% | 83% | 8% | 63% |
