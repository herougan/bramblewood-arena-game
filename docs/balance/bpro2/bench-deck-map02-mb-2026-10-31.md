# Focused decks: Map 2 Pebble Beach (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mb --pool anvil-thrush,collector-urchin,conch-crawler,conch-herald,driftwood-crab,duck-paddler,fiddler-crab-swarm,hedgerow-shrew,limpet-clinger,open-ocean-hermit-crab,oystercatcher,purple-sea-urchin,sea-turtle-elder --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:tide,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7120 games in 133 s.

- The list (13): Song Thrush, Collector Urchin, Conch, Conch Herald, Driftwood Crab, Duck Paddler, Fiddler Crab Swarm, Common Shrew, Limpet, Hermit Crab, Oystercatcher, Purple Sea Urchin, Green Sea Turtle.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-1 skirmish's deck; 2-2 skirmish's deck; 2-3 skirmish's deck; 2-4 skirmish's deck; 2-5 elite's deck; reference starter deck under 2-1's field; reference deck (Map 2) under 2-2's field; expected player deck (expectedPlayerDeck) under 2-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (8 copies at 1+ Lumber, average 0.4); economy (4 resource makers); armor x8; tide x8 | 76% (71%-80%) | 0.4 | 0: 12, 1: 8 | 4x Conch, 4x Conch Herald, 4x Driftwood Crab, 4x Duck Paddler, 2x Song Thrush, 2x Common Shrew | 8 |
| 2 | swarm | swarm (16 copies at 0 Lumber); tide x16; armor x8 | 75% (71%-79%) | 0.2 | 0: 16, 1: 4 | 4x Collector Urchin, 4x Conch Herald, 4x Common Shrew, 4x Purple Sea Urchin, 2x Conch, 2x Hermit Crab | 12 |
| 3 | open | big (10 copies at 1+ Lumber, average 0.5); economy (4 resource makers); tide x10; armor x8 | 72% (67%-77%) | 0.5 | 0: 10, 1: 10 | 4x Conch Herald, 4x Driftwood Crab, 4x Common Shrew, 4x Limpet, 2x Song Thrush, 2x Oystercatcher | 0 |
| 4 | family:tide | tide x12; armor x9 | 67% (62%-72%) | 0.55 | 0: 13, 1: 3, 2: 4 | 4x Song Thrush, 4x Conch, 4x Common Shrew, 4x Green Sea Turtle, 3x Oystercatcher, 1x Hermit Crab | 12 |

## Per opponent

| Deck | fight:2-1 | fight:2-2 | fight:2-3 | fight:2-4 | fight:2-5 | ref:starter | ref:road2 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 big | 88% | 100% | 100% | 88% | 92% | 88% | 29% | 21% |
| 2 swarm | 83% | 100% | 100% | 88% | 96% | 92% | 17% | 25% |
| 3 open | 83% | 92% | 96% | 79% | 96% | 79% | 33% | 17% |
| 4 family:tide | 67% | 88% | 100% | 92% | 83% | 79% | 13% | 17% |
