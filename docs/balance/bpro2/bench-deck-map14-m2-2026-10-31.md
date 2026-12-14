# Focused decks: Map 14 The Sea Grotto (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m2 --pool beaver-lumberjack,conch-crawler,conger-eel,dolphin-knight,drowned-matriarch,duck-paddler,flashlight-fish,grass-snake,grotto-lobster,kittiwake-flock,kraken-spawnling,lamprey,lionfish,lions-mane-jelly,moray-ambusher,nurse-shark,pika-hoarder,pistol-shrimp,planarian-splitter,pond-algae,snapgun-shrimp --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus swarm,family:tide,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6984 games in 129 s.

- The list (21): Beaver Lumberjack, Conch, Conger Eel, Helmeted Dolphin, The Drowned Matriarch, Duck Paddler, Flashlight Fish, Grass Snake, European Lobster, Kittiwake, Giant Pacific Octopus, Lamprey, Lionfish, Lion's Mane Jelly, Moray Eel, Nurse Shark, Pika, Pistol Shrimp, Planarian, Pond Algae, Snapgun Shrimp.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 4-1 skirmish's deck; 4-2 skirmish's deck; 4-3 elite's deck; 4-4 elite's deck; 4-5 miniboss's deck; m2-c1 skirmish's deck; reference starter deck under 4-1's field; reference deck (Map 14) under 4-2's field; expected player deck (expectedPlayerDeck) under 4-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); tide x12; cleave x7 | 85% (81%-89%) | 0.3 | 0: 14, 1: 6 | 4x Beaver Lumberjack, 4x Conch, 4x Lion's Mane Jelly, 3x Helmeted Dolphin, 3x Flashlight Fish, 2x Lionfish | 10 |
| 2 | family:tide | tide x9; cleave x7 | 80% (75%-84%) | 0.4 | 0: 12, 1: 8 | 4x Beaver Lumberjack, 4x Lamprey, 4x Nurse Shark, 3x Helmeted Dolphin, 3x Pika, 2x Flashlight Fish | 11 |
| 3 | open | swarm (15 copies at 0 Lumber); tide x12; guard x7 | 77% (73%-82%) | 0.25 | 0: 15, 1: 5 | 4x Beaver Lumberjack, 4x Flashlight Fish, 4x Kittiwake, 3x Helmeted Dolphin, 3x Grass Snake, 2x The Drowned Matriarch | 0 |

## Per opponent

| Deck | fight:4-1 | fight:4-2 | fight:4-3 | fight:4-4 | fight:4-5 | fight:m2-c1 | ref:starter | ref:road14 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 100% | 96% | 92% | 67% | 88% | 88% | 33% | 100% |
| 2 family:tide | 100% | 96% | 92% | 79% | 46% | 100% | 75% | 38% | 92% |
| 3 open | 100% | 96% | 88% | 92% | 42% | 100% | 54% | 38% | 88% |
