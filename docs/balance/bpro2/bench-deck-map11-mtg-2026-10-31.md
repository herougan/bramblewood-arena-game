# Focused decks: Map 11 Windfall Orchard (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mtg --pool antler-skirmisher,bee-forager,bee-sentry,buck-brawler,common-wasp,cottontail,dormouse,fawn-scout,fruit-bat,hedgerow-shrew,jackrabbit-sprinter,lucky-hopper,roe-deer,seed-cache-squirrel,stag-knight,swamp-rabbit,talon-archer --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7100 games in 138 s.

- The list (17): Antler Skirmisher, Bee Forager, Bee Sentry, Buck Brawler, Common Wasp, Cottontail, Dormouse, White-tailed Deer, Fruit Bat, Common Shrew, Jackrabbit Sprinter, Lucky Hopper, Roe Deer, Grey Squirrel, Stag Champion, Swamp Rabbit, Red-tailed Hawk.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 25-1 skirmish's deck; 25-2 skirmish's deck; 25-3 skirmish's deck; 25-4 skirmish's deck; 25-5 elite's deck; 25-6 elite's deck; 25-7 miniboss's deck; reference starter deck under 25-1's field; reference deck (Map 11) under 25-2's field; expected player deck (expectedPlayerDeck) under 25-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (9 copies at 1+ Lumber, average 0.5) | 80% (75%-84%) | 0.45 | 0: 11, 1: 9 | 4x Cottontail, 4x Common Shrew, 4x Roe Deer, 3x Antler Skirmisher, 3x Common Wasp, 2x Red-tailed Hawk | 0 |
| 2 | swarm | swarm (15 copies at 0 Lumber); strike-first x6 | 70% (65%-75%) | 0.25 | 0: 15, 1: 5 | 4x Bee Sentry, 4x Common Wasp, 4x Swamp Rabbit, 3x Antler Skirmisher, 3x White-tailed Deer, 2x Jackrabbit Sprinter | 14 |
| 3 | big | big (10 copies at 1+ Lumber, average 0.5) | 70% (65%-75%) | 0.5 | 0: 10, 1: 10 | 4x Common Wasp, 4x Lucky Hopper, 4x Grey Squirrel, 4x Swamp Rabbit, 2x Bee Forager, 2x Red-tailed Hawk | 15 |
| 4 | family:flying | big (8 copies at 1+ Lumber, average 0.6); flying x10; cleave x6 | 65% (60%-71%) | 0.55 | 0: 12, 1: 5, 2: 3 | 4x Bee Forager, 4x Bee Sentry, 4x Dormouse, 3x Antler Skirmisher, 3x Stag Champion, 2x Red-tailed Hawk | 15 |

## Per opponent

| Deck | fight:25-1 | fight:25-2 | fight:25-3 | fight:25-4 | fight:25-5 | fight:25-6 | fight:25-7 | ref:starter | ref:road11 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 96% | 96% | 83% | 92% | 83% | 67% | 71% | 79% | 29% | 100% |
| 2 swarm | 92% | 92% | 67% | 92% | 58% | 71% | 50% | 67% | 21% | 96% |
| 3 big | 75% | 96% | 54% | 71% | 96% | 67% | 54% | 71% | 29% | 88% |
| 4 family:flying | 79% | 83% | 58% | 79% | 88% | 58% | 54% | 63% | 29% | 63% |
