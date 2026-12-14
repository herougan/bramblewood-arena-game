# Focused decks: Map 5 Gannet Cliffs (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mc --pool beachcomber-sanderling,bee-forager,chipmunk-cavalry,cobalt-talon-fledgling,conch-crawler,conch-herald,cormorant,crimson-wing-recruit,driftwood-crab,eagle-sharpshooter,gannet-nestweaver,great-skua,grey-seal-bull,gull-thief,hawk-arrowkeeper,hedgehog-scout,kittiwake-flock,limpet-clinger,mosswing-laborer,muskrat-reedgatherer,oystercatcher,puffin-diver,razorbill,riverwing-envoy,shell-drop-gull,tunnel-ant --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor beachcomber-sanderling,chipmunk-cavalry,conch-herald,cormorant,eagle-sharpshooter,gannet-nestweaver,great-skua,grey-seal-bull,gull-thief,hawk-arrowkeeper,kittiwake-flock,limpet-clinger,puffin-diver,razorbill,shell-drop-gull --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13040 games in 229 s.

- The list (26): Sanderling, Bee Forager, Chipmunk Cavalry, Cobalt Fledgling, Conch, Conch Herald, Cormorant, Crimson Recruit, Driftwood Crab, Quivered Eagle, Northern Gannet, Great Skua, Grey Seal, Herring Gull, Hawk Arrowkeeper, Hedgehog Scout, Kittiwake, Limpet, Mosswing, Muskrat, Oystercatcher, Atlantic Puffin, Razorbill, Riverwing Envoy, Shell-drop Gull, Tunnel Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 3-1 skirmish's deck; 3-2 skirmish's deck; 3-3 skirmish's deck; 3-4 skirmish's deck; 3-5 elite's deck; 3-6 elite's deck; 3-7 boss's deck; reference starter deck under 3-1's field; reference deck (Map 5) under 3-2's field; expected player deck (expectedPlayerDeck) under 3-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (10 copies at 1+ Lumber, average 0.5); flying x10; swarm x7 | 79% (74%-83%) | 0.5 | 0: 10, 1: 10 | 4x Hawk Arrowkeeper, 4x Kittiwake, 4x Limpet, 3x Conch Herald, 3x Tunnel Ant, 2x Bee Forager | 12 |
| 2 | swarm | swarm (14 copies at 0 Lumber); flying x16; tide x8 | 76% (71%-81%) | 0.3 | 0: 14, 1: 6 | 4x Cormorant, 4x Kittiwake, 4x Limpet, 4x Razorbill, 2x Bee Forager, 2x Hawk Arrowkeeper | 16 |
| 3 | economy | big (12 copies at 1+ Lumber, average 0.6); economy (7 resource makers); flying x14; guard x7 | 75% (70%-80%) | 0.6 | 0: 8, 1: 12 | 4x Northern Gannet, 4x Hawk Arrowkeeper, 4x Kittiwake, 3x Chipmunk Cavalry, 3x Driftwood Crab, 2x Great Skua | 17 |
| 4 | open | big (13 copies at 1+ Lumber, average 0.8); flying x10; ranged x7 | 74% (69%-79%) | 0.85 | 0: 7, 1: 9, 2: 4 | 4x Sanderling, 4x Conch Herald, 4x Quivered Eagle, 3x Bee Forager, 3x Hawk Arrowkeeper, 2x Grey Seal | 0 |

## Per opponent

| Deck | fight:3-1 | fight:3-2 | fight:3-3 | fight:3-4 | fight:3-5 | fight:3-6 | fight:3-7 | ref:starter | ref:road5 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 96% | 96% | 100% | 79% | 63% | 79% | 54% | 96% | 63% | 63% |
| 2 swarm | 92% | 96% | 83% | 75% | 75% | 92% | 42% | 63% | 71% | 71% |
| 3 economy | 96% | 88% | 88% | 88% | 71% | 92% | 54% | 54% | 54% | 71% |
| 4 open | 96% | 92% | 83% | 92% | 63% | 92% | 63% | 63% | 50% | 46% |
