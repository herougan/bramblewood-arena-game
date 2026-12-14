# Focused decks: Map 5 Gannet Cliffs (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mc --pool beachcomber-sanderling,chipmunk-cavalry,conch-herald,cormorant,eagle-sharpshooter,gannet-nestweaver,great-skua,grey-seal-bull,gull-thief,hawk-arrowkeeper,kittiwake-flock,limpet-clinger,puffin-diver,razorbill,shell-drop-gull --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,swarm,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7420 games in 118 s.

- The list (15): Sanderling, Chipmunk Cavalry, Conch Herald, Cormorant, Quivered Eagle, Northern Gannet, Great Skua, Grey Seal, Herring Gull, Hawk Arrowkeeper, Kittiwake, Limpet, Atlantic Puffin, Razorbill, Shell-drop Gull.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 3-1 skirmish's deck; 3-2 skirmish's deck; 3-3 skirmish's deck; 3-4 skirmish's deck; 3-5 elite's deck; 3-6 elite's deck; 3-7 boss's deck; reference starter deck under 3-1's field; reference deck (Map 5) under 3-2's field; expected player deck (expectedPlayerDeck) under 3-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (8 copies at 1+ Lumber, average 0.4); flying x12; ranged x8 | 87% (83%-91%) | 0.4 | 0: 12, 1: 8 | 4x Grey Seal, 4x Hawk Arrowkeeper, 4x Kittiwake, 4x Limpet, 4x Shell-drop Gull | 12 |
| 2 | open | big (9 copies at 1+ Lumber, average 0.5); flying x16; day x8 | 84% (80%-88%) | 0.45 | 0: 11, 1: 9 | 4x Cormorant, 4x Great Skua, 4x Hawk Arrowkeeper, 4x Kittiwake, 3x Sanderling, 1x Conch Herald | 0 |
| 3 | economy | big (8 copies at 1+ Lumber, average 0.6); economy (8 resource makers); flying x20 | 75% (70%-80%) | 0.6 | 0: 12, 1: 4, 2: 4 | 4x Quivered Eagle, 4x Northern Gannet, 4x Great Skua, 4x Herring Gull, 4x Kittiwake | 12 |
| 4 | swarm | swarm (14 copies at 0 Lumber); flying x12 | 73% (68%-79%) | 0.4 | 0: 14, 1: 4, 2: 2 | 4x Sanderling, 4x Great Skua, 4x Kittiwake, 4x Limpet, 2x Quivered Eagle, 2x Shell-drop Gull | 9 |

## Per opponent

| Deck | fight:3-1 | fight:3-2 | fight:3-3 | fight:3-4 | fight:3-5 | fight:3-6 | fight:3-7 | ref:starter | ref:road5 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 100% | 100% | 96% | 96% | 92% | 71% | 71% | 79% | 83% | 79% |
| 2 open | 96% | 100% | 100% | 75% | 83% | 100% | 58% | 67% | 88% | 75% |
| 3 economy | 96% | 100% | 92% | 50% | 67% | 88% | 42% | 71% | 71% | 71% |
| 4 swarm | 83% | 100% | 96% | 71% | 75% | 79% | 46% | 58% | 58% | 67% |
