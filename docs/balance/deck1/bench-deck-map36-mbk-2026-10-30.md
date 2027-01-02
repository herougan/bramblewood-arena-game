# Focused decks: Map 36 The Broken Siege (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mbk --pool anvilwhisker-otter,badger-sapper,beetle-battering-ram,bombardier-beetle,chilli-parrot,cinder-hornet,dynamite-packrat,fire-hawk,glass-octopus,goose-sentry,hollow-belly-rat,howdah-archers,marsh-gas-toad,mouse-sapper,paper-wasp,prospector-mole,squires-mount,stag-beetle,stoat-cutthroat,termite-mound,walrus-icebreaker,whip-spider,wolf-spider-mother,woodpecker-finch,woodpecker-sapper --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed deck1 --focus economy,big,family:ranged,open --anchor anvilwhisker-otter,badger-sapper,beetle-battering-ram,chilli-parrot,cinder-hornet,dynamite-packrat,hollow-belly-rat,marsh-gas-toad,mouse-sapper,stag-beetle,termite-mound,whip-spider,woodpecker-finch --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7280 games in 173 s.

- The list (25): Anvilwhisker Otter, Badger Sapper, Beetle Battering-Ram, Bombardier Beetle, Chilli Parrot, Hornet, Packrat, Fire Hawk, Glass Octopus, Goose Sentry, Brown Rat, Howdah Langurs, Marsh Gas Toad, Mouse Sapper, Paper Wasp, Prospector Mole, Squire's Mount, Stag Beetle, Stoat, Termite Mound, Walrus, Whip Spider, Wolf Spider, Woodpecker Finch, Woodpecker Sapper.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 71-1 skirmish's deck; 71-2 skirmish's deck; 71-3 skirmish's deck; 71-4 elite's deck; 71-5 skirmish's deck; 71-6 elite's deck; 71-7 miniboss's deck; reference starter deck under 71-1's field; reference deck (Map 36) under 71-2's field; expected player deck (expectedPlayerDeck) under 71-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (17 copies at 1+ Lumber, average 0.9); siege x7 | 65% (60%-71%) | 0.95 | 0: 3, 1: 15, 2: 2 | 4x Goose Sentry, 4x Marsh Gas Toad, 4x Whip Spider, 3x Packrat, 3x Wolf Spider, 2x Hornet | 0 |
| 2 | big | big (20 copies at 1+ Lumber, average 1.0); economy (4 resource makers) | 63% (58%-69%) | 1 | 1: 20 | 4x Marsh Gas Toad, 4x Whip Spider, 4x Woodpecker Finch, 3x Prospector Mole, 3x Squire's Mount, 2x Walrus | 12 |
| 3 | family:ranged | big (20 copies at 1+ Lumber, average 1.1); ranged x8; siege x6 | 62% (56%-68%) | 1.15 | 1: 17, 2: 3 | 4x Marsh Gas Toad, 4x Termite Mound, 4x Whip Spider, 3x Anvilwhisker Otter, 3x Wolf Spider, 2x Mouse Sapper | 9 |
| 4 | economy | big (16 copies at 1+ Lumber, average 0.8); economy (7 resource makers); stone / metal (4 copies); siege x7 | 48% (43%-54%) | 0.8 | 0: 4, 1: 16 | 4x Packrat, 4x Woodpecker Finch, 3x Howdah Langurs, 3x Mouse Sapper, 3x Squire's Mount, 3x Wolf Spider | 14 |

## Per opponent

| Deck | fight:71-1 | fight:71-2 | fight:71-3 | fight:71-4 | fight:71-5 | fight:71-6 | fight:71-7 | ref:starter | ref:road36 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 71% | 67% | 58% | 79% | 54% | 54% | 54% | 100% | 46% | 71% |
| 2 big | 58% | 67% | 58% | 92% | 50% | 54% | 58% | 100% | 50% | 46% |
| 3 family:ranged | 75% | 63% | 54% | 79% | 54% | 42% | 67% | 100% | 33% | 54% |
| 4 economy | 29% | 63% | 54% | 63% | 38% | 33% | 38% | 96% | 25% | 46% |
