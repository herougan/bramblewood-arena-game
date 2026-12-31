# Focused decks: Map 1 Thistlewood (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mf --pool bramble-sprout,cricket-drummer,hazel-coppice,hedgerow-shrew,honey-bee,mole-cricket-megaphone,opossum-faker,slow-worm,soldier-ant,spitfire-sawfly-grubs --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:day,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6832 games in 64 s.

- The list (10): Bramble Sprout, Field Cricket, Hazel Coppice, Common Shrew, Honey Bee, Mole Cricket Megaphone, Virginia Opossum, Slow-worm, Soldier Ant, Spitfire Grub.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 1-1 skirmish's deck; 1-2 skirmish's deck; 1-3 skirmish's deck; 1-5 elite's deck; reference starter deck under 1-1's field; reference deck (Map 1) under 1-2's field; expected player deck (expectedPlayerDeck) under 1-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (8 copies at 1 Lumber, average 0.4); day x6 | 76% (70%-82%) | 0.4 | 0: 12, 1: 8 | 4x Virginia Opossum, 4x Slow-worm, 4x Soldier Ant, 4x Spitfire Grub, 2x Hazel Coppice, 2x Common Shrew | 9 |
| 2 | swarm | swarm (14 copies at 0 Lumber); day x6 | 74% (68%-80%) | 0.3 | 0: 14, 1: 6 | 4x Field Cricket, 4x Virginia Opossum, 4x Slow-worm, 4x Soldier Ant, 2x Bramble Sprout, 2x Spitfire Grub | 7 |
| 3 | open | swarm (15 copies at 0 Lumber); day x8; spite x7 | 70% (63%-76%) | 0.25 | 0: 15, 1: 5 | 4x Field Cricket, 4x Common Shrew, 4x Slow-worm, 4x Spitfire Grub, 3x Bramble Sprout, 1x Virginia Opossum | 0 |
| 4 | family:day | swarm (14 copies at 0 Lumber); day x8 | 65% (58%-72%) | 0.3 | 0: 14, 1: 6 | 4x Hazel Coppice, 4x Honey Bee, 4x Spitfire Grub, 3x Common Shrew, 3x Soldier Ant, 2x Mole Cricket Megaphone | 13 |

## Per opponent

| Deck | fight:1-1 | fight:1-2 | fight:1-3 | fight:1-5 | ref:starter | ref:road1 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 big | 92% | 75% | 96% | 63% | 100% | 54% | 54% |
| 2 swarm | 83% | 83% | 88% | 54% | 92% | 63% | 54% |
| 3 open | 92% | 79% | 88% | 46% | 83% | 46% | 54% |
| 4 family:day | 79% | 75% | 75% | 38% | 71% | 54% | 63% |
