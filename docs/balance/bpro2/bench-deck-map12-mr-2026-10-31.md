# Focused decks: Map 12 Redwood Giants (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mr --pool amber-cicada,badger-lumberjack,banana-slug,beaver-feller,green-shield-bug,grizzly-vanguard,hazel-coppice,monarch-wingblade,pine-marten,redwood-woodpecker,roosevelt-elk,water-shrew --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,swarm,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7590 games in 129 s.

- The list (12): Cicada, Badger Lumberjack, Banana Slug, Beaver Feller, Green Shield Bug, Grizzly Vanguard, Hazel Coppice, Monarch Butterfly, Pine Marten, Pileated Woodpecker, Roosevelt Elk, Water Shrew.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 13-1 skirmish's deck; 13-2 skirmish's deck; 13-3 skirmish's deck; 13-4 skirmish's deck; 13-5 elite's deck; 13-6 elite's deck; 13-7 elite's deck; 13-8 miniboss's deck; reference starter deck under 13-1's field; reference deck (Map 12) under 13-2's field; expected player deck (expectedPlayerDeck) under 13-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | economy | big (16 copies at 1+ Lumber, average 0.9); economy (8 resource makers); guard x6 | 64% (58%-69%) | 0.9 | 0: 4, 1: 14, 2: 2 | 4x Cicada, 4x Badger Lumberjack, 4x Beaver Feller, 3x Monarch Butterfly, 3x Pine Marten, 2x Roosevelt Elk | 8 |
| 2 | open | big (12 copies at 1+ Lumber, average 0.7); economy (4 resource makers) | 57% (51%-62%) | 0.65 | 0: 8, 1: 11, 2: 1 | 4x Cicada, 4x Banana Slug, 4x Beaver Feller, 4x Pileated Woodpecker, 3x Pine Marten, 1x Roosevelt Elk | 0 |
| 3 | big | big (13 copies at 1+ Lumber, average 0.8); economy (8 resource makers); guard x11 | 53% (47%-58%) | 0.85 | 0: 7, 1: 9, 2: 4 | 4x Badger Lumberjack, 4x Beaver Feller, 4x Grizzly Vanguard, 3x Banana Slug, 3x Pine Marten, 2x Cicada | 8 |
| 4 | swarm | swarm (14 copies at 0 Lumber) | 42% (37%-48%) | 0.3 | 0: 14, 1: 6 | 4x Cicada, 4x Banana Slug, 4x Hazel Coppice, 4x Water Shrew, 2x Beaver Feller, 2x Pine Marten | 8 |

## Per opponent

| Deck | fight:13-1 | fight:13-2 | fight:13-3 | fight:13-4 | fight:13-5 | fight:13-6 | fight:13-7 | fight:13-8 | ref:starter | ref:road12 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 economy | 83% | 50% | 58% | 54% | 83% | 79% | 71% | 38% | 92% | 21% | 71% |
| 2 open | 67% | 50% | 58% | 46% | 79% | 50% | 58% | 50% | 83% | 13% | 71% |
| 3 big | 71% | 42% | 58% | 50% | 63% | 67% | 42% | 38% | 71% | 8% | 71% |
| 4 swarm | 63% | 46% | 33% | 38% | 50% | 50% | 25% | 21% | 83% | 8% | 46% |
