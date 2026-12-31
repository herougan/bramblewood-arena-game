# Focused decks: Map 6 Gatorback Swamp (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mw --pool anhinga-spearbird,constrictor-coil,cottonmouth-matriarch,cypress-root-lurker,fire-ant-raft,marsh-mallow-hare,mudpuppy,muskrat-reedgatherer,nutria-reedcutter,planarian-splitter,raft-spider,swamp-alligator,water-vole --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:tide,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7160 games in 94 s.

- The list (13): Anhinga, Burmese Python, Cottonmouth, Black Caiman, Fire Ant, Brown Hare, Mudpuppy, Muskrat, Nutria, Planarian, Raft Spider, American Alligator, Water Vole.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 5-1 skirmish's deck; 5-2 skirmish's deck; 5-3 skirmish's deck; 5-4 skirmish's deck; 5-5 elite's deck; 5-6 elite's deck; 5-7 miniboss's deck; reference starter deck under 5-1's field; reference deck (Map 6) under 5-2's field; expected player deck (expectedPlayerDeck) under 5-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (10 copies at 1+ Lumber, average 0.5); evasion x6 | 83% (78%-88%) | 0.5 | 0: 10, 1: 10 | 4x Brown Hare, 4x Nutria, 4x Planarian, 3x Anhinga, 3x Cottonmouth, 2x Muskrat | 7 |
| 2 | open | big (12 copies at 1+ Lumber, average 0.8); tide x7 | 81% (76%-85%) | 0.75 | 0: 8, 1: 9, 2: 3 | 4x Mudpuppy, 4x Nutria, 4x Planarian, 3x Anhinga, 3x Burmese Python, 2x Cottonmouth | 0 |
| 3 | family:tide | tide x8 | 78% (73%-82%) | 0.35 | 0: 13, 1: 7 | 4x Mudpuppy, 4x Muskrat, 4x Raft Spider, 3x Cottonmouth, 3x Water Vole, 2x Nutria | 12 |
| 4 | swarm | swarm (14 copies at 0 Lumber); tide x10; heal x8 | 73% (68%-78%) | 0.3 | 0: 14, 1: 6 | 4x Brown Hare, 4x Mudpuppy, 3x Anhinga, 3x Fire Ant, 3x Muskrat, 3x Nutria | 10 |

## Per opponent

| Deck | fight:5-1 | fight:5-2 | fight:5-3 | fight:5-4 | fight:5-5 | fight:5-6 | fight:5-7 | ref:starter | ref:road6 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 83% | 83% | 88% | 88% | 83% | 75% | 92% | 88% | 58% | 92% |
| 2 open | 83% | 92% | 92% | 79% | 96% | 54% | 92% | 96% | 38% | 88% |
| 3 family:tide | 92% | 75% | 96% | 88% | 92% | 38% | 88% | 92% | 38% | 83% |
| 4 swarm | 88% | 63% | 88% | 79% | 100% | 42% | 92% | 88% | 17% | 75% |
