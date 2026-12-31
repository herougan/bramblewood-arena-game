# Focused decks: Map 5 Gannet Cliffs (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mc --pool beachcomber-sanderling,chipmunk-cavalry,conch-herald,cormorant,eagle-sharpshooter,gannet-nestweaver,grey-seal-bull,gull-thief,kittiwake-flock,limpet-clinger,puffin-diver,razorbill,shell-drop-gull --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,swarm,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7320 games in 151 s.

- The list (13): Sanderling, Chipmunk Cavalry, Conch Herald, Cormorant, Quivered Eagle, Northern Gannet, Grey Seal, Herring Gull, Kittiwake, Limpet, Atlantic Puffin, Razorbill, Shell-drop Gull.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 3-1 skirmish's deck; 3-2 skirmish's deck; 3-3 skirmish's deck; 3-4 skirmish's deck; 3-5 elite's deck; 3-6 elite's deck; 3-7 boss's deck; reference starter deck under 3-1's field; reference deck (Map 5) under 3-2's field; expected player deck (expectedPlayerDeck) under 3-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | economy | big (9 copies at 1+ Lumber, average 0.6); economy (7 resource makers); flying x14; guard x8 | 80% (76%-85%) | 0.6 | 0: 11, 1: 6, 2: 3 | 4x Northern Gannet, 4x Grey Seal, 4x Kittiwake, 3x Quivered Eagle, 3x Herring Gull, 2x Conch Herald | 9 |
| 2 | open | big (8 copies at 1+ Lumber, average 0.4); tide x15; flying x9 | 80% (76%-85%) | 0.4 | 0: 12, 1: 8 | 4x Conch Herald, 4x Cormorant, 4x Grey Seal, 4x Kittiwake, 3x Limpet, 1x Northern Gannet | 0 |
| 3 | swarm | swarm (14 copies at 0 Lumber); flying x13; ranged x7 | 78% (73%-82%) | 0.45 | 0: 14, 1: 3, 2: 3 | 4x Kittiwake, 4x Limpet, 4x Shell-drop Gull, 3x Quivered Eagle, 3x Grey Seal, 2x Northern Gannet | 9 |
| 4 | big | big (12 copies at 1+ Lumber, average 0.6); economy (4 resource makers); flying x12; guard x8 | 74% (69%-79%) | 0.6 | 0: 8, 1: 12 | 4x Conch Herald, 4x Grey Seal, 4x Herring Gull, 4x Kittiwake, 4x Razorbill | 8 |

## Per opponent

| Deck | fight:3-1 | fight:3-2 | fight:3-3 | fight:3-4 | fight:3-5 | fight:3-6 | fight:3-7 | ref:starter | ref:road5 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 economy | 100% | 100% | 88% | 83% | 83% | 88% | 58% | 100% | 46% | 58% |
| 2 open | 100% | 96% | 88% | 71% | 83% | 92% | 63% | 100% | 67% | 46% |
| 3 swarm | 100% | 92% | 88% | 83% | 71% | 100% | 38% | 96% | 46% | 67% |
| 4 big | 92% | 79% | 88% | 96% | 83% | 67% | 54% | 88% | 54% | 38% |
