# Focused decks: Map 16 The Long Grass (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map ml --pool anvil-thrush,blue-ringed-octopus,border-collie,burrowing-owl,cataphract-destrier,elderhorn-monarch,feral-tomcat,field-vole,fishing-cat,fox-warchief,gale-swift,grass-tick,grass-viper,hawthorn-shieldbug,ladybird-guard,mallard-marauder,mudpuppy,pronghorn-racer,quarry-mole,redwood-woodpecker,robin-redbreast,star-nosed-mole,swordfish-spearman,talon-archer,tsetse-drainer,warhorse-charger,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:strike-first,open --anchor border-collie,burrowing-owl,cataphract-destrier,elderhorn-monarch,feral-tomcat,field-vole,fox-warchief,gale-swift,grass-tick,grass-viper,mallard-marauder,pronghorn-racer,quarry-mole,tsetse-drainer,warhorse-charger --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13260 games in 221 s.

- The list (27): Song Thrush, Blue-ringed Octopus, Border Collie, Burrowing Owl, Barded Horse, Elderhorn Monarch, Tomcat, Field Vole, Fishing Cat, Fox Warchief, Common Swift, Grass Tick, European Adder, Hawthorn Shieldbug, Ladybird, Mallard, Mudpuppy, Pronghorn, European Mole, Pileated Woodpecker, Robin Redbreast, Star-nosed Mole, Swordfish, Red-tailed Hawk, Tsetse Fly, Warhorse Charger, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 15-1 skirmish's deck; 15-2 skirmish's deck; 15-3 skirmish's deck; 15-4 skirmish's deck; 15-5 elite's deck; 15-6 elite's deck; 15-7 miniboss's deck; reference starter deck under 15-1's field; reference deck (Map 16) under 15-2's field; expected player deck (expectedPlayerDeck) under 15-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:strike-first | strike-first x11; cleave x11 | 86% (82%-90%) | 0.4 | 0: 12, 1: 8 | 4x Tomcat, 4x Field Vole, 4x Common Swift, 3x Fishing Cat, 3x Wolf Spider, 2x European Mole | 11 |
| 2 | open | flying x11; strike-first x7 | 82% (78%-87%) | 0.6 | 0: 8, 1: 12 | 4x Border Collie, 4x Common Swift, 4x Robin Redbreast, 3x Mallard, 3x Wolf Spider, 2x European Mole | 0 |
| 3 | swarm | swarm (14 copies at 0 Lumber) | 81% (76%-85%) | 0.3 | 0: 14, 1: 6 | 4x Tomcat, 4x Grass Tick, 3x Song Thrush, 3x Burrowing Owl, 3x Ladybird, 3x Pileated Woodpecker | 20 |
| 4 | big | big (8 copies at 3+ Lumber, average 1.6); strike-first x12; cleave x12 | 34% (29%-40%) | 1.6 | 0: 8, 1: 4, 3: 4, 4: 4 | 4x Barded Horse, 4x Elderhorn Monarch, 4x Tomcat, 4x Common Swift, 2x Blue-ringed Octopus, 2x Swordfish | 16 |

## Per opponent

| Deck | fight:15-1 | fight:15-2 | fight:15-3 | fight:15-4 | fight:15-5 | fight:15-6 | fight:15-7 | ref:starter | ref:road16 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:strike-first | 96% | 88% | 83% | 92% | 92% | 63% | 83% | 100% | 67% | 100% |
| 2 open | 100% | 71% | 79% | 88% | 88% | 75% | 71% | 100% | 58% | 92% |
| 3 swarm | 100% | 67% | 75% | 79% | 96% | 75% | 67% | 100% | 58% | 92% |
| 4 big | 71% | 13% | 38% | 42% | 54% | 8% | 17% | 63% | 13% | 25% |
