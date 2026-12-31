# Focused decks: Map 9 The Glimmer Depths (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mn --pool barrow-leech-bat,cave-olm,echo-screecher,gallery-orb-weaver,giant-cave-huntsman,glimmer-spider,glow-worm,quarry-mole,spitting-spider,stalactite-golem,static-bat,subterraneaner,sulfur-cinder-moth --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:flying,family:evasion,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6874 games in 108 s.

- The list (13): Common Vampire Bat, Cave Olm, Echo Screecher, Orb-weaver Spider, Huntsman Spider, Glimmer Spider, Glow-worm, European Mole, Spitting Spider, Common Pill Bug, Static Bat, Subterraneaner, Sulfur Cinder Moth.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 8-A-1 skirmish's deck; 8-A-2 skirmish's deck; 8-A-3 skirmish's deck; 8-A-4 boss's deck; reference starter deck under 8-A-1's field; reference deck (Map 9) under 8-A-2's field; expected player deck (expectedPlayerDeck) under 8-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:flying | big (13 copies at 1+ Lumber, average 0.7); evasion x8; flying x8 | 79% (74%-85%) | 0.65 | 0: 7, 1: 13 | 4x Glow-worm, 4x Static Bat, 4x Subterraneaner, 4x Sulfur Cinder Moth, 3x Cave Olm, 1x Glimmer Spider | 11 |
| 2 | big | big (20 copies at 1+ Lumber, average 1.0); flying x10; evasion x8 | 76% (70%-81%) | 1 | 1: 20 | 4x Spitting Spider, 4x Static Bat, 4x Subterraneaner, 4x Sulfur Cinder Moth, 2x Echo Screecher, 2x Glimmer Spider | 15 |
| 3 | family:evasion | big (16 copies at 1+ Lumber, average 0.8); evasion x8 | 74% (69%-80%) | 0.8 | 0: 4, 1: 16 | 4x Glimmer Spider, 4x Glow-worm, 4x Spitting Spider, 4x Static Bat, 4x Subterraneaner | 11 |
| 4 | open | big (15 copies at 1+ Lumber, average 0.8) | 66% (60%-72%) | 0.75 | 0: 5, 1: 15 | 4x Orb-weaver Spider, 4x Glimmer Spider, 4x European Mole, 3x Cave Olm, 3x Subterraneaner, 2x Glow-worm | 0 |

## Per opponent

| Deck | fight:8-A-1 | fight:8-A-2 | fight:8-A-3 | fight:8-A-4 | ref:starter | ref:road9 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 family:flying | 100% | 100% | 79% | 79% | 75% | 46% | 75% |
| 2 big | 92% | 96% | 71% | 92% | 75% | 42% | 63% |
| 3 family:evasion | 96% | 92% | 79% | 54% | 79% | 33% | 88% |
| 4 open | 88% | 100% | 67% | 67% | 63% | 21% | 58% |
