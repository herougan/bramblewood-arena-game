# Focused decks: Map 28 Painted Canyon (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mpc --pool antlion-pit,apollo-butterfly,armadillo-guard,beetle-battering-ram,bramblewood-lynx,chamois-leaper,cliff-swallow,dust-devil-kestrel,fennec-fox,frillneck-duelist,fumarole-ibex,golden-eagle-diver,himalayan-jumping-spider,horned-lizard,mud-dauber-wasp,nightshade-moth,prospector-mole,roadrunner-courier,scree-goat,skull-vulture,squires-mount,stoat-cutthroat,walrus-icebreaker,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed deck1 --focus big,family:strike-first,family:flying,open --anchor apollo-butterfly,bramblewood-lynx,chamois-leaper,cliff-swallow,fumarole-ibex,golden-eagle-diver,himalayan-jumping-spider,horned-lizard,mud-dauber-wasp,nightshade-moth,scree-goat,skull-vulture --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7360 games in 184 s.

- The list (24): Antlion, Apollo Butterfly, Armadillo, Beetle Battering-Ram, Lynx, Chamois, Cliff Swallow, Common Kestrel, Fennec Fox, Frilled Lizard, Fumarole Ibex, Golden Eagle, Jumping Spider, Horned Lizard, Mud Dauber, Nightshade Moth, Prospector Mole, Roadrunner, Mountain Goat, Skull Vulture, Squire's Mount, Stoat, Walrus, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 66-1 skirmish's deck; 66-2 skirmish's deck; 66-3 skirmish's deck; 66-4 skirmish's deck; 66-5 elite's deck; 66-6 elite's deck; 66-7 miniboss's deck; reference starter deck under 66-1's field; reference deck (Map 28) under 66-2's field; expected player deck (expectedPlayerDeck) under 66-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (14 copies at 1+ Lumber, average 0.7); strike-first x13; climb x10 | 80% (76%-84%) | 0.7 | 0: 6, 1: 14 | 4x Mud Dauber, 4x Mountain Goat, 3x Apollo Butterfly, 3x Lynx, 3x Fumarole Ibex, 3x Jumping Spider | 7 |
| 2 | open | big (14 copies at 1+ Lumber, average 0.7); strike-first x14; climb x11 | 79% (75%-84%) | 0.7 | 0: 6, 1: 14 | 4x Chamois, 4x Mountain Goat, 3x Apollo Butterfly, 3x Lynx, 3x Jumping Spider, 3x Wolf Spider | 0 |
| 3 | family:flying | big (14 copies at 1+ Lumber, average 0.9); flying x11; strike-first x9 | 77% (72%-82%) | 0.9 | 0: 6, 1: 10, 2: 4 | 4x Nightshade Moth, 4x Skull Vulture, 3x Apollo Butterfly, 3x Lynx, 3x Fumarole Ibex, 3x Jumping Spider | 11 |
| 4 | family:strike-first | big (14 copies at 1+ Lumber, average 0.7); strike-first x13; climb x10 | 72% (67%-77%) | 0.7 | 0: 6, 1: 14 | 4x Prospector Mole, 4x Mountain Goat, 3x Apollo Butterfly, 3x Fumarole Ibex, 3x Jumping Spider, 3x Squire's Mount | 10 |

## Per opponent

| Deck | fight:66-1 | fight:66-2 | fight:66-3 | fight:66-4 | fight:66-5 | fight:66-6 | fight:66-7 | ref:starter | ref:road28 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 83% | 88% | 67% | 71% | 92% | 58% | 100% | 100% | 42% | 100% |
| 2 open | 81% | 79% | 71% | 75% | 92% | 54% | 92% | 100% | 54% | 96% |
| 3 family:flying | 75% | 79% | 58% | 75% | 83% | 58% | 92% | 100% | 50% | 100% |
| 4 family:strike-first | 92% | 67% | 54% | 63% | 67% | 50% | 92% | 100% | 38% | 100% |
