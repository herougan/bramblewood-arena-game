# Focused decks: Map 6 The Sunken Grove (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map ms --pool alligator-gar,anhinga-spearbird,baby-horned-capybara,banded-sea-krait,blue-ringed-octopus,constrictor-coil,cottonmouth-matriarch,cypress-root-lurker,giant-cave-huntsman,greater-siren,hedgehog-herbalist,mudpuppy,muskrat-reedgatherer,newt-doctor,nutria-reedcutter,planarian-splitter,redwood-woodpecker,river-carp,swamp-alligator,swamp-rabbit,swordfish-spearman,velvet-worm,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor constrictor-coil,cottonmouth-matriarch,cypress-root-lurker,hedgehog-herbalist,mudpuppy,muskrat-reedgatherer,newt-doctor,nutria-reedcutter,river-carp,swamp-alligator,velvet-worm --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12698 games in 170 s.

- The list (23): Alligator Gar, Anhinga, Capybara, Banded Sea Krait, Blue-ringed Octopus, Burmese Python, Cottonmouth, Black Caiman, Huntsman Spider, Greater Siren, Hedgehog Matron, Mudpuppy, Muskrat, Eastern Newt, Nutria, Planarian, Pileated Woodpecker, Common Carp, American Alligator, Swamp Rabbit, Swordfish, Velvet Worm, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 5-A-1 skirmish's deck; 5-A-2 skirmish's deck; 5-A-3 skirmish's deck; 5-A-4 boss's deck; reference starter deck under 5-A-1's field; reference deck (Map 15) under 5-A-2's field; expected player deck (expectedPlayerDeck) under 5-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); tide x11; heal x6 | 91% (87%-95%) | 0.3 | 0: 14, 1: 6 | 4x Mudpuppy, 4x Muskrat, 4x Swamp Rabbit, 3x Swordfish, 3x Wolf Spider, 2x Eastern Newt | 11 |
| 2 | big | big (8 copies at 1+ Lumber, average 0.4); heal x8 | 90% (86%-95%) | 0.4 | 0: 12, 1: 8 | 4x Mudpuppy, 4x Muskrat, 4x Eastern Newt, 3x Hedgehog Matron, 3x Wolf Spider, 2x Banded Sea Krait | 9 |
| 3 | family:tide | big (9 copies at 1+ Lumber, average 0.5); heal x11; tide x10 | 84% (79%-89%) | 0.45 | 0: 11, 1: 9 | 4x Mudpuppy, 4x Eastern Newt, 3x Capybara, 3x Cottonmouth, 3x Greater Siren, 3x Swordfish | 7 |
| 4 | open | big (9 copies at 1+ Lumber, average 0.5); tide x11; heal x11 | 84% (79%-89%) | 0.45 | 0: 11, 1: 9 | 4x Anhinga, 4x Mudpuppy, 4x Eastern Newt, 3x Greater Siren, 3x Muskrat, 2x Cottonmouth | 0 |

## Per opponent

| Deck | fight:5-A-1 | fight:5-A-2 | fight:5-A-3 | fight:5-A-4 | ref:starter | ref:road15 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 96% | 88% | 75% | 100% | 83% | 96% |
| 2 big | 100% | 100% | 92% | 83% | 96% | 67% | 96% |
| 3 family:tide | 100% | 92% | 71% | 67% | 88% | 83% | 88% |
| 4 open | 96% | 83% | 79% | 63% | 96% | 83% | 88% |
