# Focused decks: Map 13 Mangrove Shallows (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mk --pool alligator-gar,anhinga-spearbird,archerfish,banded-sea-krait,booming-bittern,driftwood-crab,electric-catfish,electric-ray,fishing-cat,horseshoe-crab,ironclaw-fiddler,leafy-sea-dragon,mangrove-kingfisher,mangrove-manatee,mangrove-monitor,mangrove-mudskipper,nutria-reedcutter,proboscis-monkey,sawfish --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:tide,family:cleave,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7440 games in 95 s.

- The list (19): Alligator Gar, Anhinga, Archerfish, Banded Sea Krait, Eurasian Bittern, Driftwood Crab, Electric Catfish, Electric Ray, Fishing Cat, Horseshoe Crab, Fiddler Crab, Leafy Sea Dragon, Kingfisher, Manatee, Water Monitor, Mudskipper, Nutria, Proboscis Monkey, Sawfish.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 9-1 skirmish's deck; 9-2 skirmish's deck; 9-3 skirmish's deck; 9-4 skirmish's deck; 9-5 elite's deck; 9-6 elite's deck; 9-7 miniboss's deck; reference starter deck under 9-1's field; reference deck (Map 13) under 9-2's field; expected player deck (expectedPlayerDeck) under 9-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (12 copies at 1+ Lumber, average 0.6); tide x10; ranged x7 | 89% (85%-92%) | 0.6 | 0: 8, 1: 12 | 4x Electric Ray, 4x Mudskipper, 4x Nutria, 3x Electric Catfish, 3x Kingfisher, 2x Alligator Gar | 0 |
| 2 | family:cleave | big (13 copies at 1+ Lumber, average 0.7); cleave x9 | 81% (77%-86%) | 0.65 | 0: 7, 1: 13 | 4x Leafy Sea Dragon, 4x Mudskipper, 3x Kingfisher, 3x Water Monitor, 3x Nutria, 3x Sawfish | 10 |
| 3 | big | big (12 copies at 1+ Lumber, average 0.6); tide x10; guard x6 | 79% (74%-83%) | 0.6 | 0: 8, 1: 12 | 4x Mudskipper, 4x Nutria, 4x Proboscis Monkey, 3x Driftwood Crab, 3x Kingfisher, 2x Manatee | 9 |
| 4 | family:tide | big (16 copies at 1+ Lumber, average 0.8); tide x17; ranged x7 | 75% (70%-80%) | 0.8 | 0: 4, 1: 16 | 4x Electric Ray, 4x Mudskipper, 3x Alligator Gar, 3x Anhinga, 3x Electric Catfish, 3x Manatee | 7 |

## Per opponent

| Deck | fight:9-1 | fight:9-2 | fight:9-3 | fight:9-4 | fight:9-5 | fight:9-6 | fight:9-7 | ref:starter | ref:road13 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 100% | 100% | 96% | 83% | 92% | 92% | 96% | 88% | 42% | 100% |
| 2 family:cleave | 96% | 100% | 88% | 88% | 96% | 92% | 54% | 63% | 50% | 88% |
| 3 big | 100% | 92% | 71% | 83% | 100% | 83% | 50% | 83% | 33% | 92% |
| 4 family:tide | 100% | 100% | 88% | 83% | 96% | 67% | 54% | 67% | 17% | 79% |
