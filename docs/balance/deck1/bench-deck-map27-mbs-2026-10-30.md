# Focused decks: Map 27 The Border Skirmish (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mbs --pool armored-mastiff,beetle-battering-ram,blue-ringed-octopus,border-collie,cape-buffalo-bulwark,dhole-matriarch,dhole-runner,dust-devil-kestrel,farm-dog,golden-pheasant,goose-sentry,pigeon-peon,prospector-mole,rabid-jackal,rockslide-ram,siege-rhino,squires-mount,stoat-cutthroat,trebuchet-crew,ur-elk,walrus-icebreaker,war-hound,warren-scout,wolf-spider-mother,woodpecker-sapper --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed deck1 --focus big,swarm,family:bleed,open --anchor armored-mastiff,beetle-battering-ram,cape-buffalo-bulwark,dhole-runner,golden-pheasant,goose-sentry,rockslide-ram,squires-mount,trebuchet-crew,ur-elk,war-hound,warren-scout,woodpecker-sapper --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 5360 games in 287 s.

- The list (25): Armored Mastiff, Beetle Battering-Ram, Blue-ringed Octopus, Border Collie, Cape Buffalo Bulwark, Dhole Matriarch, Dhole, Common Kestrel, Farm Dog, Golden Pheasant, Goose Sentry, Pigeon Peon, Prospector Mole, Rabid Jackal, Bighorn Sheep, Armoured Rhino, Squire's Mount, Stoat, Trebuchet Crew, Ür-Elk, Walrus, War Hound, Warren Scout, Wolf Spider, Woodpecker Sapper.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 65-1 skirmish's deck; 65-2 skirmish's deck; 65-3 skirmish's deck; 65-4 elite's deck; 65-5 skirmish's deck; 65-6 elite's deck; 65-7 miniboss's deck; reference starter deck under 65-1's field; reference deck (Map 27) under 65-2's field; expected player deck (expectedPlayerDeck) under 65-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (13 copies at 1+ Lumber, average 0.7) | 83% (79%-88%) | 0.65 | 0: 7, 1: 13 | 4x Dhole, 4x Pigeon Peon, 3x Squire's Mount, 3x War Hound, 3x Warren Scout, 3x Wolf Spider | 0 |
| 2 | big | big (10 copies at 1+ Lumber, average 0.5) | 83% (79%-87%) | 0.5 | 0: 10, 1: 10 | 4x Goose Sentry, 4x Pigeon Peon, 3x Farm Dog, 3x Golden Pheasant, 3x Warren Scout, 3x Wolf Spider | 10 |
| 3 | family:bleed | big (13 copies at 1+ Lumber, average 0.8); bleed x10 | 68% (63%-74%) | 0.85 | 0: 7, 1: 9, 2: 4 | 4x Pigeon Peon, 4x Trebuchet Crew, 4x Woodpecker Sapper, 3x Rabid Jackal, 3x Wolf Spider, 2x Beetle Battering-Ram | 13 |

## Per opponent

| Deck | fight:65-1 | fight:65-2 | fight:65-3 | fight:65-4 | fight:65-5 | fight:65-6 | fight:65-7 | ref:starter | ref:road27 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 88% | 79% | 88% | 92% | 100% | 79% | 83% | 96% | 50% | 79% |
| 2 big | 88% | 83% | 83% | 92% | 92% | 83% | 79% | 100% | 42% | 88% |
| 3 family:bleed | 88% | 67% | 58% | 79% | 71% | 88% | 79% | 67% | 25% | 63% |
