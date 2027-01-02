# Focused decks: Map 28 Painted Canyon (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mpc --pool apollo-butterfly,bramblewood-lynx,chamois-leaper,cliff-swallow,fumarole-ibex,golden-eagle-diver,himalayan-jumping-spider,horned-lizard,mud-dauber-wasp,nightshade-moth,scree-goat,skull-vulture --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:strike-first,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7080 games in 87 s.

- The list (12): Apollo Butterfly, Lynx, Chamois, Cliff Swallow, Fumarole Ibex, Golden Eagle, Jumping Spider, Horned Lizard, Mud Dauber, Nightshade Moth, Mountain Goat, Skull Vulture.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 66-1 skirmish's deck; 66-2 skirmish's deck; 66-3 skirmish's deck; 66-4 skirmish's deck; 66-5 elite's deck; 66-6 elite's deck; 66-7 miniboss's deck; reference starter deck under 66-1's field; reference deck (Map 28) under 66-2's field; expected player deck (expectedPlayerDeck) under 66-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:strike-first | big (14 copies at 1+ Lumber, average 0.7); strike-first x13; climb x10 | 79% (74%-83%) | 0.7 | 0: 6, 1: 14 | 4x Chamois, 4x Cliff Swallow, 3x Apollo Butterfly, 3x Lynx, 3x Fumarole Ibex, 3x Jumping Spider | 7 |
| 2 | family:flying | big (14 copies at 1+ Lumber, average 0.9); flying x11; strike-first x9 | 75% (70%-80%) | 0.9 | 0: 6, 1: 10, 2: 4 | 4x Nightshade Moth, 4x Skull Vulture, 3x Apollo Butterfly, 3x Lynx, 3x Fumarole Ibex, 3x Jumping Spider | 8 |
| 3 | open | big (14 copies at 1+ Lumber, average 0.8); strike-first x10; climb x7 | 74% (69%-79%) | 0.85 | 0: 6, 1: 11, 2: 3 | 4x Chamois, 4x Mud Dauber, 3x Apollo Butterfly, 3x Lynx, 3x Jumping Spider, 3x Nightshade Moth | 0 |
| 4 | big | big (17 copies at 1+ Lumber, average 0.8); strike-first x14; climb x11 | 72% (66%-77%) | 0.85 | 0: 3, 1: 17 | 4x Chamois, 4x Mud Dauber, 4x Mountain Goat, 3x Lynx, 3x Jumping Spider, 2x Horned Lizard | 6 |

## Per opponent

| Deck | fight:66-1 | fight:66-2 | fight:66-3 | fight:66-4 | fight:66-5 | fight:66-6 | fight:66-7 | ref:starter | ref:road28 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:strike-first | 88% | 75% | 83% | 75% | 88% | 54% | 83% | 100% | 42% | 100% |
| 2 family:flying | 88% | 71% | 58% | 83% | 75% | 58% | 71% | 100% | 50% | 96% |
| 3 open | 79% | 75% | 67% | 79% | 71% | 58% | 83% | 96% | 42% | 92% |
| 4 big | 79% | 67% | 50% | 71% | 79% | 58% | 75% | 100% | 42% | 96% |
