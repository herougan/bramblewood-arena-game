# Focused decks: Map 10 Briar Garden (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mh --pool anvil-thrush,barkplate-beetle,barrow-leech-bat,bison-bulldozer,briarback-hedgehog,clover-butterfly,cunning-vixen,fawn-scout,field-crow,gallery-orb-weaver,garden-tiger-moth,hedgerow-shrew,ladybird-guard,land-tiller,quarry-mole,quillguard,robin-redbreast,roe-deer,terrier-pup --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7140 games in 94 s.

- The list (19): Song Thrush, Bark Beetle, Common Vampire Bat, American Bison, Briarback Hedgehog, Clouded Yellow, Red Fox, White-tailed Deer, Hooded Crow, Orb-weaver Spider, Garden Tiger Moth, Common Shrew, Ladybird, Land Tiller, European Mole, Porcupine, Robin Redbreast, Roe Deer, Terrier Pup.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 12-1 skirmish's deck; 12-2 skirmish's deck; 12-3 skirmish's deck; 12-4 skirmish's deck; 12-5 elite's deck; 12-6 elite's deck; 12-7 boss's deck; reference starter deck under 12-1's field; reference deck (Map 10) under 12-2's field; expected player deck (expectedPlayerDeck) under 12-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (16 copies at 0 Lumber); flying x12; guard x8 | 77% (72%-82%) | 0.2 | 0: 16, 1: 4 | 4x Clouded Yellow, 4x Hooded Crow, 4x Garden Tiger Moth, 4x Terrier Pup, 3x Porcupine, 1x American Bison | 8 |
| 2 | big | big (8 copies at 1+ Lumber, average 0.4); spite x7 | 73% (67%-78%) | 0.4 | 0: 12, 1: 8 | 4x Hooded Crow, 4x Common Shrew, 4x Ladybird, 4x European Mole, 3x Porcupine, 1x American Bison | 12 |
| 3 | open | big (8 copies at 1+ Lumber, average 0.4); guard x9 | 68% (62%-73%) | 0.4 | 0: 12, 1: 8 | 4x Clouded Yellow, 4x Common Shrew, 4x Terrier Pup, 3x Orb-weaver Spider, 3x Porcupine, 2x American Bison | 0 |
| 4 | family:flying | swarm (16 copies at 0 Lumber); flying x8 | 67% (62%-73%) | 0.2 | 0: 16, 1: 4 | 4x Hooded Crow, 4x Garden Tiger Moth, 4x Ladybird, 4x European Mole, 3x Terrier Pup, 1x Song Thrush | 17 |

## Per opponent

| Deck | fight:12-1 | fight:12-2 | fight:12-3 | fight:12-4 | fight:12-5 | fight:12-6 | fight:12-7 | ref:starter | ref:road10 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 96% | 100% | 83% | 54% | 83% | 88% | 83% | 71% | 42% | 67% |
| 2 big | 100% | 92% | 79% | 63% | 79% | 79% | 54% | 75% | 25% | 79% |
| 3 open | 92% | 88% | 83% | 50% | 83% | 83% | 46% | 42% | 33% | 75% |
| 4 family:flying | 92% | 88% | 75% | 58% | 88% | 71% | 54% | 50% | 38% | 58% |
