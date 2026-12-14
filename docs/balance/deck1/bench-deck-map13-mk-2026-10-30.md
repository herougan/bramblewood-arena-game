# Focused decks: Map 13 Mangrove Shallows (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mk --pool alligator-gar,anhinga-spearbird,archerfish,banded-sea-krait,booming-bittern,cottonmouth-matriarch,driftwood-crab,electric-catfish,electric-ray,fishing-cat,giant-cave-huntsman,great-crested-grebe,grey-seal-bull,horseshoe-crab,ironclaw-fiddler,leafy-sea-dragon,mangrove-kingfisher,mangrove-manatee,mangrove-monitor,mangrove-mudskipper,mudpuppy,newt-doctor,nutria-reedcutter,old-sturgeon,proboscis-monkey,redwood-woodpecker,sawfish,swordfish-spearman,talon-archer,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor alligator-gar,anhinga-spearbird,archerfish,banded-sea-krait,booming-bittern,driftwood-crab,electric-catfish,electric-ray,fishing-cat,horseshoe-crab,ironclaw-fiddler,leafy-sea-dragon,mangrove-kingfisher,mangrove-manatee,mangrove-monitor,mangrove-mudskipper,nutria-reedcutter,proboscis-monkey,sawfish --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13060 games in 173 s.

- The list (31): Alligator Gar, Anhinga, Archerfish, Banded Sea Krait, Eurasian Bittern, Cottonmouth, Driftwood Crab, Electric Catfish, Electric Ray, Fishing Cat, Huntsman Spider, Great Crested Grebe, Grey Seal, Horseshoe Crab, Fiddler Crab, Leafy Sea Dragon, Kingfisher, Manatee, Water Monitor, Mudskipper, Mudpuppy, Eastern Newt, Nutria, Sturgeon, Proboscis Monkey, Pileated Woodpecker, Sawfish, Swordfish, Red-tailed Hawk, Wolf Spider, Yellow-bellied Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 9-1 skirmish's deck; 9-2 skirmish's deck; 9-3 skirmish's deck; 9-4 skirmish's deck; 9-5 elite's deck; 9-6 elite's deck; 9-7 miniboss's deck; reference starter deck under 9-1's field; reference deck (Map 13) under 9-2's field; expected player deck (expectedPlayerDeck) under 9-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (12 copies at 1+ Lumber, average 0.6) | 87% (83%-91%) | 0.6 | 0: 8, 1: 12 | 4x Mudskipper, 4x Eastern Newt, 3x Banded Sea Krait, 3x Electric Catfish, 3x Sawfish, 3x Wolf Spider | 7 |
| 2 | open | big (9 copies at 1+ Lumber, average 0.5); tide x8; heal x7 | 87% (83%-91%) | 0.45 | 0: 11, 1: 9 | 4x Mudskipper, 4x Mudpuppy, 3x Electric Catfish, 3x Kingfisher, 3x Eastern Newt, 3x Sawfish | 0 |
| 3 | economy | big (16 copies at 1+ Lumber, average 0.8); economy (6 resource makers); ranged x9 | 84% (79%-88%) | 0.8 | 0: 4, 1: 16 | 4x Driftwood Crab, 4x Electric Ray, 4x Eastern Newt, 3x Electric Catfish, 3x Wolf Spider, 2x Red-tailed Hawk | 14 |
| 4 | swarm | swarm (15 copies at 0 Lumber); heal x8; tide x7 | 78% (74%-83%) | 0.25 | 0: 15, 1: 5 | 4x Mudpuppy, 4x Eastern Newt, 4x Nutria, 3x Kingfisher, 3x Mudskipper, 2x Water Monitor | 7 |

## Per opponent

| Deck | fight:9-1 | fight:9-2 | fight:9-3 | fight:9-4 | fight:9-5 | fight:9-6 | fight:9-7 | ref:starter | ref:road13 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 100% | 100% | 92% | 92% | 92% | 92% | 83% | 88% | 38% | 96% |
| 2 open | 100% | 100% | 92% | 100% | 83% | 96% | 79% | 83% | 42% | 96% |
| 3 economy | 83% | 92% | 83% | 79% | 88% | 88% | 79% | 83% | 63% | 100% |
| 4 swarm | 100% | 88% | 71% | 79% | 83% | 88% | 54% | 92% | 29% | 100% |
