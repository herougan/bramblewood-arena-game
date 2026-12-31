# Focused decks: Map 19 The Singing Dunes (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map md --pool ant-scout,antlion-pit,armadillo-guard,badger-lumberjack,banded-sea-krait,barkplate-beetle,blue-ringed-octopus,bombardier-beetle,caustic-scorpion,chipmunk-forager,chuckwalla-waterbearer,collared-lizard-firekeeper,dune-jackal,dust-devil-kestrel,dust-hyena,fire-ant-raft,fishing-cat,frillneck-duelist,gallery-orb-weaver,giant-cave-huntsman,hoopoe-herald,ladybird-guard,quillguard,roadrunner-courier,sand-cat,sand-widow,savanna-cheetah,siege-rhino,spitting-cobra,stoat-cutthroat,wolf-spider-mother,worker-ant --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor ant-scout,antlion-pit,armadillo-guard,badger-lumberjack,barkplate-beetle,bombardier-beetle,caustic-scorpion,chipmunk-forager,chuckwalla-waterbearer,collared-lizard-firekeeper,dune-jackal,dust-devil-kestrel,frillneck-duelist,gallery-orb-weaver,quillguard,roadrunner-courier,sand-cat,sand-widow,savanna-cheetah,worker-ant --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13080 games in 196 s.

- The list (32): Ant Scout, Antlion, Nine-banded Armadillo, Badger Lumberjack, Banded Sea Krait, Bark Beetle, Blue-ringed Octopus, Bombardier Beetle, Scorpion, Chipmunk, Chuckwalla Waterbearer, Collared Lizard Firekeeper, Golden Jackal, Common Kestrel, Spotted Hyena, Fire Ant, Fishing Cat, Frilled Lizard, Orb-weaver Spider, Huntsman Spider, Hoopoe, Ladybird, Porcupine, Greater Roadrunner, Sand Cat, Black Widow, Cheetah, Armoured Rhino, Spitting Cobra, Stoat, Wolf Spider, Wood Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 18-1 skirmish's deck; 18-2 skirmish's deck; 18-3 skirmish's deck; 18-4 skirmish's deck; 18-5 elite's deck; 18-6 elite's deck; 18-7 miniboss's deck; reference starter deck under 18-1's field; reference deck (Map 19) under 18-2's field; expected player deck (expectedPlayerDeck) under 18-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (20 copies at 1+ Lumber, average 1.0); guard x7 | 94% (91%-97%) | 1 | 1: 20 | 4x Antlion, 4x Nine-banded Armadillo, 4x Orb-weaver Spider, 3x Porcupine, 3x Wolf Spider, 2x Common Kestrel | 0 |
| 2 | big | big (20 copies at 1+ Lumber, average 1.0) | 93% (89%-96%) | 1 | 1: 20 | 4x Antlion, 4x Scorpion, 4x Orb-weaver Spider, 3x Stoat, 3x Wolf Spider, 2x Fishing Cat | 9 |
| 3 | economy | big (16 copies at 1+ Lumber, average 0.8); economy (8 resource makers); guard x7; ranged x6 | 89% (85%-93%) | 0.8 | 0: 4, 1: 16 | 4x Badger Lumberjack, 4x Collared Lizard Firekeeper, 4x Spotted Hyena, 3x Blue-ringed Octopus, 3x Porcupine, 2x Common Kestrel | 15 |
| 4 | swarm | swarm (14 copies at 0 Lumber) | 75% (69%-80%) | 0.3 | 0: 14, 1: 6 | 4x Ant Scout, 4x Hoopoe, 3x Blue-ringed Octopus, 3x Chipmunk, 3x Spotted Hyena, 3x Porcupine | 17 |

## Per opponent

| Deck | fight:18-1 | fight:18-2 | fight:18-3 | fight:18-4 | fight:18-5 | fight:18-6 | fight:18-7 | ref:starter | ref:road19 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 100% | 96% | 96% | 92% | 92% | 100% | 100% | 100% | 63% | 100% |
| 2 big | 92% | 92% | 92% | 96% | 96% | 100% | 96% | 100% | 71% | 92% |
| 3 economy | 92% | 96% | 96% | 79% | 83% | 79% | 83% | 100% | 83% | 100% |
| 4 swarm | 79% | 88% | 63% | 71% | 63% | 71% | 75% | 100% | 50% | 88% |
