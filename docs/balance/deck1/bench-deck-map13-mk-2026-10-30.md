# Focused decks: Map 13 Mangrove Shallows (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mk --pool alligator-gar,anhinga-spearbird,archerfish,banded-sea-krait,cottonmouth-matriarch,driftwood-crab,electric-catfish,electric-ray,fishing-cat,giant-cave-huntsman,great-crested-grebe,grey-seal-bull,horseshoe-crab,ironclaw-fiddler,leafy-sea-dragon,mangrove-kingfisher,mangrove-manatee,mangrove-monitor,mangrove-mudskipper,mudpuppy,newt-doctor,nutria-reedcutter,planarian-splitter,proboscis-monkey,redwood-woodpecker,sawfish,swordfish-spearman,talon-archer,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor alligator-gar,anhinga-spearbird,archerfish,banded-sea-krait,driftwood-crab,electric-catfish,electric-ray,fishing-cat,horseshoe-crab,ironclaw-fiddler,leafy-sea-dragon,mangrove-kingfisher,mangrove-manatee,mangrove-monitor,mangrove-mudskipper,nutria-reedcutter,proboscis-monkey,sawfish --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13040 games in 190 s.

- The list (30): Alligator Gar, Anhinga, Archerfish, Banded Sea Krait, Cottonmouth, Driftwood Crab, Electric Catfish, Electric Ray, Fishing Cat, Huntsman Spider, Great Crested Grebe, Grey Seal, Horseshoe Crab, Fiddler Crab, Leafy Sea Dragon, Kingfisher, Manatee, Water Monitor, Mudskipper, Mudpuppy, Eastern Newt, Nutria, Planarian, Proboscis Monkey, Pileated Woodpecker, Sawfish, Swordfish, Red-tailed Hawk, Wolf Spider, Yellow-bellied Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 9-1 skirmish's deck; 9-2 skirmish's deck; 9-3 skirmish's deck; 9-4 skirmish's deck; 9-5 elite's deck; 9-6 elite's deck; 9-7 miniboss's deck; reference starter deck under 9-1's field; reference deck (Map 13) under 9-2's field; expected player deck (expectedPlayerDeck) under 9-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (9 copies at 1+ Lumber, average 0.5); heal x7 | 88% (84%-91%) | 0.45 | 0: 11, 1: 9 | 4x Eastern Newt, 4x Nutria, 3x Electric Catfish, 3x Kingfisher, 3x Mudpuppy, 3x Wolf Spider | 0 |
| 2 | economy | big (12 copies at 1+ Lumber, average 0.6); economy (6 resource makers) | 85% (81%-89%) | 0.6 | 0: 8, 1: 12 | 4x Driftwood Crab, 4x Mudskipper, 4x Eastern Newt, 3x Kingfisher, 3x Wolf Spider, 2x Red-tailed Hawk | 10 |
| 3 | big | big (12 copies at 1+ Lumber, average 0.6); tide x8; poison x6 | 77% (72%-81%) | 0.6 | 0: 8, 1: 12 | 4x Banded Sea Krait, 4x Mudskipper, 4x Mudpuppy, 3x Electric Catfish, 3x Kingfisher, 2x Cottonmouth | 11 |
| 4 | swarm | swarm (14 copies at 0 Lumber); tide x11; heal x7 | 76% (71%-81%) | 0.3 | 0: 14, 1: 6 | 4x Mudskipper, 4x Mudpuppy, 3x Alligator Gar, 3x Cottonmouth, 3x Eastern Newt, 3x Nutria | 11 |

## Per opponent

| Deck | fight:9-1 | fight:9-2 | fight:9-3 | fight:9-4 | fight:9-5 | fight:9-6 | fight:9-7 | ref:starter | ref:road13 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 96% | 100% | 88% | 100% | 50% | 96% | 92% | 100% | 58% | 96% |
| 2 economy | 96% | 100% | 83% | 96% | 63% | 96% | 75% | 100% | 50% | 92% |
| 3 big | 92% | 96% | 79% | 83% | 54% | 92% | 75% | 88% | 21% | 88% |
| 4 swarm | 92% | 92% | 67% | 92% | 46% | 88% | 83% | 83% | 33% | 83% |
