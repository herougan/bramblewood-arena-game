# Focused decks: Map 42 Goldfeather Keep (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m24 --pool acacia-giraffe,badger-trench-digger,balloon-archer,battlement-heron,beetle-battering-ram,border-collie,caddisfly-casemaker,cape-buffalo-bulwark,duckling-squadron,elderhorn-monarch,gilded-swan-knight,howdah-archers,iron-warden,land-tiller,lodge-engineer,mallard-halberdier,ore-smelter-mole,raccoon-bandit,siege-rhino,star-nosed-mole,stoat-cutthroat,tax-collector-teal,testudo-tortoise --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,swarm,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6996 games in 133 s.

- The list (23): Giraffe, Badger Trench Digger, Balloon Archer, Grey Heron, Beetle Battering-Ram, Border Collie, Caddisfly Casemaker, Cape Buffalo Bulwark, Duckling Squadron, Elderhorn Monarch, Gilded Swan, Howdah Langurs, Iron Badger, Land Tiller, Lodge Engineer, Mallard Halberdier, Ore-Smelter Mole, Raccoon Bandit, Armoured Rhino, Star-nosed Mole, Stoat, Coin Teal, Hermann's Tortoise.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 24-1 skirmish's deck; 24-2 skirmish's deck; 24-3 skirmish's deck; 24-4 skirmish's deck; 24-5 skirmish's deck; 24-6 elite's deck; 24-7 elite's deck; 24-8 miniboss's deck; reference starter deck under 24-1's field; reference deck (Map 42) under 24-2's field; expected player deck (expectedPlayerDeck) under 24-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber); flying x8 | 78% (74%-83%) | 0.25 | 0: 15, 1: 5 | 4x Duckling Squadron, 4x Star-nosed Mole, 4x Coin Teal, 3x Caddisfly Casemaker, 3x Land Tiller, 2x Beetle Battering-Ram | 9 |
| 2 | economy | swarm (14 copies at 0 Lumber); economy (6 resource makers); flying x8 | 74% (69%-79%) | 0.3 | 0: 14, 1: 6 | 4x Duckling Squadron, 4x Coin Teal, 3x Caddisfly Casemaker, 3x Howdah Langurs, 3x Raccoon Bandit, 3x Star-nosed Mole | 9 |
| 3 | open | flying x10 | 72% (67%-77%) | 0.6 | 0: 8, 1: 12 | 4x Border Collie, 4x Duckling Squadron, 4x Coin Teal, 3x Caddisfly Casemaker, 3x Mallard Halberdier, 2x Balloon Archer | 0 |
| 4 | big | big (9 copies at 2+ Lumber, average 1.2); flying x8 | 52% (47%-58%) | 1.2 | 0: 8, 1: 3, 2: 6, 3: 3 | 4x Duckling Squadron, 4x Coin Teal, 3x Caddisfly Casemaker, 3x Cape Buffalo Bulwark, 3x Elderhorn Monarch, 3x Hermann's Tortoise | 9 |

## Per opponent

| Deck | fight:24-1 | fight:24-2 | fight:24-3 | fight:24-4 | fight:24-5 | fight:24-6 | fight:24-7 | fight:24-8 | ref:starter | ref:road42 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 75% | 88% | 67% | 83% | 71% | 100% | 75% | 75% | 100% | 50% | 79% |
| 2 economy | 79% | 71% | 58% | 96% | 63% | 92% | 75% | 63% | 96% | 42% | 83% |
| 3 open | 83% | 54% | 46% | 88% | 63% | 96% | 79% | 71% | 100% | 29% | 83% |
| 4 big | 42% | 13% | 29% | 83% | 38% | 92% | 46% | 71% | 79% | 46% | 38% |
