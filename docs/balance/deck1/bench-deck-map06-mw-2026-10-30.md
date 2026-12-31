# Focused decks: Map 6 Gatorback Swamp (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mw --pool anhinga-spearbird,bee-forager,conch-crawler,constrictor-coil,cottonmouth-matriarch,cypress-root-lurker,diving-bell-spider,driftwood-crab,duck-paddler,fire-ant-raft,fleetfootd,gannet-nestweaver,grey-seal-bull,marsh-mallow-hare,meadow-frog,mudpuppy,muskrat-reedgatherer,nutria-reedcutter,planarian-splitter,raft-spider,swamp-alligator,tunnel-ant,water-vole --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor anhinga-spearbird,constrictor-coil,cottonmouth-matriarch,cypress-root-lurker,fire-ant-raft,marsh-mallow-hare,mudpuppy,muskrat-reedgatherer,nutria-reedcutter,planarian-splitter,raft-spider,swamp-alligator --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13300 games in 285 s.

- The list (23): Anhinga, Bee Forager, Conch, Burmese Python, Cottonmouth, Black Caiman, Diving Bell Spider, Driftwood Crab, Duck Paddler, Fire Ant, Fleetfoot'd, Northern Gannet, Grey Seal, Brown Hare, Meadow Frog, Mudpuppy, Muskrat, Nutria, Planarian, Raft Spider, American Alligator, Tunnel Ant, Water Vole.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 5-1 skirmish's deck; 5-2 skirmish's deck; 5-3 skirmish's deck; 5-4 skirmish's deck; 5-5 elite's deck; 5-6 elite's deck; 5-7 miniboss's deck; reference starter deck under 5-1's field; reference deck (Map 6) under 5-2's field; expected player deck (expectedPlayerDeck) under 5-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber); tide x11; heal x7 | 81% (77%-85%) | 0.25 | 0: 15, 1: 5 | 4x Fleetfoot'd, 4x Mudpuppy, 4x Water Vole, 3x Brown Hare, 3x Raft Spider, 2x Cottonmouth | 8 |
| 2 | open | tide x8; poison x7 | 79% (74%-83%) | 0.35 | 0: 13, 1: 7 | 4x Fire Ant, 4x Fleetfoot'd, 3x Bee Forager, 3x Cottonmouth, 3x Brown Hare, 3x Water Vole | 0 |
| 3 | big | big (10 copies at 1+ Lumber, average 0.5); tide x14 | 76% (72%-80%) | 0.5 | 0: 10, 1: 10 | 4x Fleetfoot'd, 4x Mudpuppy, 4x Raft Spider, 3x Cottonmouth, 3x Driftwood Crab, 2x Conch | 13 |
| 4 | family:tide | tide x14; armor x6 | 76% (72%-80%) | 0.35 | 0: 13, 1: 7 | 4x Fleetfoot'd, 4x Raft Spider, 3x Conch, 3x Grey Seal, 3x Brown Hare, 3x Nutria | 13 |

## Per opponent

| Deck | fight:5-1 | fight:5-2 | fight:5-3 | fight:5-4 | fight:5-5 | fight:5-6 | fight:5-7 | ref:starter | ref:road6 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 79% | 96% | 100% | 96% | 79% | 83% | 96% | 54% | 29% |
| 2 open | 96% | 71% | 88% | 92% | 96% | 92% | 75% | 92% | 46% | 42% |
| 3 big | 96% | 83% | 88% | 100% | 100% | 50% | 88% | 100% | 25% | 33% |
| 4 family:tide | 96% | 83% | 92% | 92% | 100% | 63% | 83% | 96% | 38% | 17% |
