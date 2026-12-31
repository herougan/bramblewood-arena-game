# Focused decks: Map 3 Clovermead (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mq --pool acorn-chipmunk,bee-forager,bramble-sprout,buck-brawler,burrow-rabbit,chipmunk-cavalry,chipmunk-forager,conch-crawler,cottontail,courier-pigeon,cricket-drummer,crossed-eyes,driftwood-crab,duck-paddler,harvest-mouse,jay-pilferer,land-tiller,lucky-hopper,old-shell,puddle-skimmer,red-backed-salamander,river-carp,rodent-king,skylark,springtail-hopper,terrier-pup --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:guard,open --anchor buck-brawler,chipmunk-cavalry,cottontail,courier-pigeon,jay-pilferer,land-tiller,lucky-hopper,old-shell,puddle-skimmer,red-backed-salamander,rodent-king,skylark,springtail-hopper,terrier-pup --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12704 games in 239 s.

- The list (26): Acorn Chipmunk, Bee Forager, Bramble Sprout, Buck Brawler, Burrow Rabbit, Chipmunk Cavalry, Chipmunk, Conch, Cottontail, Courier Pigeon, Field Cricket, Rock Pigeon, Driftwood Crab, Duck Paddler, Harvest Mouse, Eurasian Jay, Land Tiller, Lucky Hopper, The Old Shell, Pond Skater, Red-backed Salamander, Common Carp, Rodent King, Skylark, Springtail, Terrier Pup.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 1-A-1 skirmish's deck; 1-A-2 skirmish's deck; 1-A-3 skirmish's deck; 1-A-4 skirmish's deck; 1-A-5 elite's deck; reference starter deck under 1-A-1's field; reference deck (Map 3) under 1-A-2's field; expected player deck (expectedPlayerDeck) under 1-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber); strike-first x8; armor x7 | 83% (79%-88%) | 0.25 | 0: 15, 1: 5 | 4x The Old Shell, 4x Pond Skater, 4x Common Carp, 4x Skylark, 3x Conch, 1x Chipmunk Cavalry | 13 |
| 2 | big | big (8 copies at 1+ Lumber, average 0.4); armor x8; guard x8 | 77% (72%-81%) | 0.4 | 0: 12, 1: 8 | 4x Conch, 4x Lucky Hopper, 4x The Old Shell, 4x Pond Skater, 2x Bramble Sprout, 2x Duck Paddler | 13 |
| 3 | family:guard | big (8 copies at 1+ Lumber, average 0.4); guard x8 | 75% (70%-80%) | 0.4 | 0: 12, 1: 8 | 4x Lucky Hopper, 4x The Old Shell, 4x Pond Skater, 3x Chipmunk, 3x Land Tiller, 2x Harvest Mouse | 13 |
| 4 | open | big (8 copies at 1+ Lumber, average 0.4); economy (4 resource makers); armor x8; guard x8 | 74% (69%-79%) | 0.4 | 0: 12, 1: 8 | 4x Driftwood Crab, 4x The Old Shell, 4x Red-backed Salamander, 4x Terrier Pup, 3x Pond Skater, 1x Bee Forager | 0 |

## Per opponent

| Deck | fight:1-A-1 | fight:1-A-2 | fight:1-A-3 | fight:1-A-4 | fight:1-A-5 | ref:starter | ref:road3 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 96% | 92% | 92% | 83% | 100% | 75% | 29% |
| 2 big | 100% | 100% | 92% | 83% | 58% | 83% | 79% | 17% |
| 3 family:guard | 96% | 100% | 88% | 83% | 75% | 63% | 88% | 8% |
| 4 open | 92% | 100% | 71% | 96% | 79% | 67% | 75% | 13% |
