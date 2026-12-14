# Focused decks: Map 1 Thistlewood (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mf --pool acorn-chipmunk,ant-scout,bee-forager,bee-knight,bee-sentry,bramble-sprout,burrow-rabbit,cottontail,cricket-drummer,duck-paddler,forager-ant,hedgehog-scout,hedgerow-shrew,honey-bee,meadow-rabbit,mole-cricket-megaphone,opossum-faker,river-carp,slow-worm,soldier-ant,spitfire-sawfly-grubs,worker-ant --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:spite,open --anchor bramble-sprout,cricket-drummer,hedgehog-scout,hedgerow-shrew,honey-bee,mole-cricket-megaphone,opossum-faker,slow-worm,soldier-ant,spitfire-sawfly-grubs --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13216 games in 308 s.

- The list (22): Acorn Chipmunk, Ant Scout, Bee Forager, Western Honey Bee, Bee Sentry, Bramble Sprout, Burrow Rabbit, Cottontail, Field Cricket, Duck Paddler, Forager Ant, Hedgehog Scout, Common Shrew, Honey Bee, Meadow Rabbit, Mole Cricket Megaphone, Virginia Opossum, Common Carp, Slow-worm, Soldier Ant, Spitfire Grub, Wood Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 1-1 skirmish's deck; 1-2 skirmish's deck; 1-3 skirmish's deck; 1-4 skirmish's deck; 1-5 elite's deck; reference starter deck under 1-1's field; reference deck (Map 1) under 1-2's field; expected player deck (expectedPlayerDeck) under 1-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber) | 63% (57%-69%) | 0.25 | 0: 15, 1: 5 | 4x Cottontail, 4x Honey Bee, 4x Soldier Ant, 3x Bee Forager, 3x Spitfire Grub, 2x Mole Cricket Megaphone | 13 |
| 2 | open | swarm (17 copies at 0 Lumber); spite x7 | 61% (55%-68%) | 0.15 | 0: 17, 1: 3 | 4x Ant Scout, 4x Bramble Sprout, 4x Burrow Rabbit, 4x Soldier Ant, 3x Spitfire Grub, 1x Acorn Chipmunk | 0 |
| 3 | big | big (8 copies at 1 Lumber, average 0.4); spite x7; rally x6 | 60% (54%-67%) | 0.4 | 0: 12, 1: 8 | 4x Honey Bee, 4x Mole Cricket Megaphone, 4x Spitfire Grub, 3x Bramble Sprout, 3x Soldier Ant, 2x Field Cricket | 11 |
| 4 | family:spite | swarm (16 copies at 0 Lumber); spite x8 | 57% (51%-63%) | 0.2 | 0: 16, 1: 4 | 4x Acorn Chipmunk, 4x Bramble Sprout, 4x Common Shrew, 4x Spitfire Grub, 3x Bee Forager, 1x Common Carp | 12 |

## Per opponent

| Deck | fight:1-1 | fight:1-2 | fight:1-3 | fight:1-4 | fight:1-5 | ref:starter | ref:road1 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 swarm | 71% | 75% | 75% | 75% | 83% | 71% | 21% | 33% |
| 2 open | 88% | 83% | 46% | 63% | 71% | 71% | 25% | 46% |
| 3 big | 79% | 67% | 58% | 83% | 42% | 50% | 42% | 63% |
| 4 family:spite | 88% | 79% | 29% | 38% | 96% | 67% | 21% | 38% |
