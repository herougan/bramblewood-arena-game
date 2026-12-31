# Focused decks: Map 15 Coral Current (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m7 --pool clownfish-scout,conch-crawler,cone-snail,coral-current-eel,coral-polyp-colony,crown-of-thorns-star,dolphin-knight,giant-clam,ironclaw-fiddler,krill-swarm,leafy-sea-dragon,reef-shark,riptide-eel,royal-flush-sea-slug,sea-turtle-elder,tidefolk-harpooner --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:tide,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7752 games in 113 s.

- The list (16): Clownfish, Conch, Cone Snail, Coral Current Eel, Coral, Crown-of-thorns Star, Helmeted Dolphin, Giant Clam, Fiddler Crab, Krill, Leafy Sea Dragon, Reef Shark, Riptide Eel, Royal Flush Sea Slug, Green Sea Turtle, Tidefolk Harpooner.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 10-1 skirmish's deck; 10-2 skirmish's deck; 10-3 skirmish's deck; 10-4 skirmish's deck; 10-5 skirmish's deck; 10-6 elite's deck; 10-7 elite's deck; 10-8 elite's deck; 10-9 boss's deck; reference starter deck under 10-1's field; reference deck (Map 15) under 10-2's field; expected player deck (expectedPlayerDeck) under 10-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:tide | big (10 copies at 1+ Lumber, average 0.5); tide x16; armor x7 | 92% (89%-94%) | 0.5 | 0: 10, 1: 10 | 4x Cone Snail, 4x Giant Clam, 4x Krill, 3x Conch, 3x Helmeted Dolphin, 2x Coral Current Eel | 8 |
| 2 | swarm | swarm (14 copies at 0 Lumber); tide x16; evasion x8 | 88% (84%-91%) | 0.3 | 0: 14, 1: 6 | 4x Clownfish, 4x Krill, 4x Leafy Sea Dragon, 3x Conch, 3x Helmeted Dolphin, 2x Coral Current Eel | 10 |
| 3 | open | big (9 copies at 1+ Lumber, average 0.5); tide x20; cleave x7 | 85% (82%-89%) | 0.45 | 0: 11, 1: 9 | 4x Conch, 4x Krill, 4x Tidefolk Harpooner, 3x Helmeted Dolphin, 3x Riptide Eel, 2x Giant Clam | 0 |
| 4 | big | big (8 copies at 1+ Lumber, average 0.4); tide x20 | 82% (79%-86%) | 0.4 | 0: 12, 1: 8 | 4x Clownfish, 4x Crown-of-thorns Star, 4x Giant Clam, 3x Helmeted Dolphin, 3x Royal Flush Sea Slug, 2x Krill | 13 |

## Per opponent

| Deck | fight:10-1 | fight:10-2 | fight:10-3 | fight:10-4 | fight:10-5 | fight:10-6 | fight:10-7 | fight:10-8 | fight:10-9 | ref:starter | ref:road15 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:tide | 100% | 100% | 100% | 92% | 100% | 92% | 88% | 100% | 92% | 100% | 38% | 100% |
| 2 swarm | 96% | 88% | 100% | 88% | 100% | 83% | 88% | 96% | 88% | 75% | 50% | 100% |
| 3 open | 83% | 100% | 100% | 79% | 100% | 83% | 96% | 100% | 83% | 75% | 29% | 96% |
| 4 big | 96% | 88% | 100% | 83% | 100% | 75% | 54% | 96% | 88% | 88% | 21% | 100% |
