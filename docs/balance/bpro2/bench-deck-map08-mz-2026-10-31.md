# Focused decks: Map 8 The Mycelium Deep (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mz --pool bombardier-beetle,cave-cricket,cave-pseudoscorpion,earthworm,fire-salamander,fungal-colossus,fungus-gnat-cloud,glowworm-cluster,hawthorn-shieldbug,leopard-slug,millipede-hauler,plague-gnat-cloud,planarian-splitter,puffball-bombardier,rootworm-colony,rot-swollen-carcass --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:night,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6864 games in 81 s.

- The list (16): Bombardier Beetle, Cave Cricket, Pseudoscorpion, Earthworm, Fire Salamander, Fungal Colossus, Fungus Gnat, Glowworm Cluster, Hawthorn Shieldbug, Leopard Slug, Millipede, Gnat, Planarian, Puffball, Rootworm, Blowfly Maggots.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 7-A-1 skirmish's deck; 7-A-2 skirmish's deck; 7-A-3 elite's deck; 7-A-4 elite's deck; 7-A-5 boss's deck; reference starter deck under 7-A-1's field; reference deck (Map 10) under 7-A-2's field; expected player deck (expectedPlayerDeck) under 7-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:night | economy (4 resource makers); night x11 | 98% (97%-100%) | 0.45 | 0: 11, 1: 9 | 4x Pseudoscorpion, 4x Fire Salamander, 4x Glowworm Cluster, 3x Hawthorn Shieldbug, 3x Leopard Slug, 2x Bombardier Beetle | 10 |
| 2 | swarm | swarm (16 copies at 0 Lumber); economy (4 resource makers); night x8 | 96% (93%-99%) | 0.2 | 0: 16, 1: 4 | 4x Cave Cricket, 4x Pseudoscorpion, 4x Glowworm Cluster, 4x Hawthorn Shieldbug, 4x Leopard Slug | 8 |
| 3 | open | swarm (14 copies at 0 Lumber); economy (4 resource makers) | 93% (89%-96%) | 0.3 | 0: 14, 1: 6 | 4x Pseudoscorpion, 4x Glowworm Cluster, 4x Puffball, 4x Rootworm, 2x Cave Cricket, 2x Hawthorn Shieldbug | 0 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.1); night x6 | 62% (56%-68%) | 1.1 | 0: 10, 1: 2, 2: 4, 3: 4 | 4x Pseudoscorpion, 4x Fungal Colossus, 4x Leopard Slug, 4x Blowfly Maggots, 2x Cave Cricket, 2x Fire Salamander | 14 |

## Per opponent

| Deck | fight:7-A-1 | fight:7-A-2 | fight:7-A-3 | fight:7-A-4 | fight:7-A-5 | ref:starter | ref:road10 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 family:night | 100% | 100% | 100% | 100% | 100% | 100% | 88% | 100% |
| 2 swarm | 100% | 96% | 100% | 96% | 100% | 100% | 79% | 96% |
| 3 open | 100% | 100% | 100% | 96% | 92% | 92% | 63% | 100% |
| 4 big | 88% | 71% | 92% | 63% | 71% | 42% | 25% | 46% |
