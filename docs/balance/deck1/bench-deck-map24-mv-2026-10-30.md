# Focused decks: Map 24 The Scout Camp (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mv --pool acorn-pelter-squirrel,anhinga-spearbird,anvil-thrush,blue-ringed-octopus,dust-devil-kestrel,dust-hyena,field-mouse,firetail-trickster,gale-swift,kinkajou-lurker,owl-fletcher,pika-hoarder,pinecone-crossbill,quill-flinger-porcupine,raccoon-bandit,raccoon-warlord,razorbill,seed-cache-squirrel,siege-rhino,skunk-gasser,smoke-raccoon,snow-bunting-archer,snow-leopard,stoat-cutthroat,walrus-icebreaker,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor acorn-pelter-squirrel,anvil-thrush,field-mouse,firetail-trickster,gale-swift,owl-fletcher,pika-hoarder,pinecone-crossbill,quill-flinger-porcupine,raccoon-bandit,raccoon-warlord,skunk-gasser,smoke-raccoon,snow-leopard --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12992 games in 243 s.

- The list (26): Acorn-pelter Squirrel, Anhinga, Song Thrush, Blue-ringed Octopus, Common Kestrel, Spotted Hyena, Field Mouse, Firetail Trickster, Common Swift, Kinkajou, Owl Fletcher, Pika, Red Crossbill, Quill-flinger Porcupine, Raccoon Bandit, Raccoon Warlord, Razorbill, Grey Squirrel, Armoured Rhino, Skunk Gasser, Smokescreen Raccoon, Snow Bunting Archer, Highland Snow Leopard, Stoat, Walrus, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 11-A-1 skirmish's deck; 11-A-2 skirmish's deck; 11-A-3 skirmish's deck; 11-A-4 miniboss's deck; reference starter deck under 11-A-1's field; reference deck (Map 24) under 11-A-2's field; expected player deck (expectedPlayerDeck) under 11-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (9 copies at 1+ Lumber, average 0.6); night x10; ranged x9 | 74% (69%-80%) | 0.6 | 0: 11, 1: 6, 2: 3 | 4x Acorn-pelter Squirrel, 4x Field Mouse, 4x Kinkajou, 3x Owl Fletcher, 3x Raccoon Warlord, 2x Common Kestrel | 0 |
| 2 | big | big (9 copies at 1+ Lumber, average 0.5); economy (4 resource makers) | 72% (66%-78%) | 0.45 | 0: 11, 1: 9 | 4x Spotted Hyena, 4x Kinkajou, 4x Pika, 3x Common Swift, 3x Quill-flinger Porcupine, 2x Highland Snow Leopard | 16 |
| 3 | swarm | swarm (15 copies at 0 Lumber); ranged x8; flying x7 | 70% (63%-76%) | 0.25 | 0: 15, 1: 5 | 4x Acorn-pelter Squirrel, 4x Song Thrush, 4x Common Swift, 4x Kinkajou, 3x Owl Fletcher, 1x Snow Bunting Archer | 9 |
| 4 | economy | big (9 copies at 1+ Lumber, average 0.7); economy (8 resource makers) | 67% (60%-73%) | 0.65 | 0: 11, 1: 5, 2: 4 | 4x Acorn-pelter Squirrel, 4x Spotted Hyena, 4x Raccoon Warlord, 3x Field Mouse, 3x Wolf Spider, 2x Highland Snow Leopard | 10 |

## Per opponent

| Deck | fight:11-A-1 | fight:11-A-2 | fight:11-A-3 | fight:11-A-4 | ref:starter | ref:road24 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 open | 58% | 63% | 88% | 88% | 96% | 29% | 100% |
| 2 big | 75% | 58% | 79% | 71% | 96% | 38% | 88% |
| 3 swarm | 54% | 54% | 88% | 50% | 96% | 50% | 96% |
| 4 economy | 42% | 50% | 75% | 63% | 96% | 50% | 92% |
