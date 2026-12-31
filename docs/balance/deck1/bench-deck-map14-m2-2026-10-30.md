# Focused decks: Map 14 The Sea Grotto (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m2 --pool alligator-gar,beaver-lumberjack,blue-ringed-octopus,conch-crawler,conger-eel,diving-bell-spider,dolphin-knight,drowned-matriarch,duck-paddler,flashlight-fish,giant-cave-huntsman,great-crested-grebe,grotto-lobster,kittiwake-flock,kraken-spawnling,lamprey,lionfish,lions-mane-jelly,mangrove-manatee,moray-ambusher,mudpuppy,newt-doctor,nurse-shark,pika-hoarder,pistol-shrimp,planarian-splitter,pond-algae,redwood-woodpecker,snapgun-shrimp,swordfish-spearman,talon-archer,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus swarm,family:tide,family:guard,open --anchor beaver-lumberjack,blue-ringed-octopus,conch-crawler,conger-eel,dolphin-knight,drowned-matriarch,duck-paddler,flashlight-fish,grotto-lobster,kittiwake-flock,kraken-spawnling,lamprey,lionfish,lions-mane-jelly,moray-ambusher,nurse-shark,pika-hoarder,pistol-shrimp,planarian-splitter,pond-algae,snapgun-shrimp --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12852 games in 242 s.

- The list (33): Alligator Gar, Beaver Lumberjack, Blue-ringed Octopus, Conch, Conger Eel, Diving Bell Spider, Helmeted Dolphin, The Drowned Matriarch, Duck Paddler, Flashlight Fish, Huntsman Spider, Great Crested Grebe, European Lobster, Kittiwake, Giant Pacific Octopus, Lamprey, Lionfish, Lion's Mane Jelly, Manatee, Moray Eel, Mudpuppy, Eastern Newt, Nurse Shark, Pika, Pistol Shrimp, Planarian, Pond Algae, Pileated Woodpecker, Snapgun Shrimp, Swordfish, Red-tailed Hawk, Wolf Spider, Yellow-bellied Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 4-1 skirmish's deck; 4-2 skirmish's deck; 4-3 elite's deck; 4-4 elite's deck; 4-5 miniboss's deck; m2-c1 skirmish's deck; reference starter deck under 4-1's field; reference deck (Map 14) under 4-2's field; expected player deck (expectedPlayerDeck) under 4-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); tide x6 | 96% (93%-98%) | 0.3 | 0: 14, 1: 6 | 4x Eastern Newt, 4x Pika, 3x Blue-ringed Octopus, 3x Helmeted Dolphin, 3x Flashlight Fish, 3x Planarian | 15 |
| 2 | family:guard | tide x13; guard x9 | 94% (90%-97%) | 0.45 | 0: 11, 1: 9 | 4x Flashlight Fish, 4x Lion's Mane Jelly, 4x Mudpuppy, 3x Helmeted Dolphin, 3x Wolf Spider, 2x Manatee | 10 |
| 3 | open | swarm (14 copies at 0 Lumber); tide x8 | 93% (89%-96%) | 0.3 | 0: 14, 1: 6 | 4x Conch, 4x Duck Paddler, 4x Flashlight Fish, 4x Lion's Mane Jelly, 2x Eastern Newt, 2x Wolf Spider | 0 |
| 4 | family:tide | swarm (14 copies at 0 Lumber); tide x17; guard x7 | 89% (86%-93%) | 0.3 | 0: 14, 1: 6 | 4x Flashlight Fish, 4x Mudpuppy, 3x Conch, 3x Helmeted Dolphin, 3x The Drowned Matriarch, 3x Huntsman Spider | 13 |

## Per opponent

| Deck | fight:4-1 | fight:4-2 | fight:4-3 | fight:4-4 | fight:4-5 | fight:m2-c1 | ref:starter | ref:road14 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 92% | 100% | 100% | 88% | 100% | 100% | 83% | 100% |
| 2 family:guard | 100% | 92% | 100% | 96% | 92% | 100% | 92% | 71% | 100% |
| 3 open | 100% | 96% | 96% | 100% | 71% | 100% | 100% | 71% | 100% |
| 4 family:tide | 100% | 96% | 100% | 83% | 71% | 100% | 83% | 71% | 100% |
