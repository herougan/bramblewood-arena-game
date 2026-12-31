# Focused decks: Map 21 The Pinewood Taiga (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mt --pool anhinga-spearbird,bear-cub,blue-ringed-octopus,cone-cutter-squirrel,dam-keeper-beaver,dhole-matriarch,dust-devil-kestrel,dust-hyena,giant-cave-huntsman,great-crested-grebe,grizzly-vanguard,hoopoe-herald,icefletch-fox,krill-swarm,mallard-halberdier,mallard-marauder,puffin-diver,raft-spider,raven-scout,siege-rhino,snow-bunting-archer,snowshoe-hare,stoat-cutthroat,timber-wolf-pack,wolf-spider-mother,wolfsbane-harrier,woodland-caribou --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor bear-cub,cone-cutter-squirrel,dam-keeper-beaver,grizzly-vanguard,icefletch-fox,mallard-halberdier,mallard-marauder,puffin-diver,raft-spider,raven-scout,snow-bunting-archer,snowshoe-hare,timber-wolf-pack,wolfsbane-harrier,woodland-caribou --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13200 games in 258 s.

- The list (27): Anhinga, Bear Cub, Blue-ringed Octopus, Red Squirrel, Dam-Keeper Beaver, Dhole Matriarch, Common Kestrel, Spotted Hyena, Huntsman Spider, Great Crested Grebe, Grizzly Vanguard, Hoopoe, Icefletch Fox, Krill, Mallard Halberdier, Mallard, Atlantic Puffin, Raft Spider, Raven Scout, Armoured Rhino, Snow Bunting Archer, Snowshoe Hare, Stoat, Grey Wolf, Wolf Spider, Wolfsbane Harrier, Woodland Caribou.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 16-1 skirmish's deck; 16-2 skirmish's deck; 16-3 skirmish's deck; 16-4 skirmish's deck; 16-5 elite's deck; 16-6 elite's deck; 16-7 miniboss's deck; reference starter deck under 16-1's field; reference deck (Map 21) under 16-2's field; expected player deck (expectedPlayerDeck) under 16-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (12 copies at 1+ Lumber, average 0.6); economy (4 resource makers); evasion x10; strike-first x6 | 87% (83%-91%) | 0.6 | 0: 8, 1: 12 | 4x Red Squirrel, 4x Icefletch Fox, 4x Snowshoe Hare, 3x Blue-ringed Octopus, 3x Wolf Spider, 2x Huntsman Spider | 0 |
| 2 | economy | big (16 copies at 1+ Lumber, average 0.8); economy (7 resource makers); ranged x8; swarm x7 | 82% (78%-87%) | 0.8 | 0: 4, 1: 16 | 4x Red Squirrel, 4x Icefletch Fox, 4x Snow Bunting Archer, 3x Mallard, 3x Wolf Spider, 2x Mallard Halberdier | 9 |
| 3 | big | big (9 copies at 1+ Lumber, average 0.5); economy (6 resource makers); strike-first x7 | 74% (69%-79%) | 0.45 | 0: 11, 1: 9 | 4x Bear Cub, 4x Snowshoe Hare, 3x Blue-ringed Octopus, 3x Red Squirrel, 3x Mallard, 3x Atlantic Puffin | 10 |
| 4 | swarm | swarm (14 copies at 0 Lumber); economy (4 resource makers); evasion x8; swarm x6 | 74% (69%-79%) | 0.3 | 0: 14, 1: 6 | 4x Spotted Hyena, 4x Snowshoe Hare, 4x Grey Wolf, 3x Hoopoe, 3x Raven Scout, 2x Wolf Spider | 14 |

## Per opponent

| Deck | fight:16-1 | fight:16-2 | fight:16-3 | fight:16-4 | fight:16-5 | fight:16-6 | fight:16-7 | ref:starter | ref:road21 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 88% | 96% | 79% | 79% | 100% | 96% | 79% | 100% | 58% | 96% |
| 2 economy | 88% | 88% | 58% | 83% | 88% | 88% | 83% | 88% | 58% | 100% |
| 3 big | 88% | 67% | 79% | 79% | 79% | 75% | 63% | 92% | 25% | 96% |
| 4 swarm | 92% | 58% | 67% | 79% | 79% | 79% | 71% | 88% | 29% | 96% |
