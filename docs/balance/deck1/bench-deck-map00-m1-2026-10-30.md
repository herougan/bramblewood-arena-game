# Focused decks: Map 0 Bramblewood Outskirts (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m1 --pool acorn-chipmunk,ant-scout,bee-forager,bee-knight,bee-sentry,burrow-rabbit,chipmunk-forager,cottontail,crossed-eyes,duck-paddler,duckling,earthworm,farm-dog,field-vole,forager-ant,hedgerow-shrew,honey-bee,house-cat,meadow-frog,meadow-rabbit,meerkat-wayfarer,otter-paddler,pigeon-peon,pond-duck,pond-trout,rabbit-kit,river-carp,silver-minnow,worker-ant --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus family:day,open --anchor ant-scout,chipmunk-forager,cottontail,crossed-eyes,duck-paddler,duckling,earthworm,farm-dog,field-vole,hedgerow-shrew,honey-bee,house-cat,pigeon-peon,pond-trout,rabbit-kit,silver-minnow,worker-ant --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12432 games in 227 s.

- The list (29): Acorn Chipmunk, Ant Scout, Bee Forager, Western Honey Bee, Bee Sentry, Burrow Rabbit, Chipmunk, Cottontail, Rock Pigeon, Duck Paddler, Duckling, Earthworm, Farm Dog, Field Vole, Forager Ant, Common Shrew, Honey Bee, House Cat, Meadow Frog, Meadow Rabbit, Meerkat Wayfarer, River Otter, Pigeon Peon, Pond Duck, Brown Trout, Rabbit Kit, Common Carp, Minnow, Wood Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 0-1 skirmish's deck; 0-2 skirmish's deck; 0-3 skirmish's deck; 0-4 skirmish's deck; reference starter deck under 0-1's field; expected player deck (expectedPlayerDeck) under 0-2's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | midrange (average 0.0 Lumber) | 79% (73%-86%) | 0 | 0: 20 | 4x House Cat, 4x River Otter, 4x Pigeon Peon, 3x Bee Forager, 3x Common Shrew, 2x Farm Dog | 0 |
| 2 | family:day | day x8 | 53% (45%-61%) | 0 | 0: 20 | 4x Field Vole, 4x Honey Bee, 4x House Cat, 4x Pigeon Peon, 2x Bee Forager, 2x Chipmunk | 10 |

## Per opponent

| Deck | fight:0-1 | fight:0-2 | fight:0-3 | fight:0-4 | ref:starter | ref:expected |
|---|---|---|---|---|---|---|
| 1 open | 83% | 83% | 83% | 71% | 83% | 71% |
| 2 family:day | 75% | 38% | 42% | 46% | 58% | 58% |
