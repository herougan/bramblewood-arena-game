# Focused decks: Map 11 Windfall Orchard (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mtg --pool antler-skirmisher,barkplate-beetle,bee-forager,buck-brawler,burrow-rabbit,common-wasp,cottontail,fawn-scout,fox-kit,fruit-bat,fungus-gnat-cloud,giant-cave-huntsman,hawthorn-shieldbug,hedgerow-shrew,jackrabbit-sprinter,lucky-hopper,millipede-hauler,mudpuppy,planarian-splitter,robin-redbreast,roe-deer,seed-cache-squirrel,stag-knight,swamp-rabbit,talon-archer,vampire-bat,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor antler-skirmisher,buck-brawler,common-wasp,cottontail,fawn-scout,fox-kit,fruit-bat,hedgerow-shrew,jackrabbit-sprinter,lucky-hopper,roe-deer,seed-cache-squirrel,stag-knight,swamp-rabbit,talon-archer --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12960 games in 184 s.

- The list (27): Antler Skirmisher, Bark Beetle, Bee Forager, Buck Brawler, Burrow Rabbit, Common Wasp, Cottontail, White-tailed Deer, Fox Kit, Fruit Bat, Fungus Gnat, Huntsman Spider, Hawthorn Shieldbug, Common Shrew, Jackrabbit Sprinter, Lucky Hopper, Millipede, Mudpuppy, Planarian, Robin Redbreast, Roe Deer, Grey Squirrel, Stag Champion, Swamp Rabbit, Red-tailed Hawk, Vampire Bat, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 25-1 skirmish's deck; 25-2 skirmish's deck; 25-3 skirmish's deck; 25-4 skirmish's deck; 25-5 elite's deck; 25-6 elite's deck; 25-7 miniboss's deck; reference starter deck under 25-1's field; reference deck (Map 11) under 25-2's field; expected player deck (expectedPlayerDeck) under 25-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (14 copies at 0 Lumber) | 93% (89%-96%) | 0.3 | 0: 14, 1: 6 | 4x Common Wasp, 4x Cottontail, 3x Antler Skirmisher, 3x White-tailed Deer, 3x Vampire Bat, 3x Wolf Spider | 0 |
| 2 | family:flying | swarm (15 copies at 0 Lumber); flying x9 | 88% (84%-91%) | 0.25 | 0: 15, 1: 5 | 4x Bee Forager, 4x Common Wasp, 4x Cottontail, 3x Vampire Bat, 3x Wolf Spider, 2x Red-tailed Hawk | 6 |
| 3 | swarm | swarm (14 copies at 0 Lumber) | 86% (83%-90%) | 0.3 | 0: 14, 1: 6 | 4x Common Wasp, 4x Hawthorn Shieldbug, 4x Swamp Rabbit, 3x Common Shrew, 3x Vampire Bat, 2x Red-tailed Hawk | 13 |
| 4 | big | big (10 copies at 1+ Lumber, average 0.5); flying x6 | 84% (79%-88%) | 0.5 | 0: 10, 1: 10 | 4x Common Shrew, 4x Jackrabbit Sprinter, 3x Robin Redbreast, 3x Grey Squirrel, 3x Vampire Bat, 3x Wolf Spider | 14 |

## Per opponent

| Deck | fight:25-1 | fight:25-2 | fight:25-3 | fight:25-4 | fight:25-5 | fight:25-6 | fight:25-7 | ref:starter | ref:road11 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 92% | 96% | 100% | 96% | 92% | 96% | 96% | 96% | 63% | 100% |
| 2 family:flying | 96% | 83% | 100% | 92% | 100% | 92% | 100% | 88% | 38% | 92% |
| 3 swarm | 92% | 100% | 79% | 96% | 100% | 88% | 79% | 100% | 29% | 100% |
| 4 big | 71% | 96% | 92% | 92% | 83% | 88% | 88% | 79% | 54% | 96% |
