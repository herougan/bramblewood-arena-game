# Focused decks: Map 38 The Frozen Crown (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m21 --pool alpine-avalanche,alpine-marmot,alpine-swift,apollo-butterfly,bar-headed-goose-leader,cave-swiftlet,eyrie-warden,frost-thistle-lynx,glacier-yak,great-skua,hawk-arrowkeeper,himalayan-jumping-spider,mountain-goat-climber,musk-ox-matriarch,peak-condor,permafrost-mammoth,saiga,scree-goat,snow-leopard,snow-owl-sentinel,snowcock --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6858 games in 139 s.

- The list (21): Avalanche Bear, Alpine Marmot, Alpine Swift, Apollo Butterfly, Bar-headed Goose, Cave Swiftlet, Eyrie Warden, Frost Thistle Lynx, Yak, Great Skua, Hawk Arrowkeeper, Himalayan Jumping Spider, Mountain Goat Climber, Musk Ox Matriarch, Peak Condor, Permafrost Mammoth, Steppe Saiga, Mountain Goat, Highland Snow Leopard, Snowy Owl, Snowcock.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 21-1 skirmish's deck; 21-2 skirmish's deck; 21-3 skirmish's deck; 21-4 elite's deck; 21-5 elite's deck; 21-6 miniboss's deck; reference starter deck under 21-1's field; reference deck (Map 38) under 21-2's field; expected player deck (expectedPlayerDeck) under 21-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (17 copies at 0 Lumber); strike-first x7; flying x7 | 80% (75%-84%) | 0.15 | 0: 17, 1: 3 | 4x Alpine Marmot, 4x Alpine Swift, 3x Apollo Butterfly, 3x Himalayan Jumping Spider, 3x Mountain Goat Climber, 3x Snowcock | 8 |
| 2 | family:flying | swarm (14 copies at 0 Lumber); economy (4 resource makers); flying x14; strike-first x7 | 75% (70%-80%) | 0.3 | 0: 14, 1: 6 | 4x Alpine Swift, 4x Cave Swiftlet, 3x Bar-headed Goose, 3x Hawk Arrowkeeper, 3x Himalayan Jumping Spider, 3x Mountain Goat Climber | 6 |
| 3 | open | swarm (16 copies at 0 Lumber); economy (4 resource makers); flying x12; strike-first x7 | 71% (66%-76%) | 0.2 | 0: 16, 1: 4 | 4x Alpine Swift, 4x Cave Swiftlet, 4x Great Skua, 3x Himalayan Jumping Spider, 3x Mountain Goat Climber, 2x Alpine Marmot | 0 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.0) | 50% (43%-56%) | 1 | 0: 12, 2: 4, 3: 4 | 4x Alpine Marmot, 4x Yak, 4x Musk Ox Matriarch, 3x Apollo Butterfly, 3x Mountain Goat Climber, 2x Himalayan Jumping Spider | 13 |

## Per opponent

| Deck | fight:21-1 | fight:21-2 | fight:21-3 | fight:21-4 | fight:21-5 | fight:21-6 | ref:starter | ref:road38 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 96% | 50% | 71% | 96% | 96% | 79% | 100% | 42% | 88% |
| 2 family:flying | 88% | 58% | 71% | 96% | 88% | 67% | 100% | 25% | 79% |
| 3 open | 79% | 54% | 67% | 92% | 92% | 63% | 100% | 17% | 79% |
| 4 big | 25% | 50% | 46% | 71% | 54% | 50% | 79% | 29% | 42% |
