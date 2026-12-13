# Focused decks: Map 16 The Long Grass (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map ml --pool border-collie,burrowing-owl,cataphract-destrier,elderhorn-monarch,feral-tomcat,field-vole,fox-warchief,gale-swift,grass-tick,grass-viper,mallard-marauder,plains-zebra,pronghorn-racer,quarry-mole,tsetse-drainer,warhorse-charger --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:cleave,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7680 games in 102 s.

- The list (16): Border Collie, Burrowing Owl, Barded Horse, Elderhorn Monarch, Tomcat, Field Vole, Fox Warchief, Common Swift, Grass Tick, European Adder, Mallard, Plains Zebra, Pronghorn, European Mole, Tsetse Fly, Warhorse Charger.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 15-1 skirmish's deck; 15-2 skirmish's deck; 15-3 skirmish's deck; 15-4 skirmish's deck; 15-5 elite's deck; 15-6 elite's deck; 15-7 miniboss's deck; reference starter deck under 15-1's field; reference deck (Map 16) under 15-2's field; expected player deck (expectedPlayerDeck) under 15-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | strike-first x14; cleave x8 | 85% (81%-88%) | 0.4 | 0: 12, 1: 8 | 4x Tomcat, 4x Field Vole, 4x Common Swift, 4x Pronghorn, 2x Border Collie, 2x Mallard | 0 |
| 2 | family:cleave | strike-first x12; cleave x8 | 83% (79%-87%) | 0.4 | 0: 12, 1: 8 | 4x Burrowing Owl, 4x Tomcat, 4x Common Swift, 4x Pronghorn, 3x European Adder, 1x Field Vole | 7 |
| 3 | swarm | swarm (15 copies at 0 Lumber); strike-first x8; cleave x8 | 81% (76%-85%) | 0.25 | 0: 15, 1: 5 | 4x Burrowing Owl, 4x Tomcat, 4x Field Vole, 4x Common Swift, 3x Grass Tick, 1x European Mole | 8 |
| 4 | big | big (8 copies at 3+ Lumber, average 1.5); strike-first x13; cleave x11 | 43% (37%-48%) | 1.5 | 0: 10, 1: 2, 3: 4, 4: 4 | 4x Barded Horse, 4x Elderhorn Monarch, 4x Common Swift, 3x Tomcat, 3x Field Vole, 2x Mallard | 8 |

## Per opponent

| Deck | fight:15-1 | fight:15-2 | fight:15-3 | fight:15-4 | fight:15-5 | fight:15-6 | fight:15-7 | ref:starter | ref:road16 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 100% | 96% | 88% | 96% | 100% | 88% | 58% | 88% | 38% | 96% |
| 2 family:cleave | 100% | 96% | 79% | 92% | 96% | 79% | 54% | 88% | 63% | 83% |
| 3 swarm | 100% | 83% | 75% | 100% | 92% | 75% | 58% | 92% | 42% | 92% |
| 4 big | 92% | 46% | 50% | 67% | 50% | 29% | 17% | 46% | 4% | 25% |
