# Focused decks: Map 12 Redwood Giants (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mr --pool amber-cicada,badger-lumberjack,banana-slug,barkplate-beetle,bear-cub,beaver-feller,fawn-scout,fungus-gnat-cloud,giant-cave-huntsman,green-shield-bug,grizzly-vanguard,hawthorn-shieldbug,jay-pilferer,millipede-hauler,monarch-wingblade,mudpuppy,pine-marten,planarian-splitter,redwood-woodpecker,roosevelt-elk,seed-cache-squirrel,talon-archer,water-shrew,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor amber-cicada,badger-lumberjack,banana-slug,bear-cub,beaver-feller,green-shield-bug,grizzly-vanguard,monarch-wingblade,pine-marten,redwood-woodpecker,roosevelt-elk,water-shrew --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13112 games in 203 s.

- The list (24): Cicada, Badger Lumberjack, Banana Slug, Bark Beetle, Bear Cub, Beaver Feller, White-tailed Deer, Fungus Gnat, Huntsman Spider, Green Shield Bug, Grizzly Vanguard, Hawthorn Shieldbug, Eurasian Jay, Millipede, Monarch Butterfly, Mudpuppy, Pine Marten, Planarian, Pileated Woodpecker, Roosevelt Elk, Grey Squirrel, Red-tailed Hawk, Water Shrew, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 13-1 skirmish's deck; 13-2 skirmish's deck; 13-3 skirmish's deck; 13-4 skirmish's deck; 13-5 elite's deck; 13-6 elite's deck; 13-7 elite's deck; 13-8 miniboss's deck; reference starter deck under 13-1's field; reference deck (Map 12) under 13-2's field; expected player deck (expectedPlayerDeck) under 13-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); guard x7 | 81% (77%-86%) | 0.3 | 0: 14, 1: 6 | 4x Banana Slug, 4x Bear Cub, 3x White-tailed Deer, 3x Mudpuppy, 3x Pine Marten, 3x Wolf Spider | 17 |
| 2 | big | big (10 copies at 1+ Lumber, average 0.5); guard x6 | 75% (70%-80%) | 0.5 | 0: 10, 1: 10 | 4x Bear Cub, 4x Planarian, 3x Badger Lumberjack, 3x Mudpuppy, 3x Water Shrew, 3x Wolf Spider | 17 |
| 3 | economy | big (12 copies at 1+ Lumber, average 0.6); economy (8 resource makers) | 73% (68%-78%) | 0.6 | 0: 8, 1: 12 | 4x Cicada, 4x Badger Lumberjack, 4x Bear Cub, 4x Beaver Feller, 3x Wolf Spider, 1x Planarian | 13 |
| 4 | open | big (17 copies at 1+ Lumber, average 1.1); economy (7 resource makers); guard x7 | 66% (60%-71%) | 1.05 | 0: 3, 1: 13, 2: 4 | 4x Badger Lumberjack, 4x Bark Beetle, 3x Beaver Feller, 3x Green Shield Bug, 3x Monarch Butterfly, 3x Pine Marten | 0 |

## Per opponent

| Deck | fight:13-1 | fight:13-2 | fight:13-3 | fight:13-4 | fight:13-5 | fight:13-6 | fight:13-7 | fight:13-8 | ref:starter | ref:road12 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 75% | 83% | 88% | 63% | 92% | 92% | 83% | 83% | 83% | 58% | 96% |
| 2 big | 75% | 67% | 79% | 75% | 92% | 83% | 79% | 79% | 92% | 17% | 88% |
| 3 economy | 83% | 71% | 83% | 58% | 88% | 71% | 75% | 83% | 96% | 21% | 75% |
| 4 open | 71% | 50% | 63% | 54% | 58% | 71% | 71% | 75% | 79% | 38% | 92% |
