# Focused decks: Map 3 Clovermead (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mq --pool buck-brawler,chipmunk-cavalry,cottontail,courier-pigeon,jay-pilferer,land-tiller,lucky-hopper,old-shell,puddle-skimmer,red-backed-salamander,rodent-king,skylark,springtail-hopper,terrier-pup --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:guard,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6864 games in 114 s.

- The list (14): Buck Brawler, Chipmunk Cavalry, Cottontail, Courier Pigeon, Eurasian Jay, Land Tiller, Lucky Hopper, The Old Shell, Pond Skater, Red-backed Salamander, Rodent King, Skylark, Springtail, Terrier Pup.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 1-A-1 skirmish's deck; 1-A-2 skirmish's deck; 1-A-3 skirmish's deck; 1-A-4 skirmish's deck; 1-A-5 elite's deck; reference starter deck under 1-A-1's field; reference deck (Map 3) under 1-A-2's field; expected player deck (expectedPlayerDeck) under 1-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); strike-first x7 | 91% (87%-95%) | 0.3 | 0: 14, 1: 6 | 4x The Old Shell, 4x Pond Skater, 4x Springtail, 3x Cottontail, 3x Skylark, 2x Lucky Hopper | 10 |
| 2 | big | big (9 copies at 1+ Lumber, average 0.5); heal x7 | 88% (84%-93%) | 0.45 | 0: 11, 1: 9 | 4x Eurasian Jay, 4x The Old Shell, 4x Pond Skater, 4x Red-backed Salamander, 3x Courier Pigeon, 1x Chipmunk Cavalry | 6 |
| 3 | family:guard | swarm (16 copies at 0 Lumber); guard x8 | 86% (81%-91%) | 0.2 | 0: 16, 1: 4 | 4x The Old Shell, 4x Pond Skater, 4x Red-backed Salamander, 4x Terrier Pup, 3x Cottontail, 1x Land Tiller | 9 |
| 4 | open | big (8 copies at 1+ Lumber, average 0.4) | 85% (81%-90%) | 0.4 | 0: 12, 1: 8 | 4x Eurasian Jay, 4x Land Tiller, 4x The Old Shell, 4x Pond Skater, 2x Cottontail, 2x Courier Pigeon | 0 |

## Per opponent

| Deck | fight:1-A-1 | fight:1-A-2 | fight:1-A-3 | fight:1-A-4 | fight:1-A-5 | ref:starter | ref:road3 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 swarm | 96% | 92% | 96% | 100% | 88% | 75% | 88% | 96% |
| 2 big | 100% | 88% | 92% | 92% | 92% | 88% | 75% | 79% |
| 3 family:guard | 96% | 79% | 92% | 92% | 88% | 75% | 83% | 83% |
| 4 open | 88% | 83% | 100% | 88% | 79% | 88% | 96% | 63% |
