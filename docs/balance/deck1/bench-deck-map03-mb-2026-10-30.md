# Focused decks: Map 3 Pebble Beach (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mb --pool anvil-thrush,bee-forager,bramble-sprout,burrow-rabbit,collector-urchin,conch-crawler,conch-herald,driftwood-crab,duck-paddler,duckling,fiddler-crab-swarm,fleetfootd,garden-snail,grey-seal-bull,gull-thief,hedgehog-scout,hedgerow-shrew,limpet-clinger,meadow-frog,open-ocean-hermit-crab,oystercatcher,pond-duck,purple-sea-urchin,river-carp,robin-redbreast,rock-pool-starfish,sea-turtle-elder,terrier-pup,tide-pool-crab --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor anvil-thrush,collector-urchin,conch-crawler,conch-herald,driftwood-crab,duck-paddler,fiddler-crab-swarm,gull-thief,hedgerow-shrew,limpet-clinger,open-ocean-hermit-crab,oystercatcher,purple-sea-urchin,robin-redbreast,rock-pool-starfish,sea-turtle-elder,tide-pool-crab --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13024 games in 272 s.

- The list (29): Song Thrush, Bee Forager, Bramble Sprout, Burrow Rabbit, Collector Urchin, Conch, Conch Herald, Driftwood Crab, Duck Paddler, Duckling, Fiddler Crab Swarm, Fleetfoot'd, Garden Snail, Grey Seal, Herring Gull, Hedgehog Scout, Common Shrew, Limpet, Meadow Frog, Hermit Crab, Oystercatcher, Pond Duck, Purple Sea Urchin, Common Carp, Robin Redbreast, Common Starfish, Green Sea Turtle, Terrier Pup, Tide Pool Crab.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-1 skirmish's deck; 2-2 skirmish's deck; 2-3 skirmish's deck; 2-4 skirmish's deck; 2-5 elite's deck; reference starter deck under 2-1's field; reference deck (Map 3) under 2-2's field; expected player deck (expectedPlayerDeck) under 2-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (8 copies at 1+ Lumber, average 0.4); tide x20; armor x9 | 76% (71%-81%) | 0.4 | 0: 12, 1: 8 | 4x Conch Herald, 4x Grey Seal, 4x Common Starfish, 3x Fleetfoot'd, 3x Hermit Crab, 2x Collector Urchin | 14 |
| 2 | open | swarm (16 copies at 0 Lumber); tide x15; armor x9 | 72% (67%-77%) | 0.2 | 0: 16, 1: 4 | 4x Duckling, 4x Fleetfoot'd, 4x Limpet, 4x Tide Pool Crab, 3x Conch Herald, 1x Driftwood Crab | 0 |
| 3 | swarm | swarm (16 copies at 0 Lumber); tide x19; armor x7 | 68% (62%-73%) | 0.2 | 0: 16, 1: 4 | 4x Conch Herald, 4x Meadow Frog, 4x Common Starfish, 4x Tide Pool Crab, 3x Collector Urchin, 1x Hedgehog Scout | 13 |
| 4 | economy | big (8 copies at 1+ Lumber, average 0.4); economy (8 resource makers); tide x12; flying x8 | 64% (58%-69%) | 0.4 | 0: 12, 1: 8 | 4x Driftwood Crab, 4x Fleetfoot'd, 4x Herring Gull, 4x Oystercatcher, 2x Collector Urchin, 2x Common Starfish | 15 |

## Per opponent

| Deck | fight:2-1 | fight:2-2 | fight:2-3 | fight:2-4 | fight:2-5 | ref:starter | ref:road3 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 big | 96% | 100% | 92% | 92% | 79% | 92% | 29% | 29% |
| 2 open | 71% | 96% | 100% | 83% | 79% | 83% | 21% | 42% |
| 3 swarm | 88% | 100% | 92% | 83% | 58% | 67% | 29% | 25% |
| 4 economy | 79% | 96% | 79% | 79% | 50% | 71% | 33% | 21% |
