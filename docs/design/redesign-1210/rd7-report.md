# RD7 (2026-12-10): road fights 10-20 points off their curve (Maps 0-20)

Branch `redesign-1210` (preview, not main). Enemy decks only (`arena_app.js`, a dated `RD7` note on each): swaps from each fight's own list; leaders, showcase and first-clear cards kept; no card, Shield, Health, Enemy level or bramble change; tests/skir1's deck rules (K14, copy caps, map reuse, the map's mix, two-card families, boons) and the theme check kept. 2-4, 3-A-4, 18-A-7 and the fights in band were left alone.

Method: `skirmish_pass curve` (50 games on seeds 7300, `rd7-fixes.jsonl`; then 60 games on 6100 with `--wide`, `rd7-fixes2.jsonl`), then hand trials (`rd7-tryA`, `-tryB1/B2`, `-tryC1..C3`, `-tryD1..D3`, `-try81-*`) with a 60-game screen on 7300 (`skirmish-pass-rd7-sc0..3`). Every change was measured at 120 games on seeds 9100 and 5100 against the same fights' baseline (`skirmish-pass-rd7-b9100` / `-b5100`) and kept only if both seeds moved it toward its band. Final decks: `docs/balance/rd7-fixes-final.jsonl`.

## Moved (31 fights). Road at 100 games, seeds 9100: rd6 -> rd7 (target); * = still 10+ off
- **Map 3:** 3-A-6 Grotto 60 -> 38 (40); 3-A-2 Smugglers' Stash 63 -> 76 (82.5), side-map deck 16 -> 14 (2 Raccoons out); 3-3 Hermit Row 86 -> 81 (70) *
- **Map 4:** 4-5 Croaker Chorus 80 -> 71 (66)
- **Map 5:** 5-4 Condor Thermals 59 -> 73 (72); 5-7 The Gannet Queen 20 -> 29 (40) *
- **Map 6:** 6-1 Leech Pools 75 -> 81 (90); 6-2 Toad Hollow 96 -> 94 (84); 6-5 Gator Slide 79 -> 72 (66); 6-7 Old Snapjaw 28 -> 37 (40); 6-A-2 Gator Hollow 78 -> 67 (65); 6-A-3 Moss Weir 72 -> 67 (60)
- **Map 7:** 7-3 Toad Chorus 66 -> 76 (80); 7-7 Adder Gauntlet 44 -> 57 (60); 7-8 The Alligator King 25 -> 35 (40)
- **Map 8:** 8-1 Spore Drift 73 -> 78 (90) *; 8-3 Web Hollow 56 -> 70 (75); 8-A-2 Glowcap Grotto 89 -> 87 (70) *
- **Map 9:** 9-5 Quillback Hold 47 -> 60 (66); 9-6 Rodent Court 48 -> 55 (60)
- **Map 10:** 10-8 The Stag-Lord 53 -> 37 (40)
- **Map 12:** 12-7 The Tide Witch 23 -> 34 (40)
- **Map 14:** 14-2 Moray Ambush 73 -> 86 (85.7); 14-9 The Orca Vanguard King 22 -> 32 (40)
- **Map 15:** 15-1 Bubble Trail 78 -> 84 (90); 15-4 The Undertow 41 -> 52 (60)
- **Map 16:** 16-5 Charge of the Warhorses 86 -> 73 (66); 16-7 The Horse-Lord 52 -> 46 (40)
- **Map 17:** 17-8 The Savanna Warlord 27 -> 37 (40)
- **Map 19:** 19-3 Widow's Web 89 -> 82 (78); 19-6 Komodo Wallow 80 -> 72 (60) *

## Not moved (no legal deck closed the gap on both seeds)
- **1-2, 1-3, 1-4 Thistlewood (98-99%):** the strongest decks Map 1's list allows (Soldier Ants, Slow-worms, Terriers) still win 97-100%; the Bee Sentry is the map's only status card (skir1 mix). The bramble is the lever (ROAD52-1, REFIT20), outside this package.
- **0-4 Shrike's Vanguard (26%):** five swaps read flat (+1 to +3); Honey Bee is at Map 0's reuse cap, Ant Scout + Worker Ant a two-card family.
- **2-3 Puddle Hop (89%), 11-3 Root Gate (74%), 19-4 Sandstorm (74%):** every swap and 2-3's growth to 16-17 made them easier: the current decks are the strongest legal ones found (19-4: Antlion Pit, Roadrunner and Dune Jackal at Map 19's reuse cap; the cost-0 minimum keeps the Chipmunk).
- **5-5 Eagle Stoop (47%):** every list swap made it harder; Beachcomber is at Map 5's reuse cap, the other soft cards are K14 singles and the deck is at 7 different cards.
- **11-4 The Old Bramble (57%):** six swaps moved under 2 points or on one seed only.
- **17-2 Hyena Chorus (70%):** the softer list cards are K14 singles, Marula Elephant is at Map 17's reuse cap, Marula Monkey + Howdah Archers a two-card family; three legal decks read flat.
- **8-A-3, 8-A-4, 8-A-5 (Mycelium Deep):** the cheap Nocturnal cards carry these decks; swaps to costed cards made them easier (8-A-5 up to 94%); Sleepless Shrew is not on 7-A-3 / 7-A-5's lists.

## Road, Maps 0-20 (151 fights, 100 games, seeds 9100, `skirmish-pass-rd7.jsonl`)
- **87 in band / 102 within 10 / 4 beyond 20 -> 111 / 128 / 4.** Of the 44 target fights, 26 are now within 10. 125 of the 127 fights not changed read the same as rd6 / pdretune; 1-A-1 (95 -> 97) and 10-A-2 (69 -> 63) differ because RDTEST changed their decks after the rd6 measure.
- Beyond 20: 2-4 +40, 3-A-4 -48.5, 6-6 +29, 3-A-3 -25. Worst maps: Smugglers' Grotto (3) -16, Clovermead (2) +16, The Mycelium Deep (8) +14, Thistlewood (1) +12, The Old Bramble (11) +10.

## Checks
- Build pair ok. `canonical/unit-themes.json` regenerated (fight counts; it was already stale after PDRETUNE); unit-themes passes.
- `--only 'skir1|skspread1|list1|pale-desert|road|bal'`: 28 passed, 11 failed. The 11 (bal2, bal3, bal7, bal9, bal11-wk, bal12, bal13, bal14, bal21, bal25, road-rarity) fail with the same failed checks on the pre-RD7 arena_app.js (re-run in this session): Maps 21+ decks, WPRO lists, prices, card-obtain-maps, bal3's 4-1. skir1, skspread1, list1 and pale-desert pass. Thematic: 6 of 596, the same checks as before.
- Smoke: 4 passed, 3 cached.
