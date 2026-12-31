# Focused decks: Map 17 Savanna Reaches (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m5 --pool acacia-giraffe,badger-lumberjack,blue-ringed-octopus,border-collie,bramble-sprout,crocodile-ambusher,cunning-vixen,dust-hyena,fen-mink,fishing-cat,grizzly-vanguard,hoopoe-herald,howdah-archers,marula-elephant,marula-monkey,mosquito-cloud,plains-zebra,proboscis-monkey,redwood-woodpecker,savanna-cheetah,siege-rhino,skull-vulture,spitting-cobra,stoat-cutthroat,stoneheart-golem,swordfish-spearman,talon-archer,war-panther,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor acacia-giraffe,badger-lumberjack,bramble-sprout,crocodile-ambusher,cunning-vixen,dust-hyena,grizzly-vanguard,howdah-archers,marula-elephant,marula-monkey,plains-zebra,savanna-cheetah,siege-rhino,skull-vulture,stoat-cutthroat,stoneheart-golem,war-panther --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13596 games in 188 s.

- The list (29): Giraffe, Badger Lumberjack, Blue-ringed Octopus, Border Collie, Bramble Sprout, Nile Crocodile, Red Fox, Spotted Hyena, Fen Mink, Fishing Cat, Grizzly Vanguard, Hoopoe, Howdah Langurs, African Elephant, Vervet Monkey, Mosquito, Plains Zebra, Proboscis Monkey, Pileated Woodpecker, Cheetah, Armoured Rhino, Skull Vulture, Spitting Cobra, Stoat, Stoneheart Tortoise, Swordfish, Red-tailed Hawk, War Panther, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 14-1 skirmish's deck; 14-2 skirmish's deck; 14-3 skirmish's deck; 14-4 skirmish's deck; 14-5 elite's deck; 14-6 elite's deck; 14-7 elite's deck; 14-8 miniboss's deck; reference starter deck under 14-1's field; reference deck (Map 17) under 14-2's field; expected player deck (expectedPlayerDeck) under 14-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (8 copies at 1+ Lumber, average 0.4); economy (4 resource makers) | 88% (85%-91%) | 0.4 | 0: 12, 1: 8 | 4x Border Collie, 4x Spotted Hyena, 4x Vervet Monkey, 4x Mosquito, 4x Plains Zebra | 16 |
| 2 | swarm | swarm (15 copies at 0 Lumber); economy (4 resource makers) | 88% (84%-91%) | 0.4 | 0: 15, 1: 2, 2: 3 | 4x Spotted Hyena, 4x Hoopoe, 4x Mosquito, 3x Giraffe, 3x Bramble Sprout, 2x Border Collie | 17 |
| 3 | economy | big (16 copies at 1+ Lumber, average 1.0); economy (7 resource makers); guard x7; strike-first x6 | 87% (84%-90%) | 1 | 0: 4, 1: 12, 2: 4 | 4x Giraffe, 4x Border Collie, 4x Spotted Hyena, 3x Badger Lumberjack, 3x Spitting Cobra, 2x Cheetah | 13 |
| 4 | open | big (20 copies at 1+ Lumber, average 1.2); economy (6 resource makers); strike-first x7; cleave x6 | 83% (79%-87%) | 1.2 | 1: 16, 2: 4 | 4x Giraffe, 4x Badger Lumberjack, 4x Vervet Monkey, 3x Fishing Cat, 3x Stoat, 2x Red-tailed Hawk | 0 |

## Per opponent

| Deck | fight:14-1 | fight:14-2 | fight:14-3 | fight:14-4 | fight:14-5 | fight:14-6 | fight:14-7 | fight:14-8 | ref:starter | ref:road17 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 92% | 92% | 100% | 100% | 96% | 96% | 92% | 92% | 100% | 17% | 92% |
| 2 swarm | 96% | 96% | 100% | 92% | 96% | 100% | 88% | 88% | 96% | 25% | 88% |
| 3 economy | 92% | 92% | 100% | 100% | 96% | 96% | 88% | 83% | 92% | 21% | 96% |
| 4 open | 100% | 92% | 100% | 92% | 88% | 88% | 71% | 71% | 96% | 29% | 83% |
