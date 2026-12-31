# Focused decks: Map 3 Clovermead (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mq --pool acorn-chipmunk,bee-forager,bramble-sprout,buck-brawler,burrow-rabbit,chipmunk-cavalry,chipmunk-forager,conch-crawler,cottontail,courier-pigeon,cricket-drummer,driftwood-crab,duck-paddler,field-vole,harvest-mouse,jay-pilferer,land-tiller,lucky-hopper,old-shell,puddle-skimmer,red-backed-salamander,river-carp,rodent-king,skylark,springtail-hopper,terrier-pup --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:guard,open --anchor buck-brawler,chipmunk-cavalry,cottontail,courier-pigeon,jay-pilferer,land-tiller,lucky-hopper,old-shell,puddle-skimmer,red-backed-salamander,rodent-king,skylark,springtail-hopper,terrier-pup --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13024 games in 238 s.

- The list (26): Acorn Chipmunk, Bee Forager, Bramble Sprout, Buck Brawler, Burrow Rabbit, Chipmunk Cavalry, Chipmunk, Conch, Cottontail, Courier Pigeon, Field Cricket, Driftwood Crab, Duck Paddler, Field Vole, Harvest Mouse, Eurasian Jay, Land Tiller, Lucky Hopper, The Old Shell, Pond Skater, Red-backed Salamander, Common Carp, Rodent King, Skylark, Springtail, Terrier Pup.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 1-A-1 skirmish's deck; 1-A-2 skirmish's deck; 1-A-3 skirmish's deck; 1-A-4 skirmish's deck; 1-A-5 elite's deck; reference starter deck under 1-A-1's field; reference deck (Map 3) under 1-A-2's field; expected player deck (expectedPlayerDeck) under 1-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (11 copies at 1+ Lumber, average 0.6); armor x7 | 92% (88%-95%) | 0.55 | 0: 9, 1: 11 | 4x Field Vole, 4x Eurasian Jay, 4x The Old Shell, 4x Pond Skater, 3x Driftwood Crab, 1x Cottontail | 7 |
| 2 | swarm | swarm (15 copies at 0 Lumber) | 88% (84%-92%) | 0.25 | 0: 15, 1: 5 | 4x Field Vole, 4x Land Tiller, 4x The Old Shell, 4x Pond Skater, 3x Burrow Rabbit, 1x Lucky Hopper | 10 |
| 3 | open | big (8 copies at 1+ Lumber, average 0.4); economy (4 resource makers); armor x8 | 86% (82%-91%) | 0.4 | 0: 12, 1: 8 | 4x Driftwood Crab, 4x The Old Shell, 4x Pond Skater, 3x Acorn Chipmunk, 3x Courier Pigeon, 2x Field Vole | 0 |
| 4 | family:guard | swarm (14 copies at 0 Lumber); guard x10; day x6 | 72% (66%-79%) | 0.4 | 0: 14, 1: 4, 2: 2 | 4x Chipmunk, 4x Field Vole, 4x The Old Shell, 4x Terrier Pup, 2x Field Cricket, 2x Rodent King | 14 |

## Per opponent

| Deck | fight:1-A-1 | fight:1-A-2 | fight:1-A-3 | fight:1-A-4 | fight:1-A-5 | ref:starter | ref:road3 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 big | 92% | 96% | 100% | 100% | 79% | 92% | 92% | 83% |
| 2 swarm | 100% | 100% | 96% | 83% | 83% | 83% | 83% | 75% |
| 3 open | 92% | 92% | 100% | 92% | 79% | 79% | 92% | 67% |
| 4 family:guard | 79% | 71% | 92% | 79% | 67% | 58% | 54% | 79% |
