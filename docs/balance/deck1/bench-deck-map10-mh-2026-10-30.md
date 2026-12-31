# Focused decks: Map 10 Briar Garden (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mh --pool anvil-thrush,barkplate-beetle,barrow-leech-bat,bee-forager,bison-bulldozer,briarback-hedgehog,clover-butterfly,cunning-vixen,fawn-scout,field-crow,fungus-gnat-cloud,gallery-orb-weaver,gannet-nestweaver,garden-tiger-moth,giant-cave-huntsman,guano-beetle,hawthorn-shieldbug,hedgerow-shrew,ladybird-guard,land-tiller,millipede-hauler,mudpuppy,nutria-reedcutter,planarian-splitter,quarry-mole,quillguard,robin-redbreast,roe-deer,terrier-pup,water-shrew,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor anvil-thrush,barkplate-beetle,barrow-leech-bat,bison-bulldozer,briarback-hedgehog,clover-butterfly,cunning-vixen,fawn-scout,field-crow,gallery-orb-weaver,garden-tiger-moth,hedgerow-shrew,ladybird-guard,land-tiller,quarry-mole,quillguard,robin-redbreast,roe-deer,terrier-pup --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13280 games in 201 s.

- The list (31): Song Thrush, Bark Beetle, Common Vampire Bat, Bee Forager, American Bison, Briarback Hedgehog, Clouded Yellow, Red Fox, White-tailed Deer, Hooded Crow, Fungus Gnat, Orb-weaver Spider, Northern Gannet, Garden Tiger Moth, Huntsman Spider, Guano Beetle, Hawthorn Shieldbug, Common Shrew, Ladybird, Land Tiller, Millipede, Mudpuppy, Nutria, Planarian, European Mole, Porcupine, Robin Redbreast, Roe Deer, Terrier Pup, Water Shrew, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 12-1 skirmish's deck; 12-2 skirmish's deck; 12-3 skirmish's deck; 12-4 skirmish's deck; 12-5 elite's deck; 12-6 elite's deck; 12-7 boss's deck; reference starter deck under 12-1's field; reference deck (Map 10) under 12-2's field; expected player deck (expectedPlayerDeck) under 12-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber) | 83% (79%-88%) | 0.3 | 0: 14, 1: 6 | 4x Ladybird, 4x Robin Redbreast, 4x Terrier Pup, 3x Planarian, 3x Wolf Spider, 2x Song Thrush | 13 |
| 2 | open | big (12 copies at 1+ Lumber, average 0.6) | 83% (78%-87%) | 0.6 | 0: 8, 1: 12 | 4x Nutria, 4x European Mole, 4x Robin Redbreast, 3x Porcupine, 3x Wolf Spider, 2x Hawthorn Shieldbug | 0 |
| 3 | big | big (8 copies at 1+ Lumber, average 0.4); guard x12 | 70% (65%-76%) | 0.4 | 0: 12, 1: 8 | 4x Song Thrush, 4x Garden Tiger Moth, 4x Hawthorn Shieldbug, 4x Terrier Pup, 3x Porcupine, 1x Briarback Hedgehog | 15 |
| 4 | family:flying | big (8 copies at 1+ Lumber, average 0.4); economy (4 resource makers); flying x8; night x8 | 68% (63%-74%) | 0.4 | 0: 12, 1: 8 | 4x Northern Gannet, 4x Garden Tiger Moth, 4x European Mole, 4x Water Shrew, 2x Briarback Hedgehog, 2x Planarian | 16 |

## Per opponent

| Deck | fight:12-1 | fight:12-2 | fight:12-3 | fight:12-4 | fight:12-5 | fight:12-6 | fight:12-7 | ref:starter | ref:road10 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 92% | 71% | 88% | 83% | 79% | 88% | 79% | 71% | 83% |
| 2 open | 96% | 88% | 96% | 92% | 63% | 83% | 67% | 92% | 58% | 92% |
| 3 big | 96% | 79% | 46% | 79% | 75% | 79% | 42% | 88% | 58% | 63% |
| 4 family:flying | 92% | 88% | 38% | 67% | 83% | 83% | 38% | 92% | 46% | 58% |
