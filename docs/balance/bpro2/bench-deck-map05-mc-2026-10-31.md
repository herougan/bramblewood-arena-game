# Focused decks: Map 5 Gannet Cliffs (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mc --pool beachcomber-sanderling,chipmunk-cavalry,conch-herald,cormorant,eagle-sharpshooter,gannet-nestweaver,grey-seal-bull,gull-thief,kittiwake-flock,limpet-clinger,puffin-diver,razorbill,shell-drop-gull --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,swarm,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7220 games in 109 s.

- The list (13): Sanderling, Chipmunk Cavalry, Conch Herald, Cormorant, Quivered Eagle, Northern Gannet, Grey Seal, Herring Gull, Kittiwake, Limpet, Atlantic Puffin, Razorbill, Shell-drop Gull.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 3-1 skirmish's deck; 3-2 skirmish's deck; 3-3 skirmish's deck; 3-4 skirmish's deck; 3-5 elite's deck; 3-6 elite's deck; 3-7 boss's deck; reference starter deck under 3-1's field; reference deck (Map 5) under 3-2's field; expected player deck (expectedPlayerDeck) under 3-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (8 copies at 1+ Lumber, average 0.6); economy (4 resource makers); flying x12; guard x8 | 87% (83%-91%) | 0.6 | 0: 12, 1: 4, 2: 4 | 4x Sanderling, 4x Quivered Eagle, 4x Northern Gannet, 4x Grey Seal, 4x Kittiwake | 0 |
| 2 | big | big (9 copies at 1+ Lumber, average 0.5); tide x12; flying x12 | 86% (82%-90%) | 0.45 | 0: 11, 1: 9 | 4x Cormorant, 4x Grey Seal, 4x Kittiwake, 4x Razorbill, 3x Limpet, 1x Atlantic Puffin | 12 |
| 3 | swarm | swarm (14 copies at 0 Lumber); flying x17; guard x7 | 83% (79%-88%) | 0.3 | 0: 14, 1: 6 | 4x Cormorant, 4x Kittiwake, 4x Shell-drop Gull, 3x Grey Seal, 3x Razorbill, 2x Northern Gannet | 11 |
| 4 | economy | big (10 copies at 1+ Lumber, average 0.7); economy (6 resource makers); flying x14; tide x6 | 83% (78%-87%) | 0.7 | 0: 10, 1: 6, 2: 4 | 4x Quivered Eagle, 4x Northern Gannet, 4x Kittiwake, 4x Atlantic Puffin, 2x Conch Herald, 2x Herring Gull | 8 |

## Per opponent

| Deck | fight:3-1 | fight:3-2 | fight:3-3 | fight:3-4 | fight:3-5 | fight:3-6 | fight:3-7 | ref:starter | ref:road5 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 96% | 88% | 96% | 96% | 88% | 96% | 75% | 92% | 54% | 88% |
| 2 big | 96% | 100% | 92% | 88% | 79% | 96% | 71% | 96% | 54% | 92% |
| 3 swarm | 96% | 92% | 88% | 83% | 75% | 83% | 58% | 100% | 79% | 79% |
| 4 economy | 96% | 88% | 83% | 79% | 79% | 83% | 75% | 96% | 50% | 96% |
