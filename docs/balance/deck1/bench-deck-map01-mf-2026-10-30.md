# Focused decks: Map 1 Thistlewood (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mf --pool acorn-chipmunk,ant-scout,bee-drone,bee-forager,bee-knight,bee-sentry,bramble-sprout,burrow-rabbit,chipmunk-forager,cottontail,cricket-drummer,duck-paddler,field-vole,forager-ant,hedgerow-shrew,honey-bee,meadow-rabbit,millipede-hauler,opossum-faker,pill-bug,pond-trout,river-carp,slow-worm,soldier-ant,spitfire-sawfly-grubs,springtail-hopper,worker-ant --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:day,open --anchor bee-drone,bramble-sprout,chipmunk-forager,cricket-drummer,forager-ant,hedgerow-shrew,honey-bee,millipede-hauler,opossum-faker,pill-bug,slow-worm,soldier-ant,spitfire-sawfly-grubs,springtail-hopper,worker-ant --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13072 games in 158 s.

- The list (27): Acorn Chipmunk, Ant Scout, Bee Drone, Bee Forager, Western Honey Bee, Bee Sentry, Bramble Sprout, Burrow Rabbit, Chipmunk, Cottontail, Field Cricket, Duck Paddler, Field Vole, Forager Ant, Common Shrew, Honey Bee, Meadow Rabbit, Millipede, Virginia Opossum, Pill Bug, Brown Trout, Common Carp, Slow-worm, Soldier Ant, Spitfire Grub, Springtail, Wood Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 1-1 skirmish's deck; 1-2 skirmish's deck; 1-3 skirmish's deck; 1-4 skirmish's deck; 1-5 elite's deck; reference starter deck under 1-1's field; reference deck (Map 1) under 1-2's field; expected player deck (expectedPlayerDeck) under 1-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (15 copies at 0 Lumber) | 92% (88%-95%) | 0.25 | 0: 15, 1: 5 | 4x Chipmunk, 4x Virginia Opossum, 4x Common Carp, 4x Slow-worm, 3x Bee Drone, 1x Spitfire Grub | 0 |
| 2 | family:day | swarm (16 copies at 0 Lumber); day x8 | 90% (85%-94%) | 0.2 | 0: 16, 1: 4 | 4x Bee Drone, 4x Field Vole, 4x Common Shrew, 4x Spitfire Grub, 2x Acorn Chipmunk, 2x Meadow Rabbit | 16 |
| 3 | swarm | swarm (20 copies at 0 Lumber); day x8 | 85% (81%-90%) | 0 | 0: 20 | 4x Bee Drone, 4x Chipmunk, 4x Field Vole, 4x Honey Bee, 2x Acorn Chipmunk, 2x Soldier Ant | 13 |
| 4 | big | big (8 copies at 1 Lumber, average 0.4) | 84% (79%-89%) | 0.4 | 0: 12, 1: 8 | 4x Chipmunk, 4x Millipede, 4x Spitfire Grub, 3x Bee Drone, 3x Brown Trout, 2x Common Shrew | 12 |

## Per opponent

| Deck | fight:1-1 | fight:1-2 | fight:1-3 | fight:1-4 | fight:1-5 | ref:starter | ref:road1 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 open | 100% | 92% | 96% | 92% | 83% | 100% | 92% | 79% |
| 2 family:day | 100% | 96% | 96% | 88% | 75% | 92% | 96% | 75% |
| 3 swarm | 88% | 92% | 96% | 79% | 71% | 92% | 92% | 75% |
| 4 big | 96% | 79% | 88% | 79% | 75% | 96% | 88% | 71% |
