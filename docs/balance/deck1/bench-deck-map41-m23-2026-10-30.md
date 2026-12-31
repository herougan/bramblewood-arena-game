# Focused decks: Map 41 The Goldfeather Siege (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m23 --pool acacia-giraffe,badger-trench-digger,beetle-battering-ram,bison-bulldozer,border-collie,caldera-snow-leopard,cape-buffalo-bulwark,chipmunk-cavalry,farm-dog,glass-octopus,goose-sentry,hoopoe-herald,howdah-archers,mangrove-kingfisher,marula-monkey,meerkat-burrower,moat-snapper,mouse-sapper,pangolin-roller,proboscis-monkey,prospector-mole,quarry-troll,raccoon-bandit,secretary-bird-stomper,siege-rhino,squires-mount,stag-beetle,stoat-cutthroat,testudo-tortoise,village-miller,walrus-icebreaker,wolf-spider-mother,woodpecker-sapper --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor acacia-giraffe,badger-trench-digger,beetle-battering-ram,bison-bulldozer,border-collie,cape-buffalo-bulwark,chipmunk-cavalry,hoopoe-herald,howdah-archers,mangrove-kingfisher,meerkat-burrower,mouse-sapper,pangolin-roller,proboscis-monkey,quarry-troll,raccoon-bandit,secretary-bird-stomper,siege-rhino,stoat-cutthroat,testudo-tortoise,village-miller --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13046 games in 197 s.

- The list (33): Giraffe, Badger Trench Digger, Beetle Battering-Ram, American Bison, Border Collie, Snow Leopard, Cape Buffalo Bulwark, Chipmunk Cavalry, Farm Dog, Glass Octopus, Goose Sentry, Hoopoe, Howdah Langurs, Kingfisher, Vervet Monkey, Meerkat, Moat Snapper, Mouse Sapper, Pangolin Roller, Proboscis Monkey, Prospector Mole, Quarry Troll, Raccoon Bandit, Secretary Bird Stomper, Armoured Rhino, Squire's Mount, Stag Beetle, Stoat, Hermann's Tortoise, Village Miller, Walrus, Wolf Spider, Woodpecker Sapper.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 23-1 skirmish's deck; 23-2 skirmish's deck; 23-3 skirmish's deck; 23-4 skirmish's deck; 23-5 skirmish's deck; 23-6 elite's deck; 23-7 elite's deck; 23-8 miniboss's deck; reference starter deck under 23-1's field; reference deck (Map 41) under 23-2's field; expected player deck (expectedPlayerDeck) under 23-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (8 copies at 1+ Lumber, average 0.4) | 82% (77%-86%) | 0.4 | 0: 12, 1: 8 | 4x Farm Dog, 4x Hoopoe, 4x Village Miller, 3x Kingfisher, 3x Pangolin Roller, 2x Snow Leopard | 6 |
| 2 | economy | big (9 copies at 1+ Lumber, average 0.6); economy (6 resource makers) | 77% (72%-82%) | 0.6 | 0: 11, 1: 6, 2: 3 | 4x Hoopoe, 4x Village Miller, 3x Howdah Langurs, 3x Raccoon Bandit, 3x Secretary Bird Stomper, 3x Wolf Spider | 16 |
| 3 | swarm | swarm (14 copies at 0 Lumber) | 74% (69%-79%) | 0.3 | 0: 14, 1: 6 | 4x Hoopoe, 4x Village Miller, 4x Woodpecker Sapper, 3x Farm Dog, 3x Raccoon Bandit, 2x Goose Sentry | 13 |
| 4 | open | big (12 copies at 1+ Lumber, average 0.7) | 69% (64%-74%) | 0.7 | 0: 8, 1: 10, 2: 2 | 4x Border Collie, 4x Farm Dog, 4x Village Miller, 3x Kingfisher, 3x Pangolin Roller, 2x Cape Buffalo Bulwark | 0 |

## Per opponent

| Deck | fight:23-1 | fight:23-2 | fight:23-3 | fight:23-4 | fight:23-5 | fight:23-6 | fight:23-7 | fight:23-8 | ref:starter | ref:road41 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 67% | 67% | 71% | 100% | 100% | 96% | 79% | 88% | 96% | 71% | 67% |
| 2 economy | 54% | 46% | 79% | 96% | 92% | 92% | 58% | 71% | 96% | 79% | 83% |
| 3 swarm | 54% | 58% | 79% | 100% | 92% | 88% | 71% | 63% | 96% | 50% | 67% |
| 4 open | 63% | 42% | 63% | 83% | 79% | 92% | 67% | 79% | 100% | 50% | 46% |
