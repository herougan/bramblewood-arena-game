# Focused decks: Map 8 The Morel Hollow (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mu --pool amber-cicada,baby-horned-capybara,bog-behemoth,corpse-flower-beetle,cypress-root-lurker,fire-salamander,fungus-gnat-cloud,hawthorn-shieldbug,leopard-slug,millipede-hauler,phoenix-mushrooms,planarian-splitter,pond-algae,puffball-bombardier --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus swarm,family:guard,family:armor,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7200 games in 176 s.

- The list (14): Cicada, Capybara, Bog Behemoth, Burying Beetle, Black Caiman, Fire Salamander, Fungus Gnat, Hawthorn Shieldbug, Leopard Slug, Millipede, Honey Fungus, Planarian, Pond Algae, Puffball.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 7-1 skirmish's deck; 7-2 skirmish's deck; 7-3 skirmish's deck; 7-4 skirmish's deck; 7-5 elite's deck; 7-6 miniboss's deck; reference starter deck under 7-1's field; reference deck (Map 8) under 7-2's field; expected player deck (expectedPlayerDeck) under 7-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | night x8 | 78% (73%-83%) | 0.45 | 0: 11, 1: 9 | 4x Capybara, 4x Fire Salamander, 4x Leopard Slug, 3x Millipede, 3x Puffball, 2x Cicada | 0 |
| 2 | swarm | swarm (16 copies at 0 Lumber); night x8 | 75% (70%-80%) | 0.2 | 0: 16, 1: 4 | 4x Capybara, 4x Fire Salamander, 4x Fungus Gnat, 4x Leopard Slug, 4x Pond Algae | 8 |
| 3 | family:guard | guard x8 | 69% (63%-74%) | 0.4 | 0: 12, 1: 8 | 4x Black Caiman, 4x Hawthorn Shieldbug, 4x Leopard Slug, 3x Fungus Gnat, 3x Pond Algae, 2x Puffball | 14 |
| 4 | family:armor | armor x8 | 67% (61%-72%) | 0.4 | 0: 12, 1: 8 | 4x Capybara, 4x Hawthorn Shieldbug, 4x Leopard Slug, 4x Millipede, 4x Puffball | 6 |

## Per opponent

| Deck | fight:7-1 | fight:7-2 | fight:7-3 | fight:7-4 | fight:7-5 | fight:7-6 | ref:starter | ref:road8 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 open | 92% | 71% | 92% | 75% | 75% | 67% | 92% | 46% | 92% |
| 2 swarm | 88% | 79% | 75% | 79% | 83% | 83% | 92% | 29% | 67% |
| 3 family:guard | 83% | 92% | 71% | 71% | 58% | 63% | 79% | 42% | 58% |
| 4 family:armor | 92% | 88% | 50% | 54% | 38% | 79% | 79% | 29% | 92% |
