# Focused decks: Map 35 The Cenote (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map msf --pool aye-aye-prowler,beetle-battering-ram,bullet-ant-sentry,cave-swiftlet,chained-binturong,fruit-bat,fruit-bat-familiar,glass-octopus,glasswing-butterfly,gloom-gibbon,hooded-pitohui,howdah-archers,kinkajou-lurker,leafcutter-gardener,margay,marula-monkey,mayfly-dancer,night-monkey-lookout,paper-wasp,proboscis-monkey,prospector-mole,slow-loris,squires-mount,stoat-cutthroat,strangler-fig-sapling,vampire-bat,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor aye-aye-prowler,bullet-ant-sentry,cave-swiftlet,chained-binturong,fruit-bat,fruit-bat-familiar,gloom-gibbon,hooded-pitohui,kinkajou-lurker,margay,mayfly-dancer,night-monkey-lookout,paper-wasp,slow-loris,strangler-fig-sapling --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7260 games in 262 s.

- The list (27): Aye-aye Prowler, Beetle Battering-Ram, Bullet Ant Sentry, Cave Swiftlet, Chained Binturong, Fruit Bat, Fruit-bat Familiar, Glass Octopus, Glasswing Butterfly, Gloom Gibbon, Poison Songbird, Howdah Langurs, Kinkajou, Leafcutter Gardener, Margay, Vervet Monkey, Mayfly Dancer, Night Monkey Lookout, Paper Wasp, Proboscis Monkey, Prospector Mole, Slow Loris, Squire's Mount, Stoat, Strangler Fig Sapling, Vampire Bat, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 29-1 skirmish's deck; 29-2 skirmish's deck; 29-3 skirmish's deck; 29-4 elite's deck; 29-5 skirmish's deck; 29-6 elite's deck; 29-7 boss's deck; reference starter deck under 29-1's field; reference deck (Map 35) under 29-2's field; expected player deck (expectedPlayerDeck) under 29-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (8 copies at 1+ Lumber, average 0.4); economy (4 resource makers) | 82% (77%-87%) | 0.4 | 0: 12, 1: 8 | 4x Cave Swiftlet, 4x Vervet Monkey, 4x Night Monkey Lookout, 4x Strangler Fig Sapling, 3x Leafcutter Gardener, 1x Vampire Bat | 13 |
| 2 | swarm | swarm (14 copies at 0 Lumber); economy (4 resource makers); flying x7 | 75% (70%-80%) | 0.3 | 0: 14, 1: 6 | 4x Cave Swiftlet, 4x Fruit Bat, 4x Paper Wasp, 3x Slow Loris, 3x Vampire Bat, 2x Beetle Battering-Ram | 20 |
| 3 | open | big (12 copies at 1+ Lumber, average 0.6) | 68% (63%-74%) | 0.6 | 0: 8, 1: 12 | 4x Leafcutter Gardener, 4x Mayfly Dancer, 4x Night Monkey Lookout, 3x Glasswing Butterfly, 3x Prospector Mole, 2x Aye-aye Prowler | 0 |
| 4 | economy | big (9 copies at 1+ Lumber, average 0.5); economy (7 resource makers) | 67% (62%-73%) | 0.45 | 0: 11, 1: 9 | 4x Cave Swiftlet, 4x Chained Binturong, 4x Night Monkey Lookout, 3x Howdah Langurs, 3x Slow Loris, 2x Gloom Gibbon | 16 |

## Per opponent

| Deck | fight:29-1 | fight:29-2 | fight:29-3 | fight:29-4 | fight:29-5 | fight:29-6 | fight:29-7 | ref:starter | ref:road35 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 79% | 88% | 79% | 83% | 67% | 96% | 67% | 100% | 67% | 96% |
| 2 swarm | 67% | 71% | 79% | 75% | 63% | 92% | 67% | 100% | 46% | 96% |
| 3 open | 46% | 71% | 67% | 67% | 63% | 88% | 58% | 92% | 38% | 96% |
| 4 economy | 54% | 71% | 71% | 88% | 71% | 83% | 46% | 92% | 29% | 67% |
