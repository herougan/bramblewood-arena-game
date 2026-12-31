# Focused decks: Map 9 The Glimmer Depths (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mn --pool barrow-leech-bat,cave-olm,echo-screecher,gallery-orb-weaver,giant-cave-huntsman,glimmer-spider,glow-worm,quarry-mole,spitting-spider,stalactite-golem,static-bat,subterraneaner,sulfur-cinder-moth --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:flying,family:evasion,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6776 games in 141 s.

- The list (13): Common Vampire Bat, Cave Olm, Echo Screecher, Orb-weaver Spider, Huntsman Spider, Glimmer Spider, Glow-worm, European Mole, Spitting Spider, Common Pill Bug, Static Bat, Subterraneaner, Sulfur Cinder Moth.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 8-A-1 skirmish's deck; 8-A-2 skirmish's deck; 8-A-3 skirmish's deck; 8-A-4 boss's deck; reference starter deck under 8-A-1's field; reference deck (Map 9) under 8-A-2's field; expected player deck (expectedPlayerDeck) under 8-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:evasion | big (13 copies at 1+ Lumber, average 0.7); evasion x8 | 79% (73%-85%) | 0.65 | 0: 7, 1: 13 | 4x Glow-worm, 4x Spitting Spider, 4x Static Bat, 4x Subterraneaner, 3x Cave Olm, 1x European Mole | 7 |
| 2 | open | big (16 copies at 1+ Lumber, average 0.8); evasion x8; flying x6 | 77% (71%-83%) | 0.8 | 0: 4, 1: 16 | 4x Cave Olm, 4x Glimmer Spider, 4x Static Bat, 4x Subterraneaner, 2x Spitting Spider, 2x Sulfur Cinder Moth | 0 |
| 3 | big | big (12 copies at 1+ Lumber, average 0.6) | 76% (70%-81%) | 0.6 | 0: 8, 1: 12 | 4x Cave Olm, 4x Glimmer Spider, 4x Glow-worm, 4x European Mole, 4x Subterraneaner | 8 |
| 4 | family:flying | big (12 copies at 1+ Lumber, average 0.6); flying x9; night x8 | 57% (51%-64%) | 0.6 | 0: 8, 1: 12 | 4x Cave Olm, 4x Echo Screecher, 4x Glow-worm, 4x Static Bat, 3x Huntsman Spider, 1x Common Vampire Bat | 12 |

## Per opponent

| Deck | fight:8-A-1 | fight:8-A-2 | fight:8-A-3 | fight:8-A-4 | ref:starter | ref:road9 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 family:evasion | 92% | 88% | 79% | 71% | 83% | 54% | 88% |
| 2 open | 92% | 92% | 79% | 71% | 79% | 38% | 88% |
| 3 big | 96% | 92% | 75% | 79% | 83% | 38% | 67% |
| 4 family:flying | 92% | 83% | 58% | 33% | 63% | 13% | 58% |
