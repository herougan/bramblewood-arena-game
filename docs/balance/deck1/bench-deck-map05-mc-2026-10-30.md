# Focused decks: Map 5 Gannet Cliffs (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mc --pool beachcomber-sanderling,bee-forager,chipmunk-cavalry,cobalt-talon-fledgling,conch-crawler,conch-herald,cormorant,crimson-wing-recruit,driftwood-crab,duck-paddler,eagle-sharpshooter,gannet-nestweaver,grey-seal-bull,gull-thief,kittiwake-flock,limpet-clinger,mosswing-laborer,muskrat-reedgatherer,oystercatcher,puffin-diver,razorbill,riverwing-envoy,shell-drop-gull,tunnel-ant --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor beachcomber-sanderling,chipmunk-cavalry,conch-herald,cormorant,eagle-sharpshooter,gannet-nestweaver,grey-seal-bull,gull-thief,kittiwake-flock,limpet-clinger,puffin-diver,razorbill,shell-drop-gull --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13280 games in 162 s.

- The list (24): Sanderling, Bee Forager, Chipmunk Cavalry, Cobalt Fledgling, Conch, Conch Herald, Cormorant, Crimson Recruit, Driftwood Crab, Duck Paddler, Quivered Eagle, Northern Gannet, Grey Seal, Herring Gull, Kittiwake, Limpet, Mosswing, Muskrat, Oystercatcher, Atlantic Puffin, Razorbill, Riverwing Envoy, Shell-drop Gull, Tunnel Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 3-1 skirmish's deck; 3-2 skirmish's deck; 3-3 skirmish's deck; 3-4 skirmish's deck; 3-5 elite's deck; 3-6 elite's deck; 3-7 boss's deck; reference starter deck under 3-1's field; reference deck (Map 5) under 3-2's field; expected player deck (expectedPlayerDeck) under 3-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); flying x14; tide x10 | 86% (82%-90%) | 0.45 | 0: 14, 1: 3, 2: 3 | 4x Cormorant, 4x Kittiwake, 3x Bee Forager, 3x Conch, 3x Quivered Eagle, 3x Grey Seal | 8 |
| 2 | open | big (8 copies at 1+ Lumber, average 0.6); economy (4 resource makers); flying x15; guard x6 | 84% (79%-88%) | 0.55 | 0: 12, 1: 5, 2: 3 | 4x Bee Forager, 4x Herring Gull, 4x Kittiwake, 3x Conch Herald, 3x Quivered Eagle, 2x Grey Seal | 0 |
| 3 | big | big (9 copies at 1+ Lumber, average 0.5); armor x8; guard x8 | 79% (74%-83%) | 0.45 | 0: 11, 1: 9 | 4x Conch, 4x Grey Seal, 4x Kittiwake, 3x Sanderling, 3x Tunnel Ant, 2x Razorbill | 14 |
| 4 | economy | big (10 copies at 1+ Lumber, average 0.7); economy (6 resource makers); flying x14; tide x10 | 78% (74%-83%) | 0.7 | 0: 10, 1: 6, 2: 4 | 4x Conch Herald, 4x Cormorant, 4x Quivered Eagle, 4x Northern Gannet, 2x Grey Seal, 2x Herring Gull | 10 |

## Per opponent

| Deck | fight:3-1 | fight:3-2 | fight:3-3 | fight:3-4 | fight:3-5 | fight:3-6 | fight:3-7 | ref:starter | ref:road5 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 100% | 92% | 79% | 83% | 92% | 79% | 88% | 63% | 88% |
| 2 open | 96% | 92% | 71% | 92% | 75% | 96% | 71% | 92% | 79% | 75% |
| 3 big | 96% | 96% | 88% | 79% | 75% | 88% | 50% | 96% | 38% | 83% |
| 4 economy | 92% | 83% | 79% | 75% | 67% | 79% | 92% | 100% | 38% | 79% |
