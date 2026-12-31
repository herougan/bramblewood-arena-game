# Focused decks: Map 2 Pebble Beach (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mb --pool anvil-thrush,beachcomber-sanderling,conch-crawler,conch-herald,driftwood-crab,duck-paddler,fiddler-crab-swarm,hedgerow-shrew,limpet-clinger,open-ocean-hermit-crab,oystercatcher,purple-sea-urchin,sea-turtle-elder --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:tide,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6928 games in 140 s.

- The list (13): Song Thrush, Sanderling, Conch, Conch Herald, Driftwood Crab, Duck Paddler, Fiddler Crab Swarm, Common Shrew, Limpet, Hermit Crab, Oystercatcher, Purple Sea Urchin, Green Sea Turtle.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-1 skirmish's deck; 2-2 skirmish's deck; 2-3 skirmish's deck; 2-4 skirmish's deck; 2-5 elite's deck; reference starter deck under 2-1's field; reference deck (Map 2) under 2-2's field; expected player deck (expectedPlayerDeck) under 2-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:tide | swarm (16 copies at 0 Lumber); tide x12; rally x8 | 93% (90%-96%) | 0.2 | 0: 16, 1: 4 | 4x Song Thrush, 4x Conch, 4x Conch Herald, 4x Common Shrew, 4x Purple Sea Urchin | 8 |
| 2 | big | big (8 copies at 1+ Lumber, average 0.4); economy (4 resource makers); tide x9; rally x7 | 92% (88%-95%) | 0.4 | 0: 12, 1: 8 | 4x Conch Herald, 4x Driftwood Crab, 4x Duck Paddler, 3x Song Thrush, 3x Purple Sea Urchin, 2x Conch | 11 |
| 3 | swarm | swarm (16 copies at 0 Lumber); tide x12; armor x8 | 90% (86%-94%) | 0.2 | 0: 16, 1: 4 | 4x Song Thrush, 4x Conch, 4x Conch Herald, 4x Duck Paddler, 4x Hermit Crab | 8 |
| 4 | open | swarm (16 copies at 0 Lumber); economy (4 resource makers); armor x12; tide x8 | 89% (84%-93%) | 0.2 | 0: 16, 1: 4 | 4x Song Thrush, 4x Conch, 4x Driftwood Crab, 4x Common Shrew, 4x Hermit Crab | 0 |

## Per opponent

| Deck | fight:2-1 | fight:2-2 | fight:2-3 | fight:2-4 | fight:2-5 | ref:starter | ref:road2 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 family:tide | 96% | 100% | 100% | 96% | 100% | 96% | 63% | 96% |
| 2 big | 100% | 100% | 100% | 100% | 96% | 100% | 54% | 83% |
| 3 swarm | 100% | 100% | 100% | 100% | 92% | 96% | 54% | 79% |
| 4 open | 96% | 100% | 100% | 96% | 83% | 100% | 63% | 71% |
