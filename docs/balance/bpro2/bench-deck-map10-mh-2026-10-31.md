# Focused decks: Map 10 Briar Garden (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mh --pool anvil-thrush,barkplate-beetle,barrow-leech-bat,bison-bulldozer,briarback-hedgehog,clover-butterfly,cunning-vixen,fawn-scout,field-crow,gallery-orb-weaver,garden-tiger-moth,hedgerow-shrew,ladybird-guard,land-tiller,quarry-mole,quillguard,roe-deer,terrier-pup --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7020 games in 83 s.

- The list (18): Song Thrush, Bark Beetle, Common Vampire Bat, American Bison, Briarback Hedgehog, Clouded Yellow, Red Fox, White-tailed Deer, Hooded Crow, Orb-weaver Spider, Garden Tiger Moth, Common Shrew, Ladybird, Land Tiller, European Mole, Porcupine, Roe Deer, Terrier Pup.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 12-1 skirmish's deck; 12-2 skirmish's deck; 12-3 skirmish's deck; 12-4 skirmish's deck; 12-5 elite's deck; 12-6 elite's deck; 12-7 boss's deck; reference starter deck under 12-1's field; reference deck (Map 10) under 12-2's field; expected player deck (expectedPlayerDeck) under 12-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (16 copies at 0 Lumber); guard x8; flying x8 | 74% (69%-79%) | 0.2 | 0: 16, 1: 4 | 4x American Bison, 4x Hooded Crow, 4x Garden Tiger Moth, 4x Terrier Pup, 3x Ladybird, 1x Common Shrew | 0 |
| 2 | big | big (8 copies at 1+ Lumber, average 0.4); flying x11; guard x9 | 69% (64%-74%) | 0.4 | 0: 12, 1: 8 | 4x Hooded Crow, 4x Garden Tiger Moth, 4x Terrier Pup, 3x Common Vampire Bat, 3x Porcupine, 2x American Bison | 6 |
| 3 | swarm | swarm (14 copies at 0 Lumber); flying x11 | 65% (60%-71%) | 0.3 | 0: 14, 1: 6 | 4x Clouded Yellow, 4x Hooded Crow, 3x Song Thrush, 3x American Bison, 3x White-tailed Deer, 3x European Mole | 13 |
| 4 | family:flying | swarm (15 copies at 0 Lumber); flying x15 | 65% (59%-71%) | 0.25 | 0: 15, 1: 5 | 4x Song Thrush, 4x Hooded Crow, 4x Garden Tiger Moth, 3x Common Vampire Bat, 3x Common Shrew, 2x Porcupine | 11 |

## Per opponent

| Deck | fight:12-1 | fight:12-2 | fight:12-3 | fight:12-4 | fight:12-5 | fight:12-6 | fight:12-7 | ref:starter | ref:road10 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 92% | 100% | 79% | 79% | 92% | 63% | 54% | 58% | 50% | 75% |
| 2 big | 88% | 100% | 83% | 71% | 83% | 54% | 46% | 71% | 29% | 67% |
| 3 swarm | 79% | 83% | 75% | 71% | 92% | 67% | 46% | 38% | 33% | 71% |
| 4 family:flying | 83% | 88% | 79% | 67% | 79% | 54% | 46% | 46% | 38% | 71% |
