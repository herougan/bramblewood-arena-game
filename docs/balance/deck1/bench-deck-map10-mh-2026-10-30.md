# Focused decks: Map 10 Briar Garden (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mh --pool anvil-thrush,barkplate-beetle,barrow-leech-bat,bee-forager,bison-bulldozer,briarback-hedgehog,clover-butterfly,cunning-vixen,fawn-scout,field-crow,fungus-gnat-cloud,gallery-orb-weaver,garden-tiger-moth,giant-cave-huntsman,guano-beetle,hawthorn-shieldbug,hedgehog-scout,hedgerow-shrew,ladybird-guard,land-tiller,millipede-hauler,mudpuppy,planarian-splitter,quarry-mole,quillguard,robin-redbreast,roe-deer,terrier-pup,vampire-bat,water-shrew,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:flying,open --anchor anvil-thrush,barkplate-beetle,barrow-leech-bat,bison-bulldozer,briarback-hedgehog,clover-butterfly,cunning-vixen,fawn-scout,field-crow,gallery-orb-weaver,garden-tiger-moth,hedgerow-shrew,ladybird-guard,land-tiller,quarry-mole,quillguard,robin-redbreast,roe-deer,terrier-pup --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13280 games in 189 s.

- The list (31): Song Thrush, Bark Beetle, Common Vampire Bat, Bee Forager, American Bison, Briarback Hedgehog, Clouded Yellow, Red Fox, White-tailed Deer, Hooded Crow, Fungus Gnat, Orb-weaver Spider, Garden Tiger Moth, Huntsman Spider, Guano Beetle, Hawthorn Shieldbug, Hedgehog Scout, Common Shrew, Ladybird, Land Tiller, Millipede, Mudpuppy, Planarian, European Mole, Porcupine, Robin Redbreast, Roe Deer, Terrier Pup, Vampire Bat, Water Shrew, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 12-1 skirmish's deck; 12-2 skirmish's deck; 12-3 skirmish's deck; 12-4 skirmish's deck; 12-5 elite's deck; 12-6 elite's deck; 12-7 boss's deck; reference starter deck under 12-1's field; reference deck (Map 10) under 12-2's field; expected player deck (expectedPlayerDeck) under 12-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (10 copies at 1+ Lumber, average 0.5) | 82% (77%-86%) | 0.5 | 0: 10, 1: 10 | 4x Hooded Crow, 4x European Mole, 3x White-tailed Deer, 3x Guano Beetle, 3x Porcupine, 3x Wolf Spider | 0 |
| 2 | swarm | swarm (14 copies at 0 Lumber); guard x14; spite x6 | 81% (76%-85%) | 0.3 | 0: 14, 1: 6 | 4x Mudpuppy, 4x Terrier Pup, 3x Briarback Hedgehog, 3x Garden Tiger Moth, 3x Porcupine, 3x Vampire Bat | 17 |
| 3 | family:flying | swarm (16 copies at 0 Lumber); flying x10; night x7 | 73% (67%-78%) | 0.2 | 0: 16, 1: 4 | 4x Garden Tiger Moth, 4x Mudpuppy, 4x European Mole, 3x Fungus Gnat, 3x Vampire Bat, 2x Terrier Pup | 16 |
| 4 | big | big (8 copies at 1+ Lumber, average 0.4); guard x7 | 71% (66%-76%) | 0.4 | 0: 12, 1: 8 | 4x Song Thrush, 4x Briarback Hedgehog, 4x European Mole, 3x Mudpuppy, 3x Vampire Bat, 2x Hooded Crow | 14 |

## Per opponent

| Deck | fight:12-1 | fight:12-2 | fight:12-3 | fight:12-4 | fight:12-5 | fight:12-6 | fight:12-7 | ref:starter | ref:road10 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 96% | 79% | 100% | 92% | 88% | 96% | 67% | 83% | 29% | 88% |
| 2 swarm | 100% | 96% | 96% | 71% | 83% | 92% | 67% | 88% | 38% | 79% |
| 3 family:flying | 100% | 83% | 75% | 63% | 83% | 92% | 54% | 67% | 38% | 71% |
| 4 big | 96% | 83% | 88% | 54% | 67% | 88% | 38% | 92% | 33% | 75% |
