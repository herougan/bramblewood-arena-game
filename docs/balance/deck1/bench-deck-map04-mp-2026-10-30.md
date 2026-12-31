# Focused decks: Map 4 Lilypad Reach (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mp --pool beaver-builder,bee-forager,bramble-sprout,conch-crawler,driftwood-crab,duck-paddler,duckling,fleetfootd,grey-seal-bull,lodge-engineer,lotus-frog,meadow-frog,muskrat-reedgatherer,otter-guard,pond-duck,raft-spider,river-carp,river-dolphin,riverworks-bastion,terrier-pup,water-vole --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor beaver-builder,duck-paddler,lodge-engineer,lotus-frog,muskrat-reedgatherer,raft-spider,river-dolphin,riverworks-bastion,water-vole --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13360 games in 222 s.

- The list (21): Beaver, Bee Forager, Bramble Sprout, Conch, Driftwood Crab, Duck Paddler, Duckling, Fleetfoot'd, Grey Seal, Lodge Engineer, Green Frog, Meadow Frog, Muskrat, Otter Guard, Pond Duck, Raft Spider, Common Carp, River Dolphin, Riverworks Bastion, Terrier Pup, Water Vole.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-A-1 skirmish's deck; 2-A-2 skirmish's deck; 2-A-3 skirmish's deck; 2-A-4 skirmish's deck; 2-A-5 elite's deck; 2-A-6 elite's deck; 2-A-7 elite's deck; reference starter deck under 2-A-1's field; reference deck (Map 4) under 2-A-2's field; expected player deck (expectedPlayerDeck) under 2-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:tide | swarm (16 copies at 0 Lumber); tide x12 | 74% (69%-79%) | 0.2 | 0: 16, 1: 4 | 4x Fleetfoot'd, 4x Meadow Frog, 4x Raft Spider, 3x Beaver, 3x Duck Paddler, 2x Bee Forager | 17 |
| 2 | swarm | swarm (15 copies at 0 Lumber); tide x9 | 73% (68%-78%) | 0.25 | 0: 15, 1: 5 | 4x Fleetfoot'd, 4x Muskrat, 4x Water Vole, 3x Bee Forager, 3x River Dolphin, 2x Raft Spider | 10 |
| 3 | big | big (8 copies at 1+ Lumber, average 0.4); tide x11 | 71% (66%-76%) | 0.4 | 0: 12, 1: 8 | 4x Muskrat, 4x Raft Spider, 4x River Dolphin, 3x Fleetfoot'd, 3x Terrier Pup, 2x Bee Forager | 7 |
| 4 | open | tide x6 | 67% (62%-73%) | 0.35 | 0: 13, 1: 7 | 4x Green Frog, 4x Muskrat, 4x Terrier Pup, 3x Fleetfoot'd, 3x River Dolphin, 2x Common Carp | 0 |

## Per opponent

| Deck | fight:2-A-1 | fight:2-A-2 | fight:2-A-3 | fight:2-A-4 | fight:2-A-5 | fight:2-A-6 | fight:2-A-7 | ref:starter | ref:road4 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:tide | 92% | 79% | 83% | 71% | 88% | 67% | 92% | 96% | 38% | 33% |
| 2 swarm | 83% | 96% | 71% | 75% | 63% | 71% | 71% | 79% | 100% | 21% |
| 3 big | 79% | 88% | 79% | 75% | 58% | 92% | 75% | 83% | 71% | 13% |
| 4 open | 79% | 96% | 71% | 58% | 71% | 71% | 54% | 79% | 58% | 33% |
