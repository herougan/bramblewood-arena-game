# Focused decks: Map 6 The Sunken Grove (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map ms --pool constrictor-coil,cottonmouth-matriarch,crocodile-ambusher,cypress-root-lurker,hedgehog-herbalist,mudpuppy,muskrat-reedgatherer,newt-doctor,nutria-reedcutter,river-carp,swamp-alligator --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:bleed,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6608 games in 139 s.

- The list (11): Burmese Python, Cottonmouth, Nile Crocodile, Black Caiman, Hedgehog Matron, Mudpuppy, Muskrat, Eastern Newt, Nutria, Common Carp, American Alligator.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 5-A-1 skirmish's deck; 5-A-2 skirmish's deck; 5-A-3 skirmish's deck; 5-A-4 boss's deck; reference starter deck under 5-A-1's field; reference deck (Map 15) under 5-A-2's field; expected player deck (expectedPlayerDeck) under 5-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (16 copies at 0 Lumber); heal x8 | 85% (79%-90%) | 0.25 | 0: 16, 1: 3, 2: 1 | 4x Mudpuppy, 4x Muskrat, 4x Eastern Newt, 4x Common Carp, 3x Hedgehog Matron, 1x Burmese Python | 9 |
| 2 | big | big (8 copies at 1+ Lumber, average 0.5); heal x8 | 83% (78%-89%) | 0.5 | 0: 12, 1: 6, 2: 2 | 4x Mudpuppy, 4x Eastern Newt, 4x Nutria, 3x Cottonmouth, 3x Hedgehog Matron, 2x Burmese Python | 7 |
| 3 | open | big (8 copies at 1+ Lumber, average 0.4); guard x7 | 83% (77%-88%) | 0.4 | 0: 12, 1: 8 | 4x Mudpuppy, 4x Muskrat, 4x Nutria, 3x Black Caiman, 3x Hedgehog Matron, 2x Cottonmouth | 0 |
| 4 | family:bleed | big (11 copies at 1+ Lumber, average 0.9); bleed x8; heal x6 | 59% (52%-66%) | 0.95 | 0: 9, 1: 3, 2: 8 | 4x Nile Crocodile, 4x Eastern Newt, 4x American Alligator, 3x Hedgehog Matron, 3x Muskrat, 2x Mudpuppy | 12 |

## Per opponent

| Deck | fight:5-A-1 | fight:5-A-2 | fight:5-A-3 | fight:5-A-4 | ref:starter | ref:road15 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 swarm | 96% | 92% | 92% | 79% | 79% | 63% | 92% |
| 2 big | 100% | 92% | 92% | 79% | 88% | 58% | 75% |
| 3 open | 100% | 92% | 92% | 83% | 71% | 67% | 75% |
| 4 family:bleed | 92% | 54% | 75% | 63% | 42% | 33% | 54% |
