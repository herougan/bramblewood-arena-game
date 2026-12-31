# Focused decks: Map 24 The Scout Camp (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mv --pool acorn-pelter-squirrel,anvil-thrush,field-mouse,firetail-trickster,gale-swift,owl-fletcher,pika-hoarder,pinecone-crossbill,quill-flinger-porcupine,raccoon-bandit,raccoon-warlord,skunk-gasser,smoke-raccoon,snow-leopard --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,swarm,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6958 games in 126 s.

- The list (14): Acorn-pelter Squirrel, Song Thrush, Field Mouse, Firetail Trickster, Common Swift, Owl Fletcher, Pika, Red Crossbill, Quill-flinger Porcupine, Raccoon Bandit, Raccoon Warlord, Skunk Gasser, Smokescreen Raccoon, Highland Snow Leopard.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 11-A-1 skirmish's deck; 11-A-2 skirmish's deck; 11-A-3 skirmish's deck; 11-A-4 miniboss's deck; reference starter deck under 11-A-1's field; reference deck (Map 24) under 11-A-2's field; expected player deck (expectedPlayerDeck) under 11-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (10 copies at 1+ Lumber, average 0.5); ranged x10; evasion x6 | 71% (66%-77%) | 0.5 | 0: 10, 1: 10 | 4x Pika, 4x Quill-flinger Porcupine, 3x Acorn-pelter Squirrel, 3x Firetail Trickster, 3x Owl Fletcher, 3x Skunk Gasser | 10 |
| 2 | open | big (14 copies at 1+ Lumber, average 0.7); ranged x11; flying x7 | 68% (62%-74%) | 0.7 | 0: 6, 1: 14 | 4x Red Crossbill, 4x Quill-flinger Porcupine, 4x Skunk Gasser, 3x Owl Fletcher, 3x Raccoon Bandit, 2x Highland Snow Leopard | 0 |
| 3 | swarm | swarm (14 copies at 0 Lumber); flying x7; ranged x6 | 62% (56%-68%) | 0.3 | 0: 14, 1: 6 | 4x Common Swift, 4x Pika, 4x Skunk Gasser, 3x Acorn-pelter Squirrel, 3x Owl Fletcher, 2x Highland Snow Leopard | 11 |
| 4 | economy | economy (6 resource makers); night x9; ranged x7 | 61% (54%-67%) | 0.55 | 0: 13, 1: 3, 2: 4 | 4x Acorn-pelter Squirrel, 4x Song Thrush, 4x Raccoon Warlord, 3x Firetail Trickster, 3x Owl Fletcher, 2x Raccoon Bandit | 15 |

## Per opponent

| Deck | fight:11-A-1 | fight:11-A-2 | fight:11-A-3 | fight:11-A-4 | ref:starter | ref:road24 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 big | 54% | 54% | 88% | 92% | 100% | 13% | 100% |
| 2 open | 63% | 46% | 71% | 88% | 96% | 17% | 96% |
| 3 swarm | 50% | 46% | 71% | 50% | 100% | 17% | 100% |
| 4 economy | 50% | 33% | 71% | 54% | 96% | 25% | 96% |
