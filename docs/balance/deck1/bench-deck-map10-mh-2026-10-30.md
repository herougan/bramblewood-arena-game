# Focused decks: Map 10 Briar Garden (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mh --pool anvil-thrush,barkplate-beetle,barrow-leech-bat,bee-forager,bison-bulldozer,briarback-hedgehog,clover-butterfly,cunning-vixen,fawn-scout,field-crow,fungus-gnat-cloud,gallery-orb-weaver,garden-tiger-moth,giant-cave-huntsman,guano-beetle,hawthorn-shieldbug,hedgerow-shrew,ladybird-guard,land-tiller,millipede-hauler,mudpuppy,planarian-splitter,quarry-mole,quillguard,robin-redbreast,roe-deer,slow-worm,terrier-pup,vampire-bat,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor anvil-thrush,barkplate-beetle,barrow-leech-bat,bison-bulldozer,briarback-hedgehog,clover-butterfly,cunning-vixen,fawn-scout,field-crow,gallery-orb-weaver,garden-tiger-moth,hedgerow-shrew,ladybird-guard,land-tiller,quarry-mole,quillguard,roe-deer,terrier-pup --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12940 games in 168 s.

- The list (30): Song Thrush, Bark Beetle, Common Vampire Bat, Bee Forager, American Bison, Briarback Hedgehog, Clouded Yellow, Red Fox, White-tailed Deer, Hooded Crow, Fungus Gnat, Orb-weaver Spider, Garden Tiger Moth, Huntsman Spider, Guano Beetle, Hawthorn Shieldbug, Common Shrew, Ladybird, Land Tiller, Millipede, Mudpuppy, Planarian, European Mole, Porcupine, Robin Redbreast, Roe Deer, Slow-worm, Terrier Pup, Vampire Bat, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 12-1 skirmish's deck; 12-2 skirmish's deck; 12-3 skirmish's deck; 12-4 skirmish's deck; 12-5 elite's deck; 12-6 elite's deck; 12-7 boss's deck; reference starter deck under 12-1's field; reference deck (Map 10) under 12-2's field; expected player deck (expectedPlayerDeck) under 12-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (14 copies at 0 Lumber); guard x11; flying x6 | 89% (85%-93%) | 0.3 | 0: 14, 1: 6 | 4x Mudpuppy, 4x Terrier Pup, 3x Fungus Gnat, 3x Garden Tiger Moth, 3x Porcupine, 3x Wolf Spider | 0 |
| 2 | swarm | swarm (14 copies at 0 Lumber); flying x8 | 86% (82%-90%) | 0.3 | 0: 14, 1: 6 | 4x Hooded Crow, 4x Garden Tiger Moth, 4x Ladybird, 3x European Mole, 3x Wolf Spider, 2x Common Shrew | 14 |
| 3 | family:flying | swarm (14 copies at 0 Lumber); flying x10 | 86% (82%-90%) | 0.3 | 0: 14, 1: 6 | 4x Hooded Crow, 4x Garden Tiger Moth, 4x Common Shrew, 3x Huntsman Spider, 3x Wolf Spider, 2x Fungus Gnat | 12 |
| 4 | big | big (8 copies at 1+ Lumber, average 0.4); flying x8; guard x7 | 79% (74%-84%) | 0.4 | 0: 12, 1: 8 | 4x Hooded Crow, 4x Garden Tiger Moth, 4x Mudpuppy, 3x Huntsman Spider, 3x Porcupine, 2x Roe Deer | 10 |

## Per opponent

| Deck | fight:12-1 | fight:12-2 | fight:12-3 | fight:12-4 | fight:12-5 | fight:12-6 | fight:12-7 | ref:starter | ref:road10 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 100% | 96% | 96% | 96% | 96% | 75% | 88% | 92% | 67% | 83% |
| 2 swarm | 100% | 100% | 92% | 92% | 92% | 79% | 83% | 79% | 75% | 71% |
| 3 family:flying | 96% | 100% | 96% | 75% | 96% | 83% | 79% | 92% | 63% | 83% |
| 4 big | 96% | 92% | 92% | 71% | 83% | 79% | 71% | 83% | 42% | 83% |
