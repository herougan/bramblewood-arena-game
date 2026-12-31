# Focused decks: Map 0 Bramblewood Outskirts (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m1 --pool ant-scout,chipmunk-forager,cottontail,crossed-eyes,duck-paddler,earthworm,farm-dog,field-vole,hedgerow-shrew,honey-bee,house-cat,pigeon-peon,pond-trout,silver-minnow,worker-ant --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus family:day,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6408 games in 100 s.

- The list (15): Ant Scout, Chipmunk, Cottontail, Rock Pigeon, Duck Paddler, Earthworm, Farm Dog, Field Vole, Common Shrew, Honey Bee, House Cat, Pigeon Peon, Brown Trout, Minnow, Wood Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 0-1 skirmish's deck; 0-2 skirmish's deck; 0-3 skirmish's deck; 0-4 skirmish's deck; reference starter deck under 0-1's field; expected player deck (expectedPlayerDeck) under 0-2's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | midrange (average 0.0 Lumber) | 84% (79%-90%) | 0 | 0: 20 | 4x Farm Dog, 4x Field Vole, 4x Pigeon Peon, 4x Brown Trout, 3x House Cat, 1x Earthworm | 0 |
| 2 | family:day | day x8 | 58% (50%-66%) | 0 | 0: 20 | 4x Farm Dog, 4x Field Vole, 4x Honey Bee, 4x House Cat, 3x Pigeon Peon, 1x Duck Paddler | 6 |

## Per opponent

| Deck | fight:0-1 | fight:0-2 | fight:0-3 | fight:0-4 | ref:starter | ref:expected |
|---|---|---|---|---|---|---|
| 1 open | 100% | 54% | 88% | 83% | 83% | 96% |
| 2 family:day | 58% | 38% | 63% | 54% | 71% | 63% |
