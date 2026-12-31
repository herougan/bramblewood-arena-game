# Focused decks: Map 7 Sable Swampmire (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m8 --pool alligator-gar,barrow-leech-bat,bee-forager,conch-crawler,constrictor-coil,cottonmouth-matriarch,crocodile-ambusher,cypress-root-lurker,driftwood-crab,fen-mink,fire-ant-raft,gannet-nestweaver,greater-siren,lamprey,matamata,mosquito-cloud,mudpuppy,myxozoan,nutria-reedcutter,peat-cutter-vole,plague-gnat-cloud,planarian-splitter,rot-swollen-carcass,swamp-alligator,trident-caiman --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor alligator-gar,barrow-leech-bat,constrictor-coil,crocodile-ambusher,cypress-root-lurker,lamprey,matamata,mosquito-cloud,myxozoan,peat-cutter-vole,rot-swollen-carcass,swamp-alligator,trident-caiman --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13090 games in 238 s.

- The list (25): Alligator Gar, Common Vampire Bat, Bee Forager, Conch, Burmese Python, Cottonmouth, Nile Crocodile, Black Caiman, Driftwood Crab, Fen Mink, Fire Ant, Northern Gannet, Greater Siren, Lamprey, Matamata, Mosquito, Mudpuppy, Myxozoan, Nutria, Peat-cutter Vole, Gnat, Planarian, Blowfly Maggots, American Alligator, Trident Caiman.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 6-1 skirmish's deck; 6-2 skirmish's deck; 6-3 skirmish's deck; 6-4 skirmish's deck; 6-5 elite's deck; 6-6 elite's deck; 6-7 elite's deck; 6-8 miniboss's deck; reference starter deck under 6-1's field; reference deck (Map 7) under 6-2's field; expected player deck (expectedPlayerDeck) under 6-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); economy (8 resource makers) | 94% (92%-97%) | 0.3 | 0: 14, 1: 6 | 4x Northern Gannet, 4x Peat-cutter Vole, 3x Alligator Gar, 3x Black Caiman, 3x Fen Mink, 3x Nutria | 10 |
| 2 | open | economy (4 resource makers); bleed x6; tide x6 | 94% (92%-97%) | 0.6 | 0: 11, 1: 6, 2: 3 | 4x Fen Mink, 4x Peat-cutter Vole, 3x Alligator Gar, 3x Conch, 3x Cottonmouth, 3x Nile Crocodile | 0 |
| 3 | economy | swarm (14 copies at 0 Lumber); economy (8 resource makers) | 94% (91%-96%) | 0.3 | 0: 14, 1: 6 | 4x Northern Gannet, 4x Peat-cutter Vole, 4x Trident Caiman, 3x Fen Mink, 3x Gnat, 2x Black Caiman | 13 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.1); evasion x7 | 75% (70%-80%) | 1.15 | 0: 5, 1: 7, 2: 8 | 4x Burmese Python, 4x Nile Crocodile, 4x Trident Caiman, 3x Bee Forager, 3x Cottonmouth, 2x Peat-cutter Vole | 12 |

## Per opponent

| Deck | fight:6-1 | fight:6-2 | fight:6-3 | fight:6-4 | fight:6-5 | fight:6-6 | fight:6-7 | fight:6-8 | ref:starter | ref:road7 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 96% | 100% | 96% | 100% | 100% | 96% | 96% | 100% | 67% | 88% |
| 2 open | 92% | 96% | 100% | 100% | 100% | 96% | 88% | 100% | 96% | 75% | 96% |
| 3 economy | 96% | 92% | 100% | 100% | 100% | 100% | 96% | 100% | 96% | 58% | 92% |
| 4 big | 71% | 79% | 92% | 63% | 83% | 96% | 67% | 92% | 92% | 38% | 54% |
