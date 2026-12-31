# Focused decks: Map 8 The Mycelium Deep (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mz --pool amber-cicada,barkplate-beetle,bee-forager,bombardier-beetle,cave-cricket,cave-olm,cave-pseudoscorpion,compost-grub,earthworm,echo-screecher,fire-salamander,fungal-colossus,fungus-gnat-cloud,gannet-nestweaver,ghost-crayfish,giant-cave-huntsman,glowworm-cluster,guano-beetle,hawthorn-shieldbug,leopard-slug,millipede-hauler,mudpuppy,nutria-reedcutter,plague-gnat-cloud,planarian-splitter,puffball-bombardier,rootworm-colony,rot-swollen-carcass,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor bombardier-beetle,cave-cricket,cave-pseudoscorpion,compost-grub,earthworm,fire-salamander,fungal-colossus,fungus-gnat-cloud,glowworm-cluster,hawthorn-shieldbug,leopard-slug,millipede-hauler,plague-gnat-cloud,planarian-splitter,puffball-bombardier,rootworm-colony,rot-swollen-carcass --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13104 games in 239 s.

- The list (29): Cicada, Bark Beetle, Bee Forager, Bombardier Beetle, Cave Cricket, Cave Olm, Pseudoscorpion, Chafer Grub, Earthworm, Echo Screecher, Fire Salamander, Fungal Colossus, Fungus Gnat, Northern Gannet, Cave Crayfish, Huntsman Spider, Glowworm Cluster, Guano Beetle, Hawthorn Shieldbug, Leopard Slug, Millipede, Mudpuppy, Nutria, Gnat, Planarian, Puffball, Rootworm, Blowfly Maggots, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 7-A-1 skirmish's deck; 7-A-2 skirmish's deck; 7-A-3 elite's deck; 7-A-4 elite's deck; 7-A-5 boss's deck; reference starter deck under 7-A-1's field; reference deck (Map 10) under 7-A-2's field; expected player deck (expectedPlayerDeck) under 7-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); guard x8; armor x6 | 98% (96%-100%) | 0.3 | 0: 14, 1: 6 | 4x Cave Olm, 4x Pseudoscorpion, 4x Hawthorn Shieldbug, 4x Mudpuppy, 2x Bombardier Beetle, 2x Nutria | 12 |
| 2 | open | swarm (15 copies at 0 Lumber); economy (4 resource makers); heal x7; night x6 | 97% (95%-99%) | 0.25 | 0: 15, 1: 5 | 4x Pseudoscorpion, 4x Glowworm Cluster, 4x Mudpuppy, 3x Bee Forager, 3x Rootworm, 2x Fire Salamander | 0 |
| 3 | economy | swarm (16 copies at 0 Lumber); economy (7 resource makers); night x12; flying x9 | 94% (91%-97%) | 0.2 | 0: 16, 1: 4 | 4x Echo Screecher, 4x Glowworm Cluster, 4x Leopard Slug, 3x Pseudoscorpion, 3x Northern Gannet, 2x Bee Forager | 11 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.0); economy (4 resource makers); night x7 | 82% (77%-87%) | 1 | 0: 12, 2: 4, 3: 4 | 4x Bark Beetle, 4x Glowworm Cluster, 4x Blowfly Maggots, 3x Cave Olm, 3x Pseudoscorpion, 2x Gnat | 13 |

## Per opponent

| Deck | fight:7-A-1 | fight:7-A-2 | fight:7-A-3 | fight:7-A-4 | fight:7-A-5 | ref:starter | ref:road10 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 100% | 100% | 100% | 100% | 92% | 92% | 100% |
| 2 open | 100% | 100% | 100% | 100% | 100% | 96% | 79% | 100% |
| 3 economy | 100% | 100% | 100% | 100% | 100% | 92% | 75% | 88% |
| 4 big | 92% | 96% | 100% | 83% | 92% | 67% | 50% | 75% |
