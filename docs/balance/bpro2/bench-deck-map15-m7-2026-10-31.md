# Focused decks: Map 15 Coral Current (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m7 --pool clownfish-scout,conch-crawler,cone-snail,coral-current-eel,coral-polyp-colony,crown-of-thorns-star,dolphin-knight,giant-clam,ironclaw-fiddler,krill-swarm,leafy-sea-dragon,moon-jelly,reef-shark,riptide-eel,royal-flush-sea-slug,sea-turtle-elder,tidefolk-harpooner --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:tide,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7848 games in 77 s.

- The list (17): Clownfish, Conch, Cone Snail, Coral Current Eel, Coral, Crown-of-thorns Star, Helmeted Dolphin, Giant Clam, Fiddler Crab, Krill, Leafy Sea Dragon, Moon Jelly, Reef Shark, Riptide Eel, Royal Flush Sea Slug, Green Sea Turtle, Tidefolk Harpooner.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 10-1 skirmish's deck; 10-2 skirmish's deck; 10-3 skirmish's deck; 10-4 skirmish's deck; 10-5 skirmish's deck; 10-6 elite's deck; 10-7 elite's deck; 10-8 elite's deck; 10-9 boss's deck; reference starter deck under 10-1's field; reference deck (Map 15) under 10-2's field; expected player deck (expectedPlayerDeck) under 10-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:tide | swarm (17 copies at 0 Lumber); tide x17; cleave x6 | 96% (94%-98%) | 0.15 | 0: 17, 1: 3 | 4x Conch, 4x Krill, 3x Clownfish, 3x Cone Snail, 3x Helmeted Dolphin, 3x Moon Jelly | 12 |
| 2 | open | big (11 copies at 1+ Lumber, average 0.6); tide x16 | 94% (91%-96%) | 0.55 | 0: 9, 1: 11 | 4x Cone Snail, 4x Coral, 4x Giant Clam, 4x Krill, 3x Coral Current Eel, 1x Clownfish | 0 |
| 3 | big | big (8 copies at 1+ Lumber, average 0.4); tide x20; cleave x7 | 93% (91%-96%) | 0.4 | 0: 12, 1: 8 | 4x Giant Clam, 4x Krill, 4x Tidefolk Harpooner, 3x Clownfish, 3x Helmeted Dolphin, 2x Moon Jelly | 11 |
| 4 | swarm | swarm (17 copies at 0 Lumber); tide x20 | 92% (89%-95%) | 0.15 | 0: 17, 1: 3 | 4x Coral, 4x Krill, 3x Clownfish, 3x Coral Current Eel, 3x Helmeted Dolphin, 3x Royal Flush Sea Slug | 8 |

## Per opponent

| Deck | fight:10-1 | fight:10-2 | fight:10-3 | fight:10-4 | fight:10-5 | fight:10-6 | fight:10-7 | fight:10-8 | fight:10-9 | ref:starter | ref:road15 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:tide | 100% | 100% | 100% | 96% | 96% | 100% | 79% | 100% | 100% | 100% | 79% | 100% |
| 2 open | 92% | 100% | 100% | 100% | 92% | 92% | 100% | 100% | 88% | 75% | 88% | 100% |
| 3 big | 96% | 100% | 100% | 96% | 100% | 100% | 92% | 92% | 92% | 75% | 83% | 96% |
| 4 swarm | 96% | 100% | 100% | 100% | 96% | 100% | 58% | 100% | 83% | 71% | 96% | 100% |
