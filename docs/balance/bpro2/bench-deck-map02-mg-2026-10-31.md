# Focused decks: Map 2 Smugglers' Grotto (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mg --pool driftwood-crab,limpet-clinger,octopus-tactician,open-ocean-hermit-crab,oystercatcher,pincushion-urchin,raccoon-nightcrew --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:tide,family:armor,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6948 games in 243 s.

- The list (7): Driftwood Crab, Limpet, Common Octopus, Hermit Crab, Oystercatcher, Pincushion Urchin, Raccoon Nightcrew.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-B-1 skirmish's deck; 2-B-2 elite's deck; 2-B-3 elite's deck; 2-B-4 elite's deck; mg-c1 skirmish's deck; mg-c2 skirmish's deck; reference starter deck under 2-B-1's field; reference deck (Map 8) under 2-B-2's field; expected player deck (expectedPlayerDeck) under 2-B-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (9 copies at 1+ Lumber, average 0.7); tide x17; armor x10 | 77% (72%-82%) | 0.65 | 0: 11, 1: 5, 2: 4 | 4x Limpet, 4x Common Octopus, 4x Pincushion Urchin, 3x Driftwood Crab, 3x Hermit Crab, 2x Oystercatcher | 7 |
| 2 | family:armor | big (12 copies at 1+ Lumber, average 0.8); economy (4 resource makers); tide x12; armor x8 | 76% (72%-81%) | 0.8 | 0: 8, 1: 8, 2: 4 | 4x Driftwood Crab, 4x Common Octopus, 4x Hermit Crab, 4x Pincushion Urchin, 4x Raccoon Nightcrew | 6 |
| 3 | family:tide | big (15 copies at 1+ Lumber, average 0.9); economy (4 resource makers); tide x13; armor x8 | 70% (66%-75%) | 0.95 | 0: 5, 1: 11, 2: 4 | 4x Driftwood Crab, 4x Limpet, 4x Common Octopus, 4x Oystercatcher, 3x Raccoon Nightcrew, 1x Pincushion Urchin | 6 |
| 4 | open | big (11 copies at 1+ Lumber, average 0.6); economy (4 resource makers); tide x13; armor x10 | 68% (63%-72%) | 0.55 | 0: 9, 1: 11 | 4x Driftwood Crab, 4x Hermit Crab, 4x Oystercatcher, 3x Pincushion Urchin, 3x Raccoon Nightcrew, 2x Limpet | 0 |

## Per opponent

| Deck | fight:2-B-1 | fight:2-B-2 | fight:2-B-3 | fight:2-B-4 | fight:mg-c1 | fight:mg-c2 | ref:starter | ref:road8 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 big | 96% | 96% | 88% | 100% | 67% | 75% | 83% | 33% | 58% |
| 2 family:armor | 92% | 92% | 92% | 96% | 71% | 83% | 92% | 13% | 58% |
| 3 family:tide | 96% | 92% | 92% | 92% | 75% | 67% | 75% | 13% | 33% |
| 4 open | 92% | 88% | 96% | 96% | 71% | 33% | 79% | 4% | 50% |
