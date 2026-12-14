# Focused decks: Map 7 Sable Swampmire (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m8 --pool alligator-gar,barrow-leech-bat,constrictor-coil,crocodile-ambusher,cypress-root-lurker,matamata,mosquito-cloud,myxozoan,peat-cutter-vole,rot-swollen-carcass,swamp-alligator,trident-caiman --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:bleed,family:evasion,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7348 games in 112 s.

- The list (12): Alligator Gar, Common Vampire Bat, Burmese Python, Nile Crocodile, Black Caiman, Matamata, Mosquito, Myxozoan, Peat-cutter Vole, Blowfly Maggots, American Alligator, Trident Caiman.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 6-1 skirmish's deck; 6-2 skirmish's deck; 6-3 skirmish's deck; 6-4 skirmish's deck; 6-5 elite's deck; 6-6 elite's deck; 6-7 elite's deck; 6-8 miniboss's deck; reference starter deck under 6-1's field; reference deck (Map 7) under 6-2's field; expected player deck (expectedPlayerDeck) under 6-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:bleed | economy (4 resource makers); bleed x8 | 83% (78%-87%) | 0.65 | 0: 8, 1: 11, 2: 1 | 4x Matamata, 4x Mosquito, 4x Peat-cutter Vole, 4x Trident Caiman, 3x Alligator Gar, 1x Nile Crocodile | 6 |
| 2 | open | economy (4 resource makers); flying x6 | 77% (73%-81%) | 0.6 | 0: 8, 1: 12 | 4x Black Caiman, 4x Matamata, 4x Mosquito, 4x Peat-cutter Vole, 2x Common Vampire Bat, 2x Trident Caiman | 0 |
| 3 | family:evasion | economy (4 resource makers); bleed x9; evasion x8 | 73% (69%-78%) | 1.05 | 0: 6, 1: 7, 2: 7 | 4x Nile Crocodile, 4x Matamata, 4x Peat-cutter Vole, 3x Alligator Gar, 3x Burmese Python, 2x Mosquito | 10 |
| 4 | big | big (8 copies at 2+ Lumber, average 0.8); economy (4 resource makers); bleed x8 | 48% (43%-54%) | 0.85 | 0: 11, 1: 1, 2: 8 | 4x Burmese Python, 4x Nile Crocodile, 4x Mosquito, 4x Peat-cutter Vole, 3x Myxozoan, 1x Matamata | 11 |

## Per opponent

| Deck | fight:6-1 | fight:6-2 | fight:6-3 | fight:6-4 | fight:6-5 | fight:6-6 | fight:6-7 | fight:6-8 | ref:starter | ref:road7 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:bleed | 96% | 92% | 96% | 79% | 71% | 83% | 92% | 100% | 71% | 42% | 88% |
| 2 open | 88% | 88% | 96% | 58% | 75% | 96% | 88% | 96% | 58% | 21% | 83% |
| 3 family:evasion | 96% | 83% | 96% | 71% | 63% | 79% | 88% | 96% | 46% | 17% | 71% |
| 4 big | 58% | 54% | 83% | 21% | 38% | 71% | 58% | 83% | 29% | 0% | 38% |
