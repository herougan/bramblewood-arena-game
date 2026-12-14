# Focused decks: Map 12 Redwood Giants (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mr --pool amber-cicada,badger-lumberjack,banana-slug,beaver-feller,grass-snake,green-shield-bug,grizzly-vanguard,monarch-wingblade,pine-marten,redwood-woodpecker,roosevelt-elk,water-shrew --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,family:guard,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7568 games in 122 s.

- The list (12): Cicada, Badger Lumberjack, Banana Slug, Beaver Feller, Grass Snake, Green Shield Bug, Grizzly Vanguard, Monarch Butterfly, Pine Marten, Pileated Woodpecker, Roosevelt Elk, Water Shrew.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 13-1 skirmish's deck; 13-2 skirmish's deck; 13-3 skirmish's deck; 13-4 skirmish's deck; 13-5 elite's deck; 13-6 elite's deck; 13-7 elite's deck; 13-8 miniboss's deck; reference starter deck under 13-1's field; reference deck (Map 12) under 13-2's field; expected player deck (expectedPlayerDeck) under 13-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (12 copies at 1+ Lumber, average 0.6); economy (5 resource makers) | 62% (57%-67%) | 0.6 | 0: 8, 1: 12 | 4x Cicada, 4x Beaver Feller, 4x Pileated Woodpecker, 4x Water Shrew, 3x Pine Marten, 1x Badger Lumberjack | 0 |
| 2 | economy | big (15 copies at 1+ Lumber, average 0.8); economy (8 resource makers); guard x9 | 61% (56%-66%) | 0.75 | 0: 5, 1: 15 | 4x Badger Lumberjack, 4x Beaver Feller, 4x Green Shield Bug, 4x Pileated Woodpecker, 3x Pine Marten, 1x Banana Slug | 8 |
| 3 | big | big (13 copies at 1+ Lumber, average 0.7); economy (7 resource makers); guard x8 | 58% (53%-63%) | 0.65 | 0: 7, 1: 13 | 4x Cicada, 4x Badger Lumberjack, 4x Banana Slug, 4x Pileated Woodpecker, 3x Beaver Feller, 1x Pine Marten | 7 |
| 4 | family:guard | big (15 copies at 1+ Lumber, average 0.9); economy (8 resource makers); guard x8 | 53% (48%-59%) | 0.95 | 0: 5, 1: 11, 2: 4 | 4x Cicada, 4x Badger Lumberjack, 4x Beaver Feller, 4x Grizzly Vanguard, 3x Monarch Butterfly, 1x Water Shrew | 10 |

## Per opponent

| Deck | fight:13-1 | fight:13-2 | fight:13-3 | fight:13-4 | fight:13-5 | fight:13-6 | fight:13-7 | fight:13-8 | ref:starter | ref:road12 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 83% | 50% | 63% | 83% | 63% | 67% | 54% | 83% | 63% | 4% | 71% |
| 2 economy | 88% | 54% | 50% | 83% | 71% | 46% | 46% | 71% | 71% | 4% | 88% |
| 3 big | 75% | 33% | 63% | 88% | 71% | 54% | 38% | 75% | 58% | 4% | 79% |
| 4 family:guard | 83% | 29% | 54% | 67% | 63% | 75% | 42% | 63% | 38% | 13% | 58% |
