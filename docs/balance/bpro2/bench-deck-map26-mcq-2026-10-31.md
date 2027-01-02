# Focused decks: Map 26 Copper Quarry (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mcq --pool badger-sapper,badger-stonemason,gravel-mole,honey-badger-fury,horned-lizard,magpie-collector,marmot-stonecutter,ore-smelter-mole,pika-hoarder,prospector-mole,quarry-troll,tithe-collector --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6720 games in 447 s.

- The list (12): Badger Sapper, Badger Stonemason, Gravel Mole, Honey Badger, Horned Lizard, Magpie Collector, Marmot Stonecutter, Ore-Smelter Mole, Pika, Prospector Mole, Quarry Troll, Tithe Collector.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 64-1 skirmish's deck; 64-2 skirmish's deck; 64-3 skirmish's deck; 64-4 elite's deck; 64-5 skirmish's deck; 64-6 elite's deck; 64-7 miniboss's deck; reference starter deck under 64-1's field; reference deck (Map 26) under 64-2's field; expected player deck (expectedPlayerDeck) under 64-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (16 copies at 1+ Lumber, average 0.8) | 68% (63%-74%) | 0.8 | 0: 4, 1: 16 | 4x Honey Badger, 4x Horned Lizard, 4x Magpie Collector, 4x Prospector Mole, 3x Gravel Mole, 1x Marmot Stonecutter | 6 |
| 2 | open | big (14 copies at 1+ Lumber, average 0.7) | 67% (61%-72%) | 0.7 | 0: 6, 1: 14 | 4x Magpie Collector, 4x Prospector Mole, 3x Gravel Mole, 3x Horned Lizard, 3x Pika, 3x Quarry Troll | 0 |
| 3 | swarm | swarm (14 copies at 0 Lumber) | 50% (44%-56%) | 0.45 | 0: 14, 1: 3, 2: 3 | 4x Pika, 4x Tithe Collector, 3x Badger Sapper, 3x Gravel Mole, 3x Marmot Stonecutter, 3x Prospector Mole | 11 |

## Per opponent

| Deck | fight:64-1 | fight:64-2 | fight:64-3 | fight:64-4 | fight:64-5 | fight:64-6 | fight:64-7 | ref:starter | ref:road26 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 79% | 58% | 67% | 67% | 71% | 67% | 92% | 79% | 21% | 83% |
| 2 open | 79% | 71% | 54% | 54% | 83% | 67% | 71% | 88% | 21% | 79% |
| 3 swarm | 54% | 33% | 46% | 29% | 54% | 75% | 54% | 79% | 13% | 63% |
