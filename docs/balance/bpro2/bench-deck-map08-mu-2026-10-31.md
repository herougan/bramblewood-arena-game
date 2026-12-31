# Focused decks: Map 8 The Morel Hollow (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mu --pool amber-cicada,baby-horned-capybara,bog-behemoth,corpse-flower-beetle,cypress-root-lurker,fire-salamander,fungus-gnat-cloud,hawthorn-shieldbug,leopard-slug,millipede-hauler,mole-cricket-megaphone,phoenix-mushrooms,planarian-splitter,pond-algae,puffball-bombardier --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus swarm,family:guard,family:night,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7128 games in 175 s.

- The list (15): Cicada, Capybara, Bog Behemoth, Burying Beetle, Black Caiman, Fire Salamander, Fungus Gnat, Hawthorn Shieldbug, Leopard Slug, Millipede, Mole Cricket Megaphone, Honey Fungus, Planarian, Pond Algae, Puffball.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 7-1 skirmish's deck; 7-2 skirmish's deck; 7-3 skirmish's deck; 7-4 skirmish's deck; 7-5 elite's deck; 7-6 miniboss's deck; reference starter deck under 7-1's field; reference deck (Map 8) under 7-2's field; expected player deck (expectedPlayerDeck) under 7-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:night | night x8 | 82% (77%-87%) | 0.5 | 0: 10, 1: 10 | 4x Fire Salamander, 4x Leopard Slug, 4x Millipede, 4x Puffball, 2x Capybara, 2x Burying Beetle | 8 |
| 2 | open | night x8 | 81% (76%-85%) | 0.5 | 0: 10, 1: 10 | 4x Fire Salamander, 4x Leopard Slug, 4x Millipede, 4x Pond Algae, 2x Fungus Gnat, 2x Hawthorn Shieldbug | 0 |
| 3 | swarm | swarm (14 copies at 0 Lumber) | 74% (69%-79%) | 0.3 | 0: 14, 1: 6 | 4x Leopard Slug, 4x Pond Algae, 4x Puffball, 3x Hawthorn Shieldbug, 3x Millipede, 2x Capybara | 7 |
| 4 | family:guard | guard x8 | 69% (64%-75%) | 0.65 | 0: 7, 1: 13 | 4x Black Caiman, 4x Hawthorn Shieldbug, 4x Leopard Slug, 4x Millipede, 3x Puffball, 1x Mole Cricket Megaphone | 10 |

## Per opponent

| Deck | fight:7-1 | fight:7-2 | fight:7-3 | fight:7-4 | fight:7-5 | fight:7-6 | ref:starter | ref:road8 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 family:night | 92% | 88% | 83% | 79% | 88% | 88% | 88% | 42% | 92% |
| 2 open | 96% | 83% | 92% | 83% | 88% | 88% | 83% | 46% | 67% |
| 3 swarm | 96% | 88% | 71% | 75% | 63% | 75% | 88% | 25% | 88% |
| 4 family:guard | 83% | 83% | 75% | 67% | 42% | 79% | 83% | 25% | 88% |
