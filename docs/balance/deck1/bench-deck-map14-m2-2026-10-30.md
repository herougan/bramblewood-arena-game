# Focused decks: Map 14 The Sea Grotto (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m2 --pool beaver-lumberjack,conch-crawler,conger-eel,diving-bell-spider,dolphin-knight,drowned-matriarch,duck-paddler,flashlight-fish,giant-cave-huntsman,grass-snake,great-crested-grebe,grotto-lobster,kittiwake-flock,kraken-spawnling,lionfish,lions-mane-jelly,mangrove-manatee,moray-ambusher,mudpuppy,newt-doctor,nurse-shark,old-sturgeon,pika-hoarder,pistol-shrimp,planarian-splitter,pond-algae,redwood-woodpecker,snapgun-shrimp,swordfish-spearman,talon-archer,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus swarm,family:tide,family:guard,open --anchor beaver-lumberjack,conch-crawler,conger-eel,dolphin-knight,drowned-matriarch,duck-paddler,flashlight-fish,grass-snake,grotto-lobster,kittiwake-flock,kraken-spawnling,lionfish,lions-mane-jelly,moray-ambusher,nurse-shark,pika-hoarder,pistol-shrimp,planarian-splitter,pond-algae,snapgun-shrimp --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13158 games in 176 s.

- The list (32): Beaver Lumberjack, Conch, Conger Eel, Diving Bell Spider, Helmeted Dolphin, The Drowned Matriarch, Duck Paddler, Flashlight Fish, Huntsman Spider, Grass Snake, Great Crested Grebe, European Lobster, Kittiwake, Giant Pacific Octopus, Lionfish, Lion's Mane Jelly, Manatee, Moray Eel, Mudpuppy, Eastern Newt, Nurse Shark, Sturgeon, Pika, Pistol Shrimp, Planarian, Pond Algae, Pileated Woodpecker, Snapgun Shrimp, Swordfish, Red-tailed Hawk, Wolf Spider, Yellow-bellied Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 4-1 skirmish's deck; 4-2 skirmish's deck; 4-3 elite's deck; 4-4 elite's deck; 4-5 miniboss's deck; m2-c1 skirmish's deck; reference starter deck under 4-1's field; reference deck (Map 14) under 4-2's field; expected player deck (expectedPlayerDeck) under 4-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (18 copies at 0 Lumber); tide x16; guard x11 | 87% (83%-91%) | 0.1 | 0: 18, 1: 2 | 4x Conch, 4x Kittiwake, 4x Mudpuppy, 3x Helmeted Dolphin, 3x Flashlight Fish, 2x Moray Eel | 17 |
| 2 | family:guard | swarm (16 copies at 0 Lumber); tide x13; guard x10 | 83% (79%-87%) | 0.2 | 0: 16, 1: 4 | 4x Beaver Lumberjack, 4x Moray Eel, 4x Mudpuppy, 3x Helmeted Dolphin, 3x Kittiwake, 2x Flashlight Fish | 13 |
| 3 | family:tide | swarm (14 copies at 0 Lumber); tide x16; cleave x10 | 82% (78%-87%) | 0.3 | 0: 14, 1: 6 | 4x Beaver Lumberjack, 4x Mudpuppy, 3x Helmeted Dolphin, 3x Flashlight Fish, 3x Grass Snake, 3x Sturgeon | 13 |
| 4 | open | tide x9; cleave x7 | 78% (74%-83%) | 0.45 | 0: 11, 1: 9 | 4x Beaver Lumberjack, 4x Pond Algae, 3x Helmeted Dolphin, 3x Pileated Woodpecker, 3x Swordfish, 3x Yellow-bellied Sea Snake | 0 |

## Per opponent

| Deck | fight:4-1 | fight:4-2 | fight:4-3 | fight:4-4 | fight:4-5 | fight:m2-c1 | ref:starter | ref:road14 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 100% | 96% | 88% | 38% | 100% | 92% | 75% | 96% |
| 2 family:guard | 100% | 100% | 96% | 79% | 38% | 100% | 96% | 54% | 83% |
| 3 family:tide | 100% | 96% | 83% | 100% | 38% | 96% | 92% | 46% | 92% |
| 4 open | 100% | 96% | 92% | 96% | 42% | 96% | 83% | 33% | 67% |
