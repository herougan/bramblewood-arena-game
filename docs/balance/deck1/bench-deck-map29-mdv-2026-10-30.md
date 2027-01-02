# Focused decks: Map 29 Death Valley (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mdv --pool antlion-pit,armadillo-guard,ashwing-ptarmigan,beetle-battering-ram,bramblewood-macaque,caustic-scorpion,dromedary,dust-devil-kestrel,ember-jackal,fennec-fox,frillneck-duelist,horned-lizard,moonlit-assassin-bug,pale-oryx,porcupine-roller,prospector-mole,quill-volley,ravenous-wolverine,sandfish,squires-mount,stoat-cutthroat,swarm-matriarch,tarantula-hawk,thorny-devil,walrus-icebreaker,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed deck1 --focus big,family:cleave,family:flying,open --anchor ashwing-ptarmigan,bramblewood-macaque,caustic-scorpion,dromedary,ember-jackal,fennec-fox,moonlit-assassin-bug,pale-oryx,porcupine-roller,quill-volley,ravenous-wolverine,swarm-matriarch,tarantula-hawk,thorny-devil --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7200 games in 215 s.

- The list (26): Antlion, Armadillo, Rock Ptarmigan, Beetle Battering-Ram, Bramblewood Macaque, Scorpion, Dromedary, Common Kestrel, Ember Jackal, Fennec Fox, Frilled Lizard, Horned Lizard, Moonlit Assassin Bug, Oryx, Porcupine Roller, Prospector Mole, Quill Volley, Wolverine, Sandfish, Squire's Mount, Stoat, Swarm Matriarch, Tarantula Hawk, Thorny Devil, Walrus, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 67-1 skirmish's deck; 67-2 skirmish's deck; 67-3 elite's deck; 67-4 elite's deck; 67-5 elite's deck; 67-6 miniboss's deck; 67-7 miniboss's deck; reference starter deck under 67-1's field; reference deck (Map 29) under 67-2's field; expected player deck (expectedPlayerDeck) under 67-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (13 copies at 1+ Lumber, average 0.7) | 72% (67%-76%) | 0.65 | 0: 7, 1: 13 | 4x Armadillo, 4x Porcupine Roller, 3x Bramblewood Macaque, 3x Ember Jackal, 3x Moonlit Assassin Bug, 3x Quill Volley | 7 |
| 2 | open | big (13 copies at 1+ Lumber, average 0.7) | 68% (64%-73%) | 0.65 | 0: 7, 1: 13 | 4x Porcupine Roller, 4x Prospector Mole, 3x Bramblewood Macaque, 3x Ember Jackal, 3x Moonlit Assassin Bug, 3x Squire's Mount | 0 |
| 3 | family:flying | big (16 copies at 1+ Lumber, average 0.8); flying x8 | 57% (51%-62%) | 0.8 | 0: 4, 1: 16 | 4x Dromedary, 4x Porcupine Roller, 4x Prospector Mole, 3x Rock Ptarmigan, 3x Swarm Matriarch, 2x Common Kestrel | 12 |
| 4 | family:cleave | big (16 copies at 1+ Lumber, average 0.8); cleave x10 | 55% (50%-61%) | 0.8 | 0: 4, 1: 16 | 4x Oryx, 4x Porcupine Roller, 3x Ember Jackal, 3x Wolverine, 3x Squire's Mount, 3x Stoat | 10 |

## Per opponent

| Deck | fight:67-1 | fight:67-2 | fight:67-3 | fight:67-4 | fight:67-5 | fight:67-6 | fight:67-7 | ref:starter | ref:road29 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 42% | 63% | 88% | 75% | 75% | 88% | 88% | 96% | 13% | 92% |
| 2 open | 25% | 63% | 96% | 67% | 50% | 92% | 83% | 100% | 17% | 92% |
| 3 family:flying | 21% | 38% | 75% | 71% | 46% | 75% | 75% | 100% | 4% | 63% |
| 4 family:cleave | 17% | 46% | 71% | 42% | 29% | 83% | 71% | 100% | 17% | 79% |
