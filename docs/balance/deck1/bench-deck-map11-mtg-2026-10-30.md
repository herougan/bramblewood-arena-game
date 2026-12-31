# Focused decks: Map 11 Windfall Orchard (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mtg --pool antler-skirmisher,bee-forager,bee-knight,bee-sentry,buck-brawler,burrow-rabbit,common-wasp,cottontail,dormouse,fawn-scout,field-vole,fox-kit,fruit-bat,fungus-gnat-cloud,gannet-nestweaver,giant-cave-huntsman,hawthorn-shieldbug,hedgehog-scout,hedgerow-shrew,honey-bee,jackrabbit-sprinter,lucky-hopper,mudpuppy,nutria-reedcutter,planarian-splitter,robin-redbreast,roe-deer,seed-cache-squirrel,stag-knight,swamp-rabbit,talon-archer,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor antler-skirmisher,bee-forager,bee-sentry,buck-brawler,common-wasp,cottontail,dormouse,fawn-scout,fox-kit,fruit-bat,hawthorn-shieldbug,hedgehog-scout,hedgerow-shrew,jackrabbit-sprinter,lucky-hopper,roe-deer,seed-cache-squirrel,stag-knight,swamp-rabbit,talon-archer --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12980 games in 307 s.

- The list (32): Antler Skirmisher, Bee Forager, Western Honey Bee, Bee Sentry, Buck Brawler, Burrow Rabbit, Common Wasp, Cottontail, Dormouse, White-tailed Deer, Field Vole, Fox Kit, Fruit Bat, Fungus Gnat, Northern Gannet, Huntsman Spider, Hawthorn Shieldbug, Hedgehog Scout, Common Shrew, Honey Bee, Jackrabbit Sprinter, Lucky Hopper, Mudpuppy, Nutria, Planarian, Robin Redbreast, Roe Deer, Grey Squirrel, Stag Champion, Swamp Rabbit, Red-tailed Hawk, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 25-1 skirmish's deck; 25-2 skirmish's deck; 25-3 skirmish's deck; 25-4 skirmish's deck; 25-5 elite's deck; 25-6 elite's deck; 25-7 miniboss's deck; reference starter deck under 25-1's field; reference deck (Map 11) under 25-2's field; expected player deck (expectedPlayerDeck) under 25-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (12 copies at 1+ Lumber, average 0.6) | 88% (84%-92%) | 0.6 | 0: 8, 1: 12 | 4x Nutria, 4x Roe Deer, 4x Swamp Rabbit, 3x Hawthorn Shieldbug, 3x Wolf Spider, 2x Red-tailed Hawk | 10 |
| 2 | swarm | swarm (14 copies at 0 Lumber); economy (4 resource makers) | 83% (78%-88%) | 0.3 | 0: 14, 1: 6 | 4x Northern Gannet, 4x Common Shrew, 4x Swamp Rabbit, 3x Roe Deer, 3x Wolf Spider, 2x Burrow Rabbit | 11 |
| 3 | economy | big (13 copies at 1+ Lumber, average 0.7); economy (6 resource makers); flying x6 | 82% (77%-86%) | 0.65 | 0: 7, 1: 13 | 4x Northern Gannet, 4x Jackrabbit Sprinter, 4x Roe Deer, 3x Field Vole, 3x Wolf Spider, 2x Red-tailed Hawk | 14 |
| 4 | open | midrange (average 0.3 Lumber) | 78% (73%-82%) | 0.35 | 0: 13, 1: 7 | 4x Burrow Rabbit, 4x Hawthorn Shieldbug, 4x Swamp Rabbit, 3x Field Vole, 3x Wolf Spider, 2x Bee Sentry | 0 |

## Per opponent

| Deck | fight:25-1 | fight:25-2 | fight:25-3 | fight:25-4 | fight:25-5 | fight:25-6 | fight:25-7 | ref:starter | ref:road11 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 63% | 92% | 92% | 100% | 96% | 92% | 83% | 100% | 75% | 88% |
| 2 swarm | 67% | 83% | 79% | 92% | 96% | 79% | 88% | 96% | 67% | 83% |
| 3 economy | 67% | 96% | 88% | 92% | 58% | 88% | 71% | 96% | 63% | 100% |
| 4 open | 46% | 96% | 92% | 100% | 75% | 71% | 50% | 96% | 54% | 96% |
