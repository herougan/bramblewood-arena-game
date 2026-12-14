# Focused decks: Map 19 The Singing Dunes (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map md --pool ant-scout,antlion-pit,armadillo-guard,badger-lumberjack,banded-sea-krait,barkplate-beetle,bombardier-beetle,caustic-scorpion,chipmunk-forager,chuckwalla-waterbearer,collared-lizard-firekeeper,dune-jackal,dust-devil-kestrel,dust-hyena,fire-ant-raft,fishing-cat,frillneck-duelist,gallery-orb-weaver,giant-cave-huntsman,hoopoe-herald,peregrine-stooper,quillguard,roadrunner-courier,sand-cat,sand-widow,savanna-cheetah,siege-rhino,spitting-cobra,stoat-cutthroat,talon-archer,wolf-spider-mother,worker-ant --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor ant-scout,antlion-pit,armadillo-guard,badger-lumberjack,barkplate-beetle,bombardier-beetle,caustic-scorpion,chipmunk-forager,chuckwalla-waterbearer,collared-lizard-firekeeper,dune-jackal,dust-devil-kestrel,frillneck-duelist,gallery-orb-weaver,quillguard,roadrunner-courier,sand-cat,sand-widow,savanna-cheetah,worker-ant --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13160 games in 223 s.

- The list (32): Ant Scout, Antlion, Nine-banded Armadillo, Badger Lumberjack, Banded Sea Krait, Bark Beetle, Bombardier Beetle, Scorpion, Chipmunk, Chuckwalla Waterbearer, Collared Lizard Firekeeper, Golden Jackal, Common Kestrel, Spotted Hyena, Fire Ant, Fishing Cat, Frilled Lizard, Orb-weaver Spider, Huntsman Spider, Hoopoe, Peregrine Falcon, Porcupine, Greater Roadrunner, Sand Cat, Black Widow, Cheetah, Armoured Rhino, Spitting Cobra, Stoat, Red-tailed Hawk, Wolf Spider, Wood Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 18-1 skirmish's deck; 18-2 skirmish's deck; 18-3 skirmish's deck; 18-4 skirmish's deck; 18-5 elite's deck; 18-6 elite's deck; 18-7 miniboss's deck; reference starter deck under 18-1's field; reference deck (Map 19) under 18-2's field; expected player deck (expectedPlayerDeck) under 18-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (20 copies at 1+ Lumber, average 1.0); economy (4 resource makers) | 81% (77%-86%) | 1 | 1: 20 | 4x Antlion, 4x Badger Lumberjack, 4x Scorpion, 3x Huntsman Spider, 3x Sand Cat, 2x Armoured Rhino | 0 |
| 2 | economy | big (20 copies at 1+ Lumber, average 1.0); economy (6 resource makers); strike-first x8; flying x6 | 72% (66%-77%) | 1 | 1: 20 | 4x Badger Lumberjack, 4x Banded Sea Krait, 4x Golden Jackal, 4x Peregrine Falcon, 2x Antlion, 2x Red-tailed Hawk | 14 |
| 3 | big | big (20 copies at 1+ Lumber, average 1.2); strike-first x10 | 67% (62%-73%) | 1.2 | 1: 16, 2: 4 | 4x Frilled Lizard, 4x Orb-weaver Spider, 4x Peregrine Falcon, 3x Banded Sea Krait, 3x Collared Lizard Firekeeper, 2x Armoured Rhino | 18 |
| 4 | swarm | swarm (15 copies at 0 Lumber); economy (4 resource makers) | 51% (46%-57%) | 0.25 | 0: 15, 1: 5 | 4x Chipmunk, 4x Spotted Hyena, 4x Hoopoe, 3x Porcupine, 3x Wood Ant, 2x Armoured Rhino | 18 |

## Per opponent

| Deck | fight:18-1 | fight:18-2 | fight:18-3 | fight:18-4 | fight:18-5 | fight:18-6 | fight:18-7 | ref:starter | ref:road19 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 83% | 88% | 79% | 83% | 83% | 71% | 83% | 100% | 42% | 100% |
| 2 economy | 75% | 79% | 79% | 42% | 79% | 50% | 50% | 92% | 71% | 100% |
| 3 big | 83% | 67% | 54% | 54% | 75% | 50% | 58% | 92% | 46% | 92% |
| 4 swarm | 38% | 46% | 25% | 33% | 58% | 50% | 42% | 92% | 38% | 92% |
