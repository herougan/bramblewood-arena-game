# Focused decks: Map 12 Redwood Giants (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mr --pool amber-cicada,badger-lumberjack,banana-slug,beaver-feller,green-shield-bug,grizzly-vanguard,monarch-wingblade,pine-marten,redwood-woodpecker,roosevelt-elk,water-shrew --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,family:guard,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7194 games in 117 s.

- The list (11): Cicada, Badger Lumberjack, Banana Slug, Beaver Feller, Green Shield Bug, Grizzly Vanguard, Monarch Butterfly, Pine Marten, Pileated Woodpecker, Roosevelt Elk, Water Shrew.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 13-1 skirmish's deck; 13-2 skirmish's deck; 13-3 skirmish's deck; 13-4 skirmish's deck; 13-5 elite's deck; 13-6 elite's deck; 13-7 elite's deck; 13-8 miniboss's deck; reference starter deck under 13-1's field; reference deck (Map 12) under 13-2's field; expected player deck (expectedPlayerDeck) under 13-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | economy | big (16 copies at 1+ Lumber, average 0.8); economy (7 resource makers); guard x7 | 63% (58%-68%) | 0.8 | 0: 4, 1: 16 | 4x Cicada, 4x Beaver Feller, 4x Green Shield Bug, 3x Badger Lumberjack, 3x Monarch Butterfly, 2x Pine Marten | 7 |
| 2 | open | big (16 copies at 1+ Lumber, average 1.0); economy (4 resource makers) | 63% (58%-68%) | 1 | 0: 4, 1: 12, 2: 4 | 4x Cicada, 4x Beaver Feller, 4x Grizzly Vanguard, 3x Monarch Butterfly, 3x Pine Marten, 2x Pileated Woodpecker | 0 |
| 3 | family:guard | big (12 copies at 1+ Lumber, average 0.6); economy (4 resource makers); guard x8 | 57% (52%-63%) | 0.6 | 0: 8, 1: 12 | 4x Cicada, 4x Badger Lumberjack, 4x Banana Slug, 4x Water Shrew, 3x Pine Marten, 1x Monarch Butterfly | 12 |
| 4 | big | big (13 copies at 1+ Lumber, average 0.8) | 56% (51%-62%) | 0.85 | 0: 7, 1: 9, 2: 4 | 4x Grizzly Vanguard, 4x Pileated Woodpecker, 4x Water Shrew, 3x Beaver Feller, 3x Monarch Butterfly, 2x Cicada | 6 |

## Per opponent

| Deck | fight:13-1 | fight:13-2 | fight:13-3 | fight:13-4 | fight:13-5 | fight:13-6 | fight:13-7 | fight:13-8 | ref:starter | ref:road12 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 economy | 75% | 63% | 48% | 54% | 83% | 63% | 63% | 71% | 83% | 17% | 75% |
| 2 open | 83% | 38% | 54% | 42% | 96% | 54% | 63% | 75% | 83% | 25% | 79% |
| 3 family:guard | 67% | 42% | 50% | 29% | 83% | 63% | 33% | 67% | 88% | 25% | 83% |
| 4 big | 71% | 46% | 67% | 38% | 58% | 46% | 54% | 75% | 79% | 25% | 63% |
