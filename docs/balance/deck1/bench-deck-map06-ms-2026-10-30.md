# Focused decks: Map 6 The Sunken Grove (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map ms --pool alligator-gar,anhinga-spearbird,baby-horned-capybara,banded-sea-krait,constrictor-coil,cottonmouth-matriarch,crocodile-ambusher,cypress-root-lurker,fawn-scout,giant-cave-huntsman,greater-siren,hedgehog-herbalist,mudpuppy,muskrat-reedgatherer,newt-doctor,nutria-reedcutter,planarian-splitter,redwood-woodpecker,river-carp,swamp-alligator,swordfish-spearman,vampire-bat,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor constrictor-coil,cottonmouth-matriarch,crocodile-ambusher,cypress-root-lurker,hedgehog-herbalist,mudpuppy,muskrat-reedgatherer,newt-doctor,nutria-reedcutter,river-carp,swamp-alligator --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12796 games in 259 s.

- The list (23): Alligator Gar, Anhinga, Capybara, Banded Sea Krait, Burmese Python, Cottonmouth, Nile Crocodile, Black Caiman, White-tailed Deer, Huntsman Spider, Greater Siren, Hedgehog Matron, Mudpuppy, Muskrat, Eastern Newt, Nutria, Planarian, Pileated Woodpecker, Common Carp, American Alligator, Swordfish, Vampire Bat, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 5-A-1 skirmish's deck; 5-A-2 skirmish's deck; 5-A-3 skirmish's deck; 5-A-4 boss's deck; reference starter deck under 5-A-1's field; reference deck (Map 15) under 5-A-2's field; expected player deck (expectedPlayerDeck) under 5-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (9 copies at 1+ Lumber, average 0.5); bleed x6; tide x6 | 91% (87%-95%) | 0.45 | 0: 11, 1: 9 | 4x Muskrat, 4x Eastern Newt, 3x Alligator Gar, 3x Hedgehog Matron, 3x Swordfish, 3x Vampire Bat | 11 |
| 2 | swarm | swarm (14 copies at 0 Lumber); heal x8; tide x7 | 91% (87%-95%) | 0.3 | 0: 14, 1: 6 | 4x Mudpuppy, 4x Muskrat, 4x Eastern Newt, 3x Anhinga, 3x Planarian, 2x Vampire Bat | 11 |
| 3 | open | swarm (14 copies at 0 Lumber) | 89% (84%-93%) | 0.3 | 0: 14, 1: 6 | 4x Capybara, 4x Mudpuppy, 3x Hedgehog Matron, 3x Muskrat, 3x Vampire Bat, 3x Wolf Spider | 0 |
| 4 | family:tide | big (9 copies at 1+ Lumber, average 0.6); tide x8; heal x8 | 83% (77%-88%) | 0.55 | 0: 11, 1: 7, 2: 2 | 4x Anhinga, 4x Mudpuppy, 4x Eastern Newt, 3x Banded Sea Krait, 3x Common Carp, 2x American Alligator | 16 |

## Per opponent

| Deck | fight:5-A-1 | fight:5-A-2 | fight:5-A-3 | fight:5-A-4 | ref:starter | ref:road15 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 big | 100% | 100% | 100% | 96% | 88% | 71% | 83% |
| 2 swarm | 100% | 100% | 100% | 88% | 92% | 75% | 83% |
| 3 open | 100% | 100% | 100% | 83% | 96% | 63% | 79% |
| 4 family:tide | 100% | 100% | 83% | 88% | 79% | 54% | 75% |
