# Focused decks: Map 7 Sable Swampmire (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m8 --pool alligator-gar,barrow-leech-bat,booming-bittern,constrictor-coil,crocodile-ambusher,cypress-root-lurker,lamprey,matamata,mosquito-cloud,myxozoan,peat-cutter-vole,rot-swollen-carcass,swamp-alligator,trident-caiman --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:bleed,family:armor,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7260 games in 96 s.

- The list (14): Alligator Gar, Common Vampire Bat, Eurasian Bittern, Burmese Python, Nile Crocodile, Black Caiman, Lamprey, Matamata, Mosquito, Myxozoan, Peat-cutter Vole, Blowfly Maggots, American Alligator, Trident Caiman.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 6-1 skirmish's deck; 6-2 skirmish's deck; 6-3 skirmish's deck; 6-4 skirmish's deck; 6-5 elite's deck; 6-6 elite's deck; 6-7 elite's deck; 6-8 miniboss's deck; reference starter deck under 6-1's field; reference deck (Map 7) under 6-2's field; expected player deck (expectedPlayerDeck) under 6-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | economy (4 resource makers); bleed x7 | 78% (73%-82%) | 0.5 | 0: 10, 1: 10 | 4x Mosquito, 4x Peat-cutter Vole, 4x Trident Caiman, 3x Alligator Gar, 3x Lamprey, 2x Myxozoan | 0 |
| 2 | family:bleed | economy (4 resource makers); bleed x10 | 72% (67%-76%) | 0.85 | 0: 7, 1: 9, 2: 4 | 4x Nile Crocodile, 4x Matamata, 4x Peat-cutter Vole, 3x Alligator Gar, 3x Mosquito, 2x Trident Caiman | 8 |
| 3 | family:armor | economy (4 resource makers); bleed x10; armor x8 | 71% (66%-76%) | 0.85 | 0: 7, 1: 9, 2: 4 | 4x Matamata, 4x Peat-cutter Vole, 4x American Alligator, 3x Alligator Gar, 3x Mosquito, 2x Black Caiman | 10 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.2); economy (4 resource makers) | 65% (60%-70%) | 1.2 | 0: 8, 1: 4, 2: 4, 3: 4 | 4x Burmese Python, 4x Mosquito, 4x Peat-cutter Vole, 4x Blowfly Maggots, 3x Trident Caiman, 1x Eurasian Bittern | 9 |

## Per opponent

| Deck | fight:6-1 | fight:6-2 | fight:6-3 | fight:6-4 | fight:6-5 | fight:6-6 | fight:6-7 | fight:6-8 | ref:starter | ref:road7 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 100% | 63% | 92% | 75% | 83% | 79% | 92% | 100% | 71% | 25% | 75% |
| 2 family:bleed | 88% | 63% | 92% | 67% | 79% | 83% | 96% | 96% | 38% | 21% | 67% |
| 3 family:armor | 79% | 75% | 96% | 67% | 83% | 71% | 88% | 100% | 38% | 21% | 63% |
| 4 big | 88% | 50% | 92% | 50% | 63% | 79% | 71% | 88% | 58% | 21% | 58% |
