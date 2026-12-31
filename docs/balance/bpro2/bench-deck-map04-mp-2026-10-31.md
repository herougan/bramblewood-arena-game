# Focused decks: Map 4 Lilypad Reach (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mp --pool beaver-builder,duck-paddler,lodge-engineer,lotus-frog,muskrat-reedgatherer,raft-spider,river-dolphin,riverworks-bastion --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:guard,family:ranged,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7160 games in 87 s.

- The list (8): Beaver, Duck Paddler, Lodge Engineer, Green Frog, Muskrat, Raft Spider, River Dolphin, Riverworks Bastion.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-A-1 skirmish's deck; 2-A-2 skirmish's deck; 2-A-3 skirmish's deck; 2-A-4 skirmish's deck; 2-A-5 elite's deck; 2-A-6 elite's deck; 2-A-7 elite's deck; reference starter deck under 2-A-1's field; reference deck (Map 4) under 2-A-2's field; expected player deck (expectedPlayerDeck) under 2-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (10 copies at 1+ Lumber, average 0.5); tide x6 | 69% (64%-75%) | 0.5 | 0: 10, 1: 10 | 4x Duck Paddler, 4x Green Frog, 4x Muskrat, 4x Raft Spider, 2x Beaver, 2x River Dolphin | 6 |
| 2 | family:ranged | big (10 copies at 1+ Lumber, average 0.7); ranged x8 | 57% (51%-63%) | 0.7 | 0: 10, 1: 6, 2: 4 | 4x Beaver, 4x Lodge Engineer, 4x Muskrat, 4x River Dolphin, 2x Duck Paddler, 2x Green Frog | 6 |
| 3 | open | big (11 copies at 1+ Lumber, average 0.7); tide x8; ranged x6 | 56% (50%-62%) | 0.7 | 0: 9, 1: 8, 2: 3 | 4x Duck Paddler, 4x Raft Spider, 4x River Dolphin, 3x Beaver, 3x Lodge Engineer, 2x Muskrat | 0 |
| 4 | family:guard | big (8 copies at 1+ Lumber, average 0.6); guard x8 | 37% (31%-42%) | 0.6 | 0: 12, 1: 4, 2: 4 | 4x Beaver, 4x Duck Paddler, 4x Muskrat, 4x Raft Spider, 4x Riverworks Bastion | 7 |

## Per opponent

| Deck | fight:2-A-1 | fight:2-A-2 | fight:2-A-3 | fight:2-A-4 | fight:2-A-5 | fight:2-A-6 | fight:2-A-7 | ref:starter | ref:road4 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 83% | 63% | 83% | 58% | 83% | 63% | 67% | 67% | 42% | 83% |
| 2 family:ranged | 38% | 71% | 67% | 54% | 79% | 46% | 67% | 46% | 29% | 75% |
| 3 open | 46% | 75% | 42% | 42% | 75% | 54% | 63% | 67% | 42% | 54% |
| 4 family:guard | 54% | 25% | 33% | 13% | 79% | 17% | 75% | 33% | 0% | 38% |
