# Focused decks: Map 29 Death Valley (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mdv --pool ashwing-ptarmigan,bramblewood-macaque,caustic-scorpion,dromedary,ember-jackal,fennec-fox,moonlit-assassin-bug,pale-oryx,porcupine-roller,quill-volley,ravenous-wolverine,swarm-matriarch,tarantula-hawk,thorny-devil --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6520 games in 223 s.

- The list (14): Rock Ptarmigan, Bramblewood Macaque, Scorpion, Dromedary, Ember Jackal, Fennec Fox, Moonlit Assassin Bug, Oryx, Porcupine Roller, Quill Volley, Wolverine, Swarm Matriarch, Tarantula Hawk, Thorny Devil.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 67-1 skirmish's deck; 67-2 skirmish's deck; 67-3 elite's deck; 67-4 elite's deck; 67-5 elite's deck; 67-6 miniboss's deck; 67-7 miniboss's deck; reference starter deck under 67-1's field; reference deck (Map 29) under 67-2's field; expected player deck (expectedPlayerDeck) under 67-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (13 copies at 1 Lumber, average 0.7) | 69% (64%-74%) | 0.65 | 0: 7, 1: 13 | 4x Fennec Fox, 4x Porcupine Roller, 3x Bramblewood Macaque, 3x Ember Jackal, 3x Moonlit Assassin Bug, 3x Swarm Matriarch | 10 |
| 2 | open | big (13 copies at 1 Lumber, average 0.7) | 64% (59%-69%) | 0.65 | 0: 7, 1: 13 | 4x Porcupine Roller, 4x Tarantula Hawk, 3x Rock Ptarmigan, 3x Bramblewood Macaque, 3x Moonlit Assassin Bug, 3x Wolverine | 0 |

## Per opponent

| Deck | fight:67-1 | fight:67-2 | fight:67-3 | fight:67-4 | fight:67-5 | fight:67-6 | fight:67-7 | ref:starter | ref:road29 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 50% | 67% | 83% | 71% | 42% | 88% | 88% | 100% | 21% | 79% |
| 2 open | 33% | 63% | 92% | 58% | 42% | 71% | 75% | 96% | 17% | 92% |
