# Focused decks: Map 3 Smugglers' Grotto (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mg --pool driftwood-crab,limpet-clinger,octopus-tactician,open-ocean-hermit-crab,pincushion-urchin,raccoon-nightcrew --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:tide,family:armor,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 3996 games in 114 s.

- The list (6): Driftwood Crab, Limpet, Common Octopus, Hermit Crab, Pincushion Urchin, Raccoon Nightcrew.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-B-1 skirmish's deck; 2-B-2 elite's deck; 2-B-3 elite's deck; 2-B-4 elite's deck; mg-c1 skirmish's deck; mg-c2 skirmish's deck; reference starter deck under 2-B-1's field; reference deck (Map 8) under 2-B-2's field; expected player deck (expectedPlayerDeck) under 2-B-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big + family:tide + family:armor + open | big (8 copies at 1+ Lumber, average 0.6); tide x16; armor x8 | 71% (65%-77%) | 0.6 | 0: 12, 1: 4, 2: 4 | 4x Limpet, 4x Common Octopus, 4x Hermit Crab, 4x Pincushion Urchin, 4x Raccoon Nightcrew | 0 |

## Per opponent

| Deck | fight:2-B-1 | fight:2-B-2 | fight:2-B-3 | fight:2-B-4 | fight:mg-c1 | fight:mg-c2 | ref:starter | ref:road8 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 big + family:tide + family:armor + open | 88% | 71% | 92% | 71% | 75% | 75% | 75% | 50% | 42% |
