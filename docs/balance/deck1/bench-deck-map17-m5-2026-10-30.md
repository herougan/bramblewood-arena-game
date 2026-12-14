# Focused decks: Map 17 Savanna Reaches (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m5 --pool acacia-giraffe,badger-lumberjack,border-collie,bramble-sprout,cone-snail,crocodile-ambusher,cunning-vixen,dust-hyena,fen-mink,grizzly-vanguard,hoopoe-herald,howdah-archers,marula-elephant,marula-monkey,mosquito-cloud,mudpuppy,plains-zebra,proboscis-monkey,redwood-woodpecker,savanna-cheetah,siege-rhino,skull-vulture,spitting-cobra,stoat-cutthroat,swordfish-spearman,talon-archer,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor acacia-giraffe,badger-lumberjack,bramble-sprout,crocodile-ambusher,cunning-vixen,dust-hyena,grizzly-vanguard,howdah-archers,marula-elephant,marula-monkey,plains-zebra,savanna-cheetah,siege-rhino,skull-vulture,stoat-cutthroat --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13618 games in 149 s.

- The list (27): Giraffe, Badger Lumberjack, Border Collie, Bramble Sprout, Cone Snail, Nile Crocodile, Red Fox, Spotted Hyena, Fen Mink, Grizzly Vanguard, Hoopoe, Howdah Langurs, African Elephant, Vervet Monkey, Mosquito, Mudpuppy, Plains Zebra, Proboscis Monkey, Pileated Woodpecker, Cheetah, Armoured Rhino, Skull Vulture, Spitting Cobra, Stoat, Swordfish, Red-tailed Hawk, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 14-1 skirmish's deck; 14-2 skirmish's deck; 14-3 skirmish's deck; 14-4 skirmish's deck; 14-5 elite's deck; 14-6 elite's deck; 14-7 elite's deck; 14-8 miniboss's deck; reference starter deck under 14-1's field; reference deck (Map 17) under 14-2's field; expected player deck (expectedPlayerDeck) under 14-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (15 copies at 0 Lumber); economy (4 resource makers); strike-first x6 | 91% (87%-94%) | 0.25 | 0: 15, 1: 5 | 4x Bramble Sprout, 4x Spotted Hyena, 4x Fen Mink, 3x Hoopoe, 3x Spitting Cobra, 2x Cheetah | 0 |
| 2 | big | big (10 copies at 1+ Lumber, average 0.5); economy (7 resource makers) | 87% (83%-91%) | 0.5 | 0: 10, 1: 10 | 4x Badger Lumberjack, 4x Bramble Sprout, 4x Cone Snail, 3x Spotted Hyena, 3x Hoopoe, 2x Cheetah | 8 |
| 3 | economy | big (12 copies at 1+ Lumber, average 0.8); economy (6 resource makers); strike-first x7 | 85% (81%-89%) | 0.75 | 0: 8, 1: 9, 2: 3 | 4x Red Fox, 4x Spotted Hyena, 4x Fen Mink, 3x Giraffe, 3x Border Collie, 2x Howdah Langurs | 12 |
| 4 | swarm | swarm (14 copies at 0 Lumber); economy (7 resource makers) | 84% (79%-88%) | 0.45 | 0: 14, 1: 3, 2: 3 | 4x Bramble Sprout, 4x Spotted Hyena, 4x Hoopoe, 3x Giraffe, 3x Howdah Langurs, 2x Fen Mink | 7 |

## Per opponent

| Deck | fight:14-1 | fight:14-2 | fight:14-3 | fight:14-4 | fight:14-5 | fight:14-6 | fight:14-7 | fight:14-8 | ref:starter | ref:road17 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 100% | 67% | 100% | 96% | 75% | 100% | 96% | 88% | 100% | 75% | 100% |
| 2 big | 96% | 75% | 100% | 96% | 83% | 92% | 88% | 71% | 92% | 63% | 100% |
| 3 economy | 96% | 54% | 100% | 92% | 67% | 92% | 100% | 75% | 88% | 79% | 96% |
| 4 swarm | 79% | 75% | 100% | 96% | 63% | 96% | 92% | 75% | 88% | 71% | 88% |
