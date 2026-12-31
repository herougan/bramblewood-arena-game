# Focused decks: Map 14 The Sea Grotto (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m2 --pool alligator-gar,beaver-lumberjack,blue-ringed-octopus,conch-crawler,conger-eel,diving-bell-spider,dolphin-knight,drowned-matriarch,duck-paddler,flashlight-fish,giant-cave-huntsman,great-crested-grebe,grotto-lobster,kittiwake-flock,kraken-spawnling,lamprey,lionfish,lions-mane-jelly,mangrove-manatee,moray-ambusher,mudpuppy,newt-doctor,nurse-shark,pika-hoarder,pistol-shrimp,planarian-splitter,pond-algae,redwood-woodpecker,snapgun-shrimp,swordfish-spearman,talon-archer,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus swarm,family:tide,family:guard,open --anchor beaver-lumberjack,blue-ringed-octopus,conch-crawler,conger-eel,dolphin-knight,drowned-matriarch,duck-paddler,flashlight-fish,grotto-lobster,kittiwake-flock,kraken-spawnling,lamprey,lionfish,lions-mane-jelly,moray-ambusher,nurse-shark,pika-hoarder,pistol-shrimp,planarian-splitter,pond-algae,snapgun-shrimp --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12852 games in 184 s.

- The list (33): Alligator Gar, Beaver Lumberjack, Blue-ringed Octopus, Conch, Conger Eel, Diving Bell Spider, Helmeted Dolphin, The Drowned Matriarch, Duck Paddler, Flashlight Fish, Huntsman Spider, Great Crested Grebe, European Lobster, Kittiwake, Giant Pacific Octopus, Lamprey, Lionfish, Lion's Mane Jelly, Manatee, Moray Eel, Mudpuppy, Eastern Newt, Nurse Shark, Pika, Pistol Shrimp, Planarian, Pond Algae, Pileated Woodpecker, Snapgun Shrimp, Swordfish, Red-tailed Hawk, Wolf Spider, Yellow-bellied Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 4-1 skirmish's deck; 4-2 skirmish's deck; 4-3 elite's deck; 4-4 elite's deck; 4-5 miniboss's deck; m2-c1 skirmish's deck; reference starter deck under 4-1's field; reference deck (Map 14) under 4-2's field; expected player deck (expectedPlayerDeck) under 4-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber); guard x7; swarm x7 | 93% (90%-96%) | 0.25 | 0: 15, 1: 5 | 4x Flashlight Fish, 4x Kittiwake, 4x Eastern Newt, 3x Helmeted Dolphin, 3x Wolf Spider, 2x Lion's Mane Jelly | 14 |
| 2 | family:guard | swarm (14 copies at 0 Lumber); tide x16; guard x10 | 93% (89%-96%) | 0.3 | 0: 14, 1: 6 | 4x Beaver Lumberjack, 4x Mudpuppy, 3x Conger Eel, 3x Helmeted Dolphin, 3x Flashlight Fish, 3x Manatee | 14 |
| 3 | family:tide | swarm (14 copies at 0 Lumber); tide x14; guard x10 | 92% (88%-95%) | 0.3 | 0: 14, 1: 6 | 4x Flashlight Fish, 4x Mudpuppy, 3x Helmeted Dolphin, 3x Kittiwake, 3x Lion's Mane Jelly, 3x Nurse Shark | 11 |
| 4 | open | tide x13 | 90% (86%-94%) | 0.5 | 0: 10, 1: 10 | 4x The Drowned Matriarch, 4x Pond Algae, 3x Blue-ringed Octopus, 3x Helmeted Dolphin, 3x Flashlight Fish, 3x Nurse Shark | 0 |

## Per opponent

| Deck | fight:4-1 | fight:4-2 | fight:4-3 | fight:4-4 | fight:4-5 | fight:m2-c1 | ref:starter | ref:road14 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 92% | 100% | 100% | 88% | 96% | 88% | 75% | 100% |
| 2 family:guard | 100% | 92% | 100% | 96% | 75% | 100% | 92% | 79% | 100% |
| 3 family:tide | 100% | 92% | 100% | 88% | 79% | 100% | 92% | 75% | 100% |
| 4 open | 96% | 92% | 100% | 96% | 75% | 100% | 83% | 79% | 88% |
