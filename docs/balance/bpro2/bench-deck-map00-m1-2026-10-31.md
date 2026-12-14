# Focused decks: Map 0 Bramblewood Outskirts (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m1 --pool ant-scout,chipmunk-forager,cottontail,crossed-eyes,duck-paddler,earthworm,farm-dog,hedgerow-shrew,honey-bee,house-cat,pond-trout,silver-minnow,worker-ant --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6156 games in 110 s.

- The list (13): Ant Scout, Chipmunk, Cottontail, Rock Pigeon, Duck Paddler, Earthworm, Farm Dog, Common Shrew, Honey Bee, House Cat, Brown Trout, Minnow, Wood Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 0-1 skirmish's deck; 0-2 skirmish's deck; 0-3 skirmish's deck; 0-4 skirmish's deck; reference starter deck under 0-1's field; expected player deck (expectedPlayerDeck) under 0-2's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | midrange (average 0.0 Lumber) | 74% (67%-80%) | 0 | 0: 20 | 4x Ant Scout, 4x Farm Dog, 4x Common Shrew, 4x House Cat, 4x Wood Ant | 0 |

## Per opponent

| Deck | fight:0-1 | fight:0-2 | fight:0-3 | fight:0-4 | ref:starter | ref:expected |
|---|---|---|---|---|---|---|
| 1 open | 96% | 75% | 83% | 71% | 67% | 50% |
