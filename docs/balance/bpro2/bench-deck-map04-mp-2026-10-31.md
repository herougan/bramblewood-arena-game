# Focused decks: Map 4 Lilypad Reach (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mp --pool beaver-builder,duck-paddler,lodge-engineer,lotus-frog,muskrat-reedgatherer,raft-spider,river-dolphin,riverworks-bastion,water-vole --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:guard,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6800 games in 135 s.

- The list (9): Beaver, Duck Paddler, Lodge Engineer, Green Frog, Muskrat, Raft Spider, River Dolphin, Riverworks Bastion, Water Vole.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-A-1 skirmish's deck; 2-A-2 skirmish's deck; 2-A-3 skirmish's deck; 2-A-4 skirmish's deck; 2-A-5 elite's deck; 2-A-6 elite's deck; 2-A-7 elite's deck; reference starter deck under 2-A-1's field; reference deck (Map 4) under 2-A-2's field; expected player deck (expectedPlayerDeck) under 2-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (8 copies at 1+ Lumber, average 0.4); tide x8 | 67% (61%-73%) | 0.4 | 0: 12, 1: 8 | 4x Muskrat, 4x Raft Spider, 4x River Dolphin, 4x Water Vole, 3x Duck Paddler, 1x Beaver | 7 |
| 2 | swarm | swarm (14 copies at 0 Lumber) | 56% (50%-62%) | 0.3 | 0: 14, 1: 6 | 4x Duck Paddler, 4x Green Frog, 4x Muskrat, 4x Water Vole, 2x Beaver, 2x River Dolphin | 9 |
| 3 | family:guard | big (9 copies at 1+ Lumber, average 0.7); guard x8 | 40% (35%-46%) | 0.65 | 0: 11, 1: 5, 2: 4 | 4x Beaver, 4x Muskrat, 4x Raft Spider, 4x Riverworks Bastion, 3x Water Vole, 1x River Dolphin | 8 |
| 4 | open | big (15 copies at 1+ Lumber, average 0.9); tide x8 | 38% (32%-44%) | 0.9 | 0: 5, 1: 12, 2: 3 | 4x Green Frog, 4x Raft Spider, 4x River Dolphin, 4x Water Vole, 3x Riverworks Bastion, 1x Muskrat | 0 |

## Per opponent

| Deck | fight:2-A-1 | fight:2-A-2 | fight:2-A-3 | fight:2-A-4 | fight:2-A-5 | fight:2-A-6 | fight:2-A-7 | ref:starter | ref:road4 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 75% | 75% | 71% | 63% | 63% | 67% | 67% | 58% | 79% | 50% |
| 2 swarm | 46% | 46% | 75% | 33% | 88% | 50% | 58% | 50% | 58% | 54% |
| 3 family:guard | 38% | 33% | 79% | 21% | 79% | 21% | 58% | 38% | 13% | 25% |
| 4 open | 50% | 50% | 42% | 29% | 50% | 29% | 63% | 33% | 21% | 17% |
