# Focused decks: Map 9 The Glimmer Depths (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mn --pool barrow-leech-bat,blue-ringed-octopus,cave-centipede,cave-cricket,cave-olm,cave-pseudoscorpion,dust-hyena,echo-screecher,gallery-orb-weaver,ghost-crayfish,giant-cave-huntsman,glimmer-spider,glow-worm,grotto-lobster,guano-beetle,hoopoe-herald,pika-hoarder,quarry-mole,spitting-spider,stalactite-golem,static-bat,stoat-cutthroat,subterraneaner,sulfur-cinder-moth,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor barrow-leech-bat,cave-olm,echo-screecher,gallery-orb-weaver,giant-cave-huntsman,glimmer-spider,glow-worm,quarry-mole,spitting-spider,stalactite-golem,static-bat,subterraneaner,sulfur-cinder-moth --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12838 games in 161 s.

- The list (25): Common Vampire Bat, Blue-ringed Octopus, Cave Centipede, Cave Cricket, Cave Olm, Pseudoscorpion, Spotted Hyena, Echo Screecher, Orb-weaver Spider, Cave Crayfish, Huntsman Spider, Glimmer Spider, Glow-worm, European Lobster, Guano Beetle, Hoopoe, Pika, European Mole, Spitting Spider, Common Pill Bug, Static Bat, Stoat, Subterraneaner, Sulfur Cinder Moth, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 8-A-1 skirmish's deck; 8-A-2 skirmish's deck; 8-A-3 skirmish's deck; 8-A-4 boss's deck; reference starter deck under 8-A-1's field; reference deck (Map 9) under 8-A-2's field; expected player deck (expectedPlayerDeck) under 8-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (10 copies at 1+ Lumber, average 0.5); poison x7 | 90% (86%-95%) | 0.5 | 0: 10, 1: 10 | 4x Pseudoscorpion, 4x Subterraneaner, 3x Cave Centipede, 3x Spotted Hyena, 3x Orb-weaver Spider, 3x European Mole | 12 |
| 2 | family:flying | big (10 copies at 1+ Lumber, average 0.5); flying x10; poison x7 | 89% (84%-93%) | 0.5 | 0: 10, 1: 10 | 4x Pseudoscorpion, 4x Sulfur Cinder Moth, 3x Cave Centipede, 3x Echo Screecher, 3x Pika, 3x Static Bat | 13 |
| 3 | swarm | swarm (16 copies at 0 Lumber) | 88% (83%-92%) | 0.2 | 0: 16, 1: 4 | 4x Pseudoscorpion, 4x Glow-worm, 4x Hoopoe, 4x Static Bat, 2x Cave Olm, 2x Guano Beetle | 14 |
| 4 | open | big (10 copies at 1+ Lumber, average 0.5); poison x10 | 86% (81%-91%) | 0.5 | 0: 10, 1: 10 | 4x Pseudoscorpion, 4x Glimmer Spider, 4x Pika, 4x Subterraneaner, 2x Blue-ringed Octopus, 2x Glow-worm | 0 |

## Per opponent

| Deck | fight:8-A-1 | fight:8-A-2 | fight:8-A-3 | fight:8-A-4 | ref:starter | ref:road9 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 big | 96% | 100% | 96% | 88% | 92% | 63% | 100% |
| 2 family:flying | 96% | 100% | 83% | 79% | 96% | 88% | 79% |
| 3 swarm | 96% | 100% | 83% | 92% | 83% | 75% | 83% |
| 4 open | 100% | 100% | 79% | 88% | 88% | 67% | 83% |
