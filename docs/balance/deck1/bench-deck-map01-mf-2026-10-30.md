# Focused decks: Map 1 Thistlewood (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mf --pool acorn-chipmunk,ant-scout,bee-forager,bee-knight,bee-sentry,bramble-sprout,burrow-rabbit,cottontail,cricket-drummer,duck-paddler,forager-ant,hazel-coppice,hedgerow-shrew,honey-bee,meadow-rabbit,mole-cricket-megaphone,opossum-faker,river-carp,slow-worm,soldier-ant,spitfire-sawfly-grubs,worker-ant --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:day,open --anchor bramble-sprout,cricket-drummer,hazel-coppice,hedgerow-shrew,honey-bee,mole-cricket-megaphone,opossum-faker,slow-worm,soldier-ant,spitfire-sawfly-grubs --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12768 games in 224 s.

- The list (22): Acorn Chipmunk, Ant Scout, Bee Forager, Western Honey Bee, Bee Sentry, Bramble Sprout, Burrow Rabbit, Cottontail, Field Cricket, Duck Paddler, Forager Ant, Hazel Coppice, Common Shrew, Honey Bee, Meadow Rabbit, Mole Cricket Megaphone, Virginia Opossum, Common Carp, Slow-worm, Soldier Ant, Spitfire Grub, Wood Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 1-1 skirmish's deck; 1-2 skirmish's deck; 1-3 skirmish's deck; 1-5 elite's deck; reference starter deck under 1-1's field; reference deck (Map 1) under 1-2's field; expected player deck (expectedPlayerDeck) under 1-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (16 copies at 0 Lumber); spite x6; day x6 | 73% (67%-79%) | 0.2 | 0: 16, 1: 4 | 4x Bramble Sprout, 4x Cottontail, 4x Hazel Coppice, 4x Slow-worm, 2x Virginia Opossum, 2x Spitfire Grub | 0 |
| 2 | big | big (8 copies at 1 Lumber, average 0.4) | 72% (66%-78%) | 0.4 | 0: 12, 1: 8 | 4x Common Shrew, 4x Virginia Opossum, 4x Spitfire Grub, 3x Bee Forager, 3x Burrow Rabbit, 2x Soldier Ant | 16 |
| 3 | swarm | swarm (16 copies at 0 Lumber); spite x7 | 69% (63%-76%) | 0.2 | 0: 16, 1: 4 | 4x Bee Forager, 4x Cottontail, 4x Common Shrew, 4x Spitfire Grub, 3x Bramble Sprout, 1x Bee Sentry | 11 |
| 4 | family:day | day x8 | 68% (62%-75%) | 0.35 | 0: 13, 1: 7 | 4x Hazel Coppice, 4x Common Carp, 4x Spitfire Grub, 3x Honey Bee, 3x Virginia Opossum, 2x Slow-worm | 10 |

## Per opponent

| Deck | fight:1-1 | fight:1-2 | fight:1-3 | fight:1-5 | ref:starter | ref:road1 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 open | 92% | 79% | 79% | 42% | 92% | 83% | 42% |
| 2 big | 96% | 67% | 92% | 67% | 100% | 50% | 33% |
| 3 swarm | 79% | 75% | 75% | 58% | 96% | 63% | 38% |
| 4 family:day | 88% | 71% | 79% | 46% | 96% | 54% | 46% |
