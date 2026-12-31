# Focused decks: Map 56 The Open Blue (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mj --pool blue-ringed-octopus,cleaner-wrasse,coral-current-eel,coral-polyp-colony,coral-reef-shark,cuttlefish-illusionist,giant-clam,great-barracuda,hammerhead-shark,humpback-elder,krill-swarm,mantis-shrimp,moon-jelly,reef-manta-glider,reef-shark,riptide-eel,salp,sea-turtle-elder,shoal-shark --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:tide,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7136 games in 93 s.

- The list (19): Blue-ringed Octopus, Cleaner Wrasse, Coral Current Eel, Coral, Coral Reef Shark, Common Cuttlefish, Giant Clam, Great Barracuda, Hammerhead Shark, Humpback Whale, Krill, Mantis Shrimp, Moon Jelly, Reef Manta Ray, Reef Shark, Riptide Eel, Salp, Green Sea Turtle, Shoal Shark.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 10-A-1 skirmish's deck; 10-A-2 skirmish's deck; 10-A-3 skirmish's deck; 10-A-4 elite's deck; 10-A-5 miniboss's deck; reference starter deck under 10-A-1's field; reference deck (Map 56) under 10-A-2's field; expected player deck (expectedPlayerDeck) under 10-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | tide x17; swarm x8 | 94% (91%-97%) | 0.5 | 0: 10, 1: 10 | 4x Giant Clam, 4x Krill, 4x Salp, 3x Blue-ringed Octopus, 3x Coral Current Eel, 2x Moon Jelly | 0 |
| 2 | swarm | swarm (16 copies at 0 Lumber); tide x16; swarm x8 | 93% (90%-97%) | 0.2 | 0: 16, 1: 4 | 4x Cleaner Wrasse, 4x Coral, 4x Krill, 4x Moon Jelly, 4x Salp | 10 |
| 3 | family:tide | tide x17 | 85% (81%-90%) | 0.75 | 0: 8, 1: 9, 2: 3 | 4x Common Cuttlefish, 4x Krill, 4x Moon Jelly, 3x Great Barracuda, 3x Mantis Shrimp, 2x Giant Clam | 12 |
| 4 | big | big (8 copies at 2+ Lumber, average 0.9); tide x20 | 85% (80%-90%) | 0.95 | 0: 9, 1: 3, 2: 8 | 4x Coral Reef Shark, 4x Krill, 4x Moon Jelly, 4x Reef Manta Ray, 3x Great Barracuda, 1x Coral | 14 |

## Per opponent

| Deck | fight:10-A-1 | fight:10-A-2 | fight:10-A-3 | fight:10-A-4 | fight:10-A-5 | ref:starter | ref:road56 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 open | 100% | 83% | 100% | 96% | 100% | 96% | 88% | 92% |
| 2 swarm | 100% | 88% | 96% | 100% | 100% | 100% | 79% | 83% |
| 3 family:tide | 79% | 79% | 92% | 96% | 92% | 100% | 92% | 54% |
| 4 big | 83% | 83% | 79% | 88% | 100% | 100% | 79% | 67% |
