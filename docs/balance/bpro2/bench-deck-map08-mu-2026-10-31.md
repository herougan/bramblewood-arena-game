# Focused decks: Map 8 The Morel Hollow (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mu --pool amber-cicada,baby-horned-capybara,bog-behemoth,corpse-flower-beetle,cypress-root-lurker,fire-salamander,fungus-gnat-cloud,hawthorn-shieldbug,leopard-slug,millipede-hauler,phoenix-mushrooms,planarian-splitter,pond-algae,puffball-bombardier --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus swarm,family:guard,family:armor,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7038 games in 166 s.

- The list (14): Cicada, Capybara, Bog Behemoth, Burying Beetle, Black Caiman, Fire Salamander, Fungus Gnat, Hawthorn Shieldbug, Leopard Slug, Millipede, Honey Fungus, Planarian, Pond Algae, Puffball.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 7-1 skirmish's deck; 7-2 skirmish's deck; 7-3 skirmish's deck; 7-4 skirmish's deck; 7-5 elite's deck; 7-6 miniboss's deck; reference starter deck under 7-1's field; reference deck (Map 8) under 7-2's field; expected player deck (expectedPlayerDeck) under 7-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber); night x7 | 76% (71%-81%) | 0.25 | 0: 15, 1: 5 | 4x Leopard Slug, 4x Pond Algae, 4x Puffball, 3x Capybara, 3x Fire Salamander, 2x Cicada | 6 |
| 2 | open | night x7 | 75% (70%-81%) | 0.4 | 0: 12, 1: 8 | 4x Capybara, 4x Leopard Slug, 4x Planarian, 4x Pond Algae, 3x Fire Salamander, 1x Black Caiman | 0 |
| 3 | family:guard | guard x8 | 67% (61%-73%) | 0.6 | 0: 8, 1: 12 | 4x Cicada, 4x Black Caiman, 4x Hawthorn Shieldbug, 4x Leopard Slug, 4x Puffball | 15 |
| 4 | family:armor | armor x8 | 59% (53%-65%) | 0.6 | 0: 8, 1: 12 | 4x Cicada, 4x Capybara, 4x Hawthorn Shieldbug, 4x Millipede, 3x Puffball, 1x Leopard Slug | 15 |

## Per opponent

| Deck | fight:7-1 | fight:7-2 | fight:7-3 | fight:7-4 | fight:7-5 | fight:7-6 | ref:starter | ref:road8 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 96% | 83% | 92% | 71% | 67% | 71% | 71% | 46% | 88% |
| 2 open | 88% | 92% | 92% | 54% | 67% | 71% | 71% | 58% | 88% |
| 3 family:guard | 92% | 92% | 63% | 42% | 71% | 63% | 46% | 46% | 92% |
| 4 family:armor | 79% | 92% | 67% | 42% | 46% | 54% | 46% | 17% | 88% |
