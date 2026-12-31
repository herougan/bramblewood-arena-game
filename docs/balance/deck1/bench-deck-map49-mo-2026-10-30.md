# Focused decks: Map 49 The Old Bramble (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mo --pool amber-cicada,badger-berserker,barkplate-beetle,battlement-heron,beetle-grunt,carrion-fly-swarm,eagle-owl-quartermaster,echidna-quillshot,ent,firetail-trickster,garden-tiger-moth,glass-octopus,glow-worm,grass-snake,grave-grin-hyena,hedgehog-herbalist,jay-pilferer,ladybird-guard,leopard-slug,moonlit-assassin-bug,night-watchman,owl-sentinel,phoenix-mushrooms,praying-mantis-striker,skunk-gasser,smoke-raccoon,stag-beetle,stoat-cutthroat,strangler-fig-sapling,strangler-vine,trapdoor-spider,tusked-vanguard,wolf-spider-mother,woodpecker-sapper --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor barkplate-beetle,beetle-grunt,carrion-fly-swarm,ent,firetail-trickster,garden-tiger-moth,glow-worm,grass-snake,hedgehog-herbalist,moonlit-assassin-bug,night-watchman,owl-sentinel,phoenix-mushrooms,praying-mantis-striker,skunk-gasser,smoke-raccoon,stag-beetle,strangler-fig-sapling,strangler-vine,trapdoor-spider,tusked-vanguard,wolf-spider-mother --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13020 games in 187 s.

- The list (34): Cicada, Badger, Bark Beetle, Grey Heron, Beetle Grunt, Carrion Fly, Eagle-Owl, Short-beaked Echidna, Barn Owl, Firetail Trickster, Garden Tiger Moth, Glass Octopus, Glow-worm, Grass Snake, Grave-Grin Hyena, Hedgehog Matron, Eurasian Jay, Ladybird, Leopard Slug, Moonlit Assassin Bug, Night Watchman, Owl Sentinel, Honey Fungus, Praying Mantis Striker, Skunk Gasser, Smokescreen Raccoon, Stag Beetle, Stoat, Strangler Fig Sapling, Strangler Fig, Trapdoor Spider, Tusked Vanguard, Wolf Spider, Woodpecker Sapper.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 0-B-1 skirmish's deck; 0-B-2 skirmish's deck; 0-B-3 skirmish's deck; 0-B-4 miniboss's deck; reference starter deck under 0-B-1's field; reference deck (Map 49) under 0-B-2's field; expected player deck (expectedPlayerDeck) under 0-B-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (17 copies at 0 Lumber); swarm x6; flying x6 | 92% (88%-96%) | 0.15 | 0: 17, 1: 3 | 4x Grave-Grin Hyena, 4x Ladybird, 3x Beetle Grunt, 3x Garden Tiger Moth, 3x Night Watchman, 3x Wolf Spider | 7 |
| 2 | big | big (9 copies at 1+ Lumber, average 0.5); swarm x7; armor x6 | 80% (74%-85%) | 0.45 | 0: 11, 1: 9 | 4x Beetle Grunt, 4x Garden Tiger Moth, 4x Strangler Fig Sapling, 3x Tusked Vanguard, 3x Wolf Spider, 2x Stag Beetle | 13 |
| 3 | open | swarm (17 copies at 0 Lumber); flying x7; night x7 | 79% (73%-85%) | 0.15 | 0: 17, 1: 3 | 4x Garden Tiger Moth, 4x Grave-Grin Hyena, 3x Beetle Grunt, 3x Leopard Slug, 3x Night Watchman, 3x Praying Mantis Striker | 0 |
| 4 | family:flying | swarm (14 copies at 0 Lumber); flying x10; swarm x6 | 72% (66%-79%) | 0.3 | 0: 14, 1: 6 | 4x Garden Tiger Moth, 4x Glow-worm, 3x Carrion Fly, 3x Night Watchman, 3x Praying Mantis Striker, 3x Wolf Spider | 10 |

## Per opponent

| Deck | fight:0-B-1 | fight:0-B-2 | fight:0-B-3 | fight:0-B-4 | ref:starter | ref:road49 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 swarm | 79% | 96% | 88% | 100% | 100% | 88% | 92% |
| 2 big | 88% | 83% | 83% | 100% | 96% | 42% | 67% |
| 3 open | 75% | 83% | 50% | 96% | 100% | 75% | 75% |
| 4 family:flying | 75% | 79% | 54% | 83% | 92% | 54% | 67% |
