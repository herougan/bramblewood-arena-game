# Focused decks: Map 1 Thistlewood (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mf --pool bramble-sprout,cricket-drummer,hedgehog-scout,hedgerow-shrew,honey-bee,mole-cricket-megaphone,opossum-faker,slow-worm,soldier-ant,spitfire-sawfly-grubs --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:spite,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7024 games in 223 s.

- The list (10): Bramble Sprout, Field Cricket, Hedgehog Scout, Common Shrew, Honey Bee, Mole Cricket Megaphone, Virginia Opossum, Slow-worm, Soldier Ant, Spitfire Grub.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 1-1 skirmish's deck; 1-2 skirmish's deck; 1-3 skirmish's deck; 1-4 skirmish's deck; 1-5 elite's deck; reference starter deck under 1-1's field; reference deck (Map 1) under 1-2's field; expected player deck (expectedPlayerDeck) under 1-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (16 copies at 0 Lumber); spite x6 | 62% (56%-68%) | 0.2 | 0: 16, 1: 4 | 4x Common Shrew, 4x Honey Bee, 4x Soldier Ant, 4x Spitfire Grub, 2x Hedgehog Scout, 2x Slow-worm | 14 |
| 2 | big | big (8 copies at 1 Lumber, average 0.4); spite x7 | 61% (55%-68%) | 0.4 | 0: 12, 1: 8 | 4x Honey Bee, 4x Mole Cricket Megaphone, 4x Soldier Ant, 4x Spitfire Grub, 3x Bramble Sprout, 1x Common Shrew | 9 |
| 3 | family:spite | big (8 copies at 1 Lumber, average 0.4); spite x8 | 56% (50%-63%) | 0.4 | 0: 12, 1: 8 | 4x Hedgehog Scout, 4x Mole Cricket Megaphone, 4x Slow-worm, 4x Spitfire Grub, 2x Common Shrew, 2x Soldier Ant | 10 |
| 4 | open | big (8 copies at 1 Lumber, average 0.4) | 51% (44%-57%) | 0.4 | 0: 12, 1: 8 | 4x Bramble Sprout, 4x Mole Cricket Megaphone, 4x Virginia Opossum, 4x Slow-worm, 4x Soldier Ant | 0 |

## Per opponent

| Deck | fight:1-1 | fight:1-2 | fight:1-3 | fight:1-4 | fight:1-5 | ref:starter | ref:road1 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 79% | 50% | 50% | 58% | 79% | 25% | 54% |
| 2 big | 92% | 75% | 58% | 46% | 63% | 58% | 33% | 67% |
| 3 family:spite | 83% | 79% | 54% | 71% | 50% | 63% | 13% | 38% |
| 4 open | 83% | 58% | 42% | 58% | 63% | 50% | 4% | 46% |
