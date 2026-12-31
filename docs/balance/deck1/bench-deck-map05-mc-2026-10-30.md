# Focused decks: Map 5 Gannet Cliffs (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mc --pool beachcomber-sanderling,bee-forager,chipmunk-cavalry,cobalt-talon-fledgling,conch-crawler,conch-herald,cormorant,crimson-wing-recruit,driftwood-crab,duck-paddler,eagle-sharpshooter,gannet-nestweaver,grey-seal-bull,gull-thief,kittiwake-flock,limpet-clinger,mosswing-laborer,muskrat-reedgatherer,oystercatcher,puffin-diver,razorbill,riverwing-envoy,shell-drop-gull,tunnel-ant --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor beachcomber-sanderling,chipmunk-cavalry,conch-herald,cormorant,eagle-sharpshooter,gannet-nestweaver,grey-seal-bull,gull-thief,kittiwake-flock,limpet-clinger,puffin-diver,razorbill,shell-drop-gull --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13100 games in 288 s.

- The list (24): Sanderling, Bee Forager, Chipmunk Cavalry, Cobalt Fledgling, Conch, Conch Herald, Cormorant, Crimson Recruit, Driftwood Crab, Duck Paddler, Quivered Eagle, Northern Gannet, Grey Seal, Herring Gull, Kittiwake, Limpet, Mosswing, Muskrat, Oystercatcher, Atlantic Puffin, Razorbill, Riverwing Envoy, Shell-drop Gull, Tunnel Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 3-1 skirmish's deck; 3-2 skirmish's deck; 3-3 skirmish's deck; 3-4 skirmish's deck; 3-5 elite's deck; 3-6 elite's deck; 3-7 boss's deck; reference starter deck under 3-1's field; reference deck (Map 5) under 3-2's field; expected player deck (expectedPlayerDeck) under 3-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (14 copies at 0 Lumber); economy (4 resource makers); flying x12; tide x10 | 78% (73%-83%) | 0.3 | 0: 14, 1: 6 | 4x Cormorant, 4x Northern Gannet, 4x Grey Seal, 4x Kittiwake, 2x Cobalt Fledgling, 2x Conch Herald | 0 |
| 2 | swarm | swarm (14 copies at 0 Lumber); economy (4 resource makers); flying x16; tide x6 | 73% (68%-78%) | 0.4 | 0: 14, 1: 4, 2: 2 | 4x Herring Gull, 4x Kittiwake, 4x Limpet, 4x Razorbill, 2x Cormorant, 2x Quivered Eagle | 14 |
| 3 | economy | big (11 copies at 1+ Lumber, average 0.8); economy (6 resource makers); flying x14 | 71% (66%-76%) | 0.75 | 0: 9, 1: 7, 2: 4 | 4x Quivered Eagle, 4x Razorbill, 3x Bee Forager, 3x Driftwood Crab, 3x Herring Gull, 3x Muskrat | 20 |
| 4 | big | big (9 copies at 1+ Lumber, average 0.5); tide x9; guard x8 | 71% (66%-76%) | 0.45 | 0: 11, 1: 9 | 4x Sanderling, 4x Grey Seal, 4x Kittiwake, 3x Conch, 3x Tunnel Ant, 2x Conch Herald | 10 |

## Per opponent

| Deck | fight:3-1 | fight:3-2 | fight:3-3 | fight:3-4 | fight:3-5 | fight:3-6 | fight:3-7 | ref:starter | ref:road5 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 96% | 88% | 83% | 79% | 83% | 96% | 63% | 88% | 67% | 38% |
| 2 swarm | 92% | 96% | 63% | 67% | 58% | 88% | 63% | 75% | 88% | 42% |
| 3 economy | 88% | 96% | 63% | 79% | 46% | 92% | 63% | 92% | 75% | 21% |
| 4 big | 96% | 96% | 79% | 100% | 71% | 46% | 54% | 100% | 46% | 21% |
