# Focused decks: Map 3 Clovermead (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mq --pool buck-brawler,chipmunk-cavalry,cottontail,courier-pigeon,jay-pilferer,land-tiller,lucky-hopper,old-shell,puddle-skimmer,red-backed-salamander,rodent-king,skylark,springtail-hopper,terrier-pup --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:guard,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7120 games in 121 s.

- The list (14): Buck Brawler, Chipmunk Cavalry, Cottontail, Courier Pigeon, Eurasian Jay, Land Tiller, Lucky Hopper, The Old Shell, Pond Skater, Red-backed Salamander, Rodent King, Skylark, Springtail, Terrier Pup.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 1-A-1 skirmish's deck; 1-A-2 skirmish's deck; 1-A-3 skirmish's deck; 1-A-4 skirmish's deck; 1-A-5 elite's deck; reference starter deck under 1-A-1's field; reference deck (Map 3) under 1-A-2's field; expected player deck (expectedPlayerDeck) under 1-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (16 copies at 0 Lumber); strike-first x8 | 88% (83%-92%) | 0.2 | 0: 16, 1: 4 | 4x The Old Shell, 4x Pond Skater, 4x Red-backed Salamander, 4x Skylark, 2x Cottontail, 2x Land Tiller | 7 |
| 2 | open | strike-first x11 | 78% (73%-83%) | 0.5 | 0: 13, 1: 4, 2: 3 | 4x The Old Shell, 4x Pond Skater, 4x Skylark, 4x Springtail, 3x Buck Brawler, 1x Cottontail | 0 |
| 3 | big | big (8 copies at 1+ Lumber, average 0.4); guard x12 | 76% (70%-81%) | 0.4 | 0: 12, 1: 8 | 4x Courier Pigeon, 4x Lucky Hopper, 4x The Old Shell, 4x Pond Skater, 4x Terrier Pup | 12 |
| 4 | family:guard | big (8 copies at 1+ Lumber, average 0.4); guard x10 | 67% (60%-73%) | 0.4 | 0: 12, 1: 8 | 4x The Old Shell, 4x Red-backed Salamander, 4x Skylark, 4x Terrier Pup, 2x Eurasian Jay, 2x Lucky Hopper | 12 |

## Per opponent

| Deck | fight:1-A-1 | fight:1-A-2 | fight:1-A-3 | fight:1-A-4 | fight:1-A-5 | ref:starter | ref:road3 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 swarm | 96% | 100% | 92% | 100% | 92% | 83% | 92% | 46% |
| 2 open | 92% | 92% | 96% | 96% | 67% | 71% | 79% | 33% |
| 3 big | 88% | 96% | 67% | 83% | 88% | 67% | 71% | 46% |
| 4 family:guard | 71% | 88% | 67% | 96% | 67% | 50% | 54% | 42% |
