# Focused decks: Map 6 Gatorback Swamp (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mw --pool anhinga-spearbird,constrictor-coil,cottonmouth-matriarch,crocodile-ambusher,cypress-root-lurker,fire-ant-raft,marsh-mallow-hare,mudpuppy,muskrat-reedgatherer,nutria-reedcutter,planarian-splitter,raft-spider,swamp-alligator --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:tide,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7080 games in 124 s.

- The list (13): Anhinga, Burmese Python, Cottonmouth, Nile Crocodile, Black Caiman, Fire Ant, Brown Hare, Mudpuppy, Muskrat, Nutria, Planarian, Raft Spider, American Alligator.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 5-1 skirmish's deck; 5-2 skirmish's deck; 5-3 skirmish's deck; 5-4 skirmish's deck; 5-5 elite's deck; 5-6 elite's deck; 5-7 miniboss's deck; reference starter deck under 5-1's field; reference deck (Map 6) under 5-2's field; expected player deck (expectedPlayerDeck) under 5-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:tide | big (12 copies at 1+ Lumber, average 0.7); tide x8; evasion x7 | 71% (66%-76%) | 0.65 | 0: 8, 1: 11, 2: 1 | 4x Anhinga, 4x Mudpuppy, 4x Nutria, 4x Planarian, 3x Cottonmouth, 1x Burmese Python | 6 |
| 2 | open | big (8 copies at 1+ Lumber, average 0.5); tide x8; heal x8 | 71% (67%-76%) | 0.5 | 0: 12, 1: 6, 2: 2 | 4x Anhinga, 4x Brown Hare, 4x Mudpuppy, 4x Nutria, 2x Cottonmouth, 2x American Alligator | 0 |
| 3 | swarm | swarm (14 copies at 0 Lumber); heal x7 | 67% (62%-71%) | 0.3 | 0: 14, 1: 6 | 4x Brown Hare, 4x Muskrat, 3x Cottonmouth, 3x Mudpuppy, 3x Nutria, 3x Planarian | 8 |
| 4 | big | big (8 copies at 1+ Lumber, average 0.4); tide x12; heal x8 | 65% (60%-70%) | 0.4 | 0: 12, 1: 8 | 4x Anhinga, 4x Fire Ant, 4x Brown Hare, 4x Mudpuppy, 4x Muskrat | 8 |

## Per opponent

| Deck | fight:5-1 | fight:5-2 | fight:5-3 | fight:5-4 | fight:5-5 | fight:5-6 | fight:5-7 | ref:starter | ref:road6 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:tide | 100% | 83% | 92% | 25% | 75% | 50% | 100% | 75% | 33% | 79% |
| 2 open | 96% | 75% | 92% | 25% | 88% | 58% | 83% | 83% | 21% | 92% |
| 3 swarm | 88% | 54% | 92% | 21% | 71% | 79% | 100% | 71% | 13% | 79% |
| 4 big | 96% | 67% | 75% | 42% | 92% | 54% | 92% | 58% | 17% | 58% |
