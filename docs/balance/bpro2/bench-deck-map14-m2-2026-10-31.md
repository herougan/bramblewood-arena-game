# Focused decks: Map 14 The Sea Grotto (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m2 --pool beaver-lumberjack,conch-crawler,conger-eel,dolphin-knight,drowned-matriarch,duck-paddler,flashlight-fish,grass-snake,grotto-lobster,kittiwake-flock,kraken-spawnling,lionfish,lions-mane-jelly,moray-ambusher,nurse-shark,pika-hoarder,pistol-shrimp,planarian-splitter,pond-algae,snapgun-shrimp --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus swarm,family:tide,family:cleave,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7074 games in 98 s.

- The list (20): Beaver Lumberjack, Conch, Conger Eel, Helmeted Dolphin, The Drowned Matriarch, Duck Paddler, Flashlight Fish, Grass Snake, European Lobster, Kittiwake, Giant Pacific Octopus, Lionfish, Lion's Mane Jelly, Moray Eel, Nurse Shark, Pika, Pistol Shrimp, Planarian, Pond Algae, Snapgun Shrimp.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 4-1 skirmish's deck; 4-2 skirmish's deck; 4-3 elite's deck; 4-4 elite's deck; 4-5 miniboss's deck; m2-c1 skirmish's deck; reference starter deck under 4-1's field; reference deck (Map 14) under 4-2's field; expected player deck (expectedPlayerDeck) under 4-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:tide | swarm (16 copies at 0 Lumber); tide x10 | 88% (85%-92%) | 0.2 | 0: 16, 1: 4 | 4x Flashlight Fish, 4x Lion's Mane Jelly, 4x Pika, 3x Conch, 3x Helmeted Dolphin, 2x Snapgun Shrimp | 11 |
| 2 | swarm | swarm (14 copies at 0 Lumber); tide x16; guard x7 | 88% (84%-92%) | 0.3 | 0: 14, 1: 6 | 4x Flashlight Fish, 4x Kittiwake, 4x Lionfish, 3x Conch, 3x Helmeted Dolphin, 2x Moray Eel | 13 |
| 3 | open | tide x11 | 83% (79%-87%) | 0.35 | 0: 13, 1: 7 | 4x The Drowned Matriarch, 4x Flashlight Fish, 4x Snapgun Shrimp, 3x Helmeted Dolphin, 3x European Lobster, 2x Beaver Lumberjack | 0 |
| 4 | family:cleave | tide x10; cleave x9 | 72% (67%-77%) | 0.75 | 0: 13, 1: 3, 3: 4 | 4x Duck Paddler, 4x Flashlight Fish, 4x Giant Pacific Octopus, 3x Helmeted Dolphin, 3x The Drowned Matriarch, 2x Beaver Lumberjack | 8 |

## Per opponent

| Deck | fight:4-1 | fight:4-2 | fight:4-3 | fight:4-4 | fight:4-5 | fight:m2-c1 | ref:starter | ref:road14 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 family:tide | 100% | 100% | 92% | 92% | 54% | 100% | 88% | 79% | 92% |
| 2 swarm | 100% | 100% | 88% | 96% | 46% | 100% | 92% | 75% | 96% |
| 3 open | 100% | 100% | 67% | 96% | 54% | 100% | 83% | 50% | 96% |
| 4 family:cleave | 100% | 92% | 63% | 83% | 33% | 96% | 71% | 42% | 67% |
