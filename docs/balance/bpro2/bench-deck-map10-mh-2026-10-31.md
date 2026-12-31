# Focused decks: Map 10 Briar Garden (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mh --pool anvil-thrush,barkplate-beetle,barrow-leech-bat,bison-bulldozer,briarback-hedgehog,clover-butterfly,cunning-vixen,fawn-scout,field-crow,gallery-orb-weaver,garden-tiger-moth,hedgerow-shrew,ladybird-guard,land-tiller,quarry-mole,quillguard,robin-redbreast,roe-deer,terrier-pup --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7320 games in 114 s.

- The list (19): Song Thrush, Bark Beetle, Common Vampire Bat, American Bison, Briarback Hedgehog, Clouded Yellow, Red Fox, White-tailed Deer, Hooded Crow, Orb-weaver Spider, Garden Tiger Moth, Common Shrew, Ladybird, Land Tiller, European Mole, Porcupine, Robin Redbreast, Roe Deer, Terrier Pup.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 12-1 skirmish's deck; 12-2 skirmish's deck; 12-3 skirmish's deck; 12-4 skirmish's deck; 12-5 elite's deck; 12-6 elite's deck; 12-7 boss's deck; reference starter deck under 12-1's field; reference deck (Map 10) under 12-2's field; expected player deck (expectedPlayerDeck) under 12-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); guard x7 | 86% (82%-90%) | 0.3 | 0: 14, 1: 6 | 4x Song Thrush, 4x Land Tiller, 4x Terrier Pup, 3x Briarback Hedgehog, 3x European Mole, 2x Clouded Yellow | 13 |
| 2 | open | guard x7; spite x7 | 83% (78%-87%) | 0.35 | 0: 13, 1: 7 | 4x American Bison, 4x Ladybird, 4x Land Tiller, 3x Song Thrush, 3x Porcupine, 2x Garden Tiger Moth | 0 |
| 3 | big | big (10 copies at 1+ Lumber, average 0.5); spite x11; guard x9 | 74% (69%-79%) | 0.5 | 0: 10, 1: 10 | 4x Briarback Hedgehog, 4x Garden Tiger Moth, 4x Ladybird, 3x European Mole, 3x Porcupine, 2x Terrier Pup | 11 |
| 4 | family:flying | swarm (15 copies at 0 Lumber); flying x11 | 72% (66%-77%) | 0.25 | 0: 15, 1: 5 | 4x Song Thrush, 4x Briarback Hedgehog, 4x Hooded Crow, 4x Robin Redbreast, 3x Garden Tiger Moth, 1x Orb-weaver Spider | 15 |

## Per opponent

| Deck | fight:12-1 | fight:12-2 | fight:12-3 | fight:12-4 | fight:12-5 | fight:12-6 | fight:12-7 | ref:starter | ref:road10 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 92% | 83% | 88% | 96% | 96% | 63% | 96% | 71% | 79% |
| 2 open | 96% | 96% | 79% | 79% | 96% | 96% | 79% | 88% | 38% | 79% |
| 3 big | 92% | 79% | 83% | 75% | 67% | 83% | 46% | 92% | 58% | 67% |
| 4 family:flying | 92% | 67% | 63% | 88% | 83% | 75% | 54% | 83% | 50% | 63% |
