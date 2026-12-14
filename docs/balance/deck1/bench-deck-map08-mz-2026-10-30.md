# Focused decks: Map 8 The Mycelium Deep (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mz --pool amber-cicada,baby-horned-capybara,barkplate-beetle,bee-forager,bombardier-beetle,compost-grub,earthworm,fungal-colossus,fungus-gnat-cloud,ghost-crayfish,giant-cave-huntsman,guano-beetle,hawthorn-shieldbug,hedgehog-scout,leopard-slug,millipede-hauler,mudpuppy,nutria-reedcutter,plague-gnat-cloud,planarian-splitter,puffball-bombardier,rootworm-colony,rot-swollen-carcass,vampire-bat,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:armor,open --anchor bombardier-beetle,compost-grub,earthworm,fungal-colossus,fungus-gnat-cloud,hawthorn-shieldbug,leopard-slug,millipede-hauler,plague-gnat-cloud,planarian-splitter,puffball-bombardier,rootworm-colony,rot-swollen-carcass --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12960 games in 262 s.

- The list (25): Cicada, Capybara, Bark Beetle, Bee Forager, Bombardier Beetle, Chafer Grub, Earthworm, Fungal Colossus, Fungus Gnat, Cave Crayfish, Huntsman Spider, Guano Beetle, Hawthorn Shieldbug, Hedgehog Scout, Leopard Slug, Millipede, Mudpuppy, Nutria, Gnat, Planarian, Puffball, Rootworm, Blowfly Maggots, Vampire Bat, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 7-A-1 skirmish's deck; 7-A-2 skirmish's deck; 7-A-3 elite's deck; 7-A-4 elite's deck; 7-A-5 boss's deck; reference starter deck under 7-A-1's field; reference deck (Map 10) under 7-A-2's field; expected player deck (expectedPlayerDeck) under 7-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (17 copies at 0 Lumber); night x7 | 81% (77%-85%) | 0.15 | 0: 17, 1: 3 | 4x Leopard Slug, 4x Nutria, 3x Chafer Grub, 3x Cave Crayfish, 3x Gnat, 3x Vampire Bat | 0 |
| 2 | swarm | swarm (15 copies at 0 Lumber); flying x7; night x7 | 78% (74%-83%) | 0.25 | 0: 15, 1: 5 | 4x Fungus Gnat, 4x Leopard Slug, 4x Mudpuppy, 3x Huntsman Spider, 3x Vampire Bat, 2x Planarian | 13 |
| 3 | family:armor | armor x8 | 72% (67%-77%) | 0.55 | 0: 9, 1: 11 | 4x Bombardier Beetle, 4x Chafer Grub, 4x Hawthorn Shieldbug, 4x Nutria, 3x Wolf Spider, 1x Gnat | 12 |
| 4 | big | big (8 copies at 2+ Lumber, average 0.9); flying x7 | 34% (28%-39%) | 0.95 | 0: 9, 1: 3, 2: 8 | 4x Bark Beetle, 4x Fungal Colossus, 4x Fungus Gnat, 3x Cicada, 3x Vampire Bat, 2x Gnat | 15 |

## Per opponent

| Deck | fight:7-A-1 | fight:7-A-2 | fight:7-A-3 | fight:7-A-4 | fight:7-A-5 | ref:starter | ref:road10 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 open | 100% | 79% | 96% | 63% | 92% | 100% | 17% | 100% |
| 2 swarm | 100% | 71% | 96% | 71% | 88% | 100% | 13% | 88% |
| 3 family:armor | 100% | 58% | 96% | 54% | 75% | 92% | 13% | 92% |
| 4 big | 100% | 17% | 33% | 29% | 42% | 33% | 0% | 17% |
