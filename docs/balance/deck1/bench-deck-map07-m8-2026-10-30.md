# Focused decks: Map 7 Sable Swampmire (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m8 --pool alligator-gar,barrow-leech-bat,bee-forager,conch-crawler,constrictor-coil,cottonmouth-matriarch,crocodile-ambusher,cypress-root-lurker,driftwood-crab,fen-mink,fire-ant-raft,gannet-nestweaver,greater-siren,lamprey,matamata,mosquito-cloud,mudpuppy,myxozoan,nutria-reedcutter,peat-cutter-vole,plague-gnat-cloud,planarian-splitter,rot-swollen-carcass,swamp-alligator,trident-caiman --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor alligator-gar,barrow-leech-bat,constrictor-coil,crocodile-ambusher,cypress-root-lurker,lamprey,matamata,mosquito-cloud,myxozoan,peat-cutter-vole,rot-swollen-carcass,swamp-alligator,trident-caiman --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13706 games in 170 s.

- The list (25): Alligator Gar, Common Vampire Bat, Bee Forager, Conch, Burmese Python, Cottonmouth, Nile Crocodile, Black Caiman, Driftwood Crab, Fen Mink, Fire Ant, Northern Gannet, Greater Siren, Lamprey, Matamata, Mosquito, Mudpuppy, Myxozoan, Nutria, Peat-cutter Vole, Gnat, Planarian, Blowfly Maggots, American Alligator, Trident Caiman.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 6-1 skirmish's deck; 6-2 skirmish's deck; 6-3 skirmish's deck; 6-4 skirmish's deck; 6-5 elite's deck; 6-6 elite's deck; 6-7 elite's deck; 6-8 miniboss's deck; reference starter deck under 6-1's field; reference deck (Map 7) under 6-2's field; expected player deck (expectedPlayerDeck) under 6-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | economy | swarm (14 copies at 0 Lumber); economy (8 resource makers) | 94% (91%-96%) | 0.3 | 0: 14, 1: 6 | 4x Northern Gannet, 4x Peat-cutter Vole, 4x Trident Caiman, 3x Fen Mink, 3x Gnat, 2x Black Caiman | 13 |
| 2 | open | swarm (16 copies at 0 Lumber); economy (4 resource makers); armor x6 | 94% (91%-96%) | 0.2 | 0: 16, 1: 4 | 4x Fen Mink, 4x Matamata, 4x Mosquito, 4x Peat-cutter Vole, 2x Conch, 2x Nutria | 0 |
| 3 | swarm | swarm (17 copies at 0 Lumber); bleed x6; tide x6 | 88% (84%-91%) | 0.15 | 0: 17, 1: 3 | 4x Fen Mink, 4x Myxozoan, 3x Alligator Gar, 3x Mosquito, 3x Mudpuppy, 3x Peat-cutter Vole | 10 |
| 4 | big | big (8 copies at 2+ Lumber, average 0.8); economy (4 resource makers) | 77% (73%-81%) | 0.85 | 0: 11, 1: 1, 2: 8 | 4x Burmese Python, 4x Nile Crocodile, 4x Mudpuppy, 4x Peat-cutter Vole, 3x Fen Mink, 1x Trident Caiman | 13 |

## Per opponent

| Deck | fight:6-1 | fight:6-2 | fight:6-3 | fight:6-4 | fight:6-5 | fight:6-6 | fight:6-7 | fight:6-8 | ref:starter | ref:road7 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 economy | 96% | 92% | 100% | 100% | 100% | 100% | 96% | 100% | 100% | 58% | 92% |
| 2 open | 100% | 100% | 100% | 83% | 100% | 96% | 100% | 100% | 100% | 58% | 96% |
| 3 swarm | 92% | 92% | 96% | 88% | 96% | 100% | 96% | 100% | 88% | 33% | 83% |
| 4 big | 79% | 92% | 88% | 79% | 96% | 96% | 75% | 96% | 71% | 17% | 58% |
