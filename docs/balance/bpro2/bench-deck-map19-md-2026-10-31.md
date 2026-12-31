# Focused decks: Map 19 The Singing Dunes (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map md --pool ant-scout,antlion-pit,armadillo-guard,badger-lumberjack,barkplate-beetle,bombardier-beetle,caustic-scorpion,chipmunk-forager,chuckwalla-waterbearer,collared-lizard-firekeeper,dune-jackal,dust-devil-kestrel,frillneck-duelist,gallery-orb-weaver,quillguard,roadrunner-courier,sand-cat,sand-widow,savanna-cheetah,worker-ant --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:strike-first,family:guard,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7180 games in 142 s.

- The list (20): Ant Scout, Antlion, Nine-banded Armadillo, Badger Lumberjack, Bark Beetle, Bombardier Beetle, Scorpion, Chipmunk, Chuckwalla Waterbearer, Collared Lizard Firekeeper, Golden Jackal, Common Kestrel, Frilled Lizard, Orb-weaver Spider, Porcupine, Greater Roadrunner, Sand Cat, Black Widow, Cheetah, Wood Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 18-1 skirmish's deck; 18-2 skirmish's deck; 18-3 skirmish's deck; 18-4 skirmish's deck; 18-5 elite's deck; 18-6 elite's deck; 18-7 miniboss's deck; reference starter deck under 18-1's field; reference deck (Map 19) under 18-2's field; expected player deck (expectedPlayerDeck) under 18-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:guard | big (20 copies at 1+ Lumber, average 1.0); guard x10 | 93% (90%-96%) | 1 | 1: 20 | 4x Antlion, 4x Nine-banded Armadillo, 4x Sand Cat, 3x Badger Lumberjack, 3x Porcupine, 2x Common Kestrel | 6 |
| 2 | open | big (20 copies at 1+ Lumber, average 1.0); guard x6 | 90% (87%-93%) | 1 | 1: 20 | 4x Antlion, 4x Collared Lizard Firekeeper, 4x Sand Cat, 3x Badger Lumberjack, 3x Porcupine, 2x Cheetah | 0 |
| 3 | family:strike-first | big (20 copies at 1+ Lumber, average 1.0); strike-first x10; guard x6 | 85% (81%-90%) | 1 | 1: 20 | 4x Scorpion, 4x Golden Jackal, 4x Greater Roadrunner, 3x Badger Lumberjack, 3x Porcupine, 2x Cheetah | 12 |
| 4 | big | big (20 copies at 1+ Lumber, average 1.0) | 85% (81%-89%) | 1 | 1: 20 | 4x Antlion, 4x Nine-banded Armadillo, 4x Scorpion, 4x Greater Roadrunner, 4x Sand Cat | 12 |

## Per opponent

| Deck | fight:18-1 | fight:18-2 | fight:18-3 | fight:18-4 | fight:18-5 | fight:18-6 | fight:18-7 | ref:starter | ref:road19 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:guard | 92% | 100% | 96% | 83% | 96% | 100% | 100% | 100% | 67% | 96% |
| 2 open | 88% | 92% | 92% | 79% | 100% | 96% | 100% | 96% | 58% | 100% |
| 3 family:strike-first | 75% | 92% | 92% | 79% | 92% | 100% | 83% | 100% | 50% | 92% |
| 4 big | 88% | 88% | 67% | 67% | 100% | 92% | 92% | 96% | 67% | 96% |
