# Focused decks: Map 3 Smugglers' Grotto (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mg --pool driftwood-crab,gull-thief,limpet-clinger,octopus-tactician,open-ocean-hermit-crab,pincushion-urchin,raccoon-nightcrew,rock-pool-starfish --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,swarm,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7092 games in 164 s.

- The list (8): Driftwood Crab, Herring Gull, Limpet, Common Octopus, Hermit Crab, Pincushion Urchin, Raccoon Nightcrew, Common Starfish.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-B-1 skirmish's deck; 2-B-2 elite's deck; 2-B-3 elite's deck; 2-B-4 elite's deck; mg-c1 skirmish's deck; mg-c2 skirmish's deck; reference starter deck under 2-B-1's field; reference deck (Map 8) under 2-B-2's field; expected player deck (expectedPlayerDeck) under 2-B-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | economy | big (10 copies at 1+ Lumber, average 0.7); economy (6 resource makers); tide x10 | 80% (74%-85%) | 0.7 | 0: 10, 1: 6, 2: 4 | 4x Herring Gull, 4x Common Octopus, 4x Pincushion Urchin, 4x Raccoon Nightcrew, 2x Driftwood Crab, 2x Common Starfish | 6 |
| 2 | open | big (8 copies at 1+ Lumber, average 0.6); economy (4 resource makers); tide x12 | 75% (70%-81%) | 0.6 | 0: 12, 1: 4, 2: 4 | 4x Herring Gull, 4x Common Octopus, 4x Hermit Crab, 4x Raccoon Nightcrew, 4x Common Starfish | 0 |
| 3 | big | big (8 copies at 1+ Lumber, average 0.6); economy (8 resource makers); tide x12; armor x8 | 75% (70%-80%) | 0.6 | 0: 12, 1: 4, 2: 4 | 4x Driftwood Crab, 4x Herring Gull, 4x Common Octopus, 4x Hermit Crab, 4x Pincushion Urchin | 8 |
| 4 | swarm | swarm (16 copies at 0 Lumber); economy (4 resource makers); tide x16 | 74% (69%-80%) | 0.4 | 0: 16, 2: 4 | 4x Herring Gull, 4x Limpet, 4x Common Octopus, 4x Pincushion Urchin, 4x Common Starfish | 8 |

## Per opponent

| Deck | fight:2-B-1 | fight:2-B-2 | fight:2-B-3 | fight:2-B-4 | fight:mg-c1 | fight:mg-c2 | ref:starter | ref:road8 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 economy | 88% | 96% | 83% | 92% | 75% | 79% | 67% | 58% | 79% |
| 2 open | 96% | 100% | 92% | 67% | 58% | 71% | 75% | 42% | 79% |
| 3 big | 96% | 100% | 100% | 63% | 75% | 67% | 71% | 38% | 67% |
| 4 swarm | 88% | 96% | 96% | 67% | 54% | 63% | 71% | 71% | 63% |
