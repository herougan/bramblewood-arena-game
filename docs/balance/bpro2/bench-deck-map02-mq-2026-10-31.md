# Focused decks: Map 2 Clovermead (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mq --pool buck-brawler,chipmunk-cavalry,cottontail,courier-pigeon,dormouse,field-mouse,jay-pilferer,land-tiller,lucky-hopper,puddle-skimmer,red-backed-salamander,robin-redbreast,rodent-king,skylark,springtail-hopper --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7072 games in 132 s.

- The list (15): Buck Brawler, Chipmunk Cavalry, Cottontail, Courier Pigeon, Dormouse, Field Mouse, Eurasian Jay, Land Tiller, Lucky Hopper, Pond Skater, Red-backed Salamander, Robin Redbreast, Rodent King, Skylark, Springtail.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 1-A-1 skirmish's deck; 1-A-2 skirmish's deck; 1-A-3 skirmish's deck; 1-A-4 skirmish's deck; 1-A-5 elite's deck; reference starter deck under 1-A-1's field; reference deck (Map 2) under 1-A-2's field; expected player deck (expectedPlayerDeck) under 1-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (15 copies at 0 Lumber) | 67% (62%-73%) | 0.25 | 0: 15, 1: 5 | 4x Lucky Hopper, 4x Pond Skater, 4x Skylark, 4x Springtail, 3x Cottontail, 1x Chipmunk Cavalry | 0 |
| 2 | big | big (8 copies at 1+ Lumber, average 0.4) | 65% (60%-70%) | 0.4 | 0: 12, 1: 8 | 4x Eurasian Jay, 4x Lucky Hopper, 4x Pond Skater, 4x Springtail, 2x Dormouse, 2x Red-backed Salamander | 8 |
| 3 | family:flying | swarm (16 copies at 0 Lumber); flying x8 | 54% (48%-60%) | 0.2 | 0: 16, 1: 4 | 4x Courier Pigeon, 4x Lucky Hopper, 4x Pond Skater, 4x Skylark, 3x Field Mouse, 1x Cottontail | 7 |
| 4 | swarm | swarm (16 copies at 0 Lumber) | 51% (44%-57%) | 0.4 | 0: 16, 2: 4 | 4x Cottontail, 4x Field Mouse, 4x Pond Skater, 4x Rodent King, 4x Skylark | 9 |

## Per opponent

| Deck | fight:1-A-1 | fight:1-A-2 | fight:1-A-3 | fight:1-A-4 | fight:1-A-5 | ref:starter | ref:road2 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 open | 96% | 88% | 46% | 88% | 88% | 79% | 25% | 29% |
| 2 big | 83% | 100% | 58% | 75% | 96% | 71% | 8% | 29% |
| 3 family:flying | 83% | 88% | 29% | 63% | 79% | 54% | 17% | 21% |
| 4 swarm | 79% | 79% | 42% | 71% | 63% | 42% | 8% | 21% |
