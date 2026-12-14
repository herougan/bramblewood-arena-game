# Focused decks: Map 3 Smugglers' Grotto (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mg --pool bee-forager,bombardier-beetle,driftwood-crab,gannet-nestweaver,grey-seal-bull,hawthorn-shieldbug,hedgehog-scout,kittiwake-flock,limpet-clinger,mudpuppy,nutria-reedcutter,octopus-tactician,open-ocean-hermit-crab,oystercatcher,pincushion-urchin,planarian-splitter,puffin-diver,raccoon-nightcrew --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor driftwood-crab,limpet-clinger,octopus-tactician,open-ocean-hermit-crab,pincushion-urchin,raccoon-nightcrew --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12798 games in 311 s.

- The list (18): Bee Forager, Bombardier Beetle, Driftwood Crab, Northern Gannet, Grey Seal, Hawthorn Shieldbug, Hedgehog Scout, Kittiwake, Limpet, Mudpuppy, Nutria, Common Octopus, Hermit Crab, Oystercatcher, Pincushion Urchin, Planarian, Atlantic Puffin, Raccoon Nightcrew.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-B-1 skirmish's deck; 2-B-2 elite's deck; 2-B-3 elite's deck; 2-B-4 elite's deck; mg-c1 skirmish's deck; mg-c2 skirmish's deck; reference starter deck under 2-B-1's field; reference deck (Map 8) under 2-B-2's field; expected player deck (expectedPlayerDeck) under 2-B-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (9 copies at 1+ Lumber, average 0.7); tide x11; armor x7 | 79% (74%-84%) | 0.65 | 0: 11, 1: 5, 2: 4 | 4x Nutria, 4x Common Octopus, 4x Hermit Crab, 3x Northern Gannet, 3x Grey Seal, 2x Raccoon Nightcrew | 16 |
| 2 | swarm | swarm (15 copies at 0 Lumber); tide x17; guard x7 | 76% (71%-81%) | 0.35 | 0: 15, 1: 3, 2: 2 | 4x Mudpuppy, 4x Hermit Crab, 4x Pincushion Urchin, 3x Kittiwake, 3x Atlantic Puffin, 2x Common Octopus | 13 |
| 3 | open | swarm (14 copies at 0 Lumber); tide x10; flying x8 | 74% (69%-79%) | 0.5 | 0: 14, 1: 2, 2: 4 | 4x Bee Forager, 4x Kittiwake, 4x Limpet, 4x Common Octopus, 2x Bombardier Beetle, 2x Pincushion Urchin | 0 |
| 4 | economy | big (10 copies at 1+ Lumber, average 0.7); economy (8 resource makers); tide x12; armor x6 | 71% (66%-76%) | 0.7 | 0: 10, 1: 6, 2: 4 | 4x Driftwood Crab, 4x Northern Gannet, 4x Common Octopus, 4x Pincushion Urchin, 2x Hermit Crab, 2x Atlantic Puffin | 14 |

## Per opponent

| Deck | fight:2-B-1 | fight:2-B-2 | fight:2-B-3 | fight:2-B-4 | fight:mg-c1 | fight:mg-c2 | ref:starter | ref:road8 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 big | 100% | 100% | 100% | 92% | 54% | 75% | 83% | 63% | 46% |
| 2 swarm | 96% | 96% | 96% | 83% | 88% | 67% | 83% | 58% | 17% |
| 3 open | 88% | 92% | 88% | 79% | 83% | 83% | 67% | 63% | 25% |
| 4 economy | 88% | 83% | 100% | 83% | 58% | 71% | 83% | 50% | 21% |
