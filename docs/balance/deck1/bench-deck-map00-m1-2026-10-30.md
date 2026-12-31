# Focused decks: Map 0 Bramblewood Outskirts (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m1 --pool acorn-chipmunk,ant-scout,bee-forager,bee-knight,bee-sentry,burrow-rabbit,chipmunk-forager,cottontail,crossed-eyes,duck-paddler,duckling,earthworm,farm-dog,forager-ant,hedgerow-shrew,honey-bee,house-cat,meadow-frog,meadow-rabbit,meerkat-wayfarer,otter-paddler,pond-duck,pond-trout,rabbit-kit,river-carp,silver-minnow,worker-ant --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus open --anchor ant-scout,chipmunk-forager,cottontail,crossed-eyes,duck-paddler,duckling,earthworm,farm-dog,hedgerow-shrew,honey-bee,house-cat,pond-trout,rabbit-kit,silver-minnow,worker-ant --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12192 games in 306 s.

- The list (27): Acorn Chipmunk, Ant Scout, Bee Forager, Western Honey Bee, Bee Sentry, Burrow Rabbit, Chipmunk, Cottontail, Rock Pigeon, Duck Paddler, Duckling, Earthworm, Farm Dog, Forager Ant, Common Shrew, Honey Bee, House Cat, Meadow Frog, Meadow Rabbit, Meerkat Wayfarer, River Otter, Pond Duck, Brown Trout, Rabbit Kit, Common Carp, Minnow, Wood Ant.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 0-1 skirmish's deck; 0-2 skirmish's deck; 0-3 skirmish's deck; 0-4 skirmish's deck; reference starter deck under 0-1's field; expected player deck (expectedPlayerDeck) under 0-2's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | midrange (average 0.0 Lumber) | 71% (65%-76%) | 0 | 0: 20 | 4x Bee Sentry, 4x Farm Dog, 4x Common Shrew, 4x Meerkat Wayfarer, 3x Rock Pigeon, 1x Brown Trout | 0 |

## Per opponent

| Deck | fight:0-1 | fight:0-2 | fight:0-3 | fight:0-4 | ref:starter | ref:expected |
|---|---|---|---|---|---|---|
| 1 open | 96% | 100% | 92% | 71% | 50% | 17% |
