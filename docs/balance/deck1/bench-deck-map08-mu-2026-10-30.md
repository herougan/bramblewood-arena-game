# Focused decks: Map 8 The Morel Hollow (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mu --pool amber-cicada,baby-horned-capybara,barkplate-beetle,bee-forager,bog-behemoth,bombardier-beetle,compost-grub,corpse-flower-beetle,cypress-root-lurker,driftwood-crab,earthworm,fire-salamander,fungus-gnat-cloud,gannet-nestweaver,greater-siren,hawthorn-shieldbug,hedgehog-scout,lamprey,leopard-slug,millipede-hauler,mudpuppy,nutria-reedcutter,phoenix-mushrooms,plague-gnat-cloud,planarian-splitter,pond-algae,puffball-bombardier,truffle-piglet,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:armor,open --anchor amber-cicada,baby-horned-capybara,bog-behemoth,compost-grub,corpse-flower-beetle,cypress-root-lurker,earthworm,fire-salamander,fungus-gnat-cloud,hawthorn-shieldbug,lamprey,leopard-slug,millipede-hauler,phoenix-mushrooms,planarian-splitter,pond-algae,puffball-bombardier --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13284 games in 262 s.

- The list (29): Cicada, Capybara, Bark Beetle, Bee Forager, Bog Behemoth, Bombardier Beetle, Chafer Grub, Burying Beetle, Black Caiman, Driftwood Crab, Earthworm, Fire Salamander, Fungus Gnat, Northern Gannet, Greater Siren, Hawthorn Shieldbug, Hedgehog Scout, Lamprey, Leopard Slug, Millipede, Mudpuppy, Nutria, Honey Fungus, Gnat, Planarian, Pond Algae, Puffball, Pig, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 7-1 skirmish's deck; 7-2 skirmish's deck; 7-3 skirmish's deck; 7-4 skirmish's deck; 7-5 elite's deck; 7-6 miniboss's deck; reference starter deck under 7-1's field; reference deck (Map 8) under 7-2's field; expected player deck (expectedPlayerDeck) under 7-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | midrange (average 0.3 Lumber) | 84% (79%-88%) | 0.35 | 0: 13, 1: 7 | 4x Chafer Grub, 4x Pond Algae, 4x Pig, 3x Mudpuppy, 3x Wolf Spider, 2x Capybara | 0 |
| 2 | swarm | swarm (14 copies at 0 Lumber); night x7 | 82% (77%-87%) | 0.3 | 0: 14, 1: 6 | 4x Capybara, 4x Leopard Slug, 4x Nutria, 3x Fire Salamander, 3x Planarian, 2x Pond Algae | 16 |
| 3 | family:armor | armor x8 | 74% (69%-79%) | 0.4 | 0: 12, 1: 8 | 4x Hawthorn Shieldbug, 4x Millipede, 3x Chafer Grub, 3x Northern Gannet, 3x Leopard Slug, 3x Nutria | 17 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.1) | 60% (54%-66%) | 1.05 | 0: 8, 1: 4, 2: 7, 3: 1 | 4x Bark Beetle, 4x Chafer Grub, 4x Fire Salamander, 4x Nutria, 3x Honey Fungus, 1x Bog Behemoth | 16 |

## Per opponent

| Deck | fight:7-1 | fight:7-2 | fight:7-3 | fight:7-4 | fight:7-5 | fight:7-6 | ref:starter | ref:road8 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 open | 96% | 96% | 92% | 67% | 75% | 83% | 88% | 58% | 100% |
| 2 swarm | 88% | 96% | 88% | 67% | 71% | 88% | 88% | 58% | 96% |
| 3 family:armor | 92% | 100% | 50% | 63% | 92% | 67% | 75% | 50% | 79% |
| 4 big | 71% | 83% | 63% | 13% | 67% | 54% | 58% | 58% | 75% |
