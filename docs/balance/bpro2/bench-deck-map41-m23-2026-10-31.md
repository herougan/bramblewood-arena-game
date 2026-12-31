# Focused decks: Map 41 The Goldfeather Siege (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m23 --pool acacia-giraffe,badger-trench-digger,beetle-battering-ram,bison-bulldozer,border-collie,cape-buffalo-bulwark,chipmunk-cavalry,hoopoe-herald,howdah-archers,mangrove-kingfisher,meerkat-burrower,mouse-sapper,pangolin-roller,proboscis-monkey,quarry-troll,raccoon-bandit,secretary-bird-stomper,siege-rhino,stoat-cutthroat,testudo-tortoise,village-miller --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,family:guard,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7326 games in 84 s.

- The list (21): Giraffe, Badger Trench Digger, Beetle Battering-Ram, American Bison, Border Collie, Cape Buffalo Bulwark, Chipmunk Cavalry, Hoopoe, Howdah Langurs, Kingfisher, Meerkat, Mouse Sapper, Pangolin Roller, Proboscis Monkey, Quarry Troll, Raccoon Bandit, Secretary Bird Stomper, Armoured Rhino, Stoat, Hermann's Tortoise, Village Miller.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 23-1 skirmish's deck; 23-2 skirmish's deck; 23-3 skirmish's deck; 23-4 skirmish's deck; 23-5 skirmish's deck; 23-6 elite's deck; 23-7 elite's deck; 23-8 miniboss's deck; reference starter deck under 23-1's field; reference deck (Map 41) under 23-2's field; expected player deck (expectedPlayerDeck) under 23-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (9 copies at 1+ Lumber, average 0.8); cleave x6 | 77% (72%-82%) | 0.75 | 0: 11, 1: 3, 2: 6 | 4x Hoopoe, 4x Village Miller, 3x Raccoon Bandit, 3x Secretary Bird Stomper, 3x Stoat, 3x Hermann's Tortoise | 0 |
| 2 | economy | big (9 copies at 1+ Lumber, average 0.6); economy (6 resource makers) | 77% (72%-81%) | 0.6 | 0: 11, 1: 6, 2: 3 | 4x Hoopoe, 4x Village Miller, 3x Howdah Langurs, 3x Mouse Sapper, 3x Raccoon Bandit, 3x Hermann's Tortoise | 6 |
| 3 | big | big (12 copies at 1+ Lumber, average 0.6) | 75% (70%-80%) | 0.6 | 0: 8, 1: 12 | 4x Border Collie, 4x Hoopoe, 4x Village Miller, 3x Kingfisher, 3x Mouse Sapper, 2x Pangolin Roller | 12 |
| 4 | family:guard | big (14 copies at 1+ Lumber, average 0.7); guard x8 | 62% (57%-67%) | 0.7 | 0: 6, 1: 14 | 4x Border Collie, 4x Proboscis Monkey, 4x Village Miller, 3x Mouse Sapper, 3x Stoat, 2x Hoopoe | 11 |

## Per opponent

| Deck | fight:23-1 | fight:23-2 | fight:23-3 | fight:23-4 | fight:23-5 | fight:23-6 | fight:23-7 | fight:23-8 | ref:starter | ref:road41 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 71% | 63% | 88% | 88% | 75% | 83% | 75% | 75% | 88% | 75% | 71% |
| 2 economy | 67% | 63% | 88% | 83% | 92% | 88% | 71% | 67% | 83% | 75% | 67% |
| 3 big | 79% | 50% | 67% | 71% | 88% | 88% | 58% | 75% | 100% | 83% | 71% |
| 4 family:guard | 58% | 33% | 42% | 79% | 88% | 67% | 54% | 42% | 100% | 75% | 46% |
