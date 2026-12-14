# Focused decks: Map 15 Coral Current (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m7 --pool clownfish-scout,conch-crawler,cone-snail,coral-current-eel,coral-polyp-colony,crown-of-thorns-star,dolphin-knight,giant-cave-huntsman,giant-clam,grey-seal-bull,horseshoe-crab,ironclaw-fiddler,krill-swarm,leafy-sea-dragon,lionfish,mangrove-manatee,mudpuppy,newt-doctor,redwood-woodpecker,reef-shark,riptide-eel,royal-flush-sea-slug,sea-turtle-elder,swordfish-spearman,talon-archer,tidefolk-harpooner,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor clownfish-scout,conch-crawler,cone-snail,coral-current-eel,coral-polyp-colony,crown-of-thorns-star,dolphin-knight,giant-clam,ironclaw-fiddler,krill-swarm,leafy-sea-dragon,reef-shark,riptide-eel,royal-flush-sea-slug,sea-turtle-elder,tidefolk-harpooner --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13488 games in 157 s.

- The list (28): Clownfish, Conch, Cone Snail, Coral Current Eel, Coral, Crown-of-thorns Star, Helmeted Dolphin, Huntsman Spider, Giant Clam, Grey Seal, Horseshoe Crab, Fiddler Crab, Krill, Leafy Sea Dragon, Lionfish, Manatee, Mudpuppy, Eastern Newt, Pileated Woodpecker, Reef Shark, Riptide Eel, Royal Flush Sea Slug, Green Sea Turtle, Swordfish, Red-tailed Hawk, Tidefolk Harpooner, Wolf Spider, Yellow-bellied Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 10-1 skirmish's deck; 10-2 skirmish's deck; 10-3 skirmish's deck; 10-4 skirmish's deck; 10-5 skirmish's deck; 10-6 elite's deck; 10-7 elite's deck; 10-8 elite's deck; 10-9 boss's deck; reference starter deck under 10-1's field; reference deck (Map 15) under 10-2's field; expected player deck (expectedPlayerDeck) under 10-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); tide x20; guard x6 | 89% (87%-92%) | 0.3 | 0: 14, 1: 6 | 4x Clownfish, 4x Krill, 3x Helmeted Dolphin, 3x Lionfish, 3x Mudpuppy, 3x Tidefolk Harpooner | 10 |
| 2 | open | tide x16; guard x10 | 89% (87%-92%) | 0.35 | 0: 13, 1: 7 | 4x Cone Snail, 4x Krill, 4x Mudpuppy, 3x Helmeted Dolphin, 3x Manatee, 2x Conch | 0 |
| 3 | big | big (13 copies at 1+ Lumber, average 0.7); tide x14 | 87% (84%-90%) | 0.65 | 0: 7, 1: 13 | 4x Krill, 4x Leafy Sea Dragon, 4x Lionfish, 3x Helmeted Dolphin, 3x Swordfish, 2x Red-tailed Hawk | 13 |
| 4 | family:tide | big (9 copies at 1+ Lumber, average 0.5); tide x14; swarm x7 | 85% (82%-89%) | 0.45 | 0: 11, 1: 9 | 4x Clownfish, 4x Krill, 3x Cone Snail, 3x Coral, 3x Grey Seal, 3x Wolf Spider | 13 |

## Per opponent

| Deck | fight:10-1 | fight:10-2 | fight:10-3 | fight:10-4 | fight:10-5 | fight:10-6 | fight:10-7 | fight:10-8 | fight:10-9 | ref:starter | ref:road15 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 100% | 92% | 96% | 96% | 100% | 96% | 100% | 96% | 83% | 13% | 100% |
| 2 open | 100% | 100% | 100% | 100% | 83% | 100% | 83% | 92% | 100% | 88% | 25% | 100% |
| 3 big | 96% | 96% | 83% | 96% | 92% | 96% | 92% | 92% | 96% | 79% | 33% | 96% |
| 4 family:tide | 100% | 88% | 83% | 92% | 96% | 92% | 96% | 96% | 96% | 75% | 21% | 92% |
