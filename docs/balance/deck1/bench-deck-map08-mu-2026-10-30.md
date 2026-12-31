# Focused decks: Map 8 The Morel Hollow (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mu --pool amber-cicada,baby-horned-capybara,barkplate-beetle,bee-forager,bog-behemoth,bombardier-beetle,compost-grub,conch-crawler,corpse-flower-beetle,cypress-root-lurker,driftwood-crab,fire-salamander,fungus-gnat-cloud,gannet-nestweaver,greater-siren,hawthorn-shieldbug,leopard-slug,millipede-hauler,mole-cricket-megaphone,mudpuppy,nutria-reedcutter,phoenix-mushrooms,plague-gnat-cloud,planarian-splitter,pond-algae,puffball-bombardier,truffle-piglet,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:armor,open --anchor amber-cicada,baby-horned-capybara,bog-behemoth,compost-grub,corpse-flower-beetle,cypress-root-lurker,fire-salamander,fungus-gnat-cloud,hawthorn-shieldbug,leopard-slug,millipede-hauler,mole-cricket-megaphone,phoenix-mushrooms,planarian-splitter,pond-algae,puffball-bombardier --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12888 games in 240 s.

- The list (28): Cicada, Capybara, Bark Beetle, Bee Forager, Bog Behemoth, Bombardier Beetle, Chafer Grub, Conch, Burying Beetle, Black Caiman, Driftwood Crab, Fire Salamander, Fungus Gnat, Northern Gannet, Greater Siren, Hawthorn Shieldbug, Leopard Slug, Millipede, Mole Cricket Megaphone, Mudpuppy, Nutria, Honey Fungus, Gnat, Planarian, Pond Algae, Puffball, Pig, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 7-1 skirmish's deck; 7-2 skirmish's deck; 7-3 skirmish's deck; 7-4 skirmish's deck; 7-5 elite's deck; 7-6 miniboss's deck; reference starter deck under 7-1's field; reference deck (Map 8) under 7-2's field; expected player deck (expectedPlayerDeck) under 7-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | midrange (average 0.5 Lumber) | 89% (86%-93%) | 0.45 | 0: 11, 1: 9 | 4x Chafer Grub, 4x Mole Cricket Megaphone, 4x Nutria, 3x Mudpuppy, 3x Wolf Spider, 2x Fire Salamander | 0 |
| 2 | swarm | swarm (14 copies at 0 Lumber) | 81% (76%-85%) | 0.3 | 0: 14, 1: 6 | 4x Cicada, 4x Fungus Gnat, 4x Mudpuppy, 4x Nutria, 2x Chafer Grub, 2x Millipede | 11 |
| 3 | family:armor | swarm (14 copies at 0 Lumber); armor x8 | 77% (71%-82%) | 0.3 | 0: 14, 1: 6 | 4x Chafer Grub, 4x Conch, 4x Hawthorn Shieldbug, 3x Northern Gannet, 3x Leopard Slug, 2x Fire Salamander | 14 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.0) | 44% (39%-50%) | 1 | 0: 12, 2: 4, 3: 4 | 4x Bark Beetle, 4x Bog Behemoth, 4x Leopard Slug, 4x Nutria, 3x Chafer Grub, 1x Capybara | 13 |

## Per opponent

| Deck | fight:7-1 | fight:7-2 | fight:7-3 | fight:7-4 | fight:7-5 | fight:7-6 | ref:starter | ref:road8 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 open | 100% | 100% | 96% | 88% | 96% | 83% | 83% | 58% | 100% |
| 2 swarm | 96% | 88% | 96% | 92% | 92% | 75% | 67% | 29% | 92% |
| 3 family:armor | 96% | 92% | 71% | 79% | 58% | 79% | 79% | 63% | 75% |
| 4 big | 75% | 63% | 63% | 13% | 54% | 33% | 25% | 13% | 63% |
