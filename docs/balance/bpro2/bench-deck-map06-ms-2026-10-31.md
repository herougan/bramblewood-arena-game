# Focused decks: Map 6 The Sunken Grove (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map ms --pool constrictor-coil,cottonmouth-matriarch,cypress-root-lurker,hedgehog-herbalist,mudpuppy,muskrat-reedgatherer,newt-doctor,nutria-reedcutter,river-carp,swamp-alligator,velvet-worm --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:guard,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6916 games in 180 s.

- The list (11): Burmese Python, Cottonmouth, Black Caiman, Hedgehog Matron, Mudpuppy, Muskrat, Eastern Newt, Nutria, Common Carp, American Alligator, Velvet Worm.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 5-A-1 skirmish's deck; 5-A-2 skirmish's deck; 5-A-3 skirmish's deck; 5-A-4 boss's deck; reference starter deck under 5-A-1's field; reference deck (Map 15) under 5-A-2's field; expected player deck (expectedPlayerDeck) under 5-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber); heal x7 | 79% (74%-84%) | 0.25 | 0: 15, 1: 5 | 4x Muskrat, 4x Eastern Newt, 4x Nutria, 3x Hedgehog Matron, 3x Mudpuppy, 2x Black Caiman | 7 |
| 2 | big | big (8 copies at 1+ Lumber, average 0.4); heal x8 | 79% (74%-84%) | 0.4 | 0: 12, 1: 8 | 4x Mudpuppy, 4x Muskrat, 4x Eastern Newt, 3x Hedgehog Matron, 3x Velvet Worm, 2x Cottonmouth | 7 |
| 3 | open | swarm (15 copies at 0 Lumber); heal x7 | 74% (69%-80%) | 0.25 | 0: 15, 1: 5 | 4x Muskrat, 4x Eastern Newt, 4x Common Carp, 3x Cottonmouth, 3x Mudpuppy, 2x Black Caiman | 0 |
| 4 | family:guard | big (11 copies at 1+ Lumber, average 0.6); guard x8; heal x8 | 73% (68%-79%) | 0.55 | 0: 9, 1: 11 | 4x Black Caiman, 4x Mudpuppy, 4x Eastern Newt, 4x Velvet Worm, 3x Cottonmouth, 1x Nutria | 8 |

## Per opponent

| Deck | fight:5-A-1 | fight:5-A-2 | fight:5-A-3 | fight:5-A-4 | ref:starter | ref:road15 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 96% | 92% | 29% | 92% | 50% | 96% |
| 2 big | 100% | 96% | 83% | 29% | 96% | 54% | 92% |
| 3 open | 92% | 96% | 75% | 38% | 100% | 58% | 63% |
| 4 family:guard | 100% | 88% | 75% | 33% | 100% | 42% | 75% |
