# Focused decks: Map 1 Thistlewood (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mf --pool acorn-chipmunk,ant-scout,bee-forager,bee-knight,bee-sentry,bramble-sprout,burrow-rabbit,chipmunk-cavalry,chipmunk-forager,cottontail,cricket-drummer,dormouse,duck-paddler,forager-ant,harvest-mouse,hedgehog-scout,hedgerow-shrew,honey-bee,meadow-rabbit,mole-cricket-megaphone,opossum-faker,pond-trout,river-carp,robin-redbreast,slow-worm,soldier-ant,spitfire-sawfly-grubs,terrier-pup --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor bee-forager,bee-sentry,bramble-sprout,chipmunk-cavalry,cricket-drummer,dormouse,hedgehog-scout,hedgerow-shrew,honey-bee,mole-cricket-megaphone,opossum-faker,robin-redbreast,slow-worm,soldier-ant,spitfire-sawfly-grubs,terrier-pup --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12992 games in 163 s.

- The list (28): Acorn Chipmunk, Ant Scout, Bee Forager, Western Honey Bee, Bee Sentry, Bramble Sprout, Burrow Rabbit, Chipmunk Cavalry, Chipmunk, Cottontail, Field Cricket, Dormouse, Duck Paddler, Forager Ant, Harvest Mouse, Hedgehog Scout, Common Shrew, Honey Bee, Meadow Rabbit, Mole Cricket Megaphone, Virginia Opossum, Brown Trout, Common Carp, Robin Redbreast, Slow-worm, Soldier Ant, Spitfire Grub, Terrier Pup.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 1-1 skirmish's deck; 1-2 skirmish's deck; 1-3 skirmish's deck; 1-4 skirmish's deck; 1-5 elite's deck; reference starter deck under 1-1's field; reference deck (Map 1) under 1-2's field; expected player deck (expectedPlayerDeck) under 1-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber) | 60% (54%-67%) | 0.25 | 0: 15, 1: 5 | 4x Bee Forager, 4x Harvest Mouse, 4x Honey Bee, 4x Spitfire Grub, 3x Western Honey Bee, 1x Mole Cricket Megaphone | 11 |
| 2 | open | big (8 copies at 1 Lumber, average 0.4); economy (4 resource makers) | 59% (53%-65%) | 0.4 | 0: 12, 1: 8 | 4x Forager Ant, 4x Harvest Mouse, 4x Mole Cricket Megaphone, 4x Spitfire Grub, 2x Ant Scout, 2x Common Shrew | 0 |
| 3 | big | big (8 copies at 1 Lumber, average 0.4) | 56% (50%-63%) | 0.4 | 0: 12, 1: 8 | 4x Chipmunk Cavalry, 4x Honey Bee, 4x Brown Trout, 4x Spitfire Grub, 2x Common Shrew, 2x Soldier Ant | 14 |
| 4 | family:flying | big (8 copies at 1 Lumber, average 0.4); flying x8 | 53% (47%-59%) | 0.4 | 0: 12, 1: 8 | 4x Bee Sentry, 4x Virginia Opossum, 4x Robin Redbreast, 4x Spitfire Grub, 2x Field Cricket, 2x Meadow Rabbit | 16 |

## Per opponent

| Deck | fight:1-1 | fight:1-2 | fight:1-3 | fight:1-4 | fight:1-5 | ref:starter | ref:road1 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 swarm | 75% | 75% | 63% | 71% | 46% | 54% | 46% | 54% |
| 2 open | 63% | 79% | 88% | 79% | 13% | 67% | 29% | 58% |
| 3 big | 79% | 75% | 63% | 75% | 29% | 46% | 42% | 42% |
| 4 family:flying | 79% | 75% | 67% | 75% | 21% | 54% | 33% | 21% |
