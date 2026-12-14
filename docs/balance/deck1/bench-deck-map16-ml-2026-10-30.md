# Focused decks: Map 16 The Long Grass (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map ml --pool anvil-thrush,border-collie,burrowing-owl,cataphract-destrier,elderhorn-monarch,feral-tomcat,field-vole,fishing-cat,fox-warchief,gale-swift,grass-tick,grass-viper,hawthorn-shieldbug,ladybird-guard,mallard-marauder,mudpuppy,newt-doctor,plains-zebra,pronghorn-racer,quarry-mole,redwood-woodpecker,robin-redbreast,star-nosed-mole,swordfish-spearman,talon-archer,tsetse-drainer,warhorse-charger,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor border-collie,burrowing-owl,cataphract-destrier,elderhorn-monarch,feral-tomcat,field-vole,fox-warchief,gale-swift,grass-tick,grass-viper,mallard-marauder,plains-zebra,pronghorn-racer,quarry-mole,tsetse-drainer,warhorse-charger --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13320 games in 176 s.

- The list (28): Song Thrush, Border Collie, Burrowing Owl, Barded Horse, Elderhorn Monarch, Tomcat, Field Vole, Fishing Cat, Fox Warchief, Common Swift, Grass Tick, European Adder, Hawthorn Shieldbug, Ladybird, Mallard, Mudpuppy, Eastern Newt, Plains Zebra, Pronghorn, European Mole, Pileated Woodpecker, Robin Redbreast, Star-nosed Mole, Swordfish, Red-tailed Hawk, Tsetse Fly, Warhorse Charger, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 15-1 skirmish's deck; 15-2 skirmish's deck; 15-3 skirmish's deck; 15-4 skirmish's deck; 15-5 elite's deck; 15-6 elite's deck; 15-7 miniboss's deck; reference starter deck under 15-1's field; reference deck (Map 16) under 15-2's field; expected player deck (expectedPlayerDeck) under 15-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (17 copies at 0 Lumber); strike-first x12; cleave x8 | 89% (85%-92%) | 0.15 | 0: 17, 1: 3 | 4x Tomcat, 4x Common Swift, 4x Star-nosed Mole, 3x Border Collie, 3x Robin Redbreast, 2x Ladybird | 11 |
| 2 | open | strike-first x7 | 89% (85%-92%) | 0.35 | 0: 13, 1: 7 | 4x Burrowing Owl, 4x Tomcat, 4x Field Vole, 3x Hawthorn Shieldbug, 3x Star-nosed Mole, 2x Ladybird | 0 |
| 3 | family:flying | strike-first x11; flying x11 | 88% (84%-91%) | 0.35 | 0: 13, 1: 7 | 4x Song Thrush, 4x Border Collie, 4x Common Swift, 4x Star-nosed Mole, 3x Mallard, 1x Mudpuppy | 17 |
| 4 | big | big (8 copies at 3+ Lumber, average 1.4); strike-first x12; cleave x12 | 49% (43%-54%) | 1.4 | 0: 12, 3: 4, 4: 4 | 4x Barded Horse, 4x Elderhorn Monarch, 4x Tomcat, 4x Common Swift, 4x Eastern Newt | 16 |

## Per opponent

| Deck | fight:15-1 | fight:15-2 | fight:15-3 | fight:15-4 | fight:15-5 | fight:15-6 | fight:15-7 | ref:starter | ref:road16 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 100% | 96% | 96% | 96% | 88% | 79% | 96% | 42% | 96% |
| 2 open | 100% | 96% | 92% | 100% | 92% | 96% | 79% | 92% | 42% | 100% |
| 3 family:flying | 100% | 100% | 96% | 88% | 96% | 88% | 83% | 92% | 38% | 100% |
| 4 big | 96% | 50% | 29% | 50% | 83% | 46% | 42% | 54% | 8% | 29% |
