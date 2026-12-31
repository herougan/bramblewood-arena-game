# Focused decks: Map 21 The Pinewood Taiga (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mt --pool cone-cutter-squirrel,dam-keeper-beaver,grizzly-vanguard,icefletch-fox,mallard-halberdier,mallard-marauder,puffin-diver,raft-spider,raven-scout,snow-bunting-archer,snowshoe-hare,timber-wolf-pack,wolfsbane-harrier,woodland-caribou --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,family:evasion,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7120 games in 175 s.

- The list (14): Red Squirrel, Dam-Keeper Beaver, Grizzly Vanguard, Icefletch Fox, Mallard Halberdier, Mallard, Atlantic Puffin, Raft Spider, Raven Scout, Snow Bunting Archer, Snowshoe Hare, Grey Wolf, Wolfsbane Harrier, Woodland Caribou.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 16-1 skirmish's deck; 16-2 skirmish's deck; 16-3 skirmish's deck; 16-4 skirmish's deck; 16-5 elite's deck; 16-6 elite's deck; 16-7 miniboss's deck; reference starter deck under 16-1's field; reference deck (Map 21) under 16-2's field; expected player deck (expectedPlayerDeck) under 16-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:evasion | big (15 copies at 1+ Lumber, average 0.8); swarm x11; evasion x8 | 84% (80%-88%) | 0.75 | 0: 5, 1: 15 | 4x Icefletch Fox, 4x Grey Wolf, 4x Wolfsbane Harrier, 3x Red Squirrel, 3x Snow Bunting Archer, 2x Raven Scout | 7 |
| 2 | open | big (16 copies at 1+ Lumber, average 0.8); economy (4 resource makers); swarm x11 | 82% (78%-87%) | 0.8 | 0: 4, 1: 16 | 4x Red Squirrel, 4x Snow Bunting Archer, 4x Grey Wolf, 4x Woodland Caribou, 3x Wolfsbane Harrier, 1x Dam-Keeper Beaver | 0 |
| 3 | economy | big (9 copies at 1+ Lumber, average 0.5); economy (7 resource makers); evasion x8; strike-first x7 | 71% (66%-77%) | 0.45 | 0: 11, 1: 9 | 4x Red Squirrel, 4x Snowshoe Hare, 4x Grey Wolf, 3x Mallard, 3x Raven Scout, 2x Wolfsbane Harrier | 10 |
| 4 | big | big (16 copies at 1+ Lumber, average 0.8); economy (4 resource makers); evasion x8; ranged x7 | 67% (61%-73%) | 0.8 | 0: 4, 1: 16 | 4x Red Squirrel, 4x Icefletch Fox, 4x Grey Wolf, 3x Mallard Halberdier, 3x Snow Bunting Archer, 2x Dam-Keeper Beaver | 8 |

## Per opponent

| Deck | fight:16-1 | fight:16-2 | fight:16-3 | fight:16-4 | fight:16-5 | fight:16-6 | fight:16-7 | ref:starter | ref:road21 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:evasion | 96% | 96% | 88% | 71% | 96% | 83% | 92% | 79% | 50% | 92% |
| 2 open | 92% | 92% | 63% | 79% | 92% | 79% | 92% | 96% | 50% | 88% |
| 3 economy | 92% | 67% | 75% | 71% | 58% | 75% | 71% | 92% | 38% | 75% |
| 4 big | 58% | 75% | 63% | 67% | 75% | 79% | 71% | 83% | 29% | 71% |
