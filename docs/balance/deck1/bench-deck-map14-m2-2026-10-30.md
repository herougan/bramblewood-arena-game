# Focused decks: Map 14 The Sea Grotto (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m2 --pool beaver-lumberjack,conch-crawler,conger-eel,diving-bell-spider,dolphin-knight,drowned-matriarch,duck-paddler,flashlight-fish,fleetfootd,giant-cave-huntsman,grass-snake,great-crested-grebe,grotto-lobster,kittiwake-flock,kraken-spawnling,lamprey,lionfish,lions-mane-jelly,mangrove-manatee,moray-ambusher,mudpuppy,newt-doctor,nurse-shark,pika-hoarder,pistol-shrimp,planarian-splitter,pond-algae,redwood-woodpecker,snapgun-shrimp,swordfish-spearman,talon-archer,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus swarm,family:tide,family:guard,open --anchor beaver-lumberjack,conch-crawler,conger-eel,dolphin-knight,drowned-matriarch,duck-paddler,flashlight-fish,grass-snake,grotto-lobster,kittiwake-flock,kraken-spawnling,lamprey,lionfish,lions-mane-jelly,moray-ambusher,nurse-shark,pika-hoarder,pistol-shrimp,planarian-splitter,pond-algae,snapgun-shrimp --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12780 games in 225 s.

- The list (33): Beaver Lumberjack, Conch, Conger Eel, Diving Bell Spider, Helmeted Dolphin, The Drowned Matriarch, Duck Paddler, Flashlight Fish, Fleetfoot'd, Huntsman Spider, Grass Snake, Great Crested Grebe, European Lobster, Kittiwake, Giant Pacific Octopus, Lamprey, Lionfish, Lion's Mane Jelly, Manatee, Moray Eel, Mudpuppy, Eastern Newt, Nurse Shark, Pika, Pistol Shrimp, Planarian, Pond Algae, Pileated Woodpecker, Snapgun Shrimp, Swordfish, Red-tailed Hawk, Wolf Spider, Yellow-bellied Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 4-1 skirmish's deck; 4-2 skirmish's deck; 4-3 elite's deck; 4-4 elite's deck; 4-5 miniboss's deck; m2-c1 skirmish's deck; reference starter deck under 4-1's field; reference deck (Map 14) under 4-2's field; expected player deck (expectedPlayerDeck) under 4-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:guard | swarm (16 copies at 0 Lumber); tide x18; guard x8 | 86% (82%-89%) | 0.2 | 0: 16, 1: 4 | 4x The Drowned Matriarch, 4x Flashlight Fish, 4x Fleetfoot'd, 3x Helmeted Dolphin, 3x Mudpuppy, 2x Kittiwake | 13 |
| 2 | swarm | swarm (16 copies at 0 Lumber); tide x14; cleave x7 | 85% (81%-89%) | 0.2 | 0: 16, 1: 4 | 4x Beaver Lumberjack, 4x The Drowned Matriarch, 4x Flashlight Fish, 3x Helmeted Dolphin, 3x Fleetfoot'd, 2x Snapgun Shrimp | 10 |
| 3 | family:tide | swarm (16 copies at 0 Lumber); tide x20; guard x7 | 83% (80%-87%) | 0.2 | 0: 16, 1: 4 | 4x Fleetfoot'd, 4x Grass Snake, 4x Mudpuppy, 3x Conch, 3x Helmeted Dolphin, 2x Flashlight Fish | 13 |
| 4 | open | swarm (14 copies at 0 Lumber); tide x13; cleave x7 | 79% (75%-83%) | 0.3 | 0: 14, 1: 6 | 4x Beaver Lumberjack, 4x Fleetfoot'd, 3x Helmeted Dolphin, 3x Great Crested Grebe, 3x Manatee, 3x Pond Algae | 0 |

## Per opponent

| Deck | fight:4-1 | fight:4-2 | fight:4-3 | fight:4-4 | fight:4-5 | fight:m2-c1 | ref:starter | ref:road14 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 family:guard | 100% | 100% | 100% | 96% | 58% | 96% | 83% | 38% | 100% |
| 2 swarm | 100% | 96% | 100% | 92% | 50% | 100% | 88% | 42% | 100% |
| 3 family:tide | 100% | 100% | 96% | 92% | 46% | 96% | 92% | 29% | 100% |
| 4 open | 100% | 96% | 96% | 79% | 33% | 100% | 92% | 25% | 92% |
