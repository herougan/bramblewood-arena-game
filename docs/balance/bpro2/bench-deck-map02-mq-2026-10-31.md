# Focused decks: Map 2 Clovermead (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mq --pool buck-brawler,chipmunk-cavalry,cottontail,courier-pigeon,jay-pilferer,land-tiller,lucky-hopper,puddle-skimmer,red-backed-salamander,rodent-king,skylark,springtail-hopper,terrier-pup --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:guard,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6848 games in 132 s.

- The list (13): Buck Brawler, Chipmunk Cavalry, Cottontail, Courier Pigeon, Eurasian Jay, Land Tiller, Lucky Hopper, Pond Skater, Red-backed Salamander, Rodent King, Skylark, Springtail, Terrier Pup.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 1-A-1 skirmish's deck; 1-A-2 skirmish's deck; 1-A-3 skirmish's deck; 1-A-4 skirmish's deck; 1-A-5 elite's deck; reference starter deck under 1-A-1's field; reference deck (Map 2) under 1-A-2's field; expected player deck (expectedPlayerDeck) under 1-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (8 copies at 1+ Lumber, average 0.4) | 73% (68%-77%) | 0.4 | 0: 12, 1: 8 | 4x Eurasian Jay, 4x Land Tiller, 4x Lucky Hopper, 4x Pond Skater, 2x Cottontail, 2x Courier Pigeon | 7 |
| 2 | open | big (8 copies at 1+ Lumber, average 0.4); guard x7 | 70% (65%-75%) | 0.4 | 0: 12, 1: 8 | 4x Eurasian Jay, 4x Lucky Hopper, 4x Red-backed Salamander, 3x Pond Skater, 3x Terrier Pup, 2x Cottontail | 0 |
| 3 | swarm | swarm (14 copies at 0 Lumber); strike-first x7; guard x6 | 66% (60%-71%) | 0.45 | 0: 14, 1: 3, 2: 3 | 4x Cottontail, 4x Pond Skater, 3x Buck Brawler, 3x Lucky Hopper, 3x Red-backed Salamander, 3x Terrier Pup | 6 |
| 4 | family:guard | big (8 copies at 1+ Lumber, average 0.4); guard x8 | 64% (59%-69%) | 0.4 | 0: 12, 1: 8 | 4x Courier Pigeon, 4x Eurasian Jay, 4x Lucky Hopper, 4x Pond Skater, 4x Terrier Pup | 6 |

## Per opponent

| Deck | fight:1-A-1 | fight:1-A-2 | fight:1-A-3 | fight:1-A-4 | fight:1-A-5 | ref:starter | ref:road2 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 big | 100% | 100% | 88% | 92% | 83% | 75% | 4% | 42% |
| 2 open | 100% | 100% | 75% | 83% | 75% | 79% | 17% | 33% |
| 3 swarm | 92% | 100% | 67% | 75% | 75% | 63% | 17% | 38% |
| 4 family:guard | 92% | 100% | 58% | 75% | 79% | 71% | 4% | 33% |
