# Focused decks: Map 17 Savanna Reaches (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m5 --pool acacia-giraffe,badger-lumberjack,bramble-sprout,crocodile-ambusher,cunning-vixen,dust-hyena,grizzly-vanguard,howdah-archers,marula-elephant,marula-monkey,plains-zebra,savanna-cheetah,siege-rhino,skull-vulture,stoat-cutthroat --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,family:cleave,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7524 games in 81 s.

- The list (15): Giraffe, Badger Lumberjack, Bramble Sprout, Nile Crocodile, Red Fox, Spotted Hyena, Grizzly Vanguard, Howdah Langurs, African Elephant, Vervet Monkey, Plains Zebra, Cheetah, Armoured Rhino, Skull Vulture, Stoat.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 14-1 skirmish's deck; 14-2 skirmish's deck; 14-3 skirmish's deck; 14-4 skirmish's deck; 14-5 elite's deck; 14-6 elite's deck; 14-7 elite's deck; 14-8 miniboss's deck; reference starter deck under 14-1's field; reference deck (Map 17) under 14-2's field; expected player deck (expectedPlayerDeck) under 14-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (13 copies at 1+ Lumber, average 0.7); economy (8 resource makers) | 82% (78%-86%) | 0.65 | 0: 7, 1: 13 | 4x Badger Lumberjack, 4x Spotted Hyena, 4x Vervet Monkey, 3x Bramble Sprout, 3x Stoat, 2x Armoured Rhino | 12 |
| 2 | economy | big (12 copies at 1+ Lumber, average 0.8); economy (8 resource makers); strike-first x8 | 81% (76%-85%) | 0.8 | 0: 8, 1: 8, 2: 4 | 4x Giraffe, 4x Badger Lumberjack, 4x Spotted Hyena, 4x Plains Zebra, 2x Cheetah, 2x Armoured Rhino | 10 |
| 3 | open | big (12 copies at 1+ Lumber, average 0.6); economy (6 resource makers); evasion x8; ranged x6 | 75% (70%-80%) | 0.6 | 0: 8, 1: 12 | 4x Red Fox, 4x Spotted Hyena, 4x Vervet Monkey, 4x Plains Zebra, 2x Howdah Langurs, 2x Cheetah | 0 |
| 4 | family:cleave | big (12 copies at 1+ Lumber, average 0.8); economy (7 resource makers); cleave x11 | 73% (68%-78%) | 0.8 | 0: 8, 1: 8, 2: 4 | 4x Spotted Hyena, 4x African Elephant, 4x Plains Zebra, 3x Howdah Langurs, 3x Stoat, 2x Armoured Rhino | 10 |

## Per opponent

| Deck | fight:14-1 | fight:14-2 | fight:14-3 | fight:14-4 | fight:14-5 | fight:14-6 | fight:14-7 | fight:14-8 | ref:starter | ref:road17 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 79% | 58% | 100% | 92% | 83% | 96% | 88% | 63% | 92% | 58% | 96% |
| 2 economy | 75% | 54% | 92% | 79% | 83% | 92% | 96% | 88% | 88% | 46% | 96% |
| 3 open | 88% | 29% | 100% | 88% | 71% | 92% | 92% | 71% | 63% | 42% | 92% |
| 4 family:cleave | 83% | 42% | 100% | 92% | 58% | 67% | 75% | 58% | 79% | 58% | 88% |
