# Focused decks: Map 10 Briar Garden (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mh --pool anvil-thrush,barkplate-beetle,barrow-leech-bat,bee-forager,bison-bulldozer,briarback-hedgehog,clover-butterfly,cunning-vixen,fawn-scout,field-crow,field-vole,fungus-gnat-cloud,gallery-orb-weaver,gannet-nestweaver,garden-tiger-moth,giant-cave-huntsman,guano-beetle,hawthorn-shieldbug,hedgerow-shrew,ladybird-guard,land-tiller,millipede-hauler,mudpuppy,nutria-reedcutter,planarian-splitter,quarry-mole,quillguard,robin-redbreast,roe-deer,terrier-pup,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor anvil-thrush,barkplate-beetle,barrow-leech-bat,bison-bulldozer,briarback-hedgehog,clover-butterfly,cunning-vixen,fawn-scout,field-crow,gallery-orb-weaver,garden-tiger-moth,hedgerow-shrew,ladybird-guard,land-tiller,quarry-mole,quillguard,robin-redbreast,roe-deer,terrier-pup --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13560 games in 170 s.

- The list (31): Song Thrush, Bark Beetle, Common Vampire Bat, Bee Forager, American Bison, Briarback Hedgehog, Clouded Yellow, Red Fox, White-tailed Deer, Hooded Crow, Field Vole, Fungus Gnat, Orb-weaver Spider, Northern Gannet, Garden Tiger Moth, Huntsman Spider, Guano Beetle, Hawthorn Shieldbug, Common Shrew, Ladybird, Land Tiller, Millipede, Mudpuppy, Nutria, Planarian, European Mole, Porcupine, Robin Redbreast, Roe Deer, Terrier Pup, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 12-1 skirmish's deck; 12-2 skirmish's deck; 12-3 skirmish's deck; 12-4 skirmish's deck; 12-5 elite's deck; 12-6 elite's deck; 12-7 boss's deck; reference starter deck under 12-1's field; reference deck (Map 10) under 12-2's field; expected player deck (expectedPlayerDeck) under 12-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (10 copies at 1+ Lumber, average 0.5); guard x7 | 95% (92%-97%) | 0.5 | 0: 10, 1: 10 | 4x Planarian, 4x Terrier Pup, 3x Song Thrush, 3x Field Vole, 3x Porcupine, 3x Wolf Spider | 7 |
| 2 | open | swarm (15 copies at 0 Lumber); guard x9 | 94% (91%-97%) | 0.25 | 0: 15, 1: 5 | 4x Song Thrush, 4x Field Vole, 4x Terrier Pup, 3x Common Shrew, 3x Porcupine, 2x Hawthorn Shieldbug | 0 |
| 3 | swarm | swarm (14 copies at 0 Lumber) | 92% (88%-95%) | 0.3 | 0: 14, 1: 6 | 4x Song Thrush, 4x Field Vole, 4x Hawthorn Shieldbug, 4x Ladybird, 2x Orb-weaver Spider, 2x Common Shrew | 8 |
| 4 | family:flying | swarm (14 copies at 0 Lumber); economy (4 resource makers); flying x8 | 72% (67%-77%) | 0.3 | 0: 14, 1: 6 | 4x Hooded Crow, 4x Northern Gannet, 4x European Mole, 3x White-tailed Deer, 3x Terrier Pup, 2x Porcupine | 15 |

## Per opponent

| Deck | fight:12-1 | fight:12-2 | fight:12-3 | fight:12-4 | fight:12-5 | fight:12-6 | fight:12-7 | ref:starter | ref:road10 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 100% | 100% | 96% | 100% | 88% | 100% | 79% | 100% | 83% | 100% |
| 2 open | 100% | 96% | 83% | 96% | 96% | 96% | 96% | 100% | 79% | 96% |
| 3 swarm | 100% | 100% | 88% | 96% | 83% | 96% | 92% | 100% | 71% | 92% |
| 4 family:flying | 96% | 79% | 63% | 100% | 67% | 88% | 42% | 79% | 38% | 67% |
