# Focused decks: Map 19 The Singing Dunes (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map md --pool ant-scout,antlion-pit,armadillo-guard,badger-lumberjack,banded-sea-krait,barkplate-beetle,bombardier-beetle,caustic-scorpion,chipmunk-forager,chuckwalla-waterbearer,collared-lizard-firekeeper,dune-jackal,dust-devil-kestrel,dust-hyena,fire-ant-raft,fishing-cat,frillneck-duelist,gallery-orb-weaver,giant-cave-huntsman,hoopoe-herald,ladybird-guard,quillguard,roadrunner-courier,sand-cat,sand-widow,savanna-cheetah,siege-rhino,spitting-cobra,stoat-cutthroat,talon-archer,wolf-spider-mother,worker-ant --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor ant-scout,antlion-pit,armadillo-guard,badger-lumberjack,barkplate-beetle,bombardier-beetle,caustic-scorpion,chipmunk-forager,chuckwalla-waterbearer,collared-lizard-firekeeper,dune-jackal,dust-devil-kestrel,frillneck-duelist,gallery-orb-weaver,quillguard,roadrunner-courier,sand-cat,sand-widow,savanna-cheetah,worker-ant --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13260 games in 242 s.

- The list (32): Ant Scout, Antlion, Nine-banded Armadillo, Badger Lumberjack, Banded Sea Krait, Bark Beetle, Bombardier Beetle, Scorpion, Chipmunk, Chuckwalla Waterbearer, Collared Lizard Firekeeper, Golden Jackal, Common Kestrel, Spotted Hyena, Fire Ant, Fishing Cat, Frilled Lizard, Orb-weaver Spider, Huntsman Spider, Hoopoe, Ladybird, Porcupine, Greater Roadrunner, Sand Cat, Black Widow, Cheetah, Armoured Rhino, Spitting Cobra, Stoat, Red-tailed Hawk, Wolf Spider, Wood Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 18-1 skirmish's deck; 18-2 skirmish's deck; 18-3 skirmish's deck; 18-4 skirmish's deck; 18-5 elite's deck; 18-6 elite's deck; 18-7 miniboss's deck; reference starter deck under 18-1's field; reference deck (Map 19) under 18-2's field; expected player deck (expectedPlayerDeck) under 18-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (20 copies at 1+ Lumber, average 1.0); poison x11 | 88% (84%-91%) | 1 | 1: 20 | 4x Banded Sea Krait, 4x Scorpion, 4x Sand Cat, 3x Antlion, 3x Spitting Cobra, 2x Armoured Rhino | 0 |
| 2 | big | big (20 copies at 1+ Lumber, average 1.0); economy (4 resource makers); poison x10; strike-first x6 | 79% (74%-84%) | 1 | 1: 20 | 4x Badger Lumberjack, 4x Scorpion, 4x Golden Jackal, 3x Banded Sea Krait, 3x Spitting Cobra, 2x Armoured Rhino | 8 |
| 3 | economy | big (20 copies at 1+ Lumber, average 1.0); economy (6 resource makers); ranged x8; strike-first x6 | 72% (67%-77%) | 1 | 1: 20 | 4x Antlion, 4x Badger Lumberjack, 4x Collared Lizard Firekeeper, 4x Golden Jackal, 2x Common Kestrel, 2x Red-tailed Hawk | 17 |
| 4 | swarm | swarm (14 copies at 0 Lumber); economy (4 resource makers); strike-first x6 | 48% (42%-54%) | 0.5 | 0: 14, 1: 2, 2: 4 | 4x Spotted Hyena, 4x Frilled Lizard, 4x Hoopoe, 4x Wood Ant, 2x Ant Scout, 2x Armoured Rhino | 18 |

## Per opponent

| Deck | fight:18-1 | fight:18-2 | fight:18-3 | fight:18-4 | fight:18-5 | fight:18-6 | fight:18-7 | ref:starter | ref:road19 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 92% | 79% | 88% | 96% | 96% | 88% | 79% | 100% | 58% | 100% |
| 2 big | 75% | 75% | 67% | 79% | 83% | 88% | 79% | 100% | 46% | 96% |
| 3 economy | 71% | 75% | 54% | 75% | 75% | 71% | 54% | 100% | 46% | 100% |
| 4 swarm | 38% | 42% | 17% | 50% | 67% | 25% | 50% | 83% | 33% | 75% |
