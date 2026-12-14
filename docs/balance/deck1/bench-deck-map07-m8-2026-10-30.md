# Focused decks: Map 7 Sable Swampmire (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m8 --pool alligator-gar,barrow-leech-bat,bee-forager,caiman-hatchling,constrictor-coil,cottonmouth-matriarch,crocodile-ambusher,cypress-root-lurker,driftwood-crab,fire-ant-raft,gannet-nestweaver,greater-siren,hedgehog-scout,matamata,mosquito-cloud,mudpuppy,myxozoan,nutria-reedcutter,peat-cutter-vole,plague-gnat-cloud,planarian-splitter,rot-swollen-carcass,swamp-alligator,trident-caiman --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor alligator-gar,barrow-leech-bat,constrictor-coil,crocodile-ambusher,cypress-root-lurker,matamata,mosquito-cloud,myxozoan,peat-cutter-vole,rot-swollen-carcass,swamp-alligator,trident-caiman --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13442 games in 247 s.

- The list (24): Alligator Gar, Common Vampire Bat, Bee Forager, Caiman Hatchling, Burmese Python, Cottonmouth, Nile Crocodile, Black Caiman, Driftwood Crab, Fire Ant, Northern Gannet, Greater Siren, Hedgehog Scout, Matamata, Mosquito, Mudpuppy, Myxozoan, Nutria, Peat-cutter Vole, Gnat, Planarian, Blowfly Maggots, American Alligator, Trident Caiman.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 6-1 skirmish's deck; 6-2 skirmish's deck; 6-3 skirmish's deck; 6-4 skirmish's deck; 6-5 elite's deck; 6-6 elite's deck; 6-7 elite's deck; 6-8 miniboss's deck; reference starter deck under 6-1's field; reference deck (Map 7) under 6-2's field; expected player deck (expectedPlayerDeck) under 6-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (14 copies at 0 Lumber); economy (4 resource makers); guard x8; evasion x6 | 87% (83%-90%) | 0.3 | 0: 14, 1: 6 | 4x Caiman Hatchling, 4x Black Caiman, 4x Mudpuppy, 4x Peat-cutter Vole, 2x Cottonmouth, 2x Mosquito | 0 |
| 2 | swarm | swarm (14 copies at 0 Lumber); flying x10 | 78% (74%-82%) | 0.6 | 0: 14, 1: 3, 3: 3 | 4x Mosquito, 4x Nutria, 3x Bee Forager, 3x Northern Gannet, 3x Blowfly Maggots, 3x Trident Caiman | 18 |
| 3 | economy | economy (7 resource makers); flying x11; armor x7 | 78% (73%-82%) | 0.45 | 0: 11, 1: 9 | 4x Northern Gannet, 4x Matamata, 4x Mosquito, 3x Bee Forager, 3x Driftwood Crab, 2x Alligator Gar | 18 |
| 4 | big | big (8 copies at 2+ Lumber, average 0.9); economy (4 resource makers); bleed x7; evasion x6 | 75% (70%-80%) | 0.9 | 0: 10, 1: 2, 2: 8 | 4x Burmese Python, 4x Nile Crocodile, 4x Peat-cutter Vole, 3x Mosquito, 3x Nutria, 2x Cottonmouth | 12 |

## Per opponent

| Deck | fight:6-1 | fight:6-2 | fight:6-3 | fight:6-4 | fight:6-5 | fight:6-6 | fight:6-7 | fight:6-8 | ref:starter | ref:road7 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 100% | 96% | 100% | 63% | 92% | 92% | 96% | 100% | 79% | 50% | 88% |
| 2 swarm | 96% | 92% | 100% | 75% | 79% | 75% | 92% | 98% | 71% | 13% | 67% |
| 3 economy | 88% | 79% | 96% | 79% | 83% | 83% | 83% | 92% | 67% | 21% | 83% |
| 4 big | 88% | 79% | 88% | 58% | 83% | 79% | 79% | 96% | 79% | 33% | 63% |
