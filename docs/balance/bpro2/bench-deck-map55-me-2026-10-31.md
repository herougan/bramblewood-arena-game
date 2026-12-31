# Focused decks: Map 55 Eye of the Volcano (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map me --pool basalt-boar,berserker-boar,carrion-beetle,deep-cave-troll,fire-chaser-beetle,geode-scorpion,gloomcanopy-harpy,honey-badger-fury,magma-titan,malachite-golem,nene-goose,obsidian-scorpion,salamander-pyromancer,ur-elk --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:flying,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7240 games in 84 s.

- The list (14): Wild Boar, Berserker Boar, Carrion Beetle, Cave Bear, Fire-chaser Beetle, Geode Scorpion, Gloomcanopy Harpy, Honey Badger, Cape Buffalo, Glyptodon, Nene Goose, Obsidian Scorpion, Salamander Pyromancer, Ür-Elk.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 20-A-1 skirmish's deck; 20-A-2 elite's deck; 20-A-3 elite's deck; 20-A-4 dungeon's deck; 20-A-5 elite's deck; 20-A-6 elite's deck; 20-A-7 boss's deck; reference starter deck under 20-A-1's field; reference deck (Map 55) under 20-A-2's field; expected player deck (expectedPlayerDeck) under 20-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:flying | big (4 copies at 2+ Lumber, average 1.2); swarm (16 copies at 1 Lumber); flying x8 | 79% (74%-84%) | 1.2 | 1: 16, 2: 4 | 4x Berserker Boar, 4x Fire-chaser Beetle, 4x Nene Goose, 3x Wild Boar, 3x Geode Scorpion, 2x Ür-Elk | 6 |
| 2 | swarm | swarm (20 copies at 1 Lumber); flying x8 | 78% (74%-83%) | 1 | 1: 20 | 4x Carrion Beetle, 4x Fire-chaser Beetle, 4x Nene Goose, 3x Geode Scorpion, 3x Obsidian Scorpion, 2x Ür-Elk | 7 |
| 3 | open | big (4 copies at 2+ Lumber, average 1.2); swarm (16 copies at 1 Lumber); cleave x7 | 74% (69%-79%) | 1.2 | 1: 16, 2: 4 | 4x Berserker Boar, 4x Fire-chaser Beetle, 3x Wild Boar, 3x Carrion Beetle, 3x Geode Scorpion, 3x Obsidian Scorpion | 0 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.6); cleave x7 | 55% (49%-60%) | 1.6 | 1: 12, 2: 4, 3: 4 | 4x Berserker Boar, 4x Cave Bear, 4x Honey Badger, 3x Geode Scorpion, 3x Obsidian Scorpion, 2x Ür-Elk | 10 |

## Per opponent

| Deck | fight:20-A-1 | fight:20-A-2 | fight:20-A-3 | fight:20-A-4 | fight:20-A-5 | fight:20-A-6 | fight:20-A-7 | ref:starter | ref:road55 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:flying | 88% | 96% | 75% | 79% | 96% | 75% | 88% | 75% | 58% | 58% |
| 2 swarm | 92% | 83% | 75% | 75% | 96% | 88% | 96% | 79% | 42% | 58% |
| 3 open | 83% | 79% | 88% | 67% | 96% | 75% | 92% | 75% | 46% | 42% |
| 4 big | 79% | 50% | 63% | 60% | 83% | 71% | 79% | 21% | 17% | 25% |
