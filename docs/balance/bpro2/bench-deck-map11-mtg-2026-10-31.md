# Focused decks: Map 11 Windfall Orchard (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mtg --pool antler-skirmisher,bee-forager,bee-sentry,buck-brawler,common-wasp,cottontail,dormouse,fawn-scout,fruit-bat,hedgehog-scout,hedgerow-shrew,jackrabbit-sprinter,lucky-hopper,roe-deer,seed-cache-squirrel,stag-knight,swamp-rabbit,talon-archer --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6920 games in 123 s.

- The list (18): Antler Skirmisher, Bee Forager, Bee Sentry, Buck Brawler, Common Wasp, Cottontail, Dormouse, White-tailed Deer, Fruit Bat, Hedgehog Scout, Common Shrew, Jackrabbit Sprinter, Lucky Hopper, Roe Deer, Grey Squirrel, Stag Champion, Swamp Rabbit, Red-tailed Hawk.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 25-1 skirmish's deck; 25-2 skirmish's deck; 25-3 skirmish's deck; 25-4 skirmish's deck; 25-5 elite's deck; 25-6 elite's deck; 25-7 miniboss's deck; reference starter deck under 25-1's field; reference deck (Map 11) under 25-2's field; expected player deck (expectedPlayerDeck) under 25-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber) | 77% (72%-81%) | 0.25 | 0: 15, 1: 5 | 4x Common Wasp, 4x Fruit Bat, 4x Common Shrew, 3x Antler Skirmisher, 3x Bee Sentry, 2x Red-tailed Hawk | 8 |
| 2 | open | big (8 copies at 1+ Lumber, average 0.4); flying x6 | 75% (70%-80%) | 0.4 | 0: 12, 1: 8 | 4x Bee Forager, 4x Common Wasp, 4x Common Shrew, 4x Roe Deer, 2x Antler Skirmisher, 2x Red-tailed Hawk | 0 |
| 3 | family:flying | big (8 copies at 1+ Lumber, average 0.4); flying x10 | 72% (67%-77%) | 0.4 | 0: 12, 1: 8 | 4x Bee Forager, 4x Bee Sentry, 4x Fruit Bat, 3x Antler Skirmisher, 3x Jackrabbit Sprinter, 2x Red-tailed Hawk | 12 |
| 4 | big | big (9 copies at 1+ Lumber, average 0.5) | 71% (66%-77%) | 0.45 | 0: 11, 1: 9 | 4x Common Wasp, 4x Lucky Hopper, 4x Swamp Rabbit, 3x Antler Skirmisher, 3x Bee Forager, 2x Red-tailed Hawk | 9 |

## Per opponent

| Deck | fight:25-1 | fight:25-2 | fight:25-3 | fight:25-4 | fight:25-5 | fight:25-6 | fight:25-7 | ref:starter | ref:road11 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 75% | 75% | 92% | 92% | 63% | 38% | 100% | 46% | 88% |
| 2 open | 96% | 75% | 71% | 83% | 92% | 71% | 71% | 96% | 29% | 63% |
| 3 family:flying | 88% | 92% | 88% | 79% | 71% | 54% | 50% | 92% | 29% | 75% |
| 4 big | 79% | 71% | 75% | 83% | 88% | 63% | 46% | 88% | 50% | 71% |
