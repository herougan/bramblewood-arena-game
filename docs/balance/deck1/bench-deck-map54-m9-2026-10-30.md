# Focused decks: Map 54 The Basalt Steps (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m9 --pool alpine-swift,anvilwhisker-otter,ashwing-ptarmigan,badger-berserker,battlement-heron,cave-centipede,cinder-gecko,cinder-hornet,eagle-owl-quartermaster,ember-centipede,ember-revenant,fire-salamander,firefly-swarm,glass-octopus,golden-eagle-diver,grave-grin-hyena,grindstone-boar,honey-badger-fury,horned-lizard,kamchatka-bear,land-iguana,lava-lizard,magma-salamander,obsidian-scorpion,peak-condor,pumice-beetle,quarry-troll,stoat-cutthroat,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor anvilwhisker-otter,cinder-gecko,cinder-hornet,ember-centipede,firefly-swarm,golden-eagle-diver,grindstone-boar,honey-badger-fury,kamchatka-bear,land-iguana,lava-lizard,magma-salamander,obsidian-scorpion,peak-condor,pumice-beetle,quarry-troll,stoat-cutthroat --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13468 games in 237 s.

- The list (29): Alpine Swift, Anvilwhisker Otter, Rock Ptarmigan, Badger, Grey Heron, Cave Centipede, Tokay Gecko, European Hornet, Eagle-Owl, Giant Centipede, Cassowary, Fire Salamander, Firefly Swarm, Glass Octopus, Golden Eagle, Grave-Grin Hyena, Grindstone Boar, Honey Badger, Horned Lizard, Kamchatka Bear, Land Iguana, Lava Lizard, Marine Iguana, Obsidian Scorpion, Peak Condor, Pumice Beetle, Quarry Troll, Stoat, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 19-A-1 skirmish's deck; 19-A-2 skirmish's deck; 19-A-3 skirmish's deck; 19-A-4 skirmish's deck; 19-A-5 skirmish's deck; 19-A-6 skirmish's deck; 19-A-7 elite's deck; 19-A-8 elite's deck; 19-A-9 elite's deck; 19-A-10 miniboss's deck; reference starter deck under 19-A-1's field; reference deck (Map 54) under 19-A-2's field; expected player deck (expectedPlayerDeck) under 19-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (9 copies at 1+ Lumber, average 0.5); strike-first x13; poison x7 | 88% (84%-91%) | 0.45 | 0: 11, 1: 9 | 4x Alpine Swift, 4x Giant Centipede, 4x Honey Badger, 3x Rock Ptarmigan, 3x Cave Centipede, 2x Lava Lizard | 0 |
| 2 | big | big (9 copies at 1+ Lumber, average 0.5); poison x11; strike-first x7 | 87% (83%-90%) | 0.45 | 0: 11, 1: 9 | 4x Cave Centipede, 4x Giant Centipede, 3x Grey Heron, 3x Tokay Gecko, 3x Eagle-Owl, 3x Obsidian Scorpion | 13 |
| 3 | swarm | swarm (17 copies at 0 Lumber); strike-first x9; poison x8 | 83% (79%-87%) | 0.3 | 0: 17, 2: 3 | 4x Cave Centipede, 4x Giant Centipede, 4x Grave-Grin Hyena, 3x Tokay Gecko, 3x European Hornet, 2x Alpine Swift | 11 |
| 4 | economy | big (8 copies at 1+ Lumber, average 0.6); economy (6 resource makers); poison x10; strike-first x8 | 79% (75%-83%) | 0.55 | 0: 12, 1: 5, 2: 3 | 4x Alpine Swift, 4x Cave Centipede, 4x Giant Centipede, 3x Anvilwhisker Otter, 3x Pumice Beetle, 2x Obsidian Scorpion | 9 |

## Per opponent

| Deck | fight:19-A-1 | fight:19-A-2 | fight:19-A-3 | fight:19-A-4 | fight:19-A-5 | fight:19-A-6 | fight:19-A-7 | fight:19-A-8 | fight:19-A-9 | fight:19-A-10 | ref:starter | ref:road54 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 100% | 92% | 67% | 100% | 79% | 79% | 100% | 83% | 79% | 92% | 100% | 83% | 88% |
| 2 big | 100% | 75% | 58% | 100% | 67% | 67% | 100% | 88% | 96% | 88% | 100% | 100% | 88% |
| 3 swarm | 100% | 88% | 63% | 100% | 54% | 50% | 96% | 75% | 100% | 75% | 96% | 96% | 88% |
| 4 economy | 92% | 83% | 50% | 88% | 63% | 46% | 100% | 79% | 92% | 75% | 96% | 92% | 75% |
