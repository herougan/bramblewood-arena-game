# Focused decks: Map 56 The Open Blue (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mj --pool badger-berserker,battlement-heron,blue-ringed-octopus,cleaner-wrasse,coral-current-eel,coral-polyp-colony,coral-reef-shark,cuttlefish-illusionist,eagle-owl-quartermaster,electric-ray,giant-clam,glass-octopus,great-barracuda,greenland-shark,hammerhead-shark,humpback-elder,krill-swarm,lionfish,mantis-shrimp,moon-jelly,reef-manta-glider,reef-shark,riptide-eel,salp,sea-turtle-elder,shoal-shark,stoat-cutthroat,swordfish-spearman,whale-shark,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor blue-ringed-octopus,cleaner-wrasse,coral-current-eel,coral-polyp-colony,coral-reef-shark,cuttlefish-illusionist,giant-clam,great-barracuda,hammerhead-shark,humpback-elder,krill-swarm,mantis-shrimp,moon-jelly,reef-manta-glider,reef-shark,riptide-eel,salp,sea-turtle-elder,shoal-shark --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12832 games in 144 s.

- The list (31): Badger, Grey Heron, Blue-ringed Octopus, Cleaner Wrasse, Coral Current Eel, Coral, Coral Reef Shark, Common Cuttlefish, Eagle-Owl, Electric Ray, Giant Clam, Glass Octopus, Great Barracuda, Greenland Shark, Hammerhead Shark, Humpback Whale, Krill, Lionfish, Mantis Shrimp, Moon Jelly, Reef Manta Ray, Reef Shark, Riptide Eel, Salp, Green Sea Turtle, Shoal Shark, Stoat, Swordfish, Whale Shark, Wolf Spider, Yellow-bellied Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 10-A-1 skirmish's deck; 10-A-2 skirmish's deck; 10-A-3 skirmish's deck; 10-A-4 elite's deck; 10-A-5 miniboss's deck; reference starter deck under 10-A-1's field; reference deck (Map 56) under 10-A-2's field; expected player deck (expectedPlayerDeck) under 10-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber); tide x17; swarm x11 | 92% (88%-96%) | 0.25 | 0: 15, 1: 5 | 4x Krill, 4x Moon Jelly, 4x Salp, 3x Coral, 3x Wolf Spider, 2x Giant Clam | 14 |
| 2 | family:tide | tide x20; swarm x8 | 90% (85%-94%) | 0.4 | 0: 12, 1: 8 | 4x Common Cuttlefish, 4x Krill, 4x Moon Jelly, 4x Salp, 3x Great Barracuda, 1x Swordfish | 9 |
| 3 | open | tide x15 | 88% (84%-92%) | 0.8 | 0: 4, 1: 16 | 4x Common Cuttlefish, 4x Giant Clam, 4x Salp, 3x Badger, 3x Great Barracuda, 2x Stoat | 0 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.4); tide x16 | 75% (69%-81%) | 1.4 | 1: 12, 2: 8 | 4x Coral Reef Shark, 4x Common Cuttlefish, 4x Giant Clam, 4x Hammerhead Shark, 3x Badger, 1x Eagle-Owl | 9 |

## Per opponent

| Deck | fight:10-A-1 | fight:10-A-2 | fight:10-A-3 | fight:10-A-4 | fight:10-A-5 | ref:starter | ref:road56 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 swarm | 96% | 83% | 88% | 100% | 88% | 96% | 96% | 88% |
| 2 family:tide | 92% | 92% | 96% | 96% | 88% | 92% | 92% | 71% |
| 3 open | 96% | 79% | 100% | 83% | 83% | 100% | 79% | 83% |
| 4 big | 100% | 63% | 83% | 88% | 58% | 96% | 50% | 63% |
