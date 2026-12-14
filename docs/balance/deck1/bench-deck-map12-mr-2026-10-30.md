# Focused decks: Map 12 Redwood Giants (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mr --pool amber-cicada,badger-lumberjack,banana-slug,barkplate-beetle,bear-cub,beaver-feller,clover-butterfly,fungus-gnat-cloud,giant-cave-huntsman,grass-snake,green-shield-bug,grizzly-vanguard,hawthorn-shieldbug,jay-pilferer,monarch-wingblade,mudpuppy,pine-marten,planarian-splitter,redwood-woodpecker,roosevelt-elk,seed-cache-squirrel,talon-archer,vampire-bat,water-shrew,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor amber-cicada,badger-lumberjack,banana-slug,bear-cub,beaver-feller,grass-snake,green-shield-bug,grizzly-vanguard,monarch-wingblade,pine-marten,redwood-woodpecker,roosevelt-elk,water-shrew --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13310 games in 212 s.

- The list (25): Cicada, Badger Lumberjack, Banana Slug, Bark Beetle, Bear Cub, Beaver Feller, Clouded Yellow, Fungus Gnat, Huntsman Spider, Grass Snake, Green Shield Bug, Grizzly Vanguard, Hawthorn Shieldbug, Eurasian Jay, Monarch Butterfly, Mudpuppy, Pine Marten, Planarian, Pileated Woodpecker, Roosevelt Elk, Grey Squirrel, Red-tailed Hawk, Vampire Bat, Water Shrew, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 13-1 skirmish's deck; 13-2 skirmish's deck; 13-3 skirmish's deck; 13-4 skirmish's deck; 13-5 elite's deck; 13-6 elite's deck; 13-7 elite's deck; 13-8 miniboss's deck; reference starter deck under 13-1's field; reference deck (Map 12) under 13-2's field; expected player deck (expectedPlayerDeck) under 13-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); flying x7 | 88% (84%-91%) | 0.3 | 0: 14, 1: 6 | 4x Bear Cub, 4x Clouded Yellow, 3x Beaver Feller, 3x Pine Marten, 3x Vampire Bat, 3x Wolf Spider | 13 |
| 2 | economy | big (8 copies at 1+ Lumber, average 0.4); economy (6 resource makers) | 83% (79%-87%) | 0.4 | 0: 12, 1: 8 | 4x Bear Cub, 4x Beaver Feller, 4x Water Shrew, 3x Pine Marten, 3x Wolf Spider, 2x Red-tailed Hawk | 15 |
| 3 | big | big (9 copies at 1+ Lumber, average 0.5); economy (4 resource makers); flying x7 | 79% (75%-83%) | 0.45 | 0: 11, 1: 9 | 4x Badger Lumberjack, 4x Bear Cub, 4x Clouded Yellow, 3x Pine Marten, 3x Vampire Bat, 2x Huntsman Spider | 16 |
| 4 | open | big (9 copies at 1+ Lumber, average 0.5); economy (4 resource makers) | 76% (71%-81%) | 0.45 | 0: 11, 1: 9 | 4x Cicada, 4x Banana Slug, 4x Beaver Feller, 4x Pileated Woodpecker, 3x Vampire Bat, 1x Pine Marten | 0 |

## Per opponent

| Deck | fight:13-1 | fight:13-2 | fight:13-3 | fight:13-4 | fight:13-5 | fight:13-6 | fight:13-7 | fight:13-8 | ref:starter | ref:road12 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 92% | 83% | 92% | 96% | 96% | 96% | 88% | 100% | 88% | 46% | 88% |
| 2 economy | 92% | 75% | 79% | 92% | 79% | 92% | 75% | 96% | 100% | 33% | 96% |
| 3 big | 100% | 71% | 71% | 100% | 83% | 79% | 50% | 100% | 96% | 29% | 88% |
| 4 open | 92% | 75% | 67% | 79% | 71% | 83% | 88% | 96% | 75% | 29% | 79% |
