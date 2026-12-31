# Focused decks: Map 11 Windfall Orchard (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mtg --pool antler-skirmisher,barkplate-beetle,bee-forager,bee-knight,bee-sentry,buck-brawler,burrow-rabbit,common-wasp,cottontail,dormouse,fawn-scout,fox-kit,fruit-bat,fungus-gnat-cloud,gannet-nestweaver,giant-cave-huntsman,hawthorn-shieldbug,hedgehog-scout,hedgerow-shrew,honey-bee,jackrabbit-sprinter,lucky-hopper,mudpuppy,nutria-reedcutter,planarian-splitter,roe-deer,seed-cache-squirrel,stag-knight,swamp-rabbit,talon-archer,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor antler-skirmisher,bee-forager,bee-sentry,buck-brawler,common-wasp,cottontail,dormouse,fawn-scout,fox-kit,fruit-bat,hedgehog-scout,hedgerow-shrew,jackrabbit-sprinter,lucky-hopper,roe-deer,seed-cache-squirrel,stag-knight,swamp-rabbit,talon-archer --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13100 games in 288 s.

- The list (31): Antler Skirmisher, Bark Beetle, Bee Forager, Western Honey Bee, Bee Sentry, Buck Brawler, Burrow Rabbit, Common Wasp, Cottontail, Dormouse, White-tailed Deer, Fox Kit, Fruit Bat, Fungus Gnat, Northern Gannet, Huntsman Spider, Hawthorn Shieldbug, Hedgehog Scout, Common Shrew, Honey Bee, Jackrabbit Sprinter, Lucky Hopper, Mudpuppy, Nutria, Planarian, Roe Deer, Grey Squirrel, Stag Champion, Swamp Rabbit, Red-tailed Hawk, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 25-1 skirmish's deck; 25-2 skirmish's deck; 25-3 skirmish's deck; 25-4 skirmish's deck; 25-5 elite's deck; 25-6 elite's deck; 25-7 miniboss's deck; reference starter deck under 25-1's field; reference deck (Map 11) under 25-2's field; expected player deck (expectedPlayerDeck) under 25-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (10 copies at 1+ Lumber, average 0.5) | 88% (84%-91%) | 0.5 | 0: 10, 1: 10 | 4x Burrow Rabbit, 4x Common Wasp, 4x Lucky Hopper, 3x Antler Skirmisher, 3x Wolf Spider, 2x Nutria | 17 |
| 2 | open | big (12 copies at 1+ Lumber, average 0.6) | 83% (78%-87%) | 0.6 | 0: 8, 1: 12 | 4x Dormouse, 4x Hawthorn Shieldbug, 4x Common Shrew, 3x Grey Squirrel, 3x Wolf Spider, 2x Red-tailed Hawk | 0 |
| 3 | economy | big (9 copies at 1+ Lumber, average 0.5); economy (6 resource makers); flying x6 | 79% (74%-84%) | 0.45 | 0: 11, 1: 9 | 4x Common Wasp, 4x Northern Gannet, 4x Roe Deer, 3x Hawthorn Shieldbug, 3x Honey Bee, 2x Red-tailed Hawk | 15 |
| 4 | swarm | swarm (14 copies at 0 Lumber) | 76% (71%-81%) | 0.3 | 0: 14, 1: 6 | 4x Bee Sentry, 4x Common Shrew, 3x Western Honey Bee, 3x Fruit Bat, 3x Lucky Hopper, 3x Wolf Spider | 13 |

## Per opponent

| Deck | fight:25-1 | fight:25-2 | fight:25-3 | fight:25-4 | fight:25-5 | fight:25-6 | fight:25-7 | ref:starter | ref:road11 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 100% | 83% | 88% | 92% | 100% | 83% | 67% | 96% | 75% | 92% |
| 2 open | 75% | 83% | 92% | 88% | 88% | 92% | 58% | 92% | 63% | 100% |
| 3 economy | 96% | 79% | 71% | 71% | 92% | 83% | 46% | 96% | 67% | 92% |
| 4 swarm | 83% | 58% | 67% | 79% | 92% | 83% | 67% | 75% | 71% | 88% |
