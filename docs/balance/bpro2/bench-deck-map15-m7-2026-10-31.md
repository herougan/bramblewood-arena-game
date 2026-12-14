# Focused decks: Map 15 Coral Current (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m7 --pool clownfish-scout,conch-crawler,cone-snail,coral-current-eel,coral-polyp-colony,crown-of-thorns-star,dolphin-knight,giant-clam,ironclaw-fiddler,krill-swarm,leafy-sea-dragon,reef-shark,riptide-eel,royal-flush-sea-slug,sea-turtle-elder,tidefolk-harpooner --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:tide,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7632 games in 86 s.

- The list (16): Clownfish, Conch, Cone Snail, Coral Current Eel, Coral, Crown-of-thorns Star, Helmeted Dolphin, Giant Clam, Fiddler Crab, Krill, Leafy Sea Dragon, Reef Shark, Riptide Eel, Royal Flush Sea Slug, Green Sea Turtle, Tidefolk Harpooner.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 10-1 skirmish's deck; 10-2 skirmish's deck; 10-3 skirmish's deck; 10-4 skirmish's deck; 10-5 skirmish's deck; 10-6 elite's deck; 10-7 elite's deck; 10-8 elite's deck; 10-9 boss's deck; reference starter deck under 10-1's field; reference deck (Map 15) under 10-2's field; expected player deck (expectedPlayerDeck) under 10-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (8 copies at 1+ Lumber, average 0.4); tide x16; armor x8 | 91% (88%-94%) | 0.4 | 0: 12, 1: 8 | 4x Conch, 4x Cone Snail, 4x Giant Clam, 3x Clownfish, 3x Helmeted Dolphin, 2x Krill | 6 |
| 2 | swarm | swarm (14 copies at 0 Lumber); tide x18; ranged x6 | 86% (83%-90%) | 0.3 | 0: 14, 1: 6 | 4x Conch, 4x Crown-of-thorns Star, 4x Krill, 3x Clownfish, 3x Helmeted Dolphin, 2x Cone Snail | 8 |
| 3 | family:tide | swarm (16 copies at 0 Lumber); tide x20; cleave x7 | 84% (80%-87%) | 0.2 | 0: 16, 1: 4 | 4x Clownfish, 4x Conch, 4x Krill, 4x Tidefolk Harpooner, 3x Helmeted Dolphin, 1x Coral | 12 |
| 4 | open | big (12 copies at 1+ Lumber, average 0.6); tide x16; ranged x8 | 81% (78%-85%) | 0.6 | 0: 8, 1: 12 | 4x Clownfish, 4x Cone Snail, 4x Crown-of-thorns Star, 4x Giant Clam, 3x Helmeted Dolphin, 1x Coral | 0 |

## Per opponent

| Deck | fight:10-1 | fight:10-2 | fight:10-3 | fight:10-4 | fight:10-5 | fight:10-6 | fight:10-7 | fight:10-8 | fight:10-9 | ref:starter | ref:road15 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 100% | 92% | 88% | 96% | 96% | 100% | 92% | 100% | 96% | 83% | 58% | 92% |
| 2 swarm | 100% | 75% | 79% | 96% | 96% | 100% | 83% | 100% | 100% | 79% | 29% | 100% |
| 3 family:tide | 100% | 100% | 79% | 96% | 92% | 100% | 75% | 100% | 92% | 58% | 17% | 96% |
| 4 open | 96% | 79% | 63% | 100% | 92% | 100% | 79% | 100% | 83% | 67% | 21% | 96% |
