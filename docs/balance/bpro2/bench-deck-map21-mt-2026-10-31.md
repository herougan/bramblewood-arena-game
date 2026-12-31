# Focused decks: Map 21 The Pinewood Taiga (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mt --pool cone-cutter-squirrel,dam-keeper-beaver,grizzly-vanguard,icefletch-fox,mallard-halberdier,mallard-marauder,puffin-diver,raft-spider,raven-scout,snow-bunting-archer,snowshoe-hare,timber-wolf-pack,wolfsbane-harrier,woodland-caribou --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,family:evasion,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7600 games in 109 s.

- The list (14): Red Squirrel, Dam-Keeper Beaver, Grizzly Vanguard, Icefletch Fox, Mallard Halberdier, Mallard, Atlantic Puffin, Raft Spider, Raven Scout, Snow Bunting Archer, Snowshoe Hare, Grey Wolf, Wolfsbane Harrier, Woodland Caribou.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 16-1 skirmish's deck; 16-2 skirmish's deck; 16-3 skirmish's deck; 16-4 skirmish's deck; 16-5 elite's deck; 16-6 elite's deck; 16-7 miniboss's deck; reference starter deck under 16-1's field; reference deck (Map 21) under 16-2's field; expected player deck (expectedPlayerDeck) under 16-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (10 copies at 1+ Lumber, average 0.5); economy (4 resource makers); swarm x10; evasion x7 | 88% (84%-92%) | 0.5 | 0: 10, 1: 10 | 4x Red Squirrel, 4x Snowshoe Hare, 4x Wolfsbane Harrier, 3x Snow Bunting Archer, 3x Grey Wolf, 2x Raven Scout | 0 |
| 2 | family:evasion | big (14 copies at 1+ Lumber, average 0.7); evasion x10; swarm x8 | 86% (82%-90%) | 0.7 | 0: 6, 1: 14 | 4x Grey Wolf, 4x Wolfsbane Harrier, 3x Red Squirrel, 3x Dam-Keeper Beaver, 3x Icefletch Fox, 3x Snowshoe Hare | 7 |
| 3 | big | big (16 copies at 1+ Lumber, average 0.8); economy (4 resource makers); swarm x12 | 85% (80%-89%) | 0.8 | 0: 4, 1: 16 | 4x Red Squirrel, 4x Snow Bunting Archer, 4x Grey Wolf, 4x Wolfsbane Harrier, 4x Woodland Caribou | 6 |
| 4 | economy | big (12 copies at 1+ Lumber, average 0.6); economy (7 resource makers); evasion x10; strike-first x7 | 73% (67%-78%) | 0.6 | 0: 8, 1: 12 | 4x Red Squirrel, 4x Snowshoe Hare, 4x Grey Wolf, 3x Mallard Halberdier, 3x Mallard, 2x Icefletch Fox | 9 |

## Per opponent

| Deck | fight:16-1 | fight:16-2 | fight:16-3 | fight:16-4 | fight:16-5 | fight:16-6 | fight:16-7 | ref:starter | ref:road21 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 96% | 92% | 92% | 88% | 96% | 83% | 79% | 92% | 67% | 96% |
| 2 family:evasion | 88% | 92% | 88% | 88% | 100% | 83% | 92% | 92% | 46% | 92% |
| 3 big | 92% | 88% | 79% | 92% | 92% | 88% | 92% | 92% | 46% | 88% |
| 4 economy | 67% | 83% | 67% | 67% | 71% | 79% | 75% | 96% | 42% | 79% |
