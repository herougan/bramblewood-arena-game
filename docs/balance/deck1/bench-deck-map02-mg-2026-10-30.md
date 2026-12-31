# Focused decks: Map 2 Smugglers' Grotto (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mg --pool bee-forager,bombardier-beetle,conch-crawler,driftwood-crab,gannet-nestweaver,grey-seal-bull,hawthorn-shieldbug,kittiwake-flock,limpet-clinger,millipede-hauler,mudpuppy,nutria-reedcutter,octopus-tactician,open-ocean-hermit-crab,oystercatcher,pincushion-urchin,planarian-splitter,puffin-diver,raccoon-nightcrew --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor driftwood-crab,limpet-clinger,octopus-tactician,open-ocean-hermit-crab,oystercatcher,pincushion-urchin,raccoon-nightcrew --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13284 games in 286 s.

- The list (19): Bee Forager, Bombardier Beetle, Conch, Driftwood Crab, Northern Gannet, Grey Seal, Hawthorn Shieldbug, Kittiwake, Limpet, Millipede, Mudpuppy, Nutria, Common Octopus, Hermit Crab, Oystercatcher, Pincushion Urchin, Planarian, Atlantic Puffin, Raccoon Nightcrew.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-B-1 skirmish's deck; 2-B-2 elite's deck; 2-B-3 elite's deck; 2-B-4 elite's deck; mg-c1 skirmish's deck; mg-c2 skirmish's deck; reference starter deck under 2-B-1's field; reference deck (Map 8) under 2-B-2's field; expected player deck (expectedPlayerDeck) under 2-B-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (16 copies at 0 Lumber); tide x15; guard x8 | 90% (86%-94%) | 0.4 | 0: 16, 2: 4 | 4x Kittiwake, 4x Mudpuppy, 4x Common Octopus, 4x Pincushion Urchin, 3x Limpet, 1x Northern Gannet | 12 |
| 2 | economy | economy (7 resource makers); tide x13; armor x9 | 88% (83%-92%) | 0.55 | 0: 13, 1: 3, 2: 4 | 4x Northern Gannet, 4x Common Octopus, 4x Hermit Crab, 3x Driftwood Crab, 3x Mudpuppy, 2x Conch | 13 |
| 3 | open | big (10 copies at 1+ Lumber, average 0.7); economy (4 resource makers); tide x10 | 85% (81%-89%) | 0.7 | 0: 10, 1: 6, 2: 4 | 4x Driftwood Crab, 4x Nutria, 4x Common Octopus, 4x Pincushion Urchin, 2x Bee Forager, 2x Atlantic Puffin | 0 |
| 4 | big | big (10 copies at 1+ Lumber, average 0.7); tide x11; armor x7 | 78% (73%-83%) | 0.65 | 0: 10, 1: 7, 2: 3 | 4x Limpet, 4x Millipede, 4x Pincushion Urchin, 3x Hawthorn Shieldbug, 3x Common Octopus, 2x Kittiwake | 13 |

## Per opponent

| Deck | fight:2-B-1 | fight:2-B-2 | fight:2-B-3 | fight:2-B-4 | fight:mg-c1 | fight:mg-c2 | ref:starter | ref:road8 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 96% | 100% | 100% | 88% | 96% | 88% | 67% | 75% |
| 2 economy | 96% | 92% | 100% | 100% | 83% | 92% | 88% | 63% | 75% |
| 3 open | 100% | 100% | 96% | 100% | 83% | 83% | 92% | 29% | 79% |
| 4 big | 100% | 100% | 100% | 100% | 71% | 71% | 67% | 46% | 46% |
