# Focused decks: Map 8 The Morel Hollow (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mu --pool amber-cicada,baby-horned-capybara,barkplate-beetle,bee-forager,bog-behemoth,bombardier-beetle,compost-grub,conch-crawler,corpse-flower-beetle,cypress-root-lurker,driftwood-crab,fire-salamander,fungus-gnat-cloud,gannet-nestweaver,greater-siren,hawthorn-shieldbug,leopard-slug,millipede-hauler,mudpuppy,nutria-reedcutter,phoenix-mushrooms,plague-gnat-cloud,planarian-splitter,pond-algae,puffball-bombardier,truffle-piglet,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:armor,open --anchor amber-cicada,baby-horned-capybara,bog-behemoth,compost-grub,corpse-flower-beetle,cypress-root-lurker,fire-salamander,fungus-gnat-cloud,hawthorn-shieldbug,leopard-slug,millipede-hauler,phoenix-mushrooms,planarian-splitter,pond-algae,puffball-bombardier --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12960 games in 236 s.

- The list (27): Cicada, Capybara, Bark Beetle, Bee Forager, Bog Behemoth, Bombardier Beetle, Chafer Grub, Conch, Burying Beetle, Black Caiman, Driftwood Crab, Fire Salamander, Fungus Gnat, Northern Gannet, Greater Siren, Hawthorn Shieldbug, Leopard Slug, Millipede, Mudpuppy, Nutria, Honey Fungus, Gnat, Planarian, Pond Algae, Puffball, Pig, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 7-1 skirmish's deck; 7-2 skirmish's deck; 7-3 skirmish's deck; 7-4 skirmish's deck; 7-5 elite's deck; 7-6 miniboss's deck; reference starter deck under 7-1's field; reference deck (Map 8) under 7-2's field; expected player deck (expectedPlayerDeck) under 7-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber); guard x6 | 84% (79%-88%) | 0.25 | 0: 15, 1: 5 | 4x Mudpuppy, 4x Pond Algae, 4x Puffball, 3x Gnat, 3x Wolf Spider, 2x Black Caiman | 12 |
| 2 | open | swarm (16 copies at 0 Lumber) | 83% (78%-88%) | 0.2 | 0: 16, 1: 4 | 4x Burying Beetle, 4x Leopard Slug, 4x Mudpuppy, 4x Nutria, 4x Puffball | 0 |
| 3 | family:armor | armor x8; night x7 | 81% (76%-86%) | 0.35 | 0: 13, 1: 7 | 4x Conch, 4x Hawthorn Shieldbug, 4x Leopard Slug, 4x Nutria, 3x Fire Salamander, 1x Chafer Grub | 12 |
| 4 | big | big (10 copies at 2+ Lumber, average 1.4) | 40% (34%-45%) | 1.35 | 0: 6, 1: 4, 2: 7, 3: 3 | 4x Cicada, 4x Bark Beetle, 4x Nutria, 3x Bog Behemoth, 3x Honey Fungus, 2x Gnat | 16 |

## Per opponent

| Deck | fight:7-1 | fight:7-2 | fight:7-3 | fight:7-4 | fight:7-5 | fight:7-6 | ref:starter | ref:road8 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 92% | 96% | 75% | 96% | 75% | 83% | 46% | 92% |
| 2 open | 96% | 83% | 88% | 88% | 75% | 67% | 96% | 58% | 96% |
| 3 family:armor | 92% | 88% | 79% | 75% | 67% | 75% | 96% | 58% | 100% |
| 4 big | 54% | 71% | 79% | 21% | 42% | 13% | 21% | 4% | 54% |
