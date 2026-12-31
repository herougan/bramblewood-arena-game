# Focused decks: Map 16 The Long Grass (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map ml --pool anvil-thrush,blue-ringed-octopus,border-collie,burrowing-owl,cataphract-destrier,elderhorn-monarch,feral-tomcat,field-vole,fishing-cat,fox-warchief,gale-swift,grass-tick,grass-viper,ladybird-guard,mallard-marauder,mudpuppy,pigeon-peon,pronghorn-racer,quarry-mole,redwood-woodpecker,robin-redbreast,swordfish-spearman,talon-archer,tsetse-drainer,warhorse-charger,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor border-collie,burrowing-owl,cataphract-destrier,elderhorn-monarch,feral-tomcat,fox-warchief,gale-swift,grass-tick,grass-viper,mallard-marauder,pronghorn-racer,quarry-mole,tsetse-drainer,warhorse-charger --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13260 games in 168 s.

- The list (26): Song Thrush, Blue-ringed Octopus, Border Collie, Burrowing Owl, Barded Horse, Elderhorn Monarch, Tomcat, Field Vole, Fishing Cat, Fox Warchief, Common Swift, Grass Tick, European Adder, Ladybird, Mallard, Mudpuppy, Pigeon Peon, Pronghorn, European Mole, Pileated Woodpecker, Robin Redbreast, Swordfish, Red-tailed Hawk, Tsetse Fly, Warhorse Charger, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 15-1 skirmish's deck; 15-2 skirmish's deck; 15-3 skirmish's deck; 15-4 skirmish's deck; 15-5 elite's deck; 15-6 elite's deck; 15-7 miniboss's deck; reference starter deck under 15-1's field; reference deck (Map 16) under 15-2's field; expected player deck (expectedPlayerDeck) under 15-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber) | 92% (88%-95%) | 0.3 | 0: 14, 1: 6 | 4x Tomcat, 4x Pigeon Peon, 4x European Mole, 3x Song Thrush, 3x Field Vole, 2x Burrowing Owl | 11 |
| 2 | family:flying | flying x10; strike-first x6 | 90% (87%-94%) | 0.35 | 0: 13, 1: 7 | 4x Song Thrush, 4x Burrowing Owl, 4x Ladybird, 3x Common Swift, 3x Mallard, 2x Pigeon Peon | 14 |
| 3 | open | strike-first x7; heal x7 | 84% (80%-89%) | 0.95 | 0: 13, 1: 3, 4: 4 | 4x Barded Horse, 4x Mudpuppy, 3x Song Thrush, 3x Field Vole, 3x Common Swift, 3x European Mole | 0 |
| 4 | big | big (8 copies at 3+ Lumber, average 1.6); strike-first x8; cleave x8 | 50% (44%-56%) | 1.55 | 0: 9, 1: 3, 3: 4, 4: 4 | 4x Song Thrush, 4x Barded Horse, 4x Elderhorn Monarch, 4x Tomcat, 3x Blue-ringed Octopus, 1x European Adder | 13 |

## Per opponent

| Deck | fight:15-1 | fight:15-2 | fight:15-3 | fight:15-4 | fight:15-5 | fight:15-6 | fight:15-7 | ref:starter | ref:road16 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 96% | 88% | 96% | 92% | 88% | 83% | 96% | 79% | 100% |
| 2 family:flying | 96% | 88% | 88% | 96% | 100% | 75% | 88% | 96% | 79% | 100% |
| 3 open | 96% | 88% | 79% | 96% | 88% | 75% | 83% | 92% | 54% | 92% |
| 4 big | 75% | 29% | 50% | 54% | 46% | 50% | 29% | 63% | 38% | 67% |
