# Focused decks: Map 36 The Broken Siege (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mbk --pool anvilwhisker-otter,badger-sapper,beetle-battering-ram,chilli-parrot,cinder-hornet,dynamite-packrat,hollow-belly-rat,marsh-gas-toad,mouse-sapper,stag-beetle,termite-mound,whip-spider,woodpecker-finch --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,family:siege,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6900 games in 136 s.

- The list (13): Anvilwhisker Otter, Badger Sapper, Beetle Battering-Ram, Chilli Parrot, Hornet, Packrat, Brown Rat, Marsh Gas Toad, Mouse Sapper, Stag Beetle, Termite Mound, Whip Spider, Woodpecker Finch.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 71-1 skirmish's deck; 71-2 skirmish's deck; 71-3 skirmish's deck; 71-4 elite's deck; 71-5 skirmish's deck; 71-6 elite's deck; 71-7 miniboss's deck; reference starter deck under 71-1's field; reference deck (Map 36) under 71-2's field; expected player deck (expectedPlayerDeck) under 71-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:siege | big (20 copies at 1+ Lumber, average 1.1); siege x11 | 60% (55%-66%) | 1.1 | 1: 18, 2: 2 | 4x Brown Rat, 4x Marsh Gas Toad, 4x Whip Spider, 3x Mouse Sapper, 3x Woodpecker Finch, 2x Hornet | 11 |
| 2 | big | big (18 copies at 1+ Lumber, average 1.1); ranged x8; armor x7 | 56% (50%-62%) | 1.05 | 0: 2, 1: 15, 2: 3 | 4x Marsh Gas Toad, 4x Termite Mound, 4x Whip Spider, 3x Hornet, 3x Stag Beetle, 2x Packrat | 13 |
| 3 | economy | big (20 copies at 1+ Lumber, average 1.3); economy (6 resource makers); siege x10 | 54% (48%-60%) | 1.3 | 1: 14, 2: 6 | 4x Badger Sapper, 4x Marsh Gas Toad, 4x Whip Spider, 4x Woodpecker Finch, 2x Anvilwhisker Otter, 2x Brown Rat | 13 |
| 4 | open | big (20 copies at 1+ Lumber, average 1.2); economy (4 resource makers); ranged x7; siege x6 | 50% (44%-56%) | 1.2 | 1: 16, 2: 4 | 4x Anvilwhisker Otter, 4x Termite Mound, 3x Chilli Parrot, 3x Brown Rat, 3x Mouse Sapper, 3x Whip Spider | 0 |

## Per opponent

| Deck | fight:71-1 | fight:71-2 | fight:71-3 | fight:71-4 | fight:71-5 | fight:71-6 | fight:71-7 | ref:starter | ref:road36 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:siege | 58% | 75% | 50% | 71% | 50% | 63% | 46% | 100% | 42% | 50% |
| 2 big | 67% | 54% | 58% | 75% | 50% | 46% | 46% | 92% | 38% | 38% |
| 3 economy | 67% | 67% | 54% | 67% | 50% | 38% | 38% | 92% | 25% | 46% |
| 4 open | 54% | 58% | 50% | 63% | 50% | 33% | 33% | 88% | 25% | 50% |
