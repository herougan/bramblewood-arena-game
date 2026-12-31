# Focused decks: Map 16 The Long Grass (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map ml --pool border-collie,burrowing-owl,cataphract-destrier,elderhorn-monarch,feral-tomcat,field-vole,fox-warchief,gale-swift,grass-tick,grass-viper,mallard-marauder,pronghorn-racer,quarry-mole,tsetse-drainer,warhorse-charger --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:strike-first,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7440 games in 121 s.

- The list (15): Border Collie, Burrowing Owl, Barded Horse, Elderhorn Monarch, Tomcat, Field Vole, Fox Warchief, Common Swift, Grass Tick, European Adder, Mallard, Pronghorn, European Mole, Tsetse Fly, Warhorse Charger.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 15-1 skirmish's deck; 15-2 skirmish's deck; 15-3 skirmish's deck; 15-4 skirmish's deck; 15-5 elite's deck; 15-6 elite's deck; 15-7 miniboss's deck; reference starter deck under 15-1's field; reference deck (Map 16) under 15-2's field; expected player deck (expectedPlayerDeck) under 15-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber); strike-first x11; cleave x8 | 88% (84%-91%) | 0.25 | 0: 15, 1: 5 | 4x Tomcat, 4x Field Vole, 4x Common Swift, 3x European Adder, 3x Mallard, 2x European Mole | 8 |
| 2 | family:strike-first | strike-first x8; cleave x8 | 85% (80%-89%) | 0.4 | 0: 12, 1: 8 | 4x Tomcat, 4x Common Swift, 4x European Adder, 3x Border Collie, 3x Burrowing Owl, 2x European Mole | 8 |
| 3 | open | strike-first x10; flying x8 | 81% (76%-85%) | 0.65 | 0: 7, 1: 13 | 4x Border Collie, 4x Tomcat, 4x European Mole, 3x Common Swift, 3x Mallard, 2x Tsetse Fly | 0 |
| 4 | big | big (8 copies at 3+ Lumber, average 1.6); strike-first x12; cleave x12 | 37% (31%-42%) | 1.6 | 0: 8, 1: 4, 3: 4, 4: 4 | 4x Burrowing Owl, 4x Barded Horse, 4x Elderhorn Monarch, 4x Tomcat, 4x Common Swift | 13 |

## Per opponent

| Deck | fight:15-1 | fight:15-2 | fight:15-3 | fight:15-4 | fight:15-5 | fight:15-6 | fight:15-7 | ref:starter | ref:road16 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 83% | 92% | 100% | 88% | 75% | 58% | 96% | 88% | 96% |
| 2 family:strike-first | 100% | 79% | 96% | 100% | 92% | 75% | 58% | 92% | 58% | 96% |
| 3 open | 100% | 75% | 83% | 96% | 92% | 71% | 63% | 100% | 38% | 92% |
| 4 big | 63% | 13% | 21% | 54% | 46% | 38% | 25% | 54% | 21% | 33% |
