# Focused decks: Map 25 Storm Reef (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map msr --pool bloodscent-shark,blue-ringed-octopus,coral-current-eel,coral-reef-shark,crown-of-thorns-star,dust-hyena,electric-ray,goblin-shark,great-barracuda,grey-seal-bull,hammerhead-shark,humpback-elder,leopard-seal,lionfish,narwhal-lancer,parrotfish,reef-manta-glider,reef-shark,sea-turtle-elder,siege-rhino,sperm-whale-elder,stoat-cutthroat,swordfish-spearman,voltaic-eel,walrus-icebreaker,whale-shark,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed deck1 --focus economy,big,family:tide,open --anchor bloodscent-shark,coral-current-eel,coral-reef-shark,electric-ray,goblin-shark,great-barracuda,hammerhead-shark,humpback-elder,leopard-seal,narwhal-lancer,reef-manta-glider,reef-shark,sea-turtle-elder,sperm-whale-elder,voltaic-eel,whale-shark --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7500 games in 252 s.

- The list (28): Bloodscent Shark, Blue-ringed Octopus, Coral Current Eel, Coral Reef Shark, Crown-of-thorns Star, Spotted Hyena, Electric Ray, Sling-jaw Goblin Shark, Barracuda, Grey Seal, Hammerhead Shark, Humpback Whale, Leopard Seal, Lionfish, Narwhal, Parrotfish, Manta Ray, Reef Shark, Green Sea Turtle, Armoured Rhino, Sperm Whale Elder, Stoat, Swordfish, Electric Eel, Walrus, Whale Shark, Wolf Spider, Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 63-1 skirmish's deck; 63-2 skirmish's deck; 63-3 skirmish's deck; 63-4 skirmish's deck; 63-5 elite's deck; 63-6 elite's deck; 63-7 boss's deck; reference starter deck under 63-1's field; reference deck (Map 25) under 63-2's field; expected player deck (expectedPlayerDeck) under 63-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | economy | economy (7 resource makers); tide x10 | 70% (65%-76%) | 0.8 | 0: 8, 1: 8, 2: 4 | 4x Bloodscent Shark, 4x Spotted Hyena, 4x Parrotfish, 3x Coral Current Eel, 3x Barracuda, 2x Walrus | 10 |
| 2 | open | tide x10; poison x7 | 64% (59%-70%) | 1.05 | 0: 3, 1: 13, 2: 4 | 4x Bloodscent Shark, 4x Lionfish, 3x Coral Current Eel, 3x Spotted Hyena, 3x Leopard Seal, 3x Sea Snake | 0 |
| 3 | family:tide | economy (7 resource makers); tide x14; cleave x8 | 64% (58%-69%) | 0.95 | 0: 8, 1: 5, 2: 7 | 4x Spotted Hyena, 4x Hammerhead Shark, 4x Parrotfish, 3x Coral Reef Shark, 3x Barracuda, 2x Armoured Rhino | 17 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.2); economy (7 resource makers); tide x11; cleave x6 | 61% (55%-66%) | 1.2 | 0: 4, 1: 8, 2: 8 | 4x Coral Reef Shark, 4x Spotted Hyena, 4x Hammerhead Shark, 3x Barracuda, 3x Leopard Seal, 2x Stoat | 14 |

## Per opponent

| Deck | fight:63-1 | fight:63-2 | fight:63-3 | fight:63-4 | fight:63-5 | fight:63-6 | fight:63-7 | ref:starter | ref:road25 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 economy | 79% | 67% | 75% | 92% | 79% | 92% | 71% | 71% | 29% | 50% |
| 2 open | 75% | 75% | 79% | 75% | 71% | 79% | 67% | 63% | 8% | 50% |
| 3 family:tide | 71% | 58% | 63% | 75% | 71% | 83% | 63% | 79% | 17% | 58% |
| 4 big | 83% | 63% | 79% | 63% | 71% | 75% | 46% | 67% | 13% | 50% |
