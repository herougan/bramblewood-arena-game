# Focused decks: Map 11 Windfall Orchard (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mtg --pool antler-skirmisher,barkplate-beetle,bee-forager,bee-knight,bee-sentry,buck-brawler,burrow-rabbit,common-wasp,cottontail,dormouse,fawn-scout,fox-kit,fruit-bat,fungus-gnat-cloud,giant-cave-huntsman,hawthorn-shieldbug,hedgehog-scout,hedgerow-shrew,honey-bee,jackrabbit-sprinter,lucky-hopper,mudpuppy,planarian-splitter,roe-deer,seed-cache-squirrel,stag-knight,swamp-rabbit,talon-archer,vampire-bat,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor antler-skirmisher,bee-forager,bee-sentry,buck-brawler,common-wasp,cottontail,dormouse,fawn-scout,fox-kit,fruit-bat,hedgerow-shrew,jackrabbit-sprinter,lucky-hopper,roe-deer,seed-cache-squirrel,stag-knight,swamp-rabbit,talon-archer --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13160 games in 201 s.

- The list (30): Antler Skirmisher, Bark Beetle, Bee Forager, Western Honey Bee, Bee Sentry, Buck Brawler, Burrow Rabbit, Common Wasp, Cottontail, Dormouse, White-tailed Deer, Fox Kit, Fruit Bat, Fungus Gnat, Huntsman Spider, Hawthorn Shieldbug, Hedgehog Scout, Common Shrew, Honey Bee, Jackrabbit Sprinter, Lucky Hopper, Mudpuppy, Planarian, Roe Deer, Grey Squirrel, Stag Champion, Swamp Rabbit, Red-tailed Hawk, Vampire Bat, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 25-1 skirmish's deck; 25-2 skirmish's deck; 25-3 skirmish's deck; 25-4 skirmish's deck; 25-5 elite's deck; 25-6 elite's deck; 25-7 miniboss's deck; reference starter deck under 25-1's field; reference deck (Map 11) under 25-2's field; expected player deck (expectedPlayerDeck) under 25-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); flying x7 | 92% (89%-95%) | 0.3 | 0: 14, 1: 6 | 4x Bee Sentry, 4x Cottontail, 3x Antler Skirmisher, 3x Common Wasp, 3x Vampire Bat, 3x Wolf Spider | 8 |
| 2 | open | swarm (14 copies at 0 Lumber) | 89% (86%-93%) | 0.3 | 0: 14, 1: 6 | 4x Common Wasp, 4x Swamp Rabbit, 3x Antler Skirmisher, 3x Burrow Rabbit, 3x Vampire Bat, 3x Wolf Spider | 0 |
| 3 | family:flying | swarm (14 copies at 0 Lumber); flying x10 | 86% (82%-90%) | 0.3 | 0: 14, 1: 6 | 4x Bee Sentry, 4x Burrow Rabbit, 3x Antler Skirmisher, 3x Bee Forager, 3x Vampire Bat, 3x Wolf Spider | 8 |
| 4 | big | big (12 copies at 1+ Lumber, average 0.6); strike-first x6 | 86% (82%-90%) | 0.6 | 0: 8, 1: 12 | 4x Fox Kit, 4x Common Shrew, 4x Lucky Hopper, 3x Antler Skirmisher, 3x Wolf Spider, 2x Huntsman Spider | 14 |

## Per opponent

| Deck | fight:25-1 | fight:25-2 | fight:25-3 | fight:25-4 | fight:25-5 | fight:25-6 | fight:25-7 | ref:starter | ref:road11 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 96% | 96% | 100% | 100% | 92% | 100% | 88% | 92% | 54% | 100% |
| 2 open | 100% | 96% | 88% | 100% | 96% | 92% | 88% | 83% | 50% | 100% |
| 3 family:flying | 92% | 92% | 92% | 92% | 96% | 92% | 83% | 88% | 42% | 96% |
| 4 big | 79% | 96% | 96% | 92% | 88% | 92% | 79% | 92% | 46% | 100% |
