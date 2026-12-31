# Focused decks: Map 13 Mangrove Shallows (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mk --pool alligator-gar,anhinga-spearbird,archerfish,banded-sea-krait,driftwood-crab,electric-catfish,electric-ray,fishing-cat,horseshoe-crab,ironclaw-fiddler,leafy-sea-dragon,mangrove-kingfisher,mangrove-manatee,mangrove-monitor,mangrove-mudskipper,nutria-reedcutter,proboscis-monkey,sawfish --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:tide,family:cleave,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6740 games in 82 s.

- The list (18): Alligator Gar, Anhinga, Archerfish, Banded Sea Krait, Driftwood Crab, Electric Catfish, Electric Ray, Fishing Cat, Horseshoe Crab, Fiddler Crab, Leafy Sea Dragon, Kingfisher, Manatee, Water Monitor, Mudskipper, Nutria, Proboscis Monkey, Sawfish.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 9-1 skirmish's deck; 9-2 skirmish's deck; 9-3 skirmish's deck; 9-4 skirmish's deck; 9-5 elite's deck; 9-6 elite's deck; 9-7 miniboss's deck; reference starter deck under 9-1's field; reference deck (Map 13) under 9-2's field; expected player deck (expectedPlayerDeck) under 9-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (12 copies at 1+ Lumber, average 0.6); tide x11 | 80% (75%-84%) | 0.6 | 0: 8, 1: 12 | 4x Electric Ray, 4x Mudskipper, 4x Nutria, 3x Kingfisher, 3x Manatee, 2x Horseshoe Crab | 13 |
| 2 | open | big (16 copies at 1+ Lumber, average 0.8); economy (4 resource makers); tide x6 | 77% (72%-82%) | 0.8 | 0: 4, 1: 16 | 4x Driftwood Crab, 4x Leafy Sea Dragon, 4x Mudskipper, 3x Electric Catfish, 3x Kingfisher, 2x Alligator Gar | 0 |
| 3 | family:tide | big (12 copies at 1+ Lumber, average 0.6); tide x8; cleave x8 | 75% (71%-80%) | 0.6 | 0: 8, 1: 12 | 4x Mudskipper, 4x Nutria, 4x Proboscis Monkey, 3x Fishing Cat, 3x Horseshoe Crab, 2x Kingfisher | 14 |
| 4 | family:cleave | big (16 copies at 1+ Lumber, average 0.8); tide x10; cleave x10 | 71% (66%-77%) | 0.8 | 0: 4, 1: 16 | 4x Water Monitor, 4x Mudskipper, 3x Alligator Gar, 3x Electric Ray, 3x Fishing Cat, 3x Kingfisher | 11 |

## Per opponent

| Deck | fight:9-1 | fight:9-2 | fight:9-3 | fight:9-4 | fight:9-5 | fight:9-6 | fight:9-7 | ref:starter | ref:road13 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 88% | 96% | 83% | 88% | 63% | 88% | 96% | 83% | 29% | 83% |
| 2 open | 96% | 92% | 92% | 79% | 58% | 75% | 83% | 88% | 33% | 71% |
| 3 family:tide | 96% | 96% | 83% | 67% | 50% | 71% | 88% | 92% | 25% | 88% |
| 4 family:cleave | 75% | 92% | 79% | 71% | 58% | 75% | 75% | 92% | 29% | 67% |
