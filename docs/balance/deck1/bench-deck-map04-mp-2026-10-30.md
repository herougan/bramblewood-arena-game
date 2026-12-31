# Focused decks: Map 4 Lilypad Reach (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mp --pool beaver-builder,bee-forager,bramble-sprout,conch-crawler,driftwood-crab,duck-paddler,duckling,field-vole,fleetfootd,grey-seal-bull,lodge-engineer,lotus-frog,meadow-frog,muskrat-reedgatherer,otter-guard,raft-spider,river-carp,river-dolphin,riverworks-bastion,terrier-pup --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor beaver-builder,duck-paddler,lodge-engineer,lotus-frog,muskrat-reedgatherer,raft-spider,river-dolphin,riverworks-bastion --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13020 games in 204 s.

- The list (20): Beaver, Bee Forager, Bramble Sprout, Conch, Driftwood Crab, Duck Paddler, Duckling, Field Vole, Fleetfoot'd, Grey Seal, Lodge Engineer, Green Frog, Meadow Frog, Muskrat, Otter Guard, Raft Spider, Common Carp, River Dolphin, Riverworks Bastion, Terrier Pup.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-A-1 skirmish's deck; 2-A-2 skirmish's deck; 2-A-3 skirmish's deck; 2-A-4 skirmish's deck; 2-A-5 elite's deck; 2-A-6 elite's deck; 2-A-7 elite's deck; reference starter deck under 2-A-1's field; reference deck (Map 4) under 2-A-2's field; expected player deck (expectedPlayerDeck) under 2-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:tide | big (8 copies at 1+ Lumber, average 0.4); tide x12 | 78% (73%-83%) | 0.4 | 0: 12, 1: 8 | 4x Fleetfoot'd, 4x Raft Spider, 4x River Dolphin, 3x Bee Forager, 3x Muskrat, 2x Duck Paddler | 10 |
| 2 | swarm | swarm (16 copies at 0 Lumber); tide x8 | 78% (72%-83%) | 0.2 | 0: 16, 1: 4 | 4x Beaver, 4x Field Vole, 4x Fleetfoot'd, 4x River Dolphin, 2x Bee Forager, 2x Muskrat | 10 |
| 3 | open | tide x7 | 72% (67%-78%) | 0.35 | 0: 13, 1: 7 | 4x Field Vole, 4x Common Carp, 4x River Dolphin, 3x Muskrat, 3x Raft Spider, 2x Terrier Pup | 0 |
| 4 | big | big (10 copies at 1+ Lumber, average 0.7) | 71% (66%-77%) | 0.7 | 0: 10, 1: 6, 2: 4 | 4x Field Vole, 4x Lodge Engineer, 4x Muskrat, 4x Raft Spider, 2x Driftwood Crab, 2x Duck Paddler | 10 |

## Per opponent

| Deck | fight:2-A-1 | fight:2-A-2 | fight:2-A-3 | fight:2-A-4 | fight:2-A-5 | fight:2-A-6 | fight:2-A-7 | ref:starter | ref:road4 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:tide | 88% | 92% | 75% | 88% | 83% | 75% | 75% | 96% | 79% | 29% |
| 2 swarm | 88% | 88% | 83% | 83% | 71% | 71% | 67% | 75% | 83% | 67% |
| 3 open | 67% | 96% | 75% | 50% | 75% | 83% | 58% | 79% | 71% | 67% |
| 4 big | 63% | 88% | 88% | 54% | 92% | 67% | 71% | 63% | 50% | 79% |
