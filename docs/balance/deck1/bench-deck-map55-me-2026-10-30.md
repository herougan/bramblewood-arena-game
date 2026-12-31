# Focused decks: Map 55 Eye of the Volcano (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map me --pool ashwing-ptarmigan,badger-berserker,basalt-boar,battlement-heron,berserker-boar,carrion-beetle,deep-cave-troll,eagle-owl-quartermaster,ember-centipede,ember-revenant,fire-chaser-beetle,fire-salamander,firefly-swarm,geode-scorpion,glass-octopus,gloomcanopy-harpy,honey-badger-fury,magma-titan,malachite-golem,nene-goose,obsidian-scorpion,ossuary-lammergeier,salamander-pyromancer,stoat-cutthroat,ur-elk,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,family:flying,family:cleave,open --anchor basalt-boar,berserker-boar,carrion-beetle,deep-cave-troll,fire-chaser-beetle,geode-scorpion,gloomcanopy-harpy,honey-badger-fury,magma-titan,malachite-golem,nene-goose,obsidian-scorpion,salamander-pyromancer,ur-elk --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13140 games in 219 s.

- The list (26): Rock Ptarmigan, Badger, Wild Boar, Grey Heron, Berserker Boar, Carrion Beetle, Cave Bear, Eagle-Owl, Giant Centipede, Cassowary, Fire-chaser Beetle, Fire Salamander, Firefly Swarm, Geode Scorpion, Glass Octopus, Gloomcanopy Harpy, Honey Badger, Cape Buffalo, Glyptodon, Nene Goose, Obsidian Scorpion, Lammergeier, Salamander Pyromancer, Stoat, Ür-Elk, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 20-A-1 skirmish's deck; 20-A-2 elite's deck; 20-A-3 elite's deck; 20-A-4 dungeon's deck; 20-A-5 elite's deck; 20-A-6 elite's deck; 20-A-7 boss's deck; reference starter deck under 20-A-1's field; reference deck (Map 55) under 20-A-2's field; expected player deck (expectedPlayerDeck) under 20-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:flying | flying x10; poison x7 | 97% (94%-99%) | 0.8 | 0: 4, 1: 16 | 4x Giant Centipede, 4x Fire-chaser Beetle, 3x Eagle-Owl, 3x Geode Scorpion, 3x Nene Goose, 3x Obsidian Scorpion | 10 |
| 2 | family:cleave | cleave x10; poison x7 | 93% (90%-96%) | 1 | 0: 4, 1: 12, 2: 4 | 4x Berserker Boar, 4x Giant Centipede, 4x Fire-chaser Beetle, 3x Obsidian Scorpion, 3x Stoat, 2x Ür-Elk | 13 |
| 3 | open | poison x7 | 92% (89%-95%) | 0.8 | 0: 4, 1: 16 | 4x Carrion Beetle, 4x Giant Centipede, 3x Rock Ptarmigan, 3x Badger, 3x Geode Scorpion, 3x Obsidian Scorpion | 0 |
| 4 | big | big (9 copies at 2+ Lumber, average 1.3); cleave x6 | 84% (80%-88%) | 1.25 | 0: 4, 1: 7, 2: 9 | 4x Berserker Boar, 4x Carrion Beetle, 4x Giant Centipede, 3x Geode Scorpion, 3x Glyptodon, 2x Cassowary | 9 |

## Per opponent

| Deck | fight:20-A-1 | fight:20-A-2 | fight:20-A-3 | fight:20-A-4 | fight:20-A-5 | fight:20-A-6 | fight:20-A-7 | ref:starter | ref:road55 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:flying | 92% | 100% | 100% | 100% | 100% | 100% | 96% | 96% | 92% | 92% |
| 2 family:cleave | 92% | 100% | 96% | 100% | 100% | 96% | 100% | 96% | 88% | 67% |
| 3 open | 92% | 100% | 100% | 100% | 96% | 100% | 92% | 100% | 79% | 63% |
| 4 big | 71% | 100% | 92% | 100% | 100% | 96% | 88% | 67% | 63% | 63% |
