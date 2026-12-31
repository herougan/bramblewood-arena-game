# Focused decks: Map 49 The Old Bramble (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mo --pool barkplate-beetle,beetle-grunt,carrion-fly-swarm,ent,firetail-trickster,garden-tiger-moth,glow-worm,grass-snake,hedgehog-herbalist,moonlit-assassin-bug,night-watchman,owl-sentinel,phoenix-mushrooms,praying-mantis-striker,skunk-gasser,smoke-raccoon,stag-beetle,strangler-fig-sapling,strangler-vine,trapdoor-spider,tusked-vanguard,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6888 games in 108 s.

- The list (22): Bark Beetle, Beetle Grunt, Carrion Fly, Barn Owl, Firetail Trickster, Garden Tiger Moth, Glow-worm, Grass Snake, Hedgehog Matron, Moonlit Assassin Bug, Night Watchman, Owl Sentinel, Honey Fungus, Praying Mantis Striker, Skunk Gasser, Smokescreen Raccoon, Stag Beetle, Strangler Fig Sapling, Strangler Fig, Trapdoor Spider, Tusked Vanguard, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 0-B-1 skirmish's deck; 0-B-2 skirmish's deck; 0-B-3 skirmish's deck; 0-B-4 miniboss's deck; reference starter deck under 0-B-1's field; reference deck (Map 49) under 0-B-2's field; expected player deck (expectedPlayerDeck) under 0-B-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (9 copies at 1+ Lumber, average 0.5); swarm x7; flying x7 | 76% (71%-81%) | 0.45 | 0: 11, 1: 9 | 4x Beetle Grunt, 4x Garden Tiger Moth, 3x Owl Sentinel, 3x Praying Mantis Striker, 3x Tusked Vanguard, 3x Wolf Spider | 12 |
| 2 | family:flying | flying x11; night x8 | 74% (69%-80%) | 0.35 | 0: 13, 1: 7 | 4x Beetle Grunt, 4x Garden Tiger Moth, 4x Owl Sentinel, 3x Carrion Fly, 3x Strangler Fig, 2x Tusked Vanguard | 12 |
| 3 | swarm | swarm (14 copies at 0 Lumber); flying x7 | 74% (68%-79%) | 0.3 | 0: 14, 1: 6 | 4x Beetle Grunt, 4x Garden Tiger Moth, 4x Strangler Fig Sapling, 3x Night Watchman, 3x Tusked Vanguard, 2x Moonlit Assassin Bug | 12 |
| 4 | open | swarm (14 copies at 0 Lumber); flying x7 | 63% (57%-69%) | 0.3 | 0: 14, 1: 6 | 4x Beetle Grunt, 4x Garden Tiger Moth, 4x Glow-worm, 3x Barn Owl, 3x Hedgehog Matron, 2x Trapdoor Spider | 0 |

## Per opponent

| Deck | fight:0-B-1 | fight:0-B-2 | fight:0-B-3 | fight:0-B-4 | ref:starter | ref:road49 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 big | 92% | 96% | 54% | 88% | 100% | 25% | 79% |
| 2 family:flying | 79% | 88% | 54% | 92% | 100% | 38% | 71% |
| 3 swarm | 79% | 96% | 67% | 92% | 92% | 21% | 71% |
| 4 open | 29% | 88% | 50% | 88% | 96% | 29% | 63% |
