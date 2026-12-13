# Focused decks: Map 2 Clovermead (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mq --pool acorn-chipmunk,bee-forager,bramble-sprout,buck-brawler,burrow-rabbit,chipmunk-cavalry,cottontail,courier-pigeon,cricket-drummer,dormouse,duck-paddler,field-mouse,harvest-mouse,hedgehog-scout,hedgerow-shrew,jay-pilferer,land-tiller,lucky-hopper,puddle-skimmer,red-backed-salamander,river-carp,robin-redbreast,rodent-king,skylark,slow-worm,springtail-hopper,terrier-pup --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor buck-brawler,chipmunk-cavalry,cottontail,courier-pigeon,dormouse,field-mouse,jay-pilferer,land-tiller,lucky-hopper,puddle-skimmer,red-backed-salamander,robin-redbreast,rodent-king,skylark,springtail-hopper --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12960 games in 256 s.

- The list (27): Acorn Chipmunk, Bee Forager, Bramble Sprout, Buck Brawler, Burrow Rabbit, Chipmunk Cavalry, Cottontail, Courier Pigeon, Field Cricket, Dormouse, Duck Paddler, Field Mouse, Harvest Mouse, Hedgehog Scout, Common Shrew, Eurasian Jay, Land Tiller, Lucky Hopper, Pond Skater, Red-backed Salamander, Common Carp, Robin Redbreast, Rodent King, Skylark, Slow-worm, Springtail, Terrier Pup.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 1-A-1 skirmish's deck; 1-A-2 skirmish's deck; 1-A-3 skirmish's deck; 1-A-4 skirmish's deck; 1-A-5 elite's deck; reference starter deck under 1-A-1's field; reference deck (Map 2) under 1-A-2's field; expected player deck (expectedPlayerDeck) under 1-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (17 copies at 0 Lumber) | 67% (62%-72%) | 0.15 | 0: 17, 1: 3 | 4x Common Shrew, 4x Land Tiller, 4x Pond Skater, 3x Dormouse, 3x Eurasian Jay, 2x Red-backed Salamander | 0 |
| 2 | swarm | swarm (17 copies at 0 Lumber) | 65% (59%-71%) | 0.3 | 0: 17, 2: 3 | 4x Burrow Rabbit, 4x Pond Skater, 4x Springtail, 3x Common Shrew, 3x Rodent King, 2x Field Cricket | 13 |
| 3 | big | big (8 copies at 1+ Lumber, average 0.4); guard x11 | 63% (57%-68%) | 0.4 | 0: 12, 1: 8 | 4x Chipmunk Cavalry, 4x Dormouse, 4x Field Mouse, 4x Lucky Hopper, 3x Terrier Pup, 1x Harvest Mouse | 17 |
| 4 | family:flying | swarm (20 copies at 0 Lumber); flying x8 | 51% (46%-57%) | 0 | 0: 20 | 4x Bee Forager, 4x Cottontail, 4x Pond Skater, 4x Skylark, 2x Hedgehog Scout, 2x Terrier Pup | 16 |

## Per opponent

| Deck | fight:1-A-1 | fight:1-A-2 | fight:1-A-3 | fight:1-A-4 | fight:1-A-5 | ref:starter | ref:road2 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 open | 79% | 100% | 58% | 100% | 67% | 92% | 29% | 13% |
| 2 swarm | 83% | 92% | 58% | 88% | 58% | 75% | 33% | 33% |
| 3 big | 75% | 96% | 46% | 83% | 67% | 83% | 17% | 33% |
| 4 family:flying | 54% | 96% | 25% | 83% | 75% | 58% | 13% | 4% |
