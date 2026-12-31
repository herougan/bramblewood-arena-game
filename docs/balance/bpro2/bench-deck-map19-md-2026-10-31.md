# Focused decks: Map 19 The Singing Dunes (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map md --pool ant-scout,antlion-pit,armadillo-guard,badger-lumberjack,barkplate-beetle,bombardier-beetle,caustic-scorpion,chipmunk-forager,chuckwalla-waterbearer,collared-lizard-firekeeper,dune-jackal,dust-devil-kestrel,frillneck-duelist,gallery-orb-weaver,quillguard,roadrunner-courier,sand-cat,sand-widow,savanna-cheetah,worker-ant --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:strike-first,family:guard,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7260 games in 143 s.

- The list (20): Ant Scout, Antlion, Nine-banded Armadillo, Badger Lumberjack, Bark Beetle, Bombardier Beetle, Scorpion, Chipmunk, Chuckwalla Waterbearer, Collared Lizard Firekeeper, Golden Jackal, Common Kestrel, Frilled Lizard, Orb-weaver Spider, Porcupine, Greater Roadrunner, Sand Cat, Black Widow, Cheetah, Wood Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 18-1 skirmish's deck; 18-2 skirmish's deck; 18-3 skirmish's deck; 18-4 skirmish's deck; 18-5 elite's deck; 18-6 elite's deck; 18-7 miniboss's deck; reference starter deck under 18-1's field; reference deck (Map 19) under 18-2's field; expected player deck (expectedPlayerDeck) under 18-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (20 copies at 1+ Lumber, average 1.0); ranged x6; strike-first x6 | 87% (83%-90%) | 1 | 1: 20 | 4x Antlion, 4x Bombardier Beetle, 4x Golden Jackal, 4x Orb-weaver Spider, 2x Common Kestrel, 2x Sand Cat | 0 |
| 2 | family:strike-first | big (20 copies at 1+ Lumber, average 1.0); economy (4 resource makers); strike-first x12 | 86% (82%-90%) | 1 | 1: 20 | 4x Badger Lumberjack, 4x Golden Jackal, 4x Greater Roadrunner, 4x Sand Cat, 2x Common Kestrel, 2x Cheetah | 12 |
| 3 | big | big (20 copies at 1+ Lumber, average 1.0); economy (4 resource makers); guard x7 | 78% (74%-83%) | 1 | 1: 20 | 4x Badger Lumberjack, 4x Bombardier Beetle, 4x Chuckwalla Waterbearer, 3x Golden Jackal, 3x Porcupine, 2x Cheetah | 13 |
| 4 | family:guard | big (16 copies at 1+ Lumber, average 0.8); guard x10 | 73% (67%-78%) | 0.8 | 0: 4, 1: 16 | 4x Ant Scout, 4x Nine-banded Armadillo, 4x Orb-weaver Spider, 3x Badger Lumberjack, 3x Porcupine, 2x Cheetah | 16 |

## Per opponent

| Deck | fight:18-1 | fight:18-2 | fight:18-3 | fight:18-4 | fight:18-5 | fight:18-6 | fight:18-7 | ref:starter | ref:road19 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 92% | 92% | 96% | 75% | 96% | 88% | 92% | 100% | 42% | 96% |
| 2 family:strike-first | 88% | 92% | 79% | 75% | 92% | 71% | 100% | 100% | 63% | 100% |
| 3 big | 83% | 83% | 88% | 46% | 92% | 71% | 75% | 96% | 54% | 96% |
| 4 family:guard | 79% | 88% | 54% | 46% | 88% | 63% | 75% | 88% | 50% | 96% |
