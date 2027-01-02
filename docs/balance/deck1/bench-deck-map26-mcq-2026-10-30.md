# Focused decks: Map 26 Copper Quarry (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mcq --pool badger-sapper,badger-stonemason,blue-ringed-octopus,cave-olm,dust-hyena,ghost-crayfish,gravel-mole,grotto-lobster,honey-badger-fury,horned-lizard,magpie-collector,marmot-stonecutter,ore-smelter-mole,pika-hoarder,prospector-mole,quarry-mole,quarry-troll,siege-rhino,star-nosed-mole,stoat-cutthroat,subterraneaner,tithe-collector,walrus-icebreaker,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed deck1 --focus big,swarm,family:armor,open --anchor badger-sapper,badger-stonemason,gravel-mole,honey-badger-fury,horned-lizard,magpie-collector,marmot-stonecutter,ore-smelter-mole,pika-hoarder,prospector-mole,quarry-troll,tithe-collector --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7200 games in 417 s.

- The list (24): Badger Sapper, Badger Stonemason, Blue-ringed Octopus, Cave Olm, Spotted Hyena, Cave Crayfish, Gravel Mole, Lobster, Honey Badger, Horned Lizard, Magpie Collector, Marmot Stonecutter, Ore-Smelter Mole, Pika, Prospector Mole, Mole, Quarry Troll, Armoured Rhino, Star-nosed Mole, Stoat, Subterraneaner, Tithe Collector, Walrus, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 64-1 skirmish's deck; 64-2 skirmish's deck; 64-3 skirmish's deck; 64-4 elite's deck; 64-5 skirmish's deck; 64-6 elite's deck; 64-7 miniboss's deck; reference starter deck under 64-1's field; reference deck (Map 26) under 64-2's field; expected player deck (expectedPlayerDeck) under 64-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (14 copies at 1+ Lumber, average 0.7) | 83% (78%-88%) | 0.7 | 0: 6, 1: 14 | 4x Magpie Collector, 4x Subterraneaner, 3x Cave Olm, 3x Gravel Mole, 3x Prospector Mole, 3x Wolf Spider | 7 |
| 2 | swarm | swarm (15 copies at 0 Lumber) | 68% (63%-74%) | 0.25 | 0: 15, 1: 5 | 4x Pika, 4x Star-nosed Mole, 4x Subterraneaner, 4x Tithe Collector, 3x Marmot Stonecutter, 1x Wolf Spider | 11 |
| 3 | family:armor | big (14 copies at 1+ Lumber, average 0.7); armor x9 | 63% (57%-69%) | 0.7 | 0: 6, 1: 14 | 4x Magpie Collector, 4x Subterraneaner, 3x Cave Crayfish, 3x Gravel Mole, 3x Lobster, 3x Marmot Stonecutter | 13 |
| 4 | open | big (10 copies at 1+ Lumber, average 0.5) | 62% (56%-68%) | 0.5 | 0: 10, 1: 10 | 4x Subterraneaner, 4x Tithe Collector, 3x Cave Olm, 3x Gravel Mole, 3x Quarry Troll, 3x Wolf Spider | 0 |

## Per opponent

| Deck | fight:64-1 | fight:64-2 | fight:64-3 | fight:64-4 | fight:64-5 | fight:64-6 | fight:64-7 | ref:starter | ref:road26 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 88% | 96% | 92% | 75% | 79% | 67% | 88% | 71% | 79% | 96% |
| 2 swarm | 71% | 83% | 71% | 71% | 50% | 63% | 75% | 71% | 46% | 83% |
| 3 family:armor | 75% | 79% | 54% | 71% | 67% | 71% | 58% | 67% | 42% | 50% |
| 4 open | 58% | 75% | 58% | 67% | 67% | 46% | 58% | 71% | 50% | 71% |
