# Focused decks: Map 4 Lilypad Reach (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mp --pool beaver-builder,beaver-lumberjack,bee-forager,bramble-sprout,conch-crawler,driftwood-crab,duck-paddler,duckling,fleetfootd,grass-snake,grey-seal-bull,guppy,hedgehog-scout,lodge-engineer,lotus-frog,meadow-frog,muskrat-reedgatherer,old-sturgeon,otter-guard,raft-spider,river-carp,riverworks-bastion,water-shrew,water-vole --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor beaver-builder,beaver-lumberjack,duck-paddler,grass-snake,lodge-engineer,lotus-frog,muskrat-reedgatherer,old-sturgeon,raft-spider,riverworks-bastion,water-shrew,water-vole --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13340 games in 294 s.

- The list (24): Beaver, Beaver Lumberjack, Bee Forager, Bramble Sprout, Conch, Driftwood Crab, Duck Paddler, Duckling, Fleetfoot'd, Grass Snake, Grey Seal, Guppy, Hedgehog Scout, Lodge Engineer, Green Frog, Meadow Frog, Muskrat, Sturgeon, Otter Guard, Raft Spider, Common Carp, Riverworks Bastion, Water Shrew, Water Vole.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-A-1 skirmish's deck; 2-A-2 skirmish's deck; 2-A-3 skirmish's deck; 2-A-4 skirmish's deck; 2-A-5 elite's deck; 2-A-6 elite's deck; 2-A-7 elite's deck; reference starter deck under 2-A-1's field; reference deck (Map 4) under 2-A-2's field; expected player deck (expectedPlayerDeck) under 2-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (11 copies at 1+ Lumber, average 0.6); economy (4 resource makers); armor x8; tide x8 | 68% (63%-72%) | 0.55 | 0: 9, 1: 11 | 4x Driftwood Crab, 4x Fleetfoot'd, 4x Sturgeon, 3x Beaver Lumberjack, 3x Green Frog, 2x Common Carp | 0 |
| 2 | swarm | swarm (14 copies at 0 Lumber); tide x8; cleave x7 | 65% (60%-70%) | 0.3 | 0: 14, 1: 6 | 4x Beaver, 4x Fleetfoot'd, 4x Sturgeon, 3x Beaver Lumberjack, 3x Bee Forager, 2x Otter Guard | 9 |
| 3 | big | big (8 copies at 1+ Lumber, average 0.4); tide x8; strike-first x8 | 48% (43%-53%) | 0.4 | 0: 12, 1: 8 | 4x Fleetfoot'd, 4x Grey Seal, 4x Green Frog, 4x Muskrat, 3x Water Shrew, 1x Guppy | 13 |
| 4 | family:tide | big (15 copies at 1+ Lumber, average 0.8); economy (4 resource makers); armor x8; tide x8 | 45% (40%-51%) | 0.75 | 0: 5, 1: 15 | 4x Driftwood Crab, 4x Muskrat, 4x Sturgeon, 4x Raft Spider, 3x Green Frog, 1x Guppy | 9 |

## Per opponent

| Deck | fight:2-A-1 | fight:2-A-2 | fight:2-A-3 | fight:2-A-4 | fight:2-A-5 | fight:2-A-6 | fight:2-A-7 | ref:starter | ref:road4 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 100% | 79% | 79% | 83% | 50% | 79% | 71% | 92% | 21% | 21% |
| 2 swarm | 96% | 79% | 71% | 67% | 71% | 75% | 71% | 71% | 33% | 17% |
| 3 big | 96% | 21% | 38% | 54% | 38% | 63% | 67% | 88% | 0% | 17% |
| 4 family:tide | 96% | 75% | 29% | 50% | 25% | 42% | 63% | 54% | 4% | 17% |
