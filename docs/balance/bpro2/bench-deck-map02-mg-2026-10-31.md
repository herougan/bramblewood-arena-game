# Focused decks: Map 2 Smugglers' Grotto (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mg --pool driftwood-crab,limpet-clinger,octopus-tactician,open-ocean-hermit-crab,oystercatcher,pincushion-urchin,raccoon-nightcrew --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:tide,family:armor,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6984 games in 203 s.

- The list (7): Driftwood Crab, Limpet, Common Octopus, Hermit Crab, Oystercatcher, Pincushion Urchin, Raccoon Nightcrew.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-B-1 skirmish's deck; 2-B-2 elite's deck; 2-B-3 elite's deck; 2-B-4 elite's deck; mg-c1 skirmish's deck; mg-c2 skirmish's deck; reference starter deck under 2-B-1's field; reference deck (Map 8) under 2-B-2's field; expected player deck (expectedPlayerDeck) under 2-B-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (8 copies at 1+ Lumber, average 0.6); economy (4 resource makers); tide x16; armor x12 | 77% (73%-82%) | 0.6 | 0: 12, 1: 4, 2: 4 | 4x Driftwood Crab, 4x Limpet, 4x Common Octopus, 4x Hermit Crab, 4x Pincushion Urchin | 0 |
| 2 | big | big (9 copies at 1+ Lumber, average 0.7); economy (4 resource makers); tide x16; armor x11 | 76% (71%-81%) | 0.65 | 0: 11, 1: 5, 2: 4 | 4x Driftwood Crab, 4x Common Octopus, 4x Hermit Crab, 4x Pincushion Urchin, 3x Limpet, 1x Oystercatcher | 1 |
| 3 | family:armor | big (9 copies at 1+ Lumber, average 0.6); tide x18; armor x8 | 65% (60%-70%) | 0.6 | 0: 11, 1: 6, 2: 3 | 4x Limpet, 4x Hermit Crab, 4x Oystercatcher, 3x Common Octopus, 3x Pincushion Urchin, 2x Raccoon Nightcrew | 6 |
| 4 | family:tide | big (14 copies at 1+ Lumber, average 0.9); tide x13; armor x7 | 64% (59%-69%) | 0.9 | 0: 6, 1: 10, 2: 4 | 4x Common Octopus, 4x Hermit Crab, 4x Raccoon Nightcrew, 3x Driftwood Crab, 3x Oystercatcher, 2x Pincushion Urchin | 7 |

## Per opponent

| Deck | fight:2-B-1 | fight:2-B-2 | fight:2-B-3 | fight:2-B-4 | fight:mg-c1 | fight:mg-c2 | ref:starter | ref:road8 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 open | 100% | 96% | 100% | 100% | 71% | 75% | 92% | 29% | 33% |
| 2 big | 100% | 96% | 88% | 100% | 67% | 79% | 88% | 33% | 33% |
| 3 family:armor | 96% | 79% | 92% | 92% | 67% | 54% | 79% | 8% | 17% |
| 4 family:tide | 79% | 83% | 92% | 96% | 63% | 50% | 83% | 8% | 25% |
