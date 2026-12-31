# Focused decks: Map 46 Eyrie Heights (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m10 --pool alpine-marmot,alpine-salamander,alpine-swift,anvil-thrush,apollo-butterfly,ashwing-ptarmigan,badger-berserker,battlement-heron,caldera-snow-leopard,chamois-leaper,cliff-swallow,dung-beetle,dust-devil-kestrel,eagle-owl-quartermaster,ember-revenant,flagellant-vulture,glass-octopus,glasswing-moth,golden-eagle-diver,grave-grin-hyena,great-horned-owl,himalayan-jumping-spider,ibex-rockcaller,mountain-hare,nightshade-moth,ossuary-lammergeier,peregrine-stooper,pika-hoarder,razorbill,scree-goat,snow-leopard,snowcock,stoat-cutthroat,wolf-spider-mother,yeti --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor alpine-marmot,alpine-salamander,alpine-swift,anvil-thrush,apollo-butterfly,caldera-snow-leopard,chamois-leaper,cliff-swallow,dung-beetle,eagle-owl-quartermaster,flagellant-vulture,glasswing-moth,golden-eagle-diver,great-horned-owl,himalayan-jumping-spider,ibex-rockcaller,nightshade-moth,ossuary-lammergeier,peregrine-stooper,pika-hoarder,scree-goat,snowcock,yeti --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13650 games in 198 s.

- The list (35): Alpine Marmot, Alpine Salamander, Alpine Swift, Song Thrush, Apollo Butterfly, Rock Ptarmigan, Badger, Grey Heron, Snow Leopard, Chamois, Cliff Swallow, Dung Beetle, Common Kestrel, Eagle-Owl, Cassowary, Flagellant Vulture, Glass Octopus, Glasswing Moth, Golden Eagle, Grave-Grin Hyena, Great Horned Owl, Himalayan Jumping Spider, Alpine Ibex, Mountain Hare, Nightshade Moth, Lammergeier, Peregrine Falcon, Pika, Razorbill, Mountain Goat, Highland Snow Leopard, Snowcock, Stoat, Wolf Spider, Wild Yak.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 11-1 skirmish's deck; 11-2 skirmish's deck; 11-3 skirmish's deck; 11-4 skirmish's deck; 11-5 elite's deck; 11-6 elite's deck; 11-7 elite's deck; 11-8 elite's deck; 11-9 elite's deck; 11-10 miniboss's deck; reference starter deck under 11-1's field; reference deck (Map 46) under 11-2's field; expected player deck (expectedPlayerDeck) under 11-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (16 copies at 0 Lumber); strike-first x11; flying x10 | 89% (86%-93%) | 0.2 | 0: 16, 1: 4 | 4x Alpine Marmot, 4x Alpine Swift, 4x Peregrine Falcon, 3x Glasswing Moth, 3x Mountain Hare, 2x Apollo Butterfly | 0 |
| 2 | swarm | swarm (15 copies at 0 Lumber); flying x7 | 87% (83%-90%) | 0.25 | 0: 15, 1: 5 | 4x Alpine Swift, 4x Glasswing Moth, 4x Grave-Grin Hyena, 3x Alpine Marmot, 3x Eagle-Owl, 2x Alpine Ibex | 10 |
| 3 | family:flying | flying x13; strike-first x10 | 82% (78%-86%) | 0.5 | 0: 10, 1: 10 | 4x Alpine Salamander, 4x Alpine Swift, 3x Apollo Butterfly, 3x Rock Ptarmigan, 3x Himalayan Jumping Spider, 3x Razorbill | 14 |
| 4 | big | big (8 copies at 2+ Lumber, average 0.9); strike-first x9; flying x8 | 54% (49%-59%) | 0.95 | 0: 12, 2: 5, 3: 3 | 4x Alpine Swift, 4x Glasswing Moth, 4x Grave-Grin Hyena, 4x Great Horned Owl, 3x Wild Yak, 1x Cassowary | 13 |

## Per opponent

| Deck | fight:11-1 | fight:11-2 | fight:11-3 | fight:11-4 | fight:11-5 | fight:11-6 | fight:11-7 | fight:11-8 | fight:11-9 | fight:11-10 | ref:starter | ref:road46 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 96% | 100% | 100% | 96% | 88% | 79% | 96% | 67% | 96% | 100% | 100% | 58% | 88% |
| 2 swarm | 92% | 92% | 100% | 92% | 67% | 92% | 92% | 71% | 92% | 100% | 100% | 58% | 79% |
| 3 family:flying | 92% | 92% | 96% | 79% | 63% | 67% | 92% | 67% | 88% | 100% | 100% | 38% | 92% |
| 4 big | 38% | 75% | 63% | 50% | 50% | 33% | 63% | 13% | 58% | 83% | 96% | 29% | 54% |
