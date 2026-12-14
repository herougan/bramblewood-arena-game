# Focused decks: Map 2 Clovermead (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mq --pool acorn-chipmunk,bee-forager,bramble-sprout,buck-brawler,burrow-rabbit,chipmunk-cavalry,chipmunk-forager,cottontail,courier-pigeon,cricket-drummer,crossed-eyes,duck-paddler,harvest-mouse,hedgehog-scout,jay-pilferer,land-tiller,lucky-hopper,meadow-rabbit,puddle-skimmer,red-backed-salamander,river-carp,rodent-king,skylark,springtail-hopper,terrier-pup --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:guard,open --anchor buck-brawler,chipmunk-cavalry,cottontail,courier-pigeon,jay-pilferer,land-tiller,lucky-hopper,puddle-skimmer,red-backed-salamander,rodent-king,skylark,springtail-hopper,terrier-pup --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13136 games in 243 s.

- The list (25): Acorn Chipmunk, Bee Forager, Bramble Sprout, Buck Brawler, Burrow Rabbit, Chipmunk Cavalry, Chipmunk, Cottontail, Courier Pigeon, Field Cricket, Rock Pigeon, Duck Paddler, Harvest Mouse, Hedgehog Scout, Eurasian Jay, Land Tiller, Lucky Hopper, Meadow Rabbit, Pond Skater, Red-backed Salamander, Common Carp, Rodent King, Skylark, Springtail, Terrier Pup.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 1-A-1 skirmish's deck; 1-A-2 skirmish's deck; 1-A-3 skirmish's deck; 1-A-4 skirmish's deck; 1-A-5 elite's deck; reference starter deck under 1-A-1's field; reference deck (Map 2) under 1-A-2's field; expected player deck (expectedPlayerDeck) under 1-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (17 copies at 0 Lumber); strike-first x8 | 71% (66%-76%) | 0.15 | 0: 17, 1: 3 | 4x Pond Skater, 4x Common Carp, 4x Skylark, 4x Springtail, 3x Eurasian Jay, 1x Bee Forager | 9 |
| 2 | open | swarm (14 copies at 0 Lumber); strike-first x8 | 67% (62%-73%) | 0.3 | 0: 14, 1: 6 | 4x Pond Skater, 4x Skylark, 3x Harvest Mouse, 3x Eurasian Jay, 3x Land Tiller, 3x Lucky Hopper | 0 |
| 3 | big | big (8 copies at 1+ Lumber, average 0.4) | 64% (58%-70%) | 0.4 | 0: 12, 1: 8 | 4x Eurasian Jay, 4x Lucky Hopper, 4x Skylark, 3x Chipmunk, 3x Red-backed Salamander, 2x Duck Paddler | 10 |
| 4 | family:guard | swarm (16 copies at 0 Lumber); guard x8 | 61% (55%-68%) | 0.2 | 0: 16, 1: 4 | 4x Lucky Hopper, 4x Red-backed Salamander, 4x Terrier Pup, 3x Chipmunk, 3x Skylark, 2x Field Cricket | 14 |

## Per opponent

| Deck | fight:1-A-1 | fight:1-A-2 | fight:1-A-3 | fight:1-A-4 | fight:1-A-5 | ref:starter | ref:road2 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 swarm | 96% | 100% | 75% | 100% | 63% | 88% | 17% | 29% |
| 2 open | 88% | 100% | 54% | 92% | 58% | 83% | 38% | 25% |
| 3 big | 88% | 100% | 58% | 75% | 54% | 71% | 29% | 33% |
| 4 family:guard | 83% | 100% | 54% | 67% | 33% | 75% | 38% | 42% |
