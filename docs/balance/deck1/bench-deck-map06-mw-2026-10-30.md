# Focused decks: Map 6 Gatorback Swamp (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mw --pool anhinga-spearbird,bee-forager,caiman-hatchling,conch-crawler,constrictor-coil,cottonmouth-matriarch,crocodile-ambusher,cypress-root-lurker,diving-bell-spider,driftwood-crab,fire-ant-raft,fleetfootd,gannet-nestweaver,grass-snake,grey-seal-bull,hedgehog-scout,marsh-mallow-hare,meadow-frog,mudpuppy,muskrat-reedgatherer,nutria-reedcutter,planarian-splitter,raft-spider,swamp-alligator,tunnel-ant,water-vole --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor anhinga-spearbird,caiman-hatchling,constrictor-coil,cottonmouth-matriarch,crocodile-ambusher,cypress-root-lurker,fire-ant-raft,marsh-mallow-hare,mudpuppy,muskrat-reedgatherer,nutria-reedcutter,planarian-splitter,raft-spider,swamp-alligator --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13120 games in 240 s.

- The list (26): Anhinga, Bee Forager, Caiman Hatchling, Conch, Burmese Python, Cottonmouth, Nile Crocodile, Black Caiman, Diving Bell Spider, Driftwood Crab, Fire Ant, Fleetfoot'd, Northern Gannet, Grass Snake, Grey Seal, Hedgehog Scout, Brown Hare, Meadow Frog, Mudpuppy, Muskrat, Nutria, Planarian, Raft Spider, American Alligator, Tunnel Ant, Water Vole.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 5-1 skirmish's deck; 5-2 skirmish's deck; 5-3 skirmish's deck; 5-4 skirmish's deck; 5-5 elite's deck; 5-6 elite's deck; 5-7 miniboss's deck; reference starter deck under 5-1's field; reference deck (Map 6) under 5-2's field; expected player deck (expectedPlayerDeck) under 5-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:tide | heal x11; tide x10 | 78% (73%-82%) | 0.35 | 0: 13, 1: 7 | 4x Fire Ant, 4x Brown Hare, 4x Mudpuppy, 3x Bee Forager, 3x Tunnel Ant, 2x Conch | 12 |
| 2 | swarm | swarm (14 copies at 0 Lumber); tide x15 | 73% (68%-77%) | 0.3 | 0: 14, 1: 6 | 4x Fleetfoot'd, 4x Mudpuppy, 4x Raft Spider, 3x Conch, 3x Water Vole, 2x Cottonmouth | 11 |
| 3 | open | swarm (15 copies at 0 Lumber); guard x8; tide x8 | 73% (68%-77%) | 0.25 | 0: 15, 1: 5 | 4x Black Caiman, 4x Fleetfoot'd, 4x Brown Hare, 4x Mudpuppy, 3x Caiman Hatchling, 1x Cottonmouth | 0 |
| 4 | big | big (9 copies at 1+ Lumber, average 0.5); tide x11 | 58% (52%-63%) | 0.45 | 0: 11, 1: 9 | 4x Fleetfoot'd, 4x Nutria, 4x Raft Spider, 3x Bee Forager, 3x Grass Snake, 2x Planarian | 16 |

## Per opponent

| Deck | fight:5-1 | fight:5-2 | fight:5-3 | fight:5-4 | fight:5-5 | fight:5-6 | fight:5-7 | ref:starter | ref:road6 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:tide | 92% | 79% | 88% | 58% | 96% | 92% | 96% | 83% | 25% | 67% |
| 2 swarm | 92% | 83% | 88% | 54% | 88% | 67% | 79% | 88% | 17% | 71% |
| 3 open | 100% | 92% | 92% | 46% | 92% | 42% | 92% | 79% | 13% | 79% |
| 4 big | 83% | 63% | 92% | 46% | 67% | 50% | 75% | 67% | 4% | 33% |
