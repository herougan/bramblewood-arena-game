# Focused decks: Map 14 The Sea Grotto (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m2 --pool beaver-lumberjack,blue-ringed-octopus,conch-crawler,conger-eel,dolphin-knight,drowned-matriarch,duck-paddler,flashlight-fish,grotto-lobster,kittiwake-flock,kraken-spawnling,lamprey,lionfish,lions-mane-jelly,moray-ambusher,nurse-shark,pika-hoarder,pistol-shrimp,planarian-splitter,pond-algae,snapgun-shrimp --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus swarm,family:tide,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6876 games in 131 s.

- The list (21): Beaver Lumberjack, Blue-ringed Octopus, Conch, Conger Eel, Helmeted Dolphin, The Drowned Matriarch, Duck Paddler, Flashlight Fish, European Lobster, Kittiwake, Giant Pacific Octopus, Lamprey, Lionfish, Lion's Mane Jelly, Moray Eel, Nurse Shark, Pika, Pistol Shrimp, Planarian, Pond Algae, Snapgun Shrimp.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 4-1 skirmish's deck; 4-2 skirmish's deck; 4-3 elite's deck; 4-4 elite's deck; 4-5 miniboss's deck; m2-c1 skirmish's deck; reference starter deck under 4-1's field; reference deck (Map 14) under 4-2's field; expected player deck (expectedPlayerDeck) under 4-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber); tide x7; cleave x7 | 97% (94%-99%) | 0.25 | 0: 15, 1: 5 | 4x Beaver Lumberjack, 4x Duck Paddler, 4x Flashlight Fish, 3x Blue-ringed Octopus, 3x Helmeted Dolphin, 2x Planarian | 10 |
| 2 | family:tide | tide x11 | 90% (86%-94%) | 0.35 | 0: 13, 1: 7 | 4x Flashlight Fish, 4x Nurse Shark, 4x Pond Algae, 3x Helmeted Dolphin, 3x Planarian, 2x Beaver Lumberjack | 11 |
| 3 | open | swarm (14 copies at 0 Lumber); tide x13; guard x7 | 89% (85%-93%) | 0.3 | 0: 14, 1: 6 | 4x Flashlight Fish, 4x Kittiwake, 4x Moray Eel, 3x Beaver Lumberjack, 3x Helmeted Dolphin, 2x The Drowned Matriarch | 0 |

## Per opponent

| Deck | fight:4-1 | fight:4-2 | fight:4-3 | fight:4-4 | fight:4-5 | fight:m2-c1 | ref:starter | ref:road14 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 100% | 100% | 92% | 96% | 96% | 100% | 92% | 96% |
| 2 family:tide | 100% | 100% | 100% | 83% | 79% | 96% | 88% | 75% | 88% |
| 3 open | 100% | 100% | 100% | 88% | 79% | 96% | 88% | 67% | 88% |
