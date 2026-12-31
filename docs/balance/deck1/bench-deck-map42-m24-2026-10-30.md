# Focused decks: Map 42 Goldfeather Keep (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m24 --pool acacia-giraffe,badger-trench-digger,balloon-archer,battlement-heron,beetle-battering-ram,bombardier-beetle,border-collie,caddisfly-casemaker,caldera-snow-leopard,cape-buffalo-bulwark,duckling-squadron,elderhorn-monarch,fire-hawk,gilded-swan-knight,glass-octopus,goose-sentry,howdah-archers,iron-warden,land-tiller,lodge-engineer,mallard-halberdier,ore-smelter-mole,prospector-mole,raccoon-bandit,siege-rhino,squires-mount,stag-beetle,star-nosed-mole,stoat-cutthroat,tax-collector-teal,testudo-tortoise,walrus-icebreaker,war-elephant,wolf-spider-mother,woodpecker-sapper --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor acacia-giraffe,badger-trench-digger,balloon-archer,battlement-heron,beetle-battering-ram,border-collie,caddisfly-casemaker,cape-buffalo-bulwark,duckling-squadron,elderhorn-monarch,gilded-swan-knight,howdah-archers,iron-warden,land-tiller,lodge-engineer,mallard-halberdier,ore-smelter-mole,raccoon-bandit,siege-rhino,star-nosed-mole,stoat-cutthroat,tax-collector-teal,testudo-tortoise --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13046 games in 189 s.

- The list (35): Giraffe, Badger Trench Digger, Balloon Archer, Grey Heron, Beetle Battering-Ram, Bombardier Beetle, Border Collie, Caddisfly Casemaker, Snow Leopard, Cape Buffalo Bulwark, Duckling Squadron, Elderhorn Monarch, Fire Hawk, Gilded Swan, Glass Octopus, Goose Sentry, Howdah Langurs, Iron Badger, Land Tiller, Lodge Engineer, Mallard Halberdier, Ore-Smelter Mole, Prospector Mole, Raccoon Bandit, Armoured Rhino, Squire's Mount, Stag Beetle, Star-nosed Mole, Stoat, Coin Teal, Hermann's Tortoise, Walrus, War Elephant, Wolf Spider, Woodpecker Sapper.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 24-1 skirmish's deck; 24-2 skirmish's deck; 24-3 skirmish's deck; 24-4 skirmish's deck; 24-5 skirmish's deck; 24-6 elite's deck; 24-7 elite's deck; 24-8 miniboss's deck; reference starter deck under 24-1's field; reference deck (Map 42) under 24-2's field; expected player deck (expectedPlayerDeck) under 24-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | economy | economy (6 resource makers); flying x8; ranged x6 | 77% (72%-82%) | 0.45 | 0: 11, 1: 9 | 4x Duckling Squadron, 4x Coin Teal, 3x Grey Heron, 3x Caddisfly Casemaker, 3x Howdah Langurs, 3x Raccoon Bandit | 9 |
| 2 | swarm | swarm (15 copies at 0 Lumber); flying x8 | 74% (69%-79%) | 0.25 | 0: 15, 1: 5 | 4x Duckling Squadron, 4x Land Tiller, 4x Coin Teal, 3x Raccoon Bandit, 3x Wolf Spider, 2x Walrus | 9 |
| 3 | open | flying x8; strike-first x6 | 73% (68%-79%) | 0.4 | 0: 12, 1: 8 | 4x Duckling Squadron, 4x Star-nosed Mole, 4x Coin Teal, 3x Howdah Langurs, 3x Wolf Spider, 2x Snow Leopard | 0 |
| 4 | big | big (9 copies at 2+ Lumber, average 1.1); flying x8 | 54% (49%-59%) | 1.05 | 0: 8, 1: 3, 2: 9 | 4x Badger Trench Digger, 4x Duckling Squadron, 4x Coin Teal, 3x Caddisfly Casemaker, 3x Cape Buffalo Bulwark, 2x Giraffe | 12 |

## Per opponent

| Deck | fight:24-1 | fight:24-2 | fight:24-3 | fight:24-4 | fight:24-5 | fight:24-6 | fight:24-7 | fight:24-8 | ref:starter | ref:road42 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 economy | 92% | 54% | 71% | 96% | 63% | 96% | 83% | 79% | 96% | 54% | 63% |
| 2 swarm | 71% | 63% | 54% | 88% | 58% | 92% | 83% | 83% | 100% | 42% | 83% |
| 3 open | 79% | 71% | 67% | 83% | 75% | 96% | 63% | 63% | 96% | 46% | 71% |
| 4 big | 50% | 21% | 29% | 83% | 29% | 92% | 33% | 71% | 96% | 38% | 50% |
