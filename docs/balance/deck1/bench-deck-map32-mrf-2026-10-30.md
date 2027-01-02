# Focused decks: Map 32 The Watchtowers (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mrf --pool armored-mastiff,beaver-builder,beetle-battering-ram,blue-ringed-octopus,border-collie,dhole-runner,ember-centipede,farm-dog,fleetfootd,goose-sentry,great-crested-grebe,great-gate,kamchatka-bear,marching-elephant,moat-snapper,muskrat-lodgekeeper,otter-riverguard,prospector-mole,shieldbearer-hound,snow-owl-sentinel,squires-mount,stoat-cutthroat,thornwood-palisade,trebuchet-crew,turtle-bastion,walrus-icebreaker,war-hound,wolf-spider-mother,woodpecker-sapper --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed deck1 --focus big,swarm,family:guard,open --anchor armored-mastiff,beaver-builder,ember-centipede,great-gate,kamchatka-bear,marching-elephant,moat-snapper,muskrat-lodgekeeper,otter-riverguard,shieldbearer-hound,snow-owl-sentinel,squires-mount,thornwood-palisade,trebuchet-crew,turtle-bastion,war-hound,woodpecker-sapper --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7120 games in 339 s.

- The list (29): Armored Mastiff, Beaver, Beetle Battering-Ram, Blue-ringed Octopus, Border Collie, Dhole, Giant Centipede, Farm Dog, Fleetfoot'd, Goose Sentry, Grebe, Great Gate, Kamchatka Bear, Marching Elephant, Moat Snapper, Muskrat Lodgekeeper, Otter Riverguard, Prospector Mole, Shieldbearer Hound, Snowy Owl, Squire's Mount, Stoat, Hedgehog, Trebuchet Crew, Turtle Bastion, Walrus, War Hound, Wolf Spider, Woodpecker Sapper.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 27-1 skirmish's deck; 27-2 skirmish's deck; 27-3 skirmish's deck; 27-4 elite's deck; 27-5 skirmish's deck; 27-6 elite's deck; 27-7 miniboss's deck; reference starter deck under 27-1's field; reference deck (Map 32) under 27-2's field; expected player deck (expectedPlayerDeck) under 27-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (15 copies at 0 Lumber); poison x7; strike-first x6 | 79% (74%-84%) | 0.25 | 0: 15, 1: 5 | 4x Beaver, 4x Giant Centipede, 4x Fleetfoot'd, 3x Blue-ringed Octopus, 3x Farm Dog, 2x Squire's Mount | 6 |
| 2 | open | big (8 copies at 1+ Lumber, average 0.4); tide x8; strike-first x8 | 73% (68%-78%) | 0.4 | 0: 12, 1: 8 | 4x Beaver, 4x Giant Centipede, 4x Fleetfoot'd, 4x Grebe, 2x Goose Sentry, 2x Squire's Mount | 0 |
| 3 | family:guard | big (12 copies at 1+ Lumber, average 0.8); guard x12; tide x8 | 70% (64%-75%) | 0.8 | 0: 8, 1: 8, 2: 4 | 4x Giant Centipede, 4x Fleetfoot'd, 4x Turtle Bastion, 3x Goose Sentry, 3x War Hound, 2x Border Collie | 10 |
| 4 | big | big (16 copies at 1+ Lumber, average 0.9); guard x10; strike-first x7 | 69% (64%-75%) | 0.95 | 0: 4, 1: 13, 2: 3 | 4x Giant Centipede, 4x Goose Sentry, 3x Border Collie, 3x Great Gate, 3x Squire's Mount, 3x War Hound | 12 |

## Per opponent

| Deck | fight:27-1 | fight:27-2 | fight:27-3 | fight:27-4 | fight:27-5 | fight:27-6 | fight:27-7 | ref:starter | ref:road32 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 96% | 79% | 83% | 88% | 71% | 63% | 67% | 100% | 46% | 100% |
| 2 open | 79% | 71% | 58% | 96% | 63% | 63% | 75% | 92% | 38% | 96% |
| 3 family:guard | 67% | 79% | 58% | 88% | 67% | 63% | 46% | 96% | 38% | 96% |
| 4 big | 75% | 67% | 58% | 92% | 63% | 58% | 63% | 88% | 46% | 83% |
