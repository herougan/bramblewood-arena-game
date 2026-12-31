# Focused decks: Map 41 The Goldfeather Siege (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m23 --pool acacia-giraffe,badger-trench-digger,beetle-battering-ram,bison-bulldozer,border-collie,caldera-snow-leopard,cape-buffalo-bulwark,chipmunk-cavalry,glass-octopus,goose-sentry,hoopoe-herald,howdah-archers,mangrove-kingfisher,marula-monkey,meerkat-burrower,moat-snapper,mouse-sapper,pangolin-roller,pigeon-peon,proboscis-monkey,prospector-mole,quarry-troll,raccoon-bandit,secretary-bird-stomper,siege-rhino,squires-mount,stag-beetle,stoat-cutthroat,testudo-tortoise,village-miller,walrus-icebreaker,wolf-spider-mother,woodpecker-sapper --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor acacia-giraffe,badger-trench-digger,beetle-battering-ram,bison-bulldozer,border-collie,cape-buffalo-bulwark,chipmunk-cavalry,hoopoe-herald,howdah-archers,mangrove-kingfisher,meerkat-burrower,mouse-sapper,pangolin-roller,proboscis-monkey,quarry-troll,raccoon-bandit,secretary-bird-stomper,siege-rhino,stoat-cutthroat,testudo-tortoise,village-miller --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13332 games in 210 s.

- The list (33): Giraffe, Badger Trench Digger, Beetle Battering-Ram, American Bison, Border Collie, Snow Leopard, Cape Buffalo Bulwark, Chipmunk Cavalry, Glass Octopus, Goose Sentry, Hoopoe, Howdah Langurs, Kingfisher, Vervet Monkey, Meerkat, Moat Snapper, Mouse Sapper, Pangolin Roller, Pigeon Peon, Proboscis Monkey, Prospector Mole, Quarry Troll, Raccoon Bandit, Secretary Bird Stomper, Armoured Rhino, Squire's Mount, Stag Beetle, Stoat, Hermann's Tortoise, Village Miller, Walrus, Wolf Spider, Woodpecker Sapper.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 23-1 skirmish's deck; 23-2 skirmish's deck; 23-3 skirmish's deck; 23-4 skirmish's deck; 23-5 skirmish's deck; 23-6 elite's deck; 23-7 elite's deck; 23-8 miniboss's deck; reference starter deck under 23-1's field; reference deck (Map 41) under 23-2's field; expected player deck (expectedPlayerDeck) under 23-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber) | 84% (80%-89%) | 0.4 | 0: 15, 1: 2, 2: 3 | 4x Hoopoe, 4x Pigeon Peon, 4x Village Miller, 3x Raccoon Bandit, 3x Hermann's Tortoise, 2x Squire's Mount | 8 |
| 2 | big | big (8 copies at 1+ Lumber, average 0.4) | 81% (76%-85%) | 0.4 | 0: 12, 1: 8 | 4x Hoopoe, 4x Pigeon Peon, 4x Village Miller, 3x Goose Sentry, 3x Mouse Sapper, 2x Snow Leopard | 8 |
| 3 | economy | big (9 copies at 1+ Lumber, average 0.5); economy (6 resource makers) | 78% (73%-83%) | 0.45 | 0: 11, 1: 9 | 4x Hoopoe, 4x Village Miller, 3x Howdah Langurs, 3x Raccoon Bandit, 3x Squire's Mount, 3x Wolf Spider | 12 |
| 4 | open | big (8 copies at 1+ Lumber, average 0.4) | 75% (70%-80%) | 0.4 | 0: 12, 1: 8 | 4x Hoopoe, 4x Pigeon Peon, 4x Village Miller, 3x American Bison, 3x Kingfisher, 2x Walrus | 0 |

## Per opponent

| Deck | fight:23-1 | fight:23-2 | fight:23-3 | fight:23-4 | fight:23-5 | fight:23-6 | fight:23-7 | fight:23-8 | ref:starter | ref:road41 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 79% | 71% | 88% | 92% | 96% | 92% | 83% | 88% | 96% | 83% | 63% |
| 2 big | 75% | 50% | 75% | 96% | 92% | 100% | 75% | 92% | 100% | 71% | 63% |
| 3 economy | 63% | 54% | 67% | 100% | 100% | 88% | 71% | 71% | 100% | 67% | 79% |
| 4 open | 71% | 42% | 79% | 83% | 96% | 75% | 75% | 79% | 96% | 67% | 58% |
