# Focused decks: Map 2 Smugglers' Grotto (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mg --pool bee-forager,bombardier-beetle,conch-crawler,driftwood-crab,gannet-nestweaver,great-crested-grebe,grey-seal-bull,hawthorn-shieldbug,limpet-clinger,mudpuppy,nutria-reedcutter,octopus-tactician,open-ocean-hermit-crab,oystercatcher,pincushion-urchin,planarian-splitter,puffin-diver,raccoon-nightcrew,truffle-piglet --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor driftwood-crab,limpet-clinger,octopus-tactician,open-ocean-hermit-crab,oystercatcher,pincushion-urchin,raccoon-nightcrew --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13068 games in 245 s.

- The list (19): Bee Forager, Bombardier Beetle, Conch, Driftwood Crab, Northern Gannet, Great Crested Grebe, Grey Seal, Hawthorn Shieldbug, Limpet, Mudpuppy, Nutria, Common Octopus, Hermit Crab, Oystercatcher, Pincushion Urchin, Planarian, Atlantic Puffin, Raccoon Nightcrew, Pig.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-B-1 skirmish's deck; 2-B-2 elite's deck; 2-B-3 elite's deck; 2-B-4 elite's deck; mg-c1 skirmish's deck; mg-c2 skirmish's deck; reference starter deck under 2-B-1's field; reference deck (Map 8) under 2-B-2's field; expected player deck (expectedPlayerDeck) under 2-B-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); tide x15; armor x10 | 82% (78%-86%) | 0.5 | 0: 14, 1: 2, 2: 4 | 4x Conch, 4x Common Octopus, 4x Hermit Crab, 3x Bee Forager, 3x Mudpuppy, 2x Driftwood Crab | 9 |
| 2 | economy | big (9 copies at 1+ Lumber, average 0.6); economy (7 resource makers); armor x8; tide x7 | 80% (76%-83%) | 0.6 | 0: 11, 1: 6, 2: 3 | 4x Bee Forager, 4x Driftwood Crab, 4x Hermit Crab, 3x Northern Gannet, 3x Common Octopus, 2x Planarian | 16 |
| 3 | open | swarm (14 copies at 0 Lumber); tide x16; armor x10 | 78% (74%-82%) | 0.3 | 0: 14, 1: 6 | 4x Conch, 4x Hermit Crab, 4x Raccoon Nightcrew, 3x Mudpuppy, 3x Pincushion Urchin, 2x Grey Seal | 0 |
| 4 | big | big (10 copies at 1+ Lumber, average 0.6); tide x10 | 75% (71%-79%) | 0.6 | 0: 10, 1: 8, 2: 2 | 4x Great Crested Grebe, 4x Nutria, 4x Hermit Crab, 4x Raccoon Nightcrew, 2x Bee Forager, 2x Common Octopus | 12 |

## Per opponent

| Deck | fight:2-B-1 | fight:2-B-2 | fight:2-B-3 | fight:2-B-4 | fight:mg-c1 | fight:mg-c2 | ref:starter | ref:road8 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 100% | 100% | 100% | 79% | 79% | 88% | 46% | 46% |
| 2 economy | 96% | 100% | 96% | 100% | 83% | 92% | 96% | 33% | 21% |
| 3 open | 100% | 100% | 100% | 100% | 75% | 63% | 92% | 54% | 17% |
| 4 big | 100% | 100% | 100% | 100% | 83% | 54% | 92% | 38% | 13% |
