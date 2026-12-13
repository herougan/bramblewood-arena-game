# Focused decks: Map 8 The Morel Hollow (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mu --pool amber-cicada,baby-horned-capybara,bog-behemoth,corpse-flower-beetle,cypress-root-lurker,earthworm,fire-salamander,fungus-gnat-cloud,hawthorn-shieldbug,lamprey,leopard-slug,millipede-hauler,phoenix-mushrooms,planarian-splitter,pond-algae,puffball-bombardier --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus swarm,family:guard,family:armor,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7254 games in 122 s.

- The list (16): Cicada, Capybara, Bog Behemoth, Burying Beetle, Black Caiman, Earthworm, Fire Salamander, Fungus Gnat, Hawthorn Shieldbug, Lamprey, Leopard Slug, Millipede, Honey Fungus, Planarian, Pond Algae, Puffball.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 7-1 skirmish's deck; 7-2 skirmish's deck; 7-3 skirmish's deck; 7-4 skirmish's deck; 7-5 elite's deck; 7-6 miniboss's deck; reference starter deck under 7-1's field; reference deck (Map 8) under 7-2's field; expected player deck (expectedPlayerDeck) under 7-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); night x7 | 79% (74%-84%) | 0.3 | 0: 14, 1: 6 | 4x Leopard Slug, 4x Pond Algae, 4x Puffball, 3x Fire Salamander, 3x Lamprey, 2x Fungus Gnat | 7 |
| 2 | open | night x6 | 76% (71%-82%) | 0.6 | 0: 8, 1: 12 | 4x Lamprey, 4x Leopard Slug, 4x Pond Algae, 3x Burying Beetle, 3x Hawthorn Shieldbug, 2x Fire Salamander | 0 |
| 3 | family:guard | guard x8; night x7 | 74% (68%-79%) | 0.55 | 0: 9, 1: 11 | 4x Black Caiman, 4x Hawthorn Shieldbug, 4x Leopard Slug, 3x Fire Salamander, 3x Pond Algae, 2x Puffball | 8 |
| 4 | family:armor | armor x8 | 73% (68%-78%) | 0.5 | 0: 10, 1: 10 | 4x Hawthorn Shieldbug, 4x Leopard Slug, 4x Millipede, 4x Puffball, 2x Cicada, 2x Fungus Gnat | 13 |

## Per opponent

| Deck | fight:7-1 | fight:7-2 | fight:7-3 | fight:7-4 | fight:7-5 | fight:7-6 | ref:starter | ref:road8 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 88% | 83% | 88% | 88% | 83% | 71% | 67% | 71% | 75% |
| 2 open | 83% | 75% | 54% | 92% | 88% | 58% | 79% | 79% | 79% |
| 3 family:guard | 79% | 88% | 42% | 96% | 79% | 58% | 54% | 79% | 88% |
| 4 family:armor | 75% | 96% | 71% | 100% | 79% | 79% | 25% | 42% | 88% |
