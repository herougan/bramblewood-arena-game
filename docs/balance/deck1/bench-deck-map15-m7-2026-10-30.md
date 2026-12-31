# Focused decks: Map 15 Coral Current (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m7 --pool blue-ringed-octopus,clownfish-scout,collector-urchin,conch-crawler,cone-snail,coral-current-eel,coral-polyp-colony,crown-of-thorns-star,dolphin-knight,giant-clam,grey-seal-bull,horseshoe-crab,ironclaw-fiddler,krill-swarm,leafy-sea-dragon,lionfish,mudpuppy,newt-doctor,pincushion-urchin,redwood-woodpecker,reef-shark,riptide-eel,royal-flush-sea-slug,sea-turtle-elder,swordfish-spearman,talon-archer,tidefolk-harpooner,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor clownfish-scout,collector-urchin,conch-crawler,cone-snail,coral-current-eel,coral-polyp-colony,crown-of-thorns-star,dolphin-knight,giant-clam,ironclaw-fiddler,krill-swarm,leafy-sea-dragon,reef-shark,riptide-eel,royal-flush-sea-slug,sea-turtle-elder,tidefolk-harpooner --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13632 games in 195 s.

- The list (29): Blue-ringed Octopus, Clownfish, Collector Urchin, Conch, Cone Snail, Coral Current Eel, Coral, Crown-of-thorns Star, Helmeted Dolphin, Giant Clam, Grey Seal, Horseshoe Crab, Fiddler Crab, Krill, Leafy Sea Dragon, Lionfish, Mudpuppy, Eastern Newt, Pincushion Urchin, Pileated Woodpecker, Reef Shark, Riptide Eel, Royal Flush Sea Slug, Green Sea Turtle, Swordfish, Red-tailed Hawk, Tidefolk Harpooner, Wolf Spider, Yellow-bellied Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 10-1 skirmish's deck; 10-2 skirmish's deck; 10-3 skirmish's deck; 10-4 skirmish's deck; 10-5 skirmish's deck; 10-6 elite's deck; 10-7 elite's deck; 10-8 elite's deck; 10-9 boss's deck; reference starter deck under 10-1's field; reference deck (Map 15) under 10-2's field; expected player deck (expectedPlayerDeck) under 10-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); tide x17; cleave x6 | 93% (90%-95%) | 0.3 | 0: 14, 1: 6 | 4x Krill, 4x Pincushion Urchin, 3x Helmeted Dolphin, 3x Eastern Newt, 3x Swordfish, 3x Tidefolk Harpooner | 13 |
| 2 | big | big (9 copies at 1+ Lumber, average 0.5); tide x18; armor x8 | 91% (88%-94%) | 0.45 | 0: 11, 1: 9 | 4x Collector Urchin, 4x Giant Clam, 4x Krill, 3x Royal Flush Sea Slug, 3x Yellow-bellied Sea Snake, 2x Leafy Sea Dragon | 12 |
| 3 | family:tide | big (9 copies at 1+ Lumber, average 0.5); tide x16; armor x10 | 91% (88%-94%) | 0.45 | 0: 11, 1: 9 | 4x Collector Urchin, 4x Horseshoe Crab, 4x Krill, 3x Helmeted Dolphin, 3x Swordfish, 2x Giant Clam | 9 |
| 4 | open | swarm (15 copies at 0 Lumber); tide x15; armor x8 | 89% (86%-92%) | 0.25 | 0: 15, 1: 5 | 4x Collector Urchin, 4x Conch, 4x Cone Snail, 4x Krill, 3x Helmeted Dolphin, 1x Red-tailed Hawk | 0 |

## Per opponent

| Deck | fight:10-1 | fight:10-2 | fight:10-3 | fight:10-4 | fight:10-5 | fight:10-6 | fight:10-7 | fight:10-8 | fight:10-9 | ref:starter | ref:road15 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 100% | 100% | 96% | 100% | 88% | 96% | 100% | 92% | 83% | 58% | 100% |
| 2 big | 100% | 88% | 96% | 96% | 100% | 92% | 88% | 100% | 96% | 92% | 42% | 100% |
| 3 family:tide | 100% | 100% | 100% | 88% | 92% | 92% | 96% | 100% | 88% | 79% | 54% | 100% |
| 4 open | 96% | 96% | 96% | 83% | 100% | 83% | 88% | 100% | 96% | 88% | 46% | 100% |
