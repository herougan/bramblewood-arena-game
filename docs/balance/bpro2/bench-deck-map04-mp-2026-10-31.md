# Focused decks: Map 4 Lilypad Reach (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mp --pool beaver-builder,duck-paddler,grass-snake,lodge-engineer,lotus-frog,muskrat-reedgatherer,raft-spider,riverworks-bastion,water-vole --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:guard,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7200 games in 157 s.

- The list (9): Beaver, Duck Paddler, Grass Snake, Lodge Engineer, Green Frog, Muskrat, Raft Spider, Riverworks Bastion, Water Vole.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-A-1 skirmish's deck; 2-A-2 skirmish's deck; 2-A-3 skirmish's deck; 2-A-4 skirmish's deck; 2-A-5 elite's deck; 2-A-6 elite's deck; 2-A-7 elite's deck; reference starter deck under 2-A-1's field; reference deck (Map 4) under 2-A-2's field; expected player deck (expectedPlayerDeck) under 2-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (8 copies at 1+ Lumber, average 0.4); tide x8 | 52% (46%-57%) | 0.4 | 0: 12, 1: 8 | 4x Beaver, 4x Grass Snake, 4x Raft Spider, 4x Water Vole, 3x Muskrat, 1x Duck Paddler | 8 |
| 2 | open | big (10 copies at 1+ Lumber, average 0.6) | 51% (46%-57%) | 0.6 | 0: 10, 1: 8, 2: 2 | 4x Green Frog, 4x Muskrat, 4x Raft Spider, 4x Water Vole, 2x Duck Paddler, 2x Lodge Engineer | 0 |
| 3 | swarm | swarm (14 copies at 0 Lumber) | 41% (36%-47%) | 0.3 | 0: 14, 1: 6 | 4x Beaver, 4x Duck Paddler, 4x Grass Snake, 4x Muskrat, 2x Green Frog, 2x Water Vole | 10 |
| 4 | family:guard | big (8 copies at 1+ Lumber, average 0.6); guard x8 | 22% (17%-27%) | 0.6 | 0: 12, 1: 4, 2: 4 | 4x Beaver, 4x Muskrat, 4x Riverworks Bastion, 4x Water Vole, 2x Green Frog, 2x Raft Spider | 8 |

## Per opponent

| Deck | fight:2-A-1 | fight:2-A-2 | fight:2-A-3 | fight:2-A-4 | fight:2-A-5 | fight:2-A-6 | fight:2-A-7 | ref:starter | ref:road4 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 79% | 42% | 29% | 63% | 58% | 63% | 83% | 46% | 4% | 50% |
| 2 open | 71% | 71% | 58% | 42% | 67% | 54% | 75% | 25% | 4% | 46% |
| 3 swarm | 54% | 42% | 25% | 29% | 63% | 38% | 67% | 29% | 4% | 63% |
| 4 family:guard | 25% | 17% | 29% | 17% | 33% | 13% | 56% | 8% | 0% | 21% |
