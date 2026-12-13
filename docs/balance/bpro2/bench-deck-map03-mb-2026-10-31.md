# Focused decks: Map 3 Pebble Beach (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mb --pool anvil-thrush,collector-urchin,conch-crawler,conch-herald,driftwood-crab,duck-paddler,fiddler-crab-swarm,gull-thief,hedgerow-shrew,limpet-clinger,open-ocean-hermit-crab,oystercatcher,purple-sea-urchin,robin-redbreast,rock-pool-starfish,sea-turtle-elder,tide-pool-crab --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,swarm,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7040 games in 142 s.

- The list (17): Song Thrush, Collector Urchin, Conch, Conch Herald, Driftwood Crab, Duck Paddler, Fiddler Crab Swarm, Herring Gull, Common Shrew, Limpet, Hermit Crab, Oystercatcher, Purple Sea Urchin, Robin Redbreast, Common Starfish, Green Sea Turtle, Tide Pool Crab.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-1 skirmish's deck; 2-2 skirmish's deck; 2-3 skirmish's deck; 2-4 skirmish's deck; 2-5 elite's deck; reference starter deck under 2-1's field; reference deck (Map 3) under 2-2's field; expected player deck (expectedPlayerDeck) under 2-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (16 copies at 0 Lumber); tide x16; armor x8 | 63% (57%-69%) | 0.2 | 0: 16, 1: 4 | 4x Conch Herald, 4x Limpet, 4x Robin Redbreast, 4x Common Starfish, 3x Hermit Crab, 1x Fiddler Crab Swarm | 0 |
| 2 | big | big (8 copies at 1+ Lumber, average 0.4); economy (4 resource makers); tide x12; armor x8 | 63% (57%-68%) | 0.4 | 0: 12, 1: 8 | 4x Conch Herald, 4x Driftwood Crab, 4x Common Shrew, 4x Limpet, 4x Common Starfish | 8 |
| 3 | economy | big (8 copies at 1+ Lumber, average 0.4); economy (6 resource makers); tide x12; armor x8 | 55% (49%-61%) | 0.4 | 0: 12, 1: 8 | 4x Conch Herald, 4x Driftwood Crab, 4x Limpet, 4x Purple Sea Urchin, 2x Song Thrush, 2x Herring Gull | 12 |
| 4 | swarm | swarm (16 copies at 0 Lumber); tide x15; armor x7 | 50% (44%-56%) | 0.2 | 0: 16, 1: 4 | 4x Fiddler Crab Swarm, 4x Oystercatcher, 4x Common Starfish, 3x Song Thrush, 3x Conch, 2x Common Shrew | 15 |

## Per opponent

| Deck | fight:2-1 | fight:2-2 | fight:2-3 | fight:2-4 | fight:2-5 | ref:starter | ref:road3 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 open | 88% | 92% | 75% | 75% | 67% | 54% | 17% | 38% |
| 2 big | 83% | 100% | 88% | 50% | 63% | 58% | 29% | 29% |
| 3 economy | 71% | 96% | 83% | 33% | 54% | 54% | 8% | 42% |
| 4 swarm | 63% | 100% | 63% | 50% | 38% | 46% | 17% | 25% |
