# Focused decks: Map 3 Pebble Beach (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mb --pool anvil-thrush,collector-urchin,conch-crawler,conch-herald,driftwood-crab,duck-paddler,fiddler-crab-swarm,hedgerow-shrew,limpet-clinger,open-ocean-hermit-crab,oystercatcher,purple-sea-urchin,sea-turtle-elder --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:tide,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7008 games in 167 s.

- The list (13): Song Thrush, Collector Urchin, Conch, Conch Herald, Driftwood Crab, Duck Paddler, Fiddler Crab Swarm, Common Shrew, Limpet, Hermit Crab, Oystercatcher, Purple Sea Urchin, Green Sea Turtle.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 2-1 skirmish's deck; 2-2 skirmish's deck; 2-3 skirmish's deck; 2-4 skirmish's deck; 2-5 elite's deck; reference starter deck under 2-1's field; reference deck (Map 3) under 2-2's field; expected player deck (expectedPlayerDeck) under 2-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (16 copies at 0 Lumber); tide x15; armor x11 | 65% (59%-70%) | 0.2 | 0: 16, 1: 4 | 4x Conch, 4x Conch Herald, 4x Hermit Crab, 3x Collector Urchin, 3x Duck Paddler, 2x Song Thrush | 8 |
| 2 | big | big (8 copies at 1+ Lumber, average 0.4); economy (4 resource makers); tide x7 | 63% (58%-68%) | 0.4 | 0: 12, 1: 8 | 4x Conch Herald, 4x Driftwood Crab, 4x Common Shrew, 3x Song Thrush, 3x Purple Sea Urchin, 2x Duck Paddler | 12 |
| 3 | open | swarm (16 copies at 0 Lumber); tide x16; armor x12 | 58% (52%-64%) | 0.2 | 0: 16, 1: 4 | 4x Conch, 4x Conch Herald, 4x Common Shrew, 4x Limpet, 4x Hermit Crab | 0 |
| 4 | family:tide | big (8 copies at 1+ Lumber, average 0.4); economy (4 resource makers); armor x12; tide x12 | 54% (48%-59%) | 0.4 | 0: 12, 1: 8 | 4x Song Thrush, 4x Conch Herald, 4x Driftwood Crab, 4x Fiddler Crab Swarm, 4x Limpet | 12 |

## Per opponent

| Deck | fight:2-1 | fight:2-2 | fight:2-3 | fight:2-4 | fight:2-5 | ref:starter | ref:road3 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 swarm | 88% | 92% | 88% | 88% | 63% | 54% | 8% | 38% |
| 2 big | 92% | 100% | 88% | 88% | 54% | 50% | 4% | 29% |
| 3 open | 88% | 92% | 67% | 58% | 42% | 67% | 13% | 38% |
| 4 family:tide | 88% | 96% | 71% | 71% | 46% | 38% | 4% | 17% |
