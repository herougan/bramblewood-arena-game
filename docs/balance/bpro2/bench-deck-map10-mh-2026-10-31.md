# Focused decks: Map 10 Briar Garden (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mh --pool anvil-thrush,barkplate-beetle,barrow-leech-bat,bison-bulldozer,briarback-hedgehog,clover-butterfly,cunning-vixen,fawn-scout,field-crow,gallery-orb-weaver,garden-tiger-moth,hedgerow-shrew,ladybird-guard,land-tiller,quarry-mole,quillguard,robin-redbreast,roe-deer,terrier-pup --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6680 games in 101 s.

- The list (19): Song Thrush, Bark Beetle, Common Vampire Bat, American Bison, Briarback Hedgehog, Clouded Yellow, Red Fox, White-tailed Deer, Hooded Crow, Orb-weaver Spider, Garden Tiger Moth, Common Shrew, Ladybird, Land Tiller, European Mole, Porcupine, Robin Redbreast, Roe Deer, Terrier Pup.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 12-1 skirmish's deck; 12-2 skirmish's deck; 12-3 skirmish's deck; 12-4 skirmish's deck; 12-5 elite's deck; 12-6 elite's deck; 12-7 boss's deck; reference starter deck under 12-1's field; reference deck (Map 10) under 12-2's field; expected player deck (expectedPlayerDeck) under 12-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber) | 79% (75%-84%) | 0.25 | 0: 15, 1: 5 | 4x Common Shrew, 4x Ladybird, 4x European Mole, 4x Terrier Pup, 3x White-tailed Deer, 1x American Bison | 6 |
| 2 | open | swarm (16 copies at 0 Lumber) | 73% (68%-78%) | 0.2 | 0: 16, 1: 4 | 4x Common Shrew, 4x European Mole, 4x Robin Redbreast, 4x Terrier Pup, 2x Song Thrush, 2x Ladybird | 0 |
| 3 | family:flying | swarm (16 copies at 0 Lumber); flying x8; guard x7 | 69% (63%-74%) | 0.2 | 0: 16, 1: 4 | 4x Hooded Crow, 4x Garden Tiger Moth, 4x Common Shrew, 4x Terrier Pup, 3x Porcupine, 1x Orb-weaver Spider | 12 |
| 4 | big | big (9 copies at 1+ Lumber, average 0.5); guard x10; spite x10 | 64% (58%-69%) | 0.45 | 0: 11, 1: 9 | 4x Ladybird, 4x Terrier Pup, 3x Common Vampire Bat, 3x Briarback Hedgehog, 3x White-tailed Deer, 3x Porcupine | 14 |

## Per opponent

| Deck | fight:12-1 | fight:12-2 | fight:12-3 | fight:12-4 | fight:12-5 | fight:12-6 | fight:12-7 | ref:starter | ref:road10 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 96% | 92% | 75% | 63% | 96% | 92% | 67% | 96% | 38% | 79% |
| 2 open | 100% | 83% | 63% | 63% | 79% | 75% | 46% | 88% | 54% | 79% |
| 3 family:flying | 92% | 88% | 79% | 79% | 63% | 67% | 58% | 58% | 58% | 46% |
| 4 big | 83% | 83% | 63% | 50% | 83% | 71% | 46% | 71% | 38% | 50% |
