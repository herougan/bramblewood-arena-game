# Focused decks: Map 3 Smugglers' Grotto (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mg --pool bee-forager,bombardier-beetle,driftwood-crab,gannet-nestweaver,grey-seal-bull,gull-thief,hawthorn-shieldbug,hedgehog-scout,kittiwake-flock,limpet-clinger,mudpuppy,nutria-reedcutter,octopus-tactician,open-ocean-hermit-crab,oystercatcher,pincushion-urchin,planarian-splitter,puffin-diver,raccoon-nightcrew,rock-pool-starfish --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor driftwood-crab,gull-thief,limpet-clinger,octopus-tactician,open-ocean-hermit-crab,pincushion-urchin,raccoon-nightcrew,rock-pool-starfish --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13374 games in 299 s.

- The list (20): Bee Forager, Bombardier Beetle, Driftwood Crab, Northern Gannet, Grey Seal, Herring Gull, Hawthorn Shieldbug, Hedgehog Scout, Kittiwake, Limpet, Mudpuppy, Nutria, Common Octopus, Hermit Crab, Oystercatcher, Pincushion Urchin, Planarian, Atlantic Puffin, Raccoon Nightcrew, Common Starfish.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-B-1 skirmish's deck; 2-B-2 elite's deck; 2-B-3 elite's deck; 2-B-4 elite's deck; mg-c1 skirmish's deck; mg-c2 skirmish's deck; reference starter deck under 2-B-1's field; reference deck (Map 8) under 2-B-2's field; expected player deck (expectedPlayerDeck) under 2-B-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | economy | swarm (16 copies at 0 Lumber); economy (6 resource makers); tide x10; flying x10 | 81% (77%-86%) | 0.4 | 0: 16, 2: 4 | 4x Kittiwake, 4x Common Octopus, 3x Northern Gannet, 3x Herring Gull, 3x Mudpuppy, 3x Hermit Crab | 10 |
| 2 | swarm | swarm (16 copies at 0 Lumber); tide x14; flying x6 | 81% (76%-86%) | 0.4 | 0: 16, 2: 4 | 4x Kittiwake, 4x Limpet, 4x Common Octopus, 3x Pincushion Urchin, 3x Common Starfish, 2x Herring Gull | 8 |
| 3 | open | swarm (14 copies at 0 Lumber); economy (4 resource makers); flying x11; tide x9 | 81% (76%-86%) | 0.45 | 0: 14, 1: 3, 2: 3 | 4x Herring Gull, 4x Kittiwake, 3x Bee Forager, 3x Common Octopus, 3x Pincushion Urchin, 3x Atlantic Puffin | 0 |
| 4 | big | big (10 copies at 1+ Lumber, average 0.5); economy (4 resource makers); tide x12; armor x10 | 63% (58%-68%) | 0.5 | 0: 10, 1: 10 | 4x Driftwood Crab, 4x Grey Seal, 4x Kittiwake, 4x Pincushion Urchin, 2x Hermit Crab, 2x Atlantic Puffin | 11 |

## Per opponent

| Deck | fight:2-B-1 | fight:2-B-2 | fight:2-B-3 | fight:2-B-4 | fight:mg-c1 | fight:mg-c2 | ref:starter | ref:road8 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 economy | 100% | 100% | 100% | 96% | 71% | 75% | 75% | 46% | 71% |
| 2 swarm | 92% | 100% | 96% | 83% | 79% | 79% | 83% | 50% | 67% |
| 3 open | 96% | 100% | 96% | 83% | 83% | 83% | 67% | 50% | 71% |
| 4 big | 96% | 100% | 92% | 71% | 54% | 29% | 71% | 13% | 42% |
