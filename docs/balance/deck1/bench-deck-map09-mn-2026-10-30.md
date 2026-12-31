# Focused decks: Map 9 The Glimmer Depths (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mn --pool barrow-leech-bat,blue-ringed-octopus,cave-centipede,cave-cricket,cave-olm,cave-pseudoscorpion,dust-hyena,echo-screecher,gallery-orb-weaver,ghost-crayfish,giant-cave-huntsman,glimmer-spider,glow-worm,grotto-lobster,guano-beetle,hoopoe-herald,pika-hoarder,quarry-mole,spitting-spider,stalactite-golem,static-bat,stoat-cutthroat,subterraneaner,sulfur-cinder-moth,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor barrow-leech-bat,cave-olm,echo-screecher,gallery-orb-weaver,giant-cave-huntsman,glimmer-spider,glow-worm,quarry-mole,spitting-spider,stalactite-golem,static-bat,subterraneaner,sulfur-cinder-moth --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13006 games in 249 s.

- The list (25): Common Vampire Bat, Blue-ringed Octopus, Cave Centipede, Cave Cricket, Cave Olm, Pseudoscorpion, Spotted Hyena, Echo Screecher, Orb-weaver Spider, Cave Crayfish, Huntsman Spider, Glimmer Spider, Glow-worm, European Lobster, Guano Beetle, Hoopoe, Pika, European Mole, Spitting Spider, Common Pill Bug, Static Bat, Stoat, Subterraneaner, Sulfur Cinder Moth, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 8-A-1 skirmish's deck; 8-A-2 skirmish's deck; 8-A-3 skirmish's deck; 8-A-4 boss's deck; reference starter deck under 8-A-1's field; reference deck (Map 9) under 8-A-2's field; expected player deck (expectedPlayerDeck) under 8-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (10 copies at 1+ Lumber, average 0.5); poison x10 | 93% (90%-97%) | 0.5 | 0: 10, 1: 10 | 4x Cave Centipede, 4x Pseudoscorpion, 4x Spitting Spider, 4x Sulfur Cinder Moth, 2x Spotted Hyena, 2x Glimmer Spider | 0 |
| 2 | swarm | swarm (14 copies at 0 Lumber); poison x10 | 92% (88%-96%) | 0.3 | 0: 14, 1: 6 | 4x Glimmer Spider, 4x Glow-worm, 4x Hoopoe, 3x Cave Centipede, 3x Pseudoscorpion, 2x Static Bat | 12 |
| 3 | big | big (13 copies at 1+ Lumber, average 0.7) | 88% (83%-92%) | 0.65 | 0: 7, 1: 13 | 4x Orb-weaver Spider, 4x Pika, 4x Spitting Spider, 3x Guano Beetle, 3x Wolf Spider, 2x Sulfur Cinder Moth | 14 |
| 4 | family:flying | big (9 copies at 1+ Lumber, average 0.5); flying x8; night x7 | 80% (74%-86%) | 0.45 | 0: 11, 1: 9 | 4x Pseudoscorpion, 4x Echo Screecher, 4x Hoopoe, 4x Sulfur Cinder Moth, 3x Cave Olm, 1x Wolf Spider | 12 |

## Per opponent

| Deck | fight:8-A-1 | fight:8-A-2 | fight:8-A-3 | fight:8-A-4 | ref:starter | ref:road9 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 open | 100% | 100% | 92% | 96% | 100% | 88% | 79% |
| 2 swarm | 100% | 100% | 92% | 88% | 83% | 83% | 96% |
| 3 big | 100% | 100% | 88% | 96% | 83% | 63% | 83% |
| 4 family:flying | 100% | 96% | 79% | 75% | 75% | 67% | 67% |
