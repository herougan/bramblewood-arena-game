# Focused decks: Map 19 The Singing Dunes (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map md --pool ant-scout,antlion-pit,armadillo-guard,badger-lumberjack,barkplate-beetle,bombardier-beetle,caustic-scorpion,chipmunk-forager,chuckwalla-waterbearer,collared-lizard-firekeeper,dune-jackal,dust-devil-kestrel,frillneck-duelist,gallery-orb-weaver,quillguard,roadrunner-courier,sand-cat,sand-widow,savanna-cheetah,worker-ant --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:strike-first,family:guard,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7140 games in 128 s.

- The list (20): Ant Scout, Antlion, Nine-banded Armadillo, Badger Lumberjack, Bark Beetle, Bombardier Beetle, Scorpion, Chipmunk, Chuckwalla Waterbearer, Collared Lizard Firekeeper, Golden Jackal, Common Kestrel, Frilled Lizard, Orb-weaver Spider, Porcupine, Greater Roadrunner, Sand Cat, Black Widow, Cheetah, Wood Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 18-1 skirmish's deck; 18-2 skirmish's deck; 18-3 skirmish's deck; 18-4 skirmish's deck; 18-5 elite's deck; 18-6 elite's deck; 18-7 miniboss's deck; reference starter deck under 18-1's field; reference deck (Map 19) under 18-2's field; expected player deck (expectedPlayerDeck) under 18-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (20 copies at 1+ Lumber, average 1.0) | 84% (80%-88%) | 1 | 1: 20 | 4x Scorpion, 4x Orb-weaver Spider, 4x Sand Cat, 3x Antlion, 3x Nine-banded Armadillo, 2x Common Kestrel | 8 |
| 2 | family:guard | big (20 copies at 1+ Lumber, average 1.0); guard x10 | 81% (76%-85%) | 1 | 1: 20 | 4x Antlion, 4x Nine-banded Armadillo, 4x Sand Cat, 3x Badger Lumberjack, 3x Porcupine, 2x Common Kestrel | 10 |
| 3 | open | big (16 copies at 1+ Lumber, average 0.8) | 76% (71%-81%) | 0.8 | 0: 4, 1: 16 | 4x Ant Scout, 4x Antlion, 4x Nine-banded Armadillo, 4x Scorpion, 2x Common Kestrel, 2x Cheetah | 0 |
| 4 | family:strike-first | big (20 copies at 1+ Lumber, average 1.0); strike-first x8; ranged x6 | 74% (69%-79%) | 1 | 1: 20 | 4x Antlion, 4x Bombardier Beetle, 4x Scorpion, 4x Greater Roadrunner, 2x Common Kestrel, 2x Cheetah | 8 |

## Per opponent

| Deck | fight:18-1 | fight:18-2 | fight:18-3 | fight:18-4 | fight:18-5 | fight:18-6 | fight:18-7 | ref:starter | ref:road19 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 96% | 79% | 88% | 75% | 88% | 92% | 92% | 96% | 33% | 100% |
| 2 family:guard | 75% | 83% | 71% | 75% | 100% | 75% | 88% | 96% | 46% | 100% |
| 3 open | 92% | 71% | 50% | 83% | 92% | 75% | 75% | 88% | 38% | 100% |
| 4 family:strike-first | 75% | 71% | 58% | 75% | 88% | 71% | 79% | 96% | 29% | 100% |
