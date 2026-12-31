# Focused decks: Map 8 The Mycelium Deep (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mz --pool bombardier-beetle,cave-cricket,cave-pseudoscorpion,earthworm,fire-salamander,fungal-colossus,fungus-gnat-cloud,glowworm-cluster,hawthorn-shieldbug,leopard-slug,millipede-hauler,plague-gnat-cloud,planarian-splitter,puffball-bombardier,rootworm-colony,rot-swollen-carcass --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:armor,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7280 games in 102 s.

- The list (16): Bombardier Beetle, Cave Cricket, Pseudoscorpion, Earthworm, Fire Salamander, Fungal Colossus, Fungus Gnat, Glowworm Cluster, Hawthorn Shieldbug, Leopard Slug, Millipede, Gnat, Planarian, Puffball, Rootworm, Blowfly Maggots.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 7-A-1 skirmish's deck; 7-A-2 skirmish's deck; 7-A-3 elite's deck; 7-A-4 elite's deck; 7-A-5 boss's deck; reference starter deck under 7-A-1's field; reference deck (Map 10) under 7-A-2's field; expected player deck (expectedPlayerDeck) under 7-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); economy (4 resource makers); night x6 | 95% (92%-98%) | 0.3 | 0: 14, 1: 6 | 4x Cave Cricket, 4x Pseudoscorpion, 4x Glowworm Cluster, 4x Hawthorn Shieldbug, 2x Fire Salamander, 2x Puffball | 11 |
| 2 | family:armor | economy (4 resource makers); armor x8 | 93% (90%-96%) | 0.4 | 0: 12, 1: 8 | 4x Pseudoscorpion, 4x Fungus Gnat, 4x Glowworm Cluster, 4x Hawthorn Shieldbug, 4x Millipede | 12 |
| 3 | open | swarm (17 copies at 0 Lumber); economy (4 resource makers); night x8 | 93% (90%-97%) | 0.15 | 0: 17, 1: 3 | 4x Pseudoscorpion, 4x Glowworm Cluster, 4x Leopard Slug, 4x Gnat, 3x Bombardier Beetle, 1x Cave Cricket | 0 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.1); night x6 | 63% (57%-69%) | 1.1 | 0: 10, 1: 2, 2: 4, 3: 4 | 4x Pseudoscorpion, 4x Fungal Colossus, 4x Leopard Slug, 4x Blowfly Maggots, 2x Cave Cricket, 2x Fire Salamander | 11 |

## Per opponent

| Deck | fight:7-A-1 | fight:7-A-2 | fight:7-A-3 | fight:7-A-4 | fight:7-A-5 | ref:starter | ref:road10 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 100% | 96% | 100% | 96% | 96% | 83% | 92% |
| 2 family:armor | 100% | 96% | 100% | 100% | 96% | 96% | 63% | 96% |
| 3 open | 96% | 96% | 100% | 88% | 100% | 96% | 83% | 88% |
| 4 big | 88% | 71% | 92% | 63% | 71% | 50% | 25% | 46% |
