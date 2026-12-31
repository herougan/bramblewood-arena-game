# Focused decks: Map 15 Coral Current (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m7 --pool blue-ringed-octopus,clownfish-scout,conch-crawler,cone-snail,coral-current-eel,coral-polyp-colony,crown-of-thorns-star,dolphin-knight,giant-clam,grey-seal-bull,horseshoe-crab,ironclaw-fiddler,krill-swarm,leafy-sea-dragon,lionfish,mangrove-manatee,mudpuppy,newt-doctor,redwood-woodpecker,reef-shark,riptide-eel,royal-flush-sea-slug,sea-turtle-elder,swordfish-spearman,talon-archer,tidefolk-harpooner,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor clownfish-scout,conch-crawler,cone-snail,coral-current-eel,coral-polyp-colony,crown-of-thorns-star,dolphin-knight,giant-clam,ironclaw-fiddler,krill-swarm,leafy-sea-dragon,reef-shark,riptide-eel,royal-flush-sea-slug,sea-turtle-elder,tidefolk-harpooner --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13080 games in 176 s.

- The list (28): Blue-ringed Octopus, Clownfish, Conch, Cone Snail, Coral Current Eel, Coral, Crown-of-thorns Star, Helmeted Dolphin, Giant Clam, Grey Seal, Horseshoe Crab, Fiddler Crab, Krill, Leafy Sea Dragon, Lionfish, Manatee, Mudpuppy, Eastern Newt, Pileated Woodpecker, Reef Shark, Riptide Eel, Royal Flush Sea Slug, Green Sea Turtle, Swordfish, Red-tailed Hawk, Tidefolk Harpooner, Wolf Spider, Yellow-bellied Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 10-1 skirmish's deck; 10-2 skirmish's deck; 10-3 skirmish's deck; 10-4 skirmish's deck; 10-5 skirmish's deck; 10-6 elite's deck; 10-7 elite's deck; 10-8 elite's deck; 10-9 boss's deck; reference starter deck under 10-1's field; reference deck (Map 15) under 10-2's field; expected player deck (expectedPlayerDeck) under 10-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (13 copies at 1+ Lumber, average 0.7); tide x14 | 94% (92%-97%) | 0.65 | 0: 7, 1: 13 | 4x Giant Clam, 4x Krill, 4x Leafy Sea Dragon, 3x Coral Current Eel, 3x Helmeted Dolphin, 2x Blue-ringed Octopus | 0 |
| 2 | swarm | swarm (14 copies at 0 Lumber); tide x14; evasion x7 | 90% (87%-93%) | 0.3 | 0: 14, 1: 6 | 4x Clownfish, 4x Krill, 3x Blue-ringed Octopus, 3x Helmeted Dolphin, 3x Leafy Sea Dragon, 3x Royal Flush Sea Slug | 8 |
| 3 | family:tide | swarm (15 copies at 0 Lumber); tide x17; guard x7 | 89% (86%-92%) | 0.25 | 0: 15, 1: 5 | 4x Conch, 4x Krill, 4x Mudpuppy, 3x Blue-ringed Octopus, 3x Helmeted Dolphin, 2x Swordfish | 11 |
| 4 | big | big (9 copies at 1+ Lumber, average 0.5); tide x15; cleave x7 | 88% (84%-91%) | 0.45 | 0: 11, 1: 9 | 4x Cone Snail, 4x Coral, 4x Krill, 4x Lionfish, 3x Helmeted Dolphin, 1x Pileated Woodpecker | 13 |

## Per opponent

| Deck | fight:10-1 | fight:10-2 | fight:10-3 | fight:10-4 | fight:10-5 | fight:10-6 | fight:10-7 | fight:10-8 | fight:10-9 | ref:starter | ref:road15 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 100% | 100% | 100% | 96% | 100% | 96% | 100% | 100% | 96% | 88% | 58% | 100% |
| 2 swarm | 100% | 100% | 100% | 92% | 92% | 88% | 88% | 100% | 88% | 75% | 63% | 96% |
| 3 family:tide | 100% | 100% | 96% | 83% | 96% | 83% | 88% | 100% | 100% | 79% | 46% | 96% |
| 4 big | 96% | 96% | 100% | 75% | 92% | 75% | 92% | 92% | 96% | 100% | 46% | 96% |
