# Focused decks: Map 6 Gatorback Swamp (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mw --pool anhinga-spearbird,constrictor-coil,cottonmouth-matriarch,cypress-root-lurker,fire-ant-raft,marsh-mallow-hare,mudpuppy,muskrat-reedgatherer,nutria-reedcutter,planarian-splitter,raft-spider,swamp-alligator --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:tide,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7460 games in 119 s.

- The list (12): Anhinga, Burmese Python, Cottonmouth, Black Caiman, Fire Ant, Brown Hare, Mudpuppy, Muskrat, Nutria, Planarian, Raft Spider, American Alligator.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 5-1 skirmish's deck; 5-2 skirmish's deck; 5-3 skirmish's deck; 5-4 skirmish's deck; 5-5 elite's deck; 5-6 elite's deck; 5-7 miniboss's deck; reference starter deck under 5-1's field; reference deck (Map 6) under 5-2's field; expected player deck (expectedPlayerDeck) under 5-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (10 copies at 1+ Lumber, average 0.5); tide x11; heal x8 | 82% (78%-86%) | 0.5 | 0: 10, 1: 10 | 4x Brown Hare, 4x Mudpuppy, 4x Raft Spider, 3x Anhinga, 3x Cottonmouth, 2x Nutria | 6 |
| 2 | swarm | swarm (15 copies at 0 Lumber); heal x7 | 80% (75%-85%) | 0.35 | 0: 15, 1: 3, 2: 2 | 4x Brown Hare, 4x Muskrat, 4x Nutria, 3x Cottonmouth, 3x Mudpuppy, 2x Burmese Python | 7 |
| 3 | family:tide | big (10 copies at 1+ Lumber, average 0.5); tide x8; heal x6 | 73% (69%-77%) | 0.5 | 0: 10, 1: 10 | 4x Mudpuppy, 4x Muskrat, 4x Planarian, 4x Raft Spider, 2x Cottonmouth, 2x Brown Hare | 13 |
| 4 | open | big (8 copies at 1+ Lumber, average 0.6); tide x9; heal x8 | 68% (63%-73%) | 0.55 | 0: 12, 1: 5, 2: 3 | 4x Anhinga, 4x Brown Hare, 4x Mudpuppy, 4x Nutria, 3x Burmese Python, 1x Raft Spider | 0 |

## Per opponent

| Deck | fight:5-1 | fight:5-2 | fight:5-3 | fight:5-4 | fight:5-5 | fight:5-6 | fight:5-7 | ref:starter | ref:road6 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 100% | 88% | 88% | 92% | 100% | 54% | 100% | 96% | 50% | 54% |
| 2 swarm | 88% | 83% | 92% | 75% | 83% | 67% | 96% | 96% | 63% | 58% |
| 3 family:tide | 96% | 71% | 92% | 88% | 88% | 46% | 100% | 96% | 21% | 33% |
| 4 open | 79% | 83% | 92% | 79% | 88% | 63% | 83% | 79% | 21% | 17% |
