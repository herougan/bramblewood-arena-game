# Focused decks: Map 6 The Sunken Grove (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map ms --pool constrictor-coil,cottonmouth-matriarch,cypress-root-lurker,hedgehog-herbalist,mudpuppy,muskrat-reedgatherer,newt-doctor,nutria-reedcutter,river-carp,swamp-alligator,velvet-worm --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:guard,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6874 games in 119 s.

- The list (11): Burmese Python, Cottonmouth, Black Caiman, Hedgehog Matron, Mudpuppy, Muskrat, Eastern Newt, Nutria, Common Carp, American Alligator, Velvet Worm.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 5-A-1 skirmish's deck; 5-A-2 skirmish's deck; 5-A-3 skirmish's deck; 5-A-4 boss's deck; reference starter deck under 5-A-1's field; reference deck (Map 15) under 5-A-2's field; expected player deck (expectedPlayerDeck) under 5-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (10 copies at 1+ Lumber, average 0.5) | 81% (76%-86%) | 0.5 | 0: 10, 1: 10 | 4x Mudpuppy, 4x Nutria, 4x Velvet Worm, 3x Cottonmouth, 3x Hedgehog Matron, 2x Muskrat | 0 |
| 2 | family:guard | guard x8; heal x8 | 80% (76%-85%) | 0.35 | 0: 13, 1: 7 | 4x Black Caiman, 4x Mudpuppy, 4x Eastern Newt, 3x Hedgehog Matron, 3x Common Carp, 2x Nutria | 11 |
| 3 | big | big (8 copies at 1+ Lumber, average 0.4); heal x8 | 79% (74%-84%) | 0.4 | 0: 12, 1: 8 | 4x Mudpuppy, 4x Muskrat, 4x Eastern Newt, 3x Hedgehog Matron, 3x Velvet Worm, 2x Cottonmouth | 6 |
| 4 | swarm | swarm (15 copies at 0 Lumber); heal x7 | 79% (74%-83%) | 0.25 | 0: 15, 1: 5 | 4x Eastern Newt, 4x Nutria, 4x Common Carp, 3x Mudpuppy, 3x Velvet Worm, 2x Hedgehog Matron | 8 |

## Per opponent

| Deck | fight:5-A-1 | fight:5-A-2 | fight:5-A-3 | fight:5-A-4 | ref:starter | ref:road15 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 open | 96% | 96% | 79% | 42% | 100% | 71% | 83% |
| 2 family:guard | 100% | 100% | 92% | 42% | 100% | 46% | 83% |
| 3 big | 100% | 96% | 83% | 29% | 100% | 54% | 92% |
| 4 swarm | 100% | 92% | 100% | 38% | 100% | 25% | 96% |
