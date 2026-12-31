# Focused decks: Map 46 Eyrie Heights (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m10 --pool alpine-marmot,alpine-salamander,alpine-swift,anvil-thrush,apollo-butterfly,caldera-snow-leopard,chamois-leaper,cliff-swallow,dung-beetle,eagle-owl-quartermaster,flagellant-vulture,glasswing-moth,golden-eagle-diver,great-horned-owl,himalayan-jumping-spider,ibex-rockcaller,nightshade-moth,ossuary-lammergeier,peregrine-stooper,pika-hoarder,scree-goat,snowcock,yeti --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7254 games in 111 s.

- The list (23): Alpine Marmot, Alpine Salamander, Alpine Swift, Song Thrush, Apollo Butterfly, Snow Leopard, Chamois, Cliff Swallow, Dung Beetle, Eagle-Owl, Flagellant Vulture, Glasswing Moth, Golden Eagle, Great Horned Owl, Himalayan Jumping Spider, Alpine Ibex, Nightshade Moth, Lammergeier, Peregrine Falcon, Pika, Mountain Goat, Snowcock, Wild Yak.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 11-1 skirmish's deck; 11-2 skirmish's deck; 11-3 skirmish's deck; 11-4 skirmish's deck; 11-5 elite's deck; 11-6 elite's deck; 11-7 elite's deck; 11-8 elite's deck; 11-9 elite's deck; 11-10 miniboss's deck; reference starter deck under 11-1's field; reference deck (Map 46) under 11-2's field; expected player deck (expectedPlayerDeck) under 11-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (17 copies at 0 Lumber); flying x10 | 87% (83%-90%) | 0.15 | 0: 17, 1: 3 | 4x Alpine Marmot, 4x Alpine Swift, 4x Glasswing Moth, 3x Apollo Butterfly, 3x Eagle-Owl, 2x Pika | 9 |
| 2 | family:flying | flying x13; strike-first x6 | 83% (80%-87%) | 0.45 | 0: 11, 1: 9 | 4x Alpine Marmot, 4x Alpine Swift, 4x Cliff Swallow, 3x Eagle-Owl, 3x Glasswing Moth, 2x Peregrine Falcon | 8 |
| 3 | open | swarm (16 copies at 0 Lumber); strike-first x11; flying x8 | 82% (78%-86%) | 0.2 | 0: 16, 1: 4 | 4x Alpine Swift, 4x Glasswing Moth, 4x Peregrine Falcon, 3x Alpine Marmot, 3x Himalayan Jumping Spider, 2x Dung Beetle | 0 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.0); flying x11; strike-first x9 | 54% (49%-59%) | 1 | 0: 12, 2: 4, 3: 4 | 4x Alpine Swift, 4x Glasswing Moth, 4x Great Horned Owl, 4x Wild Yak, 3x Apollo Butterfly, 1x Himalayan Jumping Spider | 11 |

## Per opponent

| Deck | fight:11-1 | fight:11-2 | fight:11-3 | fight:11-4 | fight:11-5 | fight:11-6 | fight:11-7 | fight:11-8 | fight:11-9 | fight:11-10 | ref:starter | ref:road46 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 88% | 100% | 96% | 79% | 79% | 83% | 96% | 54% | 100% | 100% | 100% | 63% | 88% |
| 2 family:flying | 75% | 100% | 88% | 75% | 75% | 75% | 96% | 54% | 96% | 100% | 100% | 63% | 88% |
| 3 open | 88% | 96% | 92% | 92% | 54% | 67% | 96% | 54% | 92% | 100% | 100% | 58% | 79% |
| 4 big | 38% | 54% | 38% | 46% | 33% | 63% | 75% | 13% | 71% | 100% | 92% | 29% | 54% |
