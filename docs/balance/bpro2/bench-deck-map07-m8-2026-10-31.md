# Focused decks: Map 7 Sable Swampmire (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m8 --pool alligator-gar,barrow-leech-bat,constrictor-coil,crocodile-ambusher,cypress-root-lurker,lamprey,matamata,mosquito-cloud,myxozoan,peat-cutter-vole,rot-swollen-carcass,swamp-alligator,trident-caiman --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:bleed,family:evasion,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7128 games in 83 s.

- The list (13): Alligator Gar, Common Vampire Bat, Burmese Python, Nile Crocodile, Black Caiman, Lamprey, Matamata, Mosquito, Myxozoan, Peat-cutter Vole, Blowfly Maggots, American Alligator, Trident Caiman.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 6-1 skirmish's deck; 6-2 skirmish's deck; 6-3 skirmish's deck; 6-4 skirmish's deck; 6-5 elite's deck; 6-6 elite's deck; 6-7 elite's deck; 6-8 miniboss's deck; reference starter deck under 6-1's field; reference deck (Map 7) under 6-2's field; expected player deck (expectedPlayerDeck) under 6-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | economy (4 resource makers); bleed x7 | 86% (83%-90%) | 0.65 | 0: 8, 1: 11, 2: 1 | 4x Black Caiman, 4x Mosquito, 4x Peat-cutter Vole, 4x Trident Caiman, 3x Alligator Gar, 1x American Alligator | 0 |
| 2 | family:bleed | economy (4 resource makers); bleed x8; evasion x6 | 77% (73%-82%) | 0.5 | 0: 12, 1: 6, 2: 2 | 4x Matamata, 4x Mosquito, 4x Myxozoan, 4x Peat-cutter Vole, 2x Alligator Gar, 2x Nile Crocodile | 10 |
| 3 | family:evasion | economy (4 resource makers); evasion x8 | 77% (73%-81%) | 1 | 0: 4, 1: 12, 2: 4 | 4x Nile Crocodile, 4x Black Caiman, 4x Matamata, 4x Peat-cutter Vole, 2x Common Vampire Bat, 2x Trident Caiman | 10 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.2); economy (4 resource makers); bleed x7 | 64% (59%-69%) | 1.2 | 0: 4, 1: 8, 2: 8 | 4x Burmese Python, 4x Nile Crocodile, 4x Lamprey, 4x Peat-cutter Vole, 3x Alligator Gar, 1x Trident Caiman | 12 |

## Per opponent

| Deck | fight:6-1 | fight:6-2 | fight:6-3 | fight:6-4 | fight:6-5 | fight:6-6 | fight:6-7 | fight:6-8 | ref:starter | ref:road7 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 96% | 88% | 88% | 96% | 100% | 92% | 96% | 96% | 88% | 38% | 75% |
| 2 family:bleed | 96% | 83% | 79% | 88% | 71% | 96% | 92% | 100% | 71% | 17% | 58% |
| 3 family:evasion | 96% | 79% | 96% | 75% | 88% | 92% | 92% | 92% | 63% | 17% | 58% |
| 4 big | 79% | 63% | 79% | 67% | 71% | 79% | 96% | 83% | 46% | 17% | 29% |
