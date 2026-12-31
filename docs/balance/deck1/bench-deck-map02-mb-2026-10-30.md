# Focused decks: Map 2 Pebble Beach (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mb --pool anvil-thrush,beachcomber-sanderling,bee-forager,bramble-sprout,burrow-rabbit,conch-crawler,conch-herald,cricket-drummer,driftwood-crab,duck-paddler,duckling,fiddler-crab-swarm,field-vole,fleetfootd,garden-snail,hedgerow-shrew,limpet-clinger,meadow-frog,meadow-rabbit,open-ocean-hermit-crab,oystercatcher,pond-duck,purple-sea-urchin,river-carp,sea-turtle-elder --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor anvil-thrush,beachcomber-sanderling,conch-crawler,conch-herald,driftwood-crab,duck-paddler,fiddler-crab-swarm,hedgerow-shrew,limpet-clinger,open-ocean-hermit-crab,oystercatcher,purple-sea-urchin,sea-turtle-elder --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13024 games in 237 s.

- The list (25): Song Thrush, Sanderling, Bee Forager, Bramble Sprout, Burrow Rabbit, Conch, Conch Herald, Field Cricket, Driftwood Crab, Duck Paddler, Duckling, Fiddler Crab Swarm, Field Vole, Fleetfoot'd, Garden Snail, Common Shrew, Limpet, Meadow Frog, Meadow Rabbit, Hermit Crab, Oystercatcher, Pond Duck, Purple Sea Urchin, Common Carp, Green Sea Turtle.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-1 skirmish's deck; 2-2 skirmish's deck; 2-3 skirmish's deck; 2-4 skirmish's deck; 2-5 elite's deck; reference starter deck under 2-1's field; reference deck (Map 2) under 2-2's field; expected player deck (expectedPlayerDeck) under 2-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (8 copies at 1+ Lumber, average 0.4); tide x12; rally x8 | 98% (97%-100%) | 0.4 | 0: 12, 1: 8 | 4x Song Thrush, 4x Conch Herald, 4x Field Vole, 4x Fleetfoot'd, 4x Oystercatcher | 12 |
| 2 | open | swarm (16 copies at 0 Lumber); tide x8; rally x8 | 94% (91%-97%) | 0.2 | 0: 16, 1: 4 | 4x Song Thrush, 4x Bramble Sprout, 4x Conch Herald, 4x Common Shrew, 4x Hermit Crab | 0 |
| 3 | family:tide | tide x10; rally x7 | 92% (88%-95%) | 0.35 | 0: 13, 1: 7 | 4x Song Thrush, 4x Bramble Sprout, 4x Oystercatcher, 3x Conch Herald, 3x Fleetfoot'd, 2x Sanderling | 9 |
| 4 | swarm | swarm (16 copies at 0 Lumber); tide x8 | 91% (87%-95%) | 0.2 | 0: 16, 1: 4 | 4x Song Thrush, 4x Duckling, 4x Field Vole, 4x Oystercatcher, 2x Fiddler Crab Swarm, 2x Fleetfoot'd | 16 |

## Per opponent

| Deck | fight:2-1 | fight:2-2 | fight:2-3 | fight:2-4 | fight:2-5 | ref:starter | ref:road2 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 big | 100% | 100% | 100% | 100% | 100% | 100% | 92% | 96% |
| 2 open | 100% | 100% | 100% | 96% | 100% | 100% | 63% | 92% |
| 3 family:tide | 88% | 100% | 100% | 100% | 100% | 96% | 63% | 88% |
| 4 swarm | 100% | 100% | 100% | 96% | 96% | 92% | 63% | 83% |
