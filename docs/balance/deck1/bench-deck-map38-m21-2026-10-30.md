# Focused decks: Map 38 The Frozen Crown (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m21 --pool alpine-avalanche,alpine-marmot,alpine-swift,apollo-butterfly,ashwing-ptarmigan,bar-headed-goose-leader,beetle-battering-ram,cave-swiftlet,ember-revenant,eyrie-warden,frost-thistle-lynx,glacier-yak,glass-octopus,goose-sentry,great-skua,hawk-arrowkeeper,himalayan-jumping-spider,mountain-goat-climber,mountain-hare,musk-ox-matriarch,peak-condor,permafrost-mammoth,pika-hoarder,prospector-mole,razorbill,saiga,scree-goat,snow-leopard,snow-owl-sentinel,snowcock,squires-mount,stoat-cutthroat,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor alpine-avalanche,alpine-marmot,alpine-swift,apollo-butterfly,bar-headed-goose-leader,cave-swiftlet,eyrie-warden,frost-thistle-lynx,glacier-yak,great-skua,hawk-arrowkeeper,himalayan-jumping-spider,mountain-goat-climber,musk-ox-matriarch,peak-condor,permafrost-mammoth,saiga,scree-goat,snow-leopard,snow-owl-sentinel,snowcock --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13284 games in 271 s.

- The list (33): Avalanche Bear, Alpine Marmot, Alpine Swift, Apollo Butterfly, Rock Ptarmigan, Bar-headed Goose, Beetle Battering-Ram, Cave Swiftlet, Cassowary, Eyrie Warden, Frost Thistle Lynx, Yak, Glass Octopus, Goose Sentry, Great Skua, Hawk Arrowkeeper, Himalayan Jumping Spider, Mountain Goat Climber, Mountain Hare, Musk Ox Matriarch, Peak Condor, Permafrost Mammoth, Pika, Prospector Mole, Razorbill, Steppe Saiga, Mountain Goat, Highland Snow Leopard, Snowy Owl, Snowcock, Squire's Mount, Stoat, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 21-1 skirmish's deck; 21-2 skirmish's deck; 21-3 skirmish's deck; 21-4 elite's deck; 21-5 elite's deck; 21-6 miniboss's deck; reference starter deck under 21-1's field; reference deck (Map 38) under 21-2's field; expected player deck (expectedPlayerDeck) under 21-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (14 copies at 0 Lumber); economy (4 resource makers); flying x7; evasion x6 | 90% (87%-94%) | 0.3 | 0: 14, 1: 6 | 4x Alpine Marmot, 4x Cave Swiftlet, 3x Mountain Goat Climber, 3x Mountain Hare, 3x Razorbill, 3x Wolf Spider | 0 |
| 2 | family:flying | economy (4 resource makers); flying x15; strike-first x8 | 85% (81%-90%) | 0.45 | 0: 11, 1: 9 | 4x Alpine Swift, 4x Cave Swiftlet, 4x Peak Condor, 3x Apollo Butterfly, 3x Wolf Spider, 2x Highland Snow Leopard | 13 |
| 3 | swarm | swarm (17 copies at 0 Lumber); flying x10; strike-first x7 | 82% (78%-87%) | 0.15 | 0: 17, 1: 3 | 4x Alpine Marmot, 4x Alpine Swift, 3x Bar-headed Goose, 3x Cave Swiftlet, 3x Mountain Goat Climber, 3x Mountain Hare | 7 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.1); economy (4 resource makers); flying x8 | 66% (60%-72%) | 1.05 | 0: 11, 1: 1, 2: 4, 3: 4 | 4x Avalanche Bear, 4x Alpine Swift, 4x Cave Swiftlet, 4x Yak, 3x Mountain Goat Climber, 1x Highland Snow Leopard | 13 |

## Per opponent

| Deck | fight:21-1 | fight:21-2 | fight:21-3 | fight:21-4 | fight:21-5 | fight:21-6 | ref:starter | ref:road38 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 open | 96% | 92% | 96% | 100% | 100% | 88% | 100% | 54% | 88% |
| 2 family:flying | 92% | 83% | 71% | 100% | 88% | 92% | 96% | 54% | 92% |
| 3 swarm | 96% | 58% | 79% | 100% | 96% | 79% | 100% | 38% | 96% |
| 4 big | 92% | 54% | 67% | 92% | 79% | 63% | 67% | 29% | 54% |
