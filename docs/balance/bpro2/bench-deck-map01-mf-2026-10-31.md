# Focused decks: Map 1 Thistlewood (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mf --pool bee-forager,bee-sentry,bramble-sprout,chipmunk-cavalry,cricket-drummer,dormouse,hedgehog-scout,hedgerow-shrew,honey-bee,mole-cricket-megaphone,opossum-faker,robin-redbreast,slow-worm,soldier-ant,spitfire-sawfly-grubs,terrier-pup --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7280 games in 93 s.

- The list (16): Bee Forager, Bee Sentry, Bramble Sprout, Chipmunk Cavalry, Field Cricket, Dormouse, Hedgehog Scout, Common Shrew, Honey Bee, Mole Cricket Megaphone, Virginia Opossum, Robin Redbreast, Slow-worm, Soldier Ant, Spitfire Grub, Terrier Pup.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 1-1 skirmish's deck; 1-2 skirmish's deck; 1-3 skirmish's deck; 1-4 skirmish's deck; 1-5 elite's deck; reference starter deck under 1-1's field; reference deck (Map 1) under 1-2's field; expected player deck (expectedPlayerDeck) under 1-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (16 copies at 0 Lumber); spite x7 | 63% (57%-68%) | 0.2 | 0: 16, 1: 4 | 4x Honey Bee, 4x Soldier Ant, 4x Spitfire Grub, 4x Terrier Pup, 3x Bramble Sprout, 1x Robin Redbreast | 0 |
| 2 | family:flying | big (8 copies at 1 Lumber, average 0.4); flying x8 | 60% (54%-67%) | 0.4 | 0: 12, 1: 8 | 4x Bee Forager, 4x Bee Sentry, 4x Honey Bee, 4x Mole Cricket Megaphone, 4x Spitfire Grub | 12 |
| 3 | big | big (8 copies at 1 Lumber, average 0.4) | 60% (54%-66%) | 0.4 | 0: 12, 1: 8 | 4x Bee Sentry, 4x Common Shrew, 4x Mole Cricket Megaphone, 4x Slow-worm, 4x Spitfire Grub | 16 |
| 4 | swarm | swarm (14 copies at 0 Lumber) | 59% (54%-64%) | 0.3 | 0: 14, 1: 6 | 4x Common Shrew, 4x Virginia Opossum, 4x Slow-worm, 4x Soldier Ant, 2x Bramble Sprout, 2x Chipmunk Cavalry | 14 |

## Per opponent

| Deck | fight:1-1 | fight:1-2 | fight:1-3 | fight:1-4 | fight:1-5 | ref:starter | ref:road1 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 open | 79% | 79% | 75% | 92% | 21% | 58% | 25% | 71% |
| 2 family:flying | 88% | 75% | 58% | 67% | 54% | 71% | 29% | 42% |
| 3 big | 92% | 63% | 96% | 88% | 21% | 54% | 21% | 46% |
| 4 swarm | 100% | 71% | 92% | 79% | 21% | 58% | 0% | 50% |
