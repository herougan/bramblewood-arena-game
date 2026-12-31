# Focused decks: Map 6 Gatorback Swamp (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mw --pool anhinga-spearbird,bee-forager,conch-crawler,constrictor-coil,cottonmouth-matriarch,cypress-root-lurker,diving-bell-spider,driftwood-crab,duck-paddler,field-vole,fire-ant-raft,fleetfootd,gannet-nestweaver,grey-seal-bull,marsh-mallow-hare,meadow-frog,mudpuppy,muskrat-reedgatherer,nutria-reedcutter,planarian-splitter,raft-spider,swamp-alligator,tunnel-ant,water-vole --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor anhinga-spearbird,constrictor-coil,cottonmouth-matriarch,cypress-root-lurker,fire-ant-raft,marsh-mallow-hare,mudpuppy,muskrat-reedgatherer,nutria-reedcutter,planarian-splitter,raft-spider,swamp-alligator,water-vole --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13200 games in 225 s.

- The list (24): Anhinga, Bee Forager, Conch, Burmese Python, Cottonmouth, Black Caiman, Diving Bell Spider, Driftwood Crab, Duck Paddler, Field Vole, Fire Ant, Fleetfoot'd, Northern Gannet, Grey Seal, Brown Hare, Meadow Frog, Mudpuppy, Muskrat, Nutria, Planarian, Raft Spider, American Alligator, Tunnel Ant, Water Vole.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 5-1 skirmish's deck; 5-2 skirmish's deck; 5-3 skirmish's deck; 5-4 skirmish's deck; 5-5 elite's deck; 5-6 elite's deck; 5-7 miniboss's deck; reference starter deck under 5-1's field; reference deck (Map 6) under 5-2's field; expected player deck (expectedPlayerDeck) under 5-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:tide | swarm (16 copies at 0 Lumber); tide x15 | 85% (80%-89%) | 0.2 | 0: 16, 1: 4 | 4x Anhinga, 4x Fleetfoot'd, 4x Mudpuppy, 3x Field Vole, 3x Meadow Frog, 2x Water Vole | 13 |
| 2 | open | swarm (14 copies at 0 Lumber); tide x11; poison x6 | 82% (78%-86%) | 0.3 | 0: 14, 1: 6 | 4x Fire Ant, 4x Fleetfoot'd, 4x Nutria, 3x Conch, 3x Field Vole, 2x Cottonmouth | 0 |
| 3 | big | big (8 copies at 1+ Lumber, average 0.4); tide x11 | 81% (78%-85%) | 0.4 | 0: 12, 1: 8 | 4x Grey Seal, 4x Brown Hare, 4x Muskrat, 4x Raft Spider, 3x Fleetfoot'd, 1x Field Vole | 16 |
| 4 | swarm | swarm (17 copies at 0 Lumber); tide x13; heal x8 | 80% (76%-84%) | 0.15 | 0: 17, 1: 3 | 4x Fleetfoot'd, 4x Brown Hare, 4x Mudpuppy, 3x Fire Ant, 3x Northern Gannet, 2x Conch | 11 |

## Per opponent

| Deck | fight:5-1 | fight:5-2 | fight:5-3 | fight:5-4 | fight:5-5 | fight:5-6 | fight:5-7 | ref:starter | ref:road6 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:tide | 100% | 75% | 96% | 92% | 100% | 71% | 83% | 96% | 54% | 79% |
| 2 open | 100% | 79% | 88% | 83% | 92% | 71% | 88% | 96% | 29% | 96% |
| 3 big | 96% | 83% | 100% | 96% | 100% | 38% | 96% | 100% | 25% | 79% |
| 4 swarm | 100% | 79% | 92% | 100% | 96% | 54% | 79% | 92% | 17% | 88% |
