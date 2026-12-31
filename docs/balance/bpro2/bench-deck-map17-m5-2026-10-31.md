# Focused decks: Map 17 Savanna Reaches (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m5 --pool acacia-giraffe,badger-lumberjack,bramble-sprout,crocodile-ambusher,cunning-vixen,dust-hyena,grizzly-vanguard,howdah-archers,marula-elephant,marula-monkey,plains-zebra,savanna-cheetah,siege-rhino,skull-vulture,stoat-cutthroat,stoneheart-golem,war-panther --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,family:cleave,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7194 games in 60 s.

- The list (17): Giraffe, Badger Lumberjack, Bramble Sprout, Nile Crocodile, Red Fox, Spotted Hyena, Grizzly Vanguard, Howdah Langurs, African Elephant, Vervet Monkey, Plains Zebra, Cheetah, Armoured Rhino, Skull Vulture, Stoat, Stoneheart Tortoise, War Panther.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 14-1 skirmish's deck; 14-2 skirmish's deck; 14-3 skirmish's deck; 14-4 skirmish's deck; 14-5 elite's deck; 14-6 elite's deck; 14-7 elite's deck; 14-8 miniboss's deck; reference starter deck under 14-1's field; reference deck (Map 17) under 14-2's field; expected player deck (expectedPlayerDeck) under 14-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | economy | big (9 copies at 1+ Lumber, average 0.5); economy (8 resource makers); cleave x7 | 88% (85%-91%) | 0.45 | 0: 11, 1: 9 | 4x Badger Lumberjack, 4x Spotted Hyena, 4x Plains Zebra, 3x Bramble Sprout, 3x Stoat, 2x Cheetah | 8 |
| 2 | big | big (17 copies at 1+ Lumber, average 1.1); economy (9 resource makers) | 80% (76%-84%) | 1.05 | 0: 3, 1: 13, 2: 4 | 4x Giraffe, 4x Vervet Monkey, 3x Badger Lumberjack, 3x Red Fox, 3x Spotted Hyena, 3x Howdah Langurs | 10 |
| 3 | family:cleave | big (15 copies at 1+ Lumber, average 0.9); economy (7 resource makers); cleave x9 | 78% (74%-82%) | 0.95 | 0: 5, 1: 11, 2: 4 | 4x Badger Lumberjack, 4x African Elephant, 4x Vervet Monkey, 3x Spotted Hyena, 3x Stoat, 2x Plains Zebra | 11 |
| 4 | open | big (12 copies at 1+ Lumber, average 0.9); economy (7 resource makers); strike-first x6 | 73% (68%-77%) | 0.95 | 0: 8, 1: 5, 2: 7 | 4x Giraffe, 4x Bramble Sprout, 4x Spotted Hyena, 3x Badger Lumberjack, 3x African Elephant, 2x Cheetah | 0 |

## Per opponent

| Deck | fight:14-1 | fight:14-2 | fight:14-3 | fight:14-4 | fight:14-5 | fight:14-6 | fight:14-7 | fight:14-8 | ref:starter | ref:road17 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 economy | 92% | 96% | 100% | 83% | 92% | 92% | 100% | 92% | 100% | 29% | 96% |
| 2 big | 92% | 88% | 96% | 88% | 71% | 79% | 92% | 88% | 92% | 13% | 83% |
| 3 family:cleave | 92% | 79% | 100% | 79% | 79% | 88% | 79% | 79% | 88% | 13% | 83% |
| 4 open | 79% | 75% | 88% | 67% | 83% | 92% | 88% | 71% | 79% | 13% | 67% |
