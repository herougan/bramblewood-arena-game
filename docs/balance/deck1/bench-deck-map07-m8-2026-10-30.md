# Focused decks: Map 7 Sable Swampmire (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m8 --pool alligator-gar,barrow-leech-bat,bee-forager,booming-bittern,caiman-hatchling,constrictor-coil,cottonmouth-matriarch,crocodile-ambusher,cypress-root-lurker,driftwood-crab,fire-ant-raft,gannet-nestweaver,greater-siren,hedgehog-scout,lamprey,matamata,mosquito-cloud,mudpuppy,myxozoan,nutria-reedcutter,peat-cutter-vole,plague-gnat-cloud,planarian-splitter,rot-swollen-carcass,swamp-alligator,trident-caiman --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor alligator-gar,barrow-leech-bat,booming-bittern,constrictor-coil,crocodile-ambusher,cypress-root-lurker,lamprey,matamata,mosquito-cloud,myxozoan,peat-cutter-vole,rot-swollen-carcass,swamp-alligator,trident-caiman --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13728 games in 239 s.

- The list (26): Alligator Gar, Common Vampire Bat, Bee Forager, Eurasian Bittern, Caiman Hatchling, Burmese Python, Cottonmouth, Nile Crocodile, Black Caiman, Driftwood Crab, Fire Ant, Northern Gannet, Greater Siren, Hedgehog Scout, Lamprey, Matamata, Mosquito, Mudpuppy, Myxozoan, Nutria, Peat-cutter Vole, Gnat, Planarian, Blowfly Maggots, American Alligator, Trident Caiman.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 6-1 skirmish's deck; 6-2 skirmish's deck; 6-3 skirmish's deck; 6-4 skirmish's deck; 6-5 elite's deck; 6-6 elite's deck; 6-7 elite's deck; 6-8 miniboss's deck; reference starter deck under 6-1's field; reference deck (Map 7) under 6-2's field; expected player deck (expectedPlayerDeck) under 6-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (14 copies at 0 Lumber); economy (4 resource makers); night x6 | 91% (88%-94%) | 0.3 | 0: 14, 1: 6 | 4x Eurasian Bittern, 4x Hedgehog Scout, 4x Peat-cutter Vole, 3x Caiman Hatchling, 3x Mudpuppy, 2x Trident Caiman | 0 |
| 2 | swarm | swarm (14 copies at 0 Lumber); economy (4 resource makers) | 88% (85%-92%) | 0.3 | 0: 14, 1: 6 | 4x Eurasian Bittern, 4x Mudpuppy, 4x Peat-cutter Vole, 4x Gnat, 2x Mosquito, 2x Planarian | 9 |
| 3 | economy | economy (8 resource makers); armor x7; strike-first x6 | 81% (77%-86%) | 0.65 | 0: 7, 1: 13 | 4x Driftwood Crab, 4x Peat-cutter Vole, 3x Caiman Hatchling, 3x Greater Siren, 3x Matamata, 3x Trident Caiman | 11 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.1); economy (4 resource makers); bleed x8; evasion x6 | 64% (59%-69%) | 1.05 | 0: 7, 1: 5, 2: 8 | 4x Nile Crocodile, 4x Peat-cutter Vole, 4x American Alligator, 3x Nutria, 3x Trident Caiman, 2x Cottonmouth | 14 |

## Per opponent

| Deck | fight:6-1 | fight:6-2 | fight:6-3 | fight:6-4 | fight:6-5 | fight:6-6 | fight:6-7 | fight:6-8 | ref:starter | ref:road7 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 100% | 88% | 96% | 92% | 88% | 100% | 96% | 100% | 83% | 71% | 88% |
| 2 swarm | 96% | 88% | 96% | 92% | 92% | 88% | 96% | 96% | 75% | 58% | 96% |
| 3 economy | 100% | 75% | 96% | 75% | 75% | 96% | 88% | 100% | 71% | 29% | 92% |
| 4 big | 71% | 33% | 88% | 54% | 75% | 58% | 75% | 92% | 50% | 38% | 71% |
