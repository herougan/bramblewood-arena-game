# Focused decks: Map 13 Mangrove Shallows (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mk --pool alligator-gar,anhinga-spearbird,archerfish,banded-sea-krait,driftwood-crab,electric-catfish,electric-ray,fishing-cat,horseshoe-crab,ironclaw-fiddler,leafy-sea-dragon,mangrove-kingfisher,mangrove-manatee,mangrove-monitor,mangrove-mudskipper,nutria-reedcutter,proboscis-monkey,sawfish --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:tide,family:cleave,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7420 games in 129 s.

- The list (18): Alligator Gar, Anhinga, Archerfish, Banded Sea Krait, Driftwood Crab, Electric Catfish, Electric Ray, Fishing Cat, Horseshoe Crab, Fiddler Crab, Leafy Sea Dragon, Kingfisher, Manatee, Water Monitor, Mudskipper, Nutria, Proboscis Monkey, Sawfish.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 9-1 skirmish's deck; 9-2 skirmish's deck; 9-3 skirmish's deck; 9-4 skirmish's deck; 9-5 elite's deck; 9-6 elite's deck; 9-7 miniboss's deck; reference starter deck under 9-1's field; reference deck (Map 13) under 9-2's field; expected player deck (expectedPlayerDeck) under 9-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:cleave | big (16 copies at 1+ Lumber, average 0.8); cleave x10; tide x7 | 83% (78%-87%) | 0.8 | 0: 4, 1: 16 | 4x Mudskipper, 4x Sawfish, 3x Electric Catfish, 3x Electric Ray, 3x Fishing Cat, 3x Kingfisher | 8 |
| 2 | family:tide | big (16 copies at 1+ Lumber, average 0.8); tide x8; ranged x7 | 82% (77%-86%) | 0.8 | 0: 4, 1: 16 | 4x Electric Ray, 4x Nutria, 4x Proboscis Monkey, 3x Electric Catfish, 3x Kingfisher, 2x Banded Sea Krait | 13 |
| 3 | big | big (12 copies at 1+ Lumber, average 0.6); tide x10; flying x6 | 75% (71%-80%) | 0.6 | 0: 8, 1: 12 | 4x Mudskipper, 4x Nutria, 3x Anhinga, 3x Driftwood Crab, 3x Kingfisher, 3x Manatee | 13 |
| 4 | open | big (16 copies at 1+ Lumber, average 0.8); tide x15; ranged x7 | 68% (63%-74%) | 0.8 | 0: 4, 1: 16 | 4x Anhinga, 4x Electric Ray, 4x Mudskipper, 3x Alligator Gar, 3x Electric Catfish, 2x Fishing Cat | 0 |

## Per opponent

| Deck | fight:9-1 | fight:9-2 | fight:9-3 | fight:9-4 | fight:9-5 | fight:9-6 | fight:9-7 | ref:starter | ref:road13 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:cleave | 100% | 96% | 92% | 75% | 71% | 83% | 79% | 92% | 58% | 83% |
| 2 family:tide | 88% | 92% | 75% | 92% | 63% | 88% | 88% | 100% | 38% | 96% |
| 3 big | 92% | 96% | 75% | 75% | 50% | 83% | 88% | 83% | 21% | 92% |
| 4 open | 75% | 83% | 71% | 79% | 46% | 67% | 83% | 92% | 17% | 71% |
