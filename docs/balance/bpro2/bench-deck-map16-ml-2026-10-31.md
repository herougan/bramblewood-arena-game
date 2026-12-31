# Focused decks: Map 16 The Long Grass (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map ml --pool border-collie,burrowing-owl,cataphract-destrier,elderhorn-monarch,feral-tomcat,fox-warchief,gale-swift,grass-tick,grass-viper,mallard-marauder,pronghorn-racer,quarry-mole,tsetse-drainer,warhorse-charger --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:strike-first,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7420 games in 82 s.

- The list (14): Border Collie, Burrowing Owl, Barded Horse, Elderhorn Monarch, Tomcat, Fox Warchief, Common Swift, Grass Tick, European Adder, Mallard, Pronghorn, European Mole, Tsetse Fly, Warhorse Charger.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 15-1 skirmish's deck; 15-2 skirmish's deck; 15-3 skirmish's deck; 15-4 skirmish's deck; 15-5 elite's deck; 15-6 elite's deck; 15-7 miniboss's deck; reference starter deck under 15-1's field; reference deck (Map 16) under 15-2's field; expected player deck (expectedPlayerDeck) under 15-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); strike-first x10; cleave x8 | 85% (80%-89%) | 0.3 | 0: 14, 1: 6 | 4x Border Collie, 4x Tomcat, 4x Common Swift, 4x European Adder, 2x Grass Tick, 2x Mallard | 9 |
| 2 | family:strike-first | strike-first x14; cleave x10 | 82% (78%-86%) | 0.9 | 0: 8, 1: 10, 4: 2 | 4x Border Collie, 4x Tomcat, 4x Common Swift, 4x Pronghorn, 2x Barded Horse, 2x European Mole | 8 |
| 3 | open | strike-first x11; flying x11 | 79% (74%-83%) | 0.75 | 0: 5, 1: 15 | 4x Border Collie, 4x Burrowing Owl, 4x Common Swift, 4x Pronghorn, 3x Mallard, 1x Grass Tick | 0 |
| 4 | big | big (8 copies at 3+ Lumber, average 1.7); strike-first x9; cleave x9 | 35% (29%-40%) | 1.7 | 0: 9, 2: 3, 3: 4, 4: 4 | 4x Barded Horse, 4x Elderhorn Monarch, 4x European Adder, 3x Common Swift, 3x Warhorse Charger, 2x Tomcat | 17 |

## Per opponent

| Deck | fight:15-1 | fight:15-2 | fight:15-3 | fight:15-4 | fight:15-5 | fight:15-6 | fight:15-7 | ref:starter | ref:road16 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 75% | 79% | 100% | 92% | 63% | 71% | 100% | 67% | 100% |
| 2 family:strike-first | 100% | 79% | 83% | 96% | 88% | 71% | 67% | 96% | 46% | 96% |
| 3 open | 100% | 75% | 79% | 96% | 79% | 63% | 75% | 96% | 42% | 83% |
| 4 big | 75% | 21% | 42% | 67% | 25% | 13% | 0% | 46% | 21% | 38% |
