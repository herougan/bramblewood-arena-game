# Focused decks: Map 7 Sable Swampmire (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m8 --pool alligator-gar,barrow-leech-bat,constrictor-coil,crocodile-ambusher,cypress-root-lurker,lamprey,matamata,mosquito-cloud,myxozoan,peat-cutter-vole,rot-swollen-carcass,swamp-alligator,trident-caiman --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:bleed,family:evasion,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7304 games in 86 s.

- The list (13): Alligator Gar, Common Vampire Bat, Burmese Python, Nile Crocodile, Black Caiman, Lamprey, Matamata, Mosquito, Myxozoan, Peat-cutter Vole, Blowfly Maggots, American Alligator, Trident Caiman.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 6-1 skirmish's deck; 6-2 skirmish's deck; 6-3 skirmish's deck; 6-4 skirmish's deck; 6-5 elite's deck; 6-6 elite's deck; 6-7 elite's deck; 6-8 miniboss's deck; reference starter deck under 6-1's field; reference deck (Map 7) under 6-2's field; expected player deck (expectedPlayerDeck) under 6-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | economy (4 resource makers) | 85% (82%-89%) | 0.8 | 0: 8, 1: 10, 3: 2 | 4x Black Caiman, 4x Mosquito, 4x Peat-cutter Vole, 4x Trident Caiman, 2x Matamata, 2x Blowfly Maggots | 0 |
| 2 | family:bleed | bleed x10 | 81% (77%-86%) | 0.8 | 0: 7, 1: 10, 2: 3 | 4x Mosquito, 4x Trident Caiman, 3x Alligator Gar, 3x Nile Crocodile, 3x Black Caiman, 3x Peat-cutter Vole | 6 |
| 3 | family:evasion | economy (4 resource makers); evasion x8; bleed x6 | 78% (74%-83%) | 1.1 | 0: 6, 1: 8, 2: 4, 3: 2 | 4x Nile Crocodile, 4x Matamata, 4x Peat-cutter Vole, 4x Trident Caiman, 2x Mosquito, 2x Blowfly Maggots | 6 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.1); economy (4 resource makers); bleed x7; evasion x6 | 59% (54%-65%) | 1.05 | 0: 7, 1: 5, 2: 8 | 4x Burmese Python, 4x Nile Crocodile, 4x Peat-cutter Vole, 3x Alligator Gar, 3x Myxozoan, 2x Matamata | 14 |

## Per opponent

| Deck | fight:6-1 | fight:6-2 | fight:6-3 | fight:6-4 | fight:6-5 | fight:6-6 | fight:6-7 | fight:6-8 | ref:starter | ref:road7 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 96% | 88% | 100% | 79% | 100% | 88% | 92% | 100% | 83% | 33% | 79% |
| 2 family:bleed | 92% | 75% | 96% | 83% | 96% | 92% | 92% | 92% | 79% | 33% | 67% |
| 3 family:evasion | 79% | 83% | 88% | 83% | 92% | 79% | 83% | 100% | 71% | 29% | 71% |
| 4 big | 67% | 63% | 71% | 71% | 67% | 79% | 63% | 92% | 46% | 4% | 33% |
