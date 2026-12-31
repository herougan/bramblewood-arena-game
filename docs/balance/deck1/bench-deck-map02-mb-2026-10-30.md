# Focused decks: Map 2 Pebble Beach (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mb --pool anvil-thrush,bee-forager,bramble-sprout,burrow-rabbit,collector-urchin,conch-crawler,conch-herald,cricket-drummer,driftwood-crab,duck-paddler,duckling,fiddler-crab-swarm,fleetfootd,garden-snail,hedgerow-shrew,limpet-clinger,meadow-frog,meadow-rabbit,open-ocean-hermit-crab,oystercatcher,pond-duck,purple-sea-urchin,river-carp,sea-turtle-elder --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor anvil-thrush,collector-urchin,conch-crawler,conch-herald,driftwood-crab,duck-paddler,fiddler-crab-swarm,hedgerow-shrew,limpet-clinger,open-ocean-hermit-crab,oystercatcher,purple-sea-urchin,sea-turtle-elder --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12752 games in 201 s.

- The list (24): Song Thrush, Bee Forager, Bramble Sprout, Burrow Rabbit, Collector Urchin, Conch, Conch Herald, Field Cricket, Driftwood Crab, Duck Paddler, Duckling, Fiddler Crab Swarm, Fleetfoot'd, Garden Snail, Common Shrew, Limpet, Meadow Frog, Meadow Rabbit, Hermit Crab, Oystercatcher, Pond Duck, Purple Sea Urchin, Common Carp, Green Sea Turtle.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-1 skirmish's deck; 2-2 skirmish's deck; 2-3 skirmish's deck; 2-4 skirmish's deck; 2-5 elite's deck; reference starter deck under 2-1's field; reference deck (Map 2) under 2-2's field; expected player deck (expectedPlayerDeck) under 2-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (17 copies at 0 Lumber); tide x11 | 84% (81%-88%) | 0.15 | 0: 17, 1: 3 | 4x Fleetfoot'd, 4x Common Shrew, 4x Purple Sea Urchin, 3x Conch Herald, 3x Common Carp, 2x Song Thrush | 6 |
| 2 | open | swarm (17 copies at 0 Lumber); tide x11; rally x7 | 81% (77%-85%) | 0.15 | 0: 17, 1: 3 | 4x Field Cricket, 4x Fleetfoot'd, 4x Purple Sea Urchin, 3x Conch Herald, 3x Common Shrew, 2x Bee Forager | 0 |
| 3 | big | big (8 copies at 1+ Lumber, average 0.4); economy (4 resource makers); tide x12; armor x8 | 80% (76%-84%) | 0.4 | 0: 12, 1: 8 | 4x Conch, 4x Conch Herald, 4x Driftwood Crab, 4x Fleetfoot'd, 4x Pond Duck | 13 |
| 4 | family:tide | tide x15 | 79% (75%-82%) | 0.35 | 0: 13, 1: 7 | 4x Conch, 4x Fleetfoot'd, 4x Oystercatcher, 3x Bee Forager, 3x Conch Herald, 2x Common Shrew | 9 |

## Per opponent

| Deck | fight:2-1 | fight:2-2 | fight:2-3 | fight:2-4 | fight:2-5 | ref:starter | ref:road2 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 100% | 100% | 100% | 100% | 92% | 46% | 38% |
| 2 open | 100% | 100% | 100% | 100% | 96% | 83% | 50% | 21% |
| 3 big | 96% | 100% | 96% | 100% | 96% | 92% | 38% | 25% |
| 4 family:tide | 96% | 100% | 100% | 96% | 96% | 92% | 46% | 4% |
