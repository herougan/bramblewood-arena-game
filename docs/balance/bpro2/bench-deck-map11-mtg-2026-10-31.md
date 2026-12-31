# Focused decks: Map 11 Windfall Orchard (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mtg --pool antler-skirmisher,bee-forager,bee-sentry,buck-brawler,common-wasp,cottontail,dormouse,fawn-scout,fruit-bat,hawthorn-shieldbug,hedgehog-scout,hedgerow-shrew,jackrabbit-sprinter,lucky-hopper,roe-deer,seed-cache-squirrel,stag-knight,swamp-rabbit,talon-archer --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6840 games in 121 s.

- The list (19): Antler Skirmisher, Bee Forager, Bee Sentry, Buck Brawler, Common Wasp, Cottontail, Dormouse, White-tailed Deer, Fruit Bat, Hawthorn Shieldbug, Hedgehog Scout, Common Shrew, Jackrabbit Sprinter, Lucky Hopper, Roe Deer, Grey Squirrel, Stag Champion, Swamp Rabbit, Red-tailed Hawk.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 25-1 skirmish's deck; 25-2 skirmish's deck; 25-3 skirmish's deck; 25-4 skirmish's deck; 25-5 elite's deck; 25-6 elite's deck; 25-7 miniboss's deck; reference starter deck under 25-1's field; reference deck (Map 11) under 25-2's field; expected player deck (expectedPlayerDeck) under 25-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (10 copies at 1+ Lumber, average 0.5) | 67% (62%-73%) | 0.5 | 0: 10, 1: 10 | 4x Dormouse, 4x Fruit Bat, 4x Lucky Hopper, 4x Roe Deer, 2x Swamp Rabbit, 2x Red-tailed Hawk | 10 |
| 2 | swarm | swarm (14 copies at 0 Lumber); flying x8 | 67% (61%-72%) | 0.3 | 0: 14, 1: 6 | 4x Bee Forager, 4x Hedgehog Scout, 4x Roe Deer, 4x Swamp Rabbit, 2x Bee Sentry, 2x Red-tailed Hawk | 16 |
| 3 | open | big (11 copies at 1+ Lumber, average 0.6) | 63% (58%-67%) | 0.55 | 0: 9, 1: 11 | 4x Fruit Bat, 4x Hawthorn Shieldbug, 4x Lucky Hopper, 4x Swamp Rabbit, 3x Antler Skirmisher, 1x Common Shrew | 0 |
| 4 | family:flying | swarm (15 copies at 0 Lumber); flying x10 | 58% (52%-63%) | 0.25 | 0: 15, 1: 5 | 4x Bee Forager, 4x Bee Sentry, 4x Cottontail, 3x Antler Skirmisher, 3x White-tailed Deer, 2x Red-tailed Hawk | 17 |

## Per opponent

| Deck | fight:25-1 | fight:25-2 | fight:25-3 | fight:25-4 | fight:25-5 | fight:25-6 | fight:25-7 | ref:starter | ref:road11 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 71% | 71% | 67% | 67% | 92% | 46% | 42% | 92% | 50% | 75% |
| 2 swarm | 58% | 79% | 75% | 63% | 83% | 50% | 71% | 92% | 38% | 58% |
| 3 open | 17% | 92% | 88% | 96% | 21% | 58% | 25% | 92% | 46% | 92% |
| 4 family:flying | 54% | 75% | 75% | 83% | 50% | 38% | 21% | 100% | 25% | 58% |
