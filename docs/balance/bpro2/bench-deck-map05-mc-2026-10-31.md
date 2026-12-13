# Focused decks: Map 5 Gannet Cliffs (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mc --pool beachcomber-sanderling,chipmunk-cavalry,conch-herald,cormorant,eagle-sharpshooter,gannet-nestweaver,great-skua,grey-seal-bull,gull-thief,hawk-arrowkeeper,kittiwake-flock,limpet-clinger,peak-condor,peregrine-stooper,puffin-diver,razorbill,shell-drop-gull --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,swarm,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7200 games in 139 s.

- The list (17): Sanderling, Chipmunk Cavalry, Conch Herald, Cormorant, Quivered Eagle, Northern Gannet, Great Skua, Grey Seal, Herring Gull, Hawk Arrowkeeper, Kittiwake, Limpet, Peak Condor, Peregrine Falcon, Atlantic Puffin, Razorbill, Shell-drop Gull.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 3-1 skirmish's deck; 3-2 skirmish's deck; 3-3 skirmish's deck; 3-4 skirmish's deck; 3-5 elite's deck; 3-6 elite's deck; 3-7 boss's deck; reference starter deck under 3-1's field; reference deck (Map 5) under 3-2's field; expected player deck (expectedPlayerDeck) under 3-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (13 copies at 1+ Lumber, average 0.7); economy (7 resource makers); flying x16 | 83% (79%-88%) | 0.7 | 0: 7, 1: 12, 2: 1 | 4x Grey Seal, 4x Herring Gull, 4x Hawk Arrowkeeper, 4x Peregrine Falcon, 3x Northern Gannet, 1x Quivered Eagle | 10 |
| 2 | economy | big (10 copies at 1+ Lumber, average 0.7); economy (8 resource makers); flying x14; guard x6 | 80% (76%-85%) | 0.7 | 0: 10, 1: 6, 2: 4 | 4x Quivered Eagle, 4x Northern Gannet, 4x Grey Seal, 4x Herring Gull, 2x Conch Herald, 2x Kittiwake | 16 |
| 3 | open | big (13 copies at 1+ Lumber, average 0.7); economy (4 resource makers); flying x13; strike-first x6 | 78% (72%-83%) | 0.65 | 0: 7, 1: 13 | 4x Northern Gannet, 4x Peregrine Falcon, 4x Atlantic Puffin, 3x Sanderling, 3x Hawk Arrowkeeper, 2x Peak Condor | 0 |
| 4 | swarm | swarm (14 copies at 0 Lumber); flying x14; tide x10 | 76% (71%-81%) | 0.3 | 0: 14, 1: 6 | 4x Cormorant, 4x Grey Seal, 4x Kittiwake, 4x Shell-drop Gull, 2x Limpet, 2x Razorbill | 20 |

## Per opponent

| Deck | fight:3-1 | fight:3-2 | fight:3-3 | fight:3-4 | fight:3-5 | fight:3-6 | fight:3-7 | ref:starter | ref:road5 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 100% | 100% | 100% | 88% | 83% | 75% | 75% | 79% | 58% | 75% |
| 2 economy | 96% | 100% | 100% | 92% | 75% | 92% | 58% | 71% | 58% | 63% |
| 3 open | 92% | 92% | 88% | 79% | 63% | 88% | 63% | 71% | 71% | 71% |
| 4 swarm | 100% | 100% | 88% | 83% | 75% | 71% | 33% | 79% | 67% | 67% |
