# Focused decks: Map 12 Redwood Giants (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mr --pool amber-cicada,badger-lumberjack,banana-slug,barkplate-beetle,bear-cub,beaver-feller,fawn-scout,fungus-gnat-cloud,giant-cave-huntsman,green-shield-bug,grizzly-vanguard,hawthorn-shieldbug,hazel-coppice,jay-pilferer,millipede-hauler,monarch-wingblade,mudpuppy,pine-marten,planarian-splitter,redwood-woodpecker,roosevelt-elk,seed-cache-squirrel,talon-archer,water-shrew,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor amber-cicada,badger-lumberjack,banana-slug,bear-cub,beaver-feller,green-shield-bug,grizzly-vanguard,hazel-coppice,monarch-wingblade,pine-marten,redwood-woodpecker,roosevelt-elk,water-shrew --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13464 games in 212 s.

- The list (25): Cicada, Badger Lumberjack, Banana Slug, Bark Beetle, Bear Cub, Beaver Feller, White-tailed Deer, Fungus Gnat, Huntsman Spider, Green Shield Bug, Grizzly Vanguard, Hawthorn Shieldbug, Hazel Coppice, Eurasian Jay, Millipede, Monarch Butterfly, Mudpuppy, Pine Marten, Planarian, Pileated Woodpecker, Roosevelt Elk, Grey Squirrel, Red-tailed Hawk, Water Shrew, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 13-1 skirmish's deck; 13-2 skirmish's deck; 13-3 skirmish's deck; 13-4 skirmish's deck; 13-5 elite's deck; 13-6 elite's deck; 13-7 elite's deck; 13-8 miniboss's deck; reference starter deck under 13-1's field; reference deck (Map 12) under 13-2's field; expected player deck (expectedPlayerDeck) under 13-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (9 copies at 1+ Lumber, average 0.5) | 80% (76%-84%) | 0.45 | 0: 11, 1: 9 | 4x Bear Cub, 4x Hazel Coppice, 3x Beaver Feller, 3x Pine Marten, 3x Pileated Woodpecker, 3x Wolf Spider | 11 |
| 2 | open | big (10 copies at 1+ Lumber, average 0.5) | 76% (71%-81%) | 0.5 | 0: 10, 1: 10 | 4x Bear Cub, 4x Fungus Gnat, 4x Green Shield Bug, 3x Millipede, 3x Wolf Spider, 2x Beaver Feller | 0 |
| 3 | swarm | swarm (14 copies at 0 Lumber); economy (4 resource makers) | 75% (70%-80%) | 0.3 | 0: 14, 1: 6 | 4x Banana Slug, 4x Beaver Feller, 3x Bear Cub, 3x Huntsman Spider, 3x Hazel Coppice, 3x Wolf Spider | 12 |
| 4 | economy | big (16 copies at 1+ Lumber, average 0.8); economy (6 resource makers); guard x6 | 73% (68%-78%) | 0.8 | 0: 4, 1: 16 | 4x Beaver Feller, 4x Hawthorn Shieldbug, 4x Pileated Woodpecker, 3x Millipede, 3x Wolf Spider, 2x Badger Lumberjack | 12 |

## Per opponent

| Deck | fight:13-1 | fight:13-2 | fight:13-3 | fight:13-4 | fight:13-5 | fight:13-6 | fight:13-7 | fight:13-8 | ref:starter | ref:road12 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 83% | 79% | 83% | 88% | 92% | 96% | 83% | 58% | 92% | 25% | 100% |
| 2 open | 83% | 79% | 88% | 58% | 79% | 88% | 67% | 67% | 96% | 38% | 92% |
| 3 swarm | 83% | 75% | 79% | 83% | 79% | 67% | 79% | 58% | 96% | 33% | 88% |
| 4 economy | 96% | 50% | 79% | 67% | 96% | 83% | 79% | 50% | 96% | 25% | 83% |
