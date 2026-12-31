# Focused decks: Map 49 The Old Bramble (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mo --pool barkplate-beetle,beetle-grunt,carrion-fly-swarm,ent,firetail-trickster,garden-tiger-moth,glow-worm,grass-snake,hedgehog-herbalist,moonlit-assassin-bug,night-watchman,owl-sentinel,phoenix-mushrooms,praying-mantis-striker,skunk-gasser,smoke-raccoon,stag-beetle,strangler-fig-sapling,strangler-vine,trapdoor-spider,tusked-vanguard,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6860 games in 147 s.

- The list (22): Bark Beetle, Beetle Grunt, Carrion Fly, Barn Owl, Firetail Trickster, Garden Tiger Moth, Glow-worm, Grass Snake, Hedgehog Matron, Moonlit Assassin Bug, Night Watchman, Owl Sentinel, Honey Fungus, Praying Mantis Striker, Skunk Gasser, Smokescreen Raccoon, Stag Beetle, Strangler Fig Sapling, Strangler Fig, Trapdoor Spider, Tusked Vanguard, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 0-B-1 skirmish's deck; 0-B-2 skirmish's deck; 0-B-3 skirmish's deck; 0-B-4 miniboss's deck; reference starter deck under 0-B-1's field; reference deck (Map 49) under 0-B-2's field; expected player deck (expectedPlayerDeck) under 0-B-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); flying x10; swarm x7 | 85% (80%-90%) | 0.3 | 0: 14, 1: 6 | 4x Beetle Grunt, 4x Garden Tiger Moth, 3x Night Watchman, 3x Owl Sentinel, 3x Tusked Vanguard, 3x Wolf Spider | 7 |
| 2 | family:flying | swarm (17 copies at 0 Lumber); flying x10; swarm x7 | 73% (67%-78%) | 0.15 | 0: 17, 1: 3 | 4x Beetle Grunt, 4x Garden Tiger Moth, 3x Carrion Fly, 3x Hedgehog Matron, 3x Night Watchman, 3x Tusked Vanguard | 7 |
| 3 | open | swarm (17 copies at 0 Lumber); swarm x9; flying x7 | 72% (66%-78%) | 0.15 | 0: 17, 1: 3 | 4x Garden Tiger Moth, 4x Glow-worm, 3x Beetle Grunt, 3x Carrion Fly, 3x Tusked Vanguard, 3x Wolf Spider | 0 |
| 4 | big | big (10 copies at 1+ Lumber, average 0.5); evasion x10 | 63% (57%-69%) | 0.5 | 0: 10, 1: 10 | 4x Garden Tiger Moth, 4x Smokescreen Raccoon, 3x Beetle Grunt, 3x Firetail Trickster, 3x Praying Mantis Striker, 3x Tusked Vanguard | 10 |

## Per opponent

| Deck | fight:0-B-1 | fight:0-B-2 | fight:0-B-3 | fight:0-B-4 | ref:starter | ref:road49 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 swarm | 88% | 92% | 71% | 96% | 96% | 67% | 88% |
| 2 family:flying | 71% | 92% | 46% | 92% | 100% | 33% | 75% |
| 3 open | 38% | 92% | 75% | 96% | 83% | 50% | 71% |
| 4 big | 79% | 79% | 50% | 67% | 96% | 17% | 54% |
