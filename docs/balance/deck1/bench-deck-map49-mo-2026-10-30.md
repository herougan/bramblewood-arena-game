# Focused decks: Map 49 The Old Bramble (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mo --pool amber-cicada,badger-berserker,barkplate-beetle,battlement-heron,beetle-grunt,carrion-fly-swarm,eagle-owl-quartermaster,echidna-quillshot,ent,firetail-trickster,garden-tiger-moth,glass-octopus,glow-worm,grass-snake,grave-grin-hyena,hedgehog-herbalist,jay-pilferer,ladybird-guard,leopard-slug,moonlit-assassin-bug,night-watchman,owl-sentinel,phoenix-mushrooms,praying-mantis-striker,skunk-gasser,smoke-raccoon,stag-beetle,stoat-cutthroat,strangler-fig-sapling,strangler-vine,trapdoor-spider,tusked-vanguard,wolf-spider-mother,woodpecker-sapper --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor barkplate-beetle,beetle-grunt,carrion-fly-swarm,ent,firetail-trickster,garden-tiger-moth,glow-worm,grass-snake,hedgehog-herbalist,moonlit-assassin-bug,night-watchman,owl-sentinel,phoenix-mushrooms,praying-mantis-striker,skunk-gasser,smoke-raccoon,stag-beetle,strangler-fig-sapling,strangler-vine,trapdoor-spider,tusked-vanguard,wolf-spider-mother --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12866 games in 178 s.

- The list (34): Cicada, Badger, Bark Beetle, Grey Heron, Beetle Grunt, Carrion Fly, Eagle-Owl, Short-beaked Echidna, Barn Owl, Firetail Trickster, Garden Tiger Moth, Glass Octopus, Glow-worm, Grass Snake, Grave-Grin Hyena, Hedgehog Matron, Eurasian Jay, Ladybird, Leopard Slug, Moonlit Assassin Bug, Night Watchman, Owl Sentinel, Honey Fungus, Praying Mantis Striker, Skunk Gasser, Smokescreen Raccoon, Stag Beetle, Stoat, Strangler Fig Sapling, Strangler Fig, Trapdoor Spider, Tusked Vanguard, Wolf Spider, Woodpecker Sapper.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 0-B-1 skirmish's deck; 0-B-2 skirmish's deck; 0-B-3 skirmish's deck; 0-B-4 miniboss's deck; reference starter deck under 0-B-1's field; reference deck (Map 49) under 0-B-2's field; expected player deck (expectedPlayerDeck) under 0-B-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (17 copies at 0 Lumber); swarm x6; flying x6 | 92% (88%-96%) | 0.15 | 0: 17, 1: 3 | 4x Grave-Grin Hyena, 4x Ladybird, 3x Beetle Grunt, 3x Garden Tiger Moth, 3x Night Watchman, 3x Wolf Spider | 7 |
| 2 | family:flying | swarm (14 copies at 0 Lumber); flying x10 | 86% (82%-91%) | 0.3 | 0: 14, 1: 6 | 4x Garden Tiger Moth, 4x Grave-Grin Hyena, 3x Eagle-Owl, 3x Night Watchman, 3x Tusked Vanguard, 3x Wolf Spider | 6 |
| 3 | big | big (9 copies at 1+ Lumber, average 0.5); swarm x7; armor x6 | 80% (75%-86%) | 0.45 | 0: 11, 1: 9 | 4x Beetle Grunt, 4x Garden Tiger Moth, 4x Strangler Fig Sapling, 3x Tusked Vanguard, 3x Wolf Spider, 2x Stag Beetle | 10 |
| 4 | open | big (9 copies at 1+ Lumber, average 0.5); flying x7; swarm x6 | 75% (69%-81%) | 0.45 | 0: 11, 1: 9 | 4x Garden Tiger Moth, 4x Grave-Grin Hyena, 3x Beetle Grunt, 3x Eagle-Owl, 3x Praying Mantis Striker, 3x Wolf Spider | 0 |

## Per opponent

| Deck | fight:0-B-1 | fight:0-B-2 | fight:0-B-3 | fight:0-B-4 | ref:starter | ref:road49 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 swarm | 79% | 96% | 88% | 100% | 100% | 88% | 92% |
| 2 family:flying | 96% | 96% | 88% | 96% | 96% | 50% | 83% |
| 3 big | 88% | 83% | 83% | 100% | 100% | 42% | 67% |
| 4 open | 75% | 92% | 67% | 96% | 100% | 29% | 67% |
