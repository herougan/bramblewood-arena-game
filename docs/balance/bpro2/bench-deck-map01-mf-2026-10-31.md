# Focused decks: Map 1 Thistlewood (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mf --pool bee-drone,bramble-sprout,chipmunk-forager,cricket-drummer,forager-ant,hedgerow-shrew,honey-bee,millipede-hauler,opossum-faker,pill-bug,slow-worm,soldier-ant,spitfire-sawfly-grubs,springtail-hopper,worker-ant --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:day,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7120 games in 100 s.

- The list (15): Bee Drone, Bramble Sprout, Chipmunk, Field Cricket, Forager Ant, Common Shrew, Honey Bee, Millipede, Virginia Opossum, Pill Bug, Slow-worm, Soldier Ant, Spitfire Grub, Springtail, Wood Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 1-1 skirmish's deck; 1-2 skirmish's deck; 1-3 skirmish's deck; 1-4 skirmish's deck; 1-5 elite's deck; reference starter deck under 1-1's field; reference deck (Map 1) under 1-2's field; expected player deck (expectedPlayerDeck) under 1-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:day | swarm (15 copies at 0 Lumber); day x8 | 88% (84%-92%) | 0.25 | 0: 15, 1: 5 | 4x Bee Drone, 4x Chipmunk, 4x Honey Bee, 4x Spitfire Grub, 3x Slow-worm, 1x Millipede | 7 |
| 2 | swarm | swarm (16 copies at 0 Lumber) | 87% (82%-92%) | 0.2 | 0: 16, 1: 4 | 4x Bee Drone, 4x Chipmunk, 4x Pill Bug, 4x Soldier Ant, 4x Spitfire Grub | 8 |
| 3 | big | big (8 copies at 1 Lumber, average 0.4); spite x8 | 83% (78%-88%) | 0.4 | 0: 12, 1: 8 | 4x Bramble Sprout, 4x Virginia Opossum, 4x Slow-worm, 4x Spitfire Grub, 2x Bee Drone, 2x Pill Bug | 10 |
| 4 | open | big (12 copies at 1 Lumber, average 0.6) | 81% (75%-86%) | 0.6 | 0: 8, 1: 12 | 4x Bee Drone, 4x Chipmunk, 4x Millipede, 4x Virginia Opossum, 4x Spitfire Grub | 0 |

## Per opponent

| Deck | fight:1-1 | fight:1-2 | fight:1-3 | fight:1-4 | fight:1-5 | ref:starter | ref:road1 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 family:day | 96% | 92% | 88% | 83% | 79% | 100% | 96% | 71% |
| 2 swarm | 100% | 88% | 88% | 83% | 71% | 100% | 92% | 75% |
| 3 big | 100% | 83% | 88% | 75% | 58% | 100% | 79% | 79% |
| 4 open | 96% | 75% | 92% | 71% | 71% | 96% | 88% | 58% |
