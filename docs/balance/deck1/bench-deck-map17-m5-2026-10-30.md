# Focused decks: Map 17 Savanna Reaches (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m5 --pool acacia-giraffe,badger-lumberjack,blue-ringed-octopus,border-collie,bramble-sprout,crocodile-ambusher,cunning-vixen,dust-hyena,fen-mink,fishing-cat,grizzly-vanguard,hoopoe-herald,howdah-archers,marula-elephant,marula-monkey,mosquito-cloud,plains-zebra,proboscis-monkey,redwood-woodpecker,savanna-cheetah,siege-rhino,skull-vulture,spitting-cobra,stoat-cutthroat,stoneheart-golem,swordfish-spearman,talon-archer,war-panther,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor acacia-giraffe,badger-lumberjack,bramble-sprout,crocodile-ambusher,cunning-vixen,dust-hyena,grizzly-vanguard,howdah-archers,marula-elephant,marula-monkey,plains-zebra,savanna-cheetah,siege-rhino,skull-vulture,stoat-cutthroat,stoneheart-golem,war-panther --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13596 games in 132 s.

- The list (29): Giraffe, Badger Lumberjack, Blue-ringed Octopus, Border Collie, Bramble Sprout, Nile Crocodile, Red Fox, Spotted Hyena, Fen Mink, Fishing Cat, Grizzly Vanguard, Hoopoe, Howdah Langurs, African Elephant, Vervet Monkey, Mosquito, Plains Zebra, Proboscis Monkey, Pileated Woodpecker, Cheetah, Armoured Rhino, Skull Vulture, Spitting Cobra, Stoat, Stoneheart Tortoise, Swordfish, Red-tailed Hawk, War Panther, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 14-1 skirmish's deck; 14-2 skirmish's deck; 14-3 skirmish's deck; 14-4 skirmish's deck; 14-5 elite's deck; 14-6 elite's deck; 14-7 elite's deck; 14-8 miniboss's deck; reference starter deck under 14-1's field; reference deck (Map 17) under 14-2's field; expected player deck (expectedPlayerDeck) under 14-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (8 copies at 1+ Lumber, average 0.5); economy (4 resource makers); strike-first x6 | 91% (89%-94%) | 0.5 | 0: 12, 1: 6, 2: 2 | 4x Spotted Hyena, 4x Fen Mink, 4x Hoopoe, 4x Vervet Monkey, 2x Giraffe, 2x Border Collie | 12 |
| 2 | swarm | swarm (15 copies at 0 Lumber); economy (4 resource makers); strike-first x6 | 89% (86%-93%) | 0.25 | 0: 15, 1: 5 | 4x Spotted Hyena, 4x Fen Mink, 4x Plains Zebra, 3x Border Collie, 3x Mosquito, 2x Armoured Rhino | 13 |
| 3 | economy | big (8 copies at 1+ Lumber, average 0.6); economy (9 resource makers); guard x6 | 87% (84%-90%) | 0.55 | 0: 12, 1: 5, 2: 3 | 4x Spotted Hyena, 4x Fen Mink, 4x Hoopoe, 3x Badger Lumberjack, 3x Grizzly Vanguard, 2x Red-tailed Hawk | 13 |
| 4 | open | big (16 copies at 1+ Lumber, average 0.9); economy (7 resource makers); guard x7 | 86% (82%-89%) | 0.95 | 0: 4, 1: 13, 2: 3 | 4x Border Collie, 4x Red Fox, 4x Spotted Hyena, 3x Giraffe, 3x Badger Lumberjack, 2x Wolf Spider | 0 |

## Per opponent

| Deck | fight:14-1 | fight:14-2 | fight:14-3 | fight:14-4 | fight:14-5 | fight:14-6 | fight:14-7 | fight:14-8 | ref:starter | ref:road17 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 100% | 100% | 100% | 96% | 92% | 100% | 92% | 100% | 100% | 29% | 96% |
| 2 swarm | 100% | 92% | 100% | 96% | 88% | 92% | 88% | 92% | 100% | 42% | 96% |
| 3 economy | 96% | 88% | 100% | 92% | 96% | 96% | 88% | 96% | 92% | 29% | 88% |
| 4 open | 92% | 96% | 100% | 96% | 96% | 88% | 79% | 83% | 92% | 33% | 88% |
