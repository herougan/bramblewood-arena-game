# Focused decks: Map 3 Pebble Beach (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mb --pool anvil-thrush,bee-forager,bramble-sprout,burrow-rabbit,collector-urchin,conch-crawler,conch-herald,driftwood-crab,duck-paddler,duckling,fiddler-crab-swarm,fleetfootd,garden-snail,grey-seal-bull,hedgehog-scout,hedgerow-shrew,limpet-clinger,meadow-frog,open-ocean-hermit-crab,oystercatcher,pond-duck,purple-sea-urchin,river-carp,sea-turtle-elder,terrier-pup --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor anvil-thrush,collector-urchin,conch-crawler,conch-herald,driftwood-crab,duck-paddler,fiddler-crab-swarm,hedgerow-shrew,limpet-clinger,open-ocean-hermit-crab,oystercatcher,purple-sea-urchin,sea-turtle-elder --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12896 games in 920 s.

- The list (25): Song Thrush, Bee Forager, Bramble Sprout, Burrow Rabbit, Collector Urchin, Conch, Conch Herald, Driftwood Crab, Duck Paddler, Duckling, Fiddler Crab Swarm, Fleetfoot'd, Garden Snail, Grey Seal, Hedgehog Scout, Common Shrew, Limpet, Meadow Frog, Hermit Crab, Oystercatcher, Pond Duck, Purple Sea Urchin, Common Carp, Green Sea Turtle, Terrier Pup.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-1 skirmish's deck; 2-2 skirmish's deck; 2-3 skirmish's deck; 2-4 skirmish's deck; 2-5 elite's deck; reference starter deck under 2-1's field; reference deck (Map 3) under 2-2's field; expected player deck (expectedPlayerDeck) under 2-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (17 copies at 0 Lumber); tide x13 | 77% (73%-82%) | 0.15 | 0: 17, 1: 3 | 4x Song Thrush, 4x Fleetfoot'd, 3x Bee Forager, 3x Conch Herald, 3x Meadow Frog, 3x Purple Sea Urchin | 13 |
| 2 | family:tide | swarm (14 copies at 0 Lumber); tide x17 | 76% (71%-81%) | 0.3 | 0: 14, 1: 6 | 4x Conch Herald, 4x Fleetfoot'd, 4x Purple Sea Urchin, 3x Burrow Rabbit, 3x Conch, 2x Grey Seal | 10 |
| 3 | big | big (8 copies at 1+ Lumber, average 0.4); tide x20; armor x6 | 73% (69%-78%) | 0.4 | 0: 12, 1: 8 | 4x Conch Herald, 4x Fleetfoot'd, 4x Grey Seal, 4x Purple Sea Urchin, 2x Collector Urchin, 2x Meadow Frog | 8 |
| 4 | open | big (8 copies at 1+ Lumber, average 0.4); tide x16; armor x8 | 67% (62%-72%) | 0.4 | 0: 12, 1: 8 | 4x Conch Herald, 4x Fiddler Crab Swarm, 4x Fleetfoot'd, 4x Grey Seal, 4x Common Shrew | 0 |

## Per opponent

| Deck | fight:2-1 | fight:2-2 | fight:2-3 | fight:2-4 | fight:2-5 | ref:starter | ref:road3 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 100% | 96% | 83% | 71% | 100% | 33% | 33% |
| 2 family:tide | 100% | 100% | 92% | 88% | 75% | 88% | 25% | 42% |
| 3 big | 100% | 100% | 100% | 79% | 75% | 88% | 8% | 38% |
| 4 open | 100% | 100% | 92% | 75% | 63% | 63% | 17% | 25% |
