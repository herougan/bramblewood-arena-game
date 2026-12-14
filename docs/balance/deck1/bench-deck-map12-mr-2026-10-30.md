# Focused decks: Map 12 Redwood Giants (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mr --pool amber-cicada,badger-lumberjack,banana-slug,barkplate-beetle,bear-cub,beaver-feller,clover-butterfly,fungus-gnat-cloud,giant-cave-huntsman,grass-snake,green-shield-bug,grizzly-vanguard,hawthorn-shieldbug,jay-pilferer,monarch-wingblade,mudpuppy,pine-marten,planarian-splitter,redwood-woodpecker,roosevelt-elk,seed-cache-squirrel,talon-archer,vampire-bat,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor amber-cicada,badger-lumberjack,banana-slug,bear-cub,beaver-feller,grass-snake,green-shield-bug,grizzly-vanguard,monarch-wingblade,pine-marten,redwood-woodpecker,roosevelt-elk --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13618 games in 241 s.

- The list (24): Cicada, Badger Lumberjack, Banana Slug, Bark Beetle, Bear Cub, Beaver Feller, Clouded Yellow, Fungus Gnat, Huntsman Spider, Grass Snake, Green Shield Bug, Grizzly Vanguard, Hawthorn Shieldbug, Eurasian Jay, Monarch Butterfly, Mudpuppy, Pine Marten, Planarian, Pileated Woodpecker, Roosevelt Elk, Grey Squirrel, Red-tailed Hawk, Vampire Bat, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 13-1 skirmish's deck; 13-2 skirmish's deck; 13-3 skirmish's deck; 13-4 skirmish's deck; 13-5 elite's deck; 13-6 elite's deck; 13-7 elite's deck; 13-8 miniboss's deck; reference starter deck under 13-1's field; reference deck (Map 12) under 13-2's field; expected player deck (expectedPlayerDeck) under 13-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | economy | big (9 copies at 1+ Lumber, average 0.5); economy (7 resource makers) | 81% (77%-85%) | 0.45 | 0: 11, 1: 9 | 4x Bear Cub, 4x Beaver Feller, 3x Cicada, 3x Badger Lumberjack, 3x Vampire Bat, 3x Wolf Spider | 12 |
| 2 | big | big (15 copies at 1+ Lumber, average 0.8); economy (7 resource makers); guard x14 | 74% (70%-79%) | 0.75 | 0: 5, 1: 15 | 4x Badger Lumberjack, 4x Green Shield Bug, 4x Hawthorn Shieldbug, 3x Beaver Feller, 3x Wolf Spider, 2x Mudpuppy | 9 |
| 3 | swarm | swarm (14 copies at 0 Lumber); guard x6 | 73% (69%-78%) | 0.3 | 0: 14, 1: 6 | 4x Bear Cub, 4x Mudpuppy, 4x Pileated Woodpecker, 3x Beaver Feller, 3x Vampire Bat, 2x Green Shield Bug | 16 |
| 4 | open | big (15 copies at 1+ Lumber, average 0.8); economy (4 resource makers); guard x8 | 73% (68%-77%) | 0.75 | 0: 5, 1: 15 | 4x Badger Lumberjack, 4x Green Shield Bug, 4x Planarian, 3x Clouded Yellow, 3x Wolf Spider, 2x Bear Cub | 0 |

## Per opponent

| Deck | fight:13-1 | fight:13-2 | fight:13-3 | fight:13-4 | fight:13-5 | fight:13-6 | fight:13-7 | fight:13-8 | ref:starter | ref:road12 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 economy | 100% | 75% | 79% | 96% | 96% | 96% | 50% | 96% | 88% | 29% | 88% |
| 2 big | 75% | 63% | 88% | 96% | 83% | 88% | 50% | 92% | 67% | 21% | 96% |
| 3 swarm | 88% | 96% | 63% | 83% | 79% | 75% | 50% | 92% | 71% | 25% | 88% |
| 4 open | 92% | 58% | 79% | 96% | 75% | 83% | 33% | 96% | 75% | 17% | 96% |
