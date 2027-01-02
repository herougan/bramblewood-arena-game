# Focused decks: Map 25 Storm Reef (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map msr --pool bloodscent-shark,coral-current-eel,coral-reef-shark,electric-ray,goblin-shark,great-barracuda,hammerhead-shark,humpback-elder,leopard-seal,narwhal-lancer,reef-manta-glider,reef-shark,sea-turtle-elder,sperm-whale-elder,voltaic-eel,whale-shark --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,swarm,family:tide,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6020 games in 138 s.

- The list (16): Bloodscent Shark, Coral Current Eel, Coral Reef Shark, Electric Ray, Sling-jaw Goblin Shark, Barracuda, Hammerhead Shark, Humpback Whale, Leopard Seal, Narwhal, Manta Ray, Reef Shark, Green Sea Turtle, Sperm Whale Elder, Electric Eel, Whale Shark.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 63-1 skirmish's deck; 63-2 skirmish's deck; 63-3 skirmish's deck; 63-4 skirmish's deck; 63-5 elite's deck; 63-6 elite's deck; 63-7 boss's deck; reference starter deck under 63-1's field; reference deck (Map 25) under 63-2's field; expected player deck (expectedPlayerDeck) under 63-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | big (4 copies at 2+ Lumber, average 1.2); swarm (16 copies at 1 Lumber); tide x17; ranged x7 | 57% (51%-63%) | 1.2 | 1: 16, 2: 4 | 4x Electric Ray, 4x Hammerhead Shark, 3x Coral Current Eel, 3x Barracuda, 3x Leopard Seal, 3x Whale Shark | 10 |
| 2 | big | big (11 copies at 2+ Lumber, average 1.6); tide x13 | 55% (50%-61%) | 1.55 | 1: 9, 2: 11 | 4x Bloodscent Shark, 4x Coral Reef Shark, 3x Coral Current Eel, 3x Barracuda, 3x Leopard Seal, 3x Electric Eel | 11 |
| 3 | family:tide | big (10 copies at 2+ Lumber, average 1.5); tide x17; strike-first x7 | 53% (47%-58%) | 1.5 | 1: 10, 2: 10 | 4x Electric Ray, 4x Hammerhead Shark, 3x Coral Reef Shark, 3x Barracuda, 3x Leopard Seal, 3x Electric Eel | 7 |
| 4 | open | big (14 copies at 2+ Lumber, average 1.7); tide x14; evasion x7 | 53% (47%-58%) | 1.7 | 1: 6, 2: 14 | 4x Hammerhead Shark, 4x Manta Ray, 3x Sling-jaw Goblin Shark, 3x Barracuda, 3x Leopard Seal, 3x Electric Eel | 0 |

## Per opponent

| Deck | fight:63-1 | fight:63-2 | fight:63-3 | fight:63-4 | fight:63-5 | fight:63-6 | fight:63-7 | ref:starter | ref:road25 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 67% | 63% | 63% | 79% | 63% | 58% | 54% | 63% | 13% | 50% |
| 2 big | 79% | 58% | 63% | 79% | 63% | 58% | 58% | 38% | 4% | 54% |
| 3 family:tide | 71% | 54% | 63% | 79% | 46% | 54% | 54% | 46% | 8% | 50% |
| 4 open | 42% | 63% | 79% | 54% | 63% | 75% | 54% | 29% | 8% | 58% |
