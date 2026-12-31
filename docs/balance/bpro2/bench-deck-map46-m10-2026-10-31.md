# Focused decks: Map 46 Eyrie Heights (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m10 --pool alpine-marmot,alpine-salamander,alpine-swift,anvil-thrush,apollo-butterfly,caldera-snow-leopard,chamois-leaper,cliff-swallow,dung-beetle,eagle-owl-quartermaster,flagellant-vulture,glasswing-moth,golden-eagle-diver,great-horned-owl,himalayan-jumping-spider,ibex-rockcaller,nightshade-moth,ossuary-lammergeier,peregrine-stooper,pika-hoarder,scree-goat,snowcock,yeti --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7254 games in 114 s.

- The list (23): Alpine Marmot, Alpine Salamander, Alpine Swift, Song Thrush, Apollo Butterfly, Snow Leopard, Chamois, Cliff Swallow, Dung Beetle, Eagle-Owl, Flagellant Vulture, Glasswing Moth, Golden Eagle, Great Horned Owl, Himalayan Jumping Spider, Alpine Ibex, Nightshade Moth, Lammergeier, Peregrine Falcon, Pika, Mountain Goat, Snowcock, Wild Yak.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 11-1 skirmish's deck; 11-2 skirmish's deck; 11-3 skirmish's deck; 11-4 skirmish's deck; 11-5 elite's deck; 11-6 elite's deck; 11-7 elite's deck; 11-8 elite's deck; 11-9 elite's deck; 11-10 miniboss's deck; reference starter deck under 11-1's field; reference deck (Map 46) under 11-2's field; expected player deck (expectedPlayerDeck) under 11-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); flying x13 | 88% (85%-92%) | 0.45 | 0: 14, 1: 3, 2: 3 | 4x Alpine Swift, 4x Glasswing Moth, 3x Alpine Marmot, 3x Apollo Butterfly, 3x Eagle-Owl, 3x Nightshade Moth | 6 |
| 2 | family:flying | swarm (14 copies at 0 Lumber); strike-first x9; flying x9 | 85% (81%-88%) | 0.3 | 0: 14, 1: 6 | 4x Alpine Marmot, 4x Alpine Swift, 4x Snowcock, 3x Apollo Butterfly, 3x Himalayan Jumping Spider, 2x Peregrine Falcon | 9 |
| 3 | open | swarm (20 copies at 0 Lumber); flying x7 | 85% (81%-88%) | 0 | 0: 20 | 4x Alpine Marmot, 4x Alpine Swift, 4x Glasswing Moth, 3x Song Thrush, 3x Apollo Butterfly, 2x Dung Beetle | 0 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.0); flying x10; strike-first x8 | 61% (56%-66%) | 1 | 0: 12, 2: 4, 3: 4 | 4x Alpine Marmot, 4x Alpine Swift, 4x Great Horned Owl, 4x Wild Yak, 2x Song Thrush, 2x Apollo Butterfly | 8 |

## Per opponent

| Deck | fight:11-1 | fight:11-2 | fight:11-3 | fight:11-4 | fight:11-5 | fight:11-6 | fight:11-7 | fight:11-8 | fight:11-9 | fight:11-10 | ref:starter | ref:road46 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 92% | 96% | 100% | 92% | 71% | 79% | 96% | 67% | 100% | 100% | 100% | 67% | 92% |
| 2 family:flying | 100% | 88% | 92% | 88% | 71% | 88% | 96% | 67% | 88% | 100% | 100% | 50% | 75% |
| 3 open | 92% | 88% | 92% | 83% | 75% | 75% | 100% | 63% | 96% | 100% | 100% | 54% | 83% |
| 4 big | 67% | 79% | 75% | 58% | 46% | 46% | 79% | 25% | 71% | 88% | 88% | 17% | 58% |
