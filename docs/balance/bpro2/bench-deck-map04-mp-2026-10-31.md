# Focused decks: Map 4 Lilypad Reach (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mp --pool beaver-builder,beaver-lumberjack,duck-paddler,grass-snake,lodge-engineer,lotus-frog,muskrat-reedgatherer,old-sturgeon,raft-spider,riverworks-bastion,water-shrew,water-vole --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:tide,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7040 games in 148 s.

- The list (12): Beaver, Beaver Lumberjack, Duck Paddler, Grass Snake, Lodge Engineer, Green Frog, Muskrat, Sturgeon, Raft Spider, Riverworks Bastion, Water Shrew, Water Vole.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-A-1 skirmish's deck; 2-A-2 skirmish's deck; 2-A-3 skirmish's deck; 2-A-4 skirmish's deck; 2-A-5 elite's deck; 2-A-6 elite's deck; 2-A-7 elite's deck; reference starter deck under 2-A-1's field; reference deck (Map 4) under 2-A-2's field; expected player deck (expectedPlayerDeck) under 2-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:tide | big (10 copies at 1+ Lumber, average 0.5); tide x8; cleave x8 | 55% (50%-61%) | 0.5 | 0: 10, 1: 10 | 4x Beaver Lumberjack, 4x Sturgeon, 4x Raft Spider, 3x Beaver, 3x Water Vole, 2x Green Frog | 10 |
| 2 | open | big (8 copies at 1+ Lumber, average 0.4); cleave x8 | 55% (49%-61%) | 0.4 | 0: 12, 1: 8 | 4x Beaver Lumberjack, 4x Duck Paddler, 4x Green Frog, 4x Muskrat, 4x Sturgeon | 0 |
| 3 | swarm | swarm (14 copies at 0 Lumber); cleave x7 | 53% (47%-59%) | 0.3 | 0: 14, 1: 6 | 4x Beaver Lumberjack, 4x Water Shrew, 4x Water Vole, 3x Green Frog, 3x Sturgeon, 2x Muskrat | 8 |
| 4 | big | big (12 copies at 1+ Lumber, average 0.6); tide x8; cleave x6 | 47% (42%-52%) | 0.6 | 0: 8, 1: 12 | 4x Grass Snake, 4x Green Frog, 4x Muskrat, 4x Sturgeon, 2x Beaver Lumberjack, 2x Water Shrew | 6 |

## Per opponent

| Deck | fight:2-A-1 | fight:2-A-2 | fight:2-A-3 | fight:2-A-4 | fight:2-A-5 | fight:2-A-6 | fight:2-A-7 | ref:starter | ref:road4 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:tide | 96% | 54% | 50% | 58% | 42% | 71% | 67% | 71% | 17% | 29% |
| 2 open | 83% | 88% | 46% | 67% | 50% | 71% | 71% | 38% | 13% | 25% |
| 3 swarm | 83% | 63% | 54% | 38% | 58% | 50% | 83% | 54% | 8% | 38% |
| 4 big | 96% | 63% | 29% | 71% | 29% | 50% | 75% | 33% | 8% | 17% |
