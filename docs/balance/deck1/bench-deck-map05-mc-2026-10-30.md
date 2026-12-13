# Focused decks: Map 5 Gannet Cliffs (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mc --pool beachcomber-sanderling,bee-forager,chipmunk-cavalry,cobalt-talon-fledgling,conch-crawler,conch-herald,cormorant,crimson-wing-recruit,driftwood-crab,eagle-sharpshooter,gannet-nestweaver,great-skua,grey-seal-bull,gull-thief,hawk-arrowkeeper,hedgehog-scout,kittiwake-flock,limpet-clinger,mosswing-laborer,muskrat-reedgatherer,oystercatcher,peak-condor,peregrine-stooper,puffin-diver,razorbill,riverwing-envoy,shell-drop-gull,tunnel-ant --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor beachcomber-sanderling,chipmunk-cavalry,conch-herald,cormorant,eagle-sharpshooter,gannet-nestweaver,great-skua,grey-seal-bull,gull-thief,hawk-arrowkeeper,kittiwake-flock,limpet-clinger,peak-condor,peregrine-stooper,puffin-diver,razorbill,shell-drop-gull --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13180 games in 218 s.

- The list (28): Sanderling, Bee Forager, Chipmunk Cavalry, Cobalt Fledgling, Conch, Conch Herald, Cormorant, Crimson Recruit, Driftwood Crab, Quivered Eagle, Northern Gannet, Great Skua, Grey Seal, Herring Gull, Hawk Arrowkeeper, Hedgehog Scout, Kittiwake, Limpet, Mosswing, Muskrat, Oystercatcher, Peak Condor, Peregrine Falcon, Atlantic Puffin, Razorbill, Riverwing Envoy, Shell-drop Gull, Tunnel Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 3-1 skirmish's deck; 3-2 skirmish's deck; 3-3 skirmish's deck; 3-4 skirmish's deck; 3-5 elite's deck; 3-6 elite's deck; 3-7 boss's deck; reference starter deck under 3-1's field; reference deck (Map 5) under 3-2's field; expected player deck (expectedPlayerDeck) under 3-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (14 copies at 1+ Lumber, average 0.7); flying x17; strike-first x8 | 88% (84%-91%) | 0.7 | 0: 6, 1: 14 | 4x Kittiwake, 4x Peak Condor, 4x Peregrine Falcon, 3x Grey Seal, 3x Hawk Arrowkeeper, 2x Herring Gull | 9 |
| 2 | economy | big (14 copies at 1+ Lumber, average 0.7); economy (8 resource makers); flying x16 | 85% (81%-89%) | 0.7 | 0: 6, 1: 14 | 4x Driftwood Crab, 4x Herring Gull, 4x Hawk Arrowkeeper, 3x Oystercatcher, 3x Peregrine Falcon, 2x Kittiwake | 15 |
| 3 | swarm | swarm (14 copies at 0 Lumber); flying x12 | 84% (79%-88%) | 0.3 | 0: 14, 1: 6 | 4x Hawk Arrowkeeper, 4x Hedgehog Scout, 4x Kittiwake, 4x Riverwing Envoy, 2x Northern Gannet, 2x Peregrine Falcon | 13 |
| 4 | open | big (12 copies at 1+ Lumber, average 0.6); flying x16; guard x8 | 84% (79%-88%) | 0.6 | 0: 8, 1: 12 | 4x Great Skua, 4x Grey Seal, 4x Kittiwake, 4x Peregrine Falcon, 3x Bee Forager, 1x Northern Gannet | 0 |

## Per opponent

| Deck | fight:3-1 | fight:3-2 | fight:3-3 | fight:3-4 | fight:3-5 | fight:3-6 | fight:3-7 | ref:starter | ref:road5 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 100% | 100% | 100% | 96% | 83% | 88% | 79% | 83% | 63% | 83% |
| 2 economy | 96% | 100% | 100% | 88% | 83% | 100% | 54% | 79% | 71% | 79% |
| 3 swarm | 92% | 96% | 96% | 83% | 75% | 96% | 67% | 75% | 67% | 92% |
| 4 open | 100% | 92% | 100% | 83% | 92% | 88% | 83% | 88% | 50% | 63% |
