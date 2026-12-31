# Focused decks: Map 8 The Mycelium Deep (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mz --pool amber-cicada,barkplate-beetle,bee-forager,bombardier-beetle,cave-cricket,cave-olm,cave-pseudoscorpion,compost-grub,earthworm,echo-screecher,fire-salamander,fungal-colossus,fungus-gnat-cloud,gannet-nestweaver,ghost-crayfish,giant-cave-huntsman,glowworm-cluster,guano-beetle,hawthorn-shieldbug,leopard-slug,millipede-hauler,mudpuppy,nutria-reedcutter,plague-gnat-cloud,planarian-splitter,puffball-bombardier,rootworm-colony,rot-swollen-carcass,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor bombardier-beetle,cave-cricket,cave-pseudoscorpion,compost-grub,earthworm,fire-salamander,fungal-colossus,fungus-gnat-cloud,glowworm-cluster,hawthorn-shieldbug,leopard-slug,millipede-hauler,plague-gnat-cloud,planarian-splitter,puffball-bombardier,rootworm-colony,rot-swollen-carcass --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12784 games in 204 s.

- The list (29): Cicada, Bark Beetle, Bee Forager, Bombardier Beetle, Cave Cricket, Cave Olm, Pseudoscorpion, Chafer Grub, Earthworm, Echo Screecher, Fire Salamander, Fungal Colossus, Fungus Gnat, Northern Gannet, Cave Crayfish, Huntsman Spider, Glowworm Cluster, Guano Beetle, Hawthorn Shieldbug, Leopard Slug, Millipede, Mudpuppy, Nutria, Gnat, Planarian, Puffball, Rootworm, Blowfly Maggots, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 7-A-1 skirmish's deck; 7-A-2 skirmish's deck; 7-A-3 elite's deck; 7-A-4 elite's deck; 7-A-5 boss's deck; reference starter deck under 7-A-1's field; reference deck (Map 10) under 7-A-2's field; expected player deck (expectedPlayerDeck) under 7-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (15 copies at 0 Lumber); economy (4 resource makers) | 97% (95%-100%) | 0.25 | 0: 15, 1: 5 | 4x Pseudoscorpion, 4x Earthworm, 4x Glowworm Cluster, 3x Bee Forager, 3x Wolf Spider, 2x Cicada | 0 |
| 2 | swarm | swarm (16 copies at 0 Lumber); economy (5 resource makers); heal x7; night x7 | 96% (94%-99%) | 0.2 | 0: 16, 1: 4 | 4x Pseudoscorpion, 4x Fire Salamander, 4x Mudpuppy, 3x Bee Forager, 3x Glowworm Cluster, 2x Northern Gannet | 10 |
| 3 | economy | swarm (14 copies at 0 Lumber); economy (7 resource makers); night x11 | 95% (92%-98%) | 0.3 | 0: 14, 1: 6 | 4x Glowworm Cluster, 4x Leopard Slug, 3x Pseudoscorpion, 3x Fire Salamander, 3x Northern Gannet, 3x Planarian | 13 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.0); night x7 | 85% (81%-90%) | 1 | 0: 12, 2: 4, 3: 4 | 4x Bark Beetle, 4x Cave Olm, 4x Pseudoscorpion, 4x Blowfly Maggots, 3x Glowworm Cluster, 1x Earthworm | 12 |

## Per opponent

| Deck | fight:7-A-1 | fight:7-A-2 | fight:7-A-3 | fight:7-A-4 | fight:7-A-5 | ref:starter | ref:road10 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 open | 96% | 100% | 100% | 100% | 100% | 92% | 96% | 96% |
| 2 swarm | 100% | 100% | 100% | 100% | 100% | 96% | 88% | 88% |
| 3 economy | 100% | 96% | 100% | 100% | 100% | 100% | 79% | 83% |
| 4 big | 100% | 100% | 100% | 92% | 92% | 71% | 42% | 88% |
