# Focused decks: Map 4 Lilypad Reach (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mp --pool beaver-builder,bee-forager,bramble-sprout,conch-crawler,driftwood-crab,duck-paddler,duckling,fleetfootd,grass-snake,grey-seal-bull,hedgehog-scout,lodge-engineer,lotus-frog,meadow-frog,muskrat-reedgatherer,otter-guard,pond-duck,raft-spider,river-carp,riverworks-bastion,water-vole --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor beaver-builder,duck-paddler,grass-snake,lodge-engineer,lotus-frog,muskrat-reedgatherer,raft-spider,riverworks-bastion,water-vole --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12840 games in 267 s.

- The list (21): Beaver, Bee Forager, Bramble Sprout, Conch, Driftwood Crab, Duck Paddler, Duckling, Fleetfoot'd, Grass Snake, Grey Seal, Hedgehog Scout, Lodge Engineer, Green Frog, Meadow Frog, Muskrat, Otter Guard, Pond Duck, Raft Spider, Common Carp, Riverworks Bastion, Water Vole.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-A-1 skirmish's deck; 2-A-2 skirmish's deck; 2-A-3 skirmish's deck; 2-A-4 skirmish's deck; 2-A-5 elite's deck; 2-A-6 elite's deck; 2-A-7 elite's deck; reference starter deck under 2-A-1's field; reference deck (Map 4) under 2-A-2's field; expected player deck (expectedPlayerDeck) under 2-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (8 copies at 1+ Lumber, average 0.4); tide x16 | 64% (59%-68%) | 0.4 | 0: 12, 1: 8 | 4x Fleetfoot'd, 4x Grass Snake, 4x Meadow Frog, 4x Raft Spider, 2x Beaver, 2x Pond Duck | 13 |
| 2 | swarm | swarm (16 copies at 0 Lumber); tide x8 | 63% (58%-68%) | 0.2 | 0: 16, 1: 4 | 4x Beaver, 4x Bee Forager, 4x Fleetfoot'd, 4x Grass Snake, 2x Duck Paddler, 2x Pond Duck | 13 |
| 3 | family:tide | tide x9; guard x7 | 60% (55%-65%) | 0.35 | 0: 13, 1: 7 | 4x Bee Forager, 4x Grey Seal, 4x Water Vole, 3x Beaver, 3x Grass Snake, 2x Conch | 9 |
| 4 | open | tide x11 | 57% (53%-62%) | 0.35 | 0: 13, 1: 7 | 4x Bee Forager, 4x Conch, 4x Raft Spider, 3x Grass Snake, 3x Muskrat, 2x Water Vole | 0 |

## Per opponent

| Deck | fight:2-A-1 | fight:2-A-2 | fight:2-A-3 | fight:2-A-4 | fight:2-A-5 | fight:2-A-6 | fight:2-A-7 | ref:starter | ref:road4 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 100% | 83% | 21% | 79% | 50% | 88% | 88% | 92% | 8% | 29% |
| 2 swarm | 96% | 75% | 54% | 75% | 71% | 83% | 79% | 75% | 0% | 21% |
| 3 family:tide | 88% | 88% | 63% | 54% | 67% | 96% | 71% | 67% | 0% | 8% |
| 4 open | 100% | 96% | 21% | 58% | 63% | 88% | 71% | 75% | 0% | 4% |
