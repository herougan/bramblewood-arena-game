# Focused decks: Map 32 The Watchtowers (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mrf --pool armored-mastiff,beaver-builder,ember-centipede,great-gate,kamchatka-bear,marching-elephant,moat-snapper,muskrat-lodgekeeper,otter-riverguard,shieldbearer-hound,snow-owl-sentinel,squires-mount,thornwood-palisade,trebuchet-crew,turtle-bastion,war-hound,woodpecker-sapper --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:guard,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6600 games in 291 s.

- The list (17): Armored Mastiff, Beaver, Giant Centipede, Great Gate, Kamchatka Bear, Marching Elephant, Moat Snapper, Muskrat Lodgekeeper, Otter Riverguard, Shieldbearer Hound, Snowy Owl, Squire's Mount, Hedgehog, Trebuchet Crew, Turtle Bastion, War Hound, Woodpecker Sapper.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 27-1 skirmish's deck; 27-2 skirmish's deck; 27-3 skirmish's deck; 27-4 elite's deck; 27-5 skirmish's deck; 27-6 elite's deck; 27-7 miniboss's deck; reference starter deck under 27-1's field; reference deck (Map 32) under 27-2's field; expected player deck (expectedPlayerDeck) under 27-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (12 copies at 1+ Lumber, average 0.8); guard x6 | 70% (65%-75%) | 0.8 | 0: 8, 1: 8, 2: 4 | 4x Beaver, 4x Giant Centipede, 4x Great Gate, 3x Marching Elephant, 3x Squire's Mount, 2x War Hound | 11 |
| 2 | family:guard | big (13 copies at 1+ Lumber, average 0.7); guard x10 | 69% (64%-75%) | 0.65 | 0: 7, 1: 13 | 4x Giant Centipede, 4x Muskrat Lodgekeeper, 3x Beaver, 3x Squire's Mount, 3x Hedgehog, 3x War Hound | 10 |
| 3 | open | big (16 copies at 1+ Lumber, average 1.3); guard x11 | 63% (57%-69%) | 1.3 | 0: 4, 1: 6, 2: 10 | 4x Giant Centipede, 4x Moat Snapper, 4x Turtle Bastion, 3x Squire's Mount, 3x War Hound, 2x Armored Mastiff | 0 |

## Per opponent

| Deck | fight:27-1 | fight:27-2 | fight:27-3 | fight:27-4 | fight:27-5 | fight:27-6 | fight:27-7 | ref:starter | ref:road32 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 88% | 63% | 42% | 83% | 75% | 58% | 71% | 83% | 46% | 92% |
| 2 family:guard | 75% | 67% | 50% | 96% | 63% | 63% | 54% | 79% | 54% | 92% |
| 3 open | 79% | 58% | 46% | 71% | 75% | 54% | 50% | 83% | 46% | 71% |
