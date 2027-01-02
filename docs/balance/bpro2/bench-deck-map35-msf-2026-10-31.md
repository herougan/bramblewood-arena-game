# Focused decks: Map 35 The Cenote (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map msf --pool aye-aye-prowler,bullet-ant-sentry,cave-swiftlet,chained-binturong,fruit-bat,fruit-bat-familiar,gloom-gibbon,hooded-pitohui,kinkajou-lurker,margay,mayfly-dancer,night-monkey-lookout,paper-wasp,slow-loris,strangler-fig-sapling --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7140 games in 237 s.

- The list (15): Aye-aye Prowler, Bullet Ant Sentry, Cave Swiftlet, Chained Binturong, Fruit Bat, Fruit-bat Familiar, Gloom Gibbon, Poison Songbird, Kinkajou, Margay, Mayfly Dancer, Night Monkey Lookout, Paper Wasp, Slow Loris, Strangler Fig Sapling.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 29-1 skirmish's deck; 29-2 skirmish's deck; 29-3 skirmish's deck; 29-4 elite's deck; 29-5 skirmish's deck; 29-6 elite's deck; 29-7 boss's deck; reference starter deck under 29-1's field; reference deck (Map 35) under 29-2's field; expected player deck (expectedPlayerDeck) under 29-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (9 copies at 1+ Lumber, average 0.5); economy (4 resource makers); flying x8 | 85% (81%-89%) | 0.45 | 0: 11, 1: 9 | 4x Cave Swiftlet, 4x Night Monkey Lookout, 4x Paper Wasp, 4x Strangler Fig Sapling, 3x Poison Songbird, 1x Mayfly Dancer | 0 |
| 2 | swarm | swarm (16 copies at 0 Lumber); economy (4 resource makers); flying x7 | 83% (79%-87%) | 0.2 | 0: 16, 1: 4 | 4x Aye-aye Prowler, 4x Cave Swiftlet, 4x Night Monkey Lookout, 3x Poison Songbird, 3x Slow Loris, 2x Fruit Bat | 9 |
| 3 | big | big (10 copies at 1+ Lumber, average 0.5); economy (4 resource makers); flying x7 | 79% (74%-84%) | 0.5 | 0: 10, 1: 10 | 4x Aye-aye Prowler, 4x Cave Swiftlet, 4x Strangler Fig Sapling, 3x Poison Songbird, 3x Night Monkey Lookout, 2x Chained Binturong | 6 |
| 4 | family:flying | big (9 copies at 1+ Lumber, average 0.5); economy (4 resource makers); flying x11 | 77% (72%-82%) | 0.45 | 0: 11, 1: 9 | 4x Cave Swiftlet, 4x Fruit Bat, 4x Mayfly Dancer, 4x Strangler Fig Sapling, 3x Poison Songbird, 1x Aye-aye Prowler | 8 |

## Per opponent

| Deck | fight:29-1 | fight:29-2 | fight:29-3 | fight:29-4 | fight:29-5 | fight:29-6 | fight:29-7 | ref:starter | ref:road35 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 83% | 88% | 92% | 83% | 88% | 92% | 67% | 100% | 58% | 100% |
| 2 swarm | 96% | 88% | 88% | 79% | 83% | 92% | 71% | 100% | 33% | 100% |
| 3 big | 75% | 79% | 88% | 83% | 79% | 92% | 67% | 100% | 46% | 83% |
| 4 family:flying | 71% | 83% | 88% | 71% | 71% | 88% | 67% | 96% | 42% | 96% |
