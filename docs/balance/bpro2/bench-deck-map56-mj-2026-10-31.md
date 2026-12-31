# Focused decks: Map 56 The Open Blue (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mj --pool blue-ringed-octopus,cleaner-wrasse,coral-current-eel,coral-polyp-colony,coral-reef-shark,cuttlefish-illusionist,giant-clam,great-barracuda,hammerhead-shark,humpback-elder,krill-swarm,mantis-shrimp,moon-jelly,reef-manta-glider,reef-shark,riptide-eel,salp,sea-turtle-elder,shoal-shark --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:tide,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6928 games in 73 s.

- The list (19): Blue-ringed Octopus, Cleaner Wrasse, Coral Current Eel, Coral, Coral Reef Shark, Common Cuttlefish, Giant Clam, Great Barracuda, Hammerhead Shark, Humpback Whale, Krill, Mantis Shrimp, Moon Jelly, Reef Manta Ray, Reef Shark, Riptide Eel, Salp, Green Sea Turtle, Shoal Shark.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 10-A-1 skirmish's deck; 10-A-2 skirmish's deck; 10-A-3 skirmish's deck; 10-A-4 elite's deck; 10-A-5 miniboss's deck; reference starter deck under 10-A-1's field; reference deck (Map 56) under 10-A-2's field; expected player deck (expectedPlayerDeck) under 10-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:tide | tide x18; swarm x8 | 93% (89%-96%) | 0.4 | 0: 12, 1: 8 | 4x Krill, 4x Moon Jelly, 4x Salp, 3x Coral Current Eel, 3x Great Barracuda, 2x Cleaner Wrasse | 13 |
| 2 | swarm | swarm (16 copies at 0 Lumber); tide x18; swarm x8 | 88% (83%-92%) | 0.3 | 0: 16, 1: 2, 2: 2 | 4x Coral, 4x Krill, 4x Moon Jelly, 4x Salp, 2x Cleaner Wrasse, 2x Reef Manta Ray | 13 |
| 3 | big | big (8 copies at 2+ Lumber, average 0.9); tide x20 | 79% (74%-85%) | 0.95 | 0: 9, 1: 3, 2: 8 | 4x Coral Reef Shark, 4x Krill, 4x Moon Jelly, 4x Reef Manta Ray, 3x Great Barracuda, 1x Coral | 16 |
| 4 | open | tide x17 | 78% (73%-84%) | 0.8 | 0: 7, 1: 10, 2: 3 | 4x Giant Clam, 4x Salp, 3x Blue-ringed Octopus, 3x Coral, 3x Great Barracuda, 3x Hammerhead Shark | 0 |

## Per opponent

| Deck | fight:10-A-1 | fight:10-A-2 | fight:10-A-3 | fight:10-A-4 | fight:10-A-5 | ref:starter | ref:road56 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 family:tide | 88% | 96% | 92% | 100% | 96% | 100% | 92% | 79% |
| 2 swarm | 79% | 83% | 92% | 96% | 88% | 96% | 83% | 83% |
| 3 big | 79% | 83% | 83% | 79% | 71% | 92% | 79% | 67% |
| 4 open | 79% | 75% | 79% | 100% | 63% | 92% | 71% | 67% |
