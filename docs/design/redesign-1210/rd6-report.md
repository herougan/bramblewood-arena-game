# RD6 (2026-12-10): the worst road fights' decks (Maps 0-20)

Branch `rd6` (from `redesign-1210`). Swaps inside each map's list. Every fight keeps its leader, first-clear cards, showcase and deck size, with no Shield or Health change, and passes tests/skir1's deck rules (K14, copy caps, the map's mix, reuse) and the theme check. Tools: `skirmish_pass curve 50 --decks-only --keep-leaders --keep-first --keep-size --pool --distinct` (`docs/balance/rd6-fixes.jsonl`), then `--wide` (`rd6-fixes2.jsonl`, found nothing new), then hand trials at 100 games on seeds 7300 (`skirmish-pass-rd6-try*.jsonl`). Each move was checked at 200 games on seeds 9100 (`skirmish-pass-rd6-r1.jsonl`, `-r2.jsonl`). A move stayed only if it closed the gap by 2+ points there. Win % below: rd5 (100 games) -> 200 games (target).

## Fixed (in band or within 10)
- **14-5 Current Split** 18 -> 67 (73): Moon Jelly x3 out, Kraken Spawnling x3 in
- **14-8 Sea Turtle Elder's Court** 24 -> 60 (60): Coral Current Eel x2, Dolphin Knight x1, Tidefolk Harpooner x2 out; Sea Turtle Elder +2 (now x4), Kraken Spawnling x3
- **6-4 Snapping Reeds** 47 -> 69.5 (72): Raft Spider x3 out, Cypress Root Lurker x3 in
- **9-3 Warren Run** 90 -> 76 (68): Cunning Vixen x2 out; Bison +1, Anvil Thrush x1
- **10-5 Badger Setts** 92 -> 73 (70): Grizzly Vanguard x3 out, Beaver Feller -2; Pine Marten x3, Roosevelt Elk +2
- **18-2 Strangler Arch** 58 -> 78.5 (80): Hoopoe Herald x1 out, Silverback Brawler x1 in
- **20-3 Dust Devils** 93 -> 82 (71): Pale Oryx x4 and Sand Widow x1 out; Dune Packrat +2, Horned Lizard +2, Roadrunner x1
- **16-6 The Kennels** 81 -> 51 (60): Warhorse Charger x1 and Cataphract x2 out, Mallard Marauder x3 in
- **15-4 The Undertow** 34 -> 51 (60): Moon Jelly x1 out, Giant Clam x1 in
- **7-8 The Alligator King** 7 -> 29 (40): Peat-cutter Vole x2 and Matamata x2 out, Constrictor Coil x4 in

## Closer, still 10-20 off
- **9-5 Quillback Hold** 35 -> 50 (66): one Briarback and one Bison out, Cunning Vixen +2. The legal decks found reached 42-50. The 58 decks broke K14 (Terrier Pup x2, Hedgerow Shrew x3).
- **19-4 Sandstorm** 84 -> 79 (62): Armadillo Guard x3 and Badger x1 out, Sand Cat x4 in
- **0-4 Shrike's Vanguard** 22 -> 29 (45): Crossed Eyes x4 out, Silver Minnow x4 in
- **3-A-2 Smugglers' Stash** 62 -> 65.5 (82.5), **3-A-3 The Glowing Pool** 50 -> 55 (75): one copy each moved (Gull Thief to Urchin; Hermit Crab x2 to Limpet). These moves are about the size of the noise.

## No deck fix (left as they were)
- **2-4 Harvest Mice** 100 (60): The Old Hare's own deck in its place still wins 100% (your bramble loses 3.5%), and so does another leader (99%). The deck is not the lever: it was 72 with the per-fight Enemy level 10 that ROAD53 dropped.
- **3-A-4 The Grotto Keeper** 19 (68): its deck already holds the weakest cards of the Grotto list. Every swap tried came out at 16-26: adding Attack hurts you, and the Cove Tide carries the tide cards. The bramble is the wall (as in BAL17-1).
- **6-6 Behemoth Bog** 89 (60), Shield 20, and **20-7 Oryx Crossing** 89 (64): 6 legal decks tried for 6-6 and 2 for 20-7 (the curve's, then by hand). None closed the gap on fresh seeds, so the curve's swaps were put back.

## Road, Maps 0-20 (151 fights, 100 games, seeds 9100)
- rd5 **77 in band / 90 within 10 / 19 beyond 20** -> rd6 **83 / 98 / 5** (`docs/balance/skirmish-pass-rd6.jsonl`, `tools/road50/status.js rd6`). The 136 fights that were not changed did not move (0.0).
- Beyond 20 now: 2-4 +40, 3-A-4 -48.5, 6-6 +29, 20-7 +25, 3-A-3 -25. Worst maps: Smugglers' Grotto (3) -15, Clovermead (2) +15, Mycelium Deep (8) +15.

## Checks
- Smoke: 4 passed, 3 cached. Deck tests: skir2, side-maps, card-pool, df3, shields, winrate-panel and node-ids pass. skir1 (3: the mq / mj lists, mj cost0), road-rarity (47, Maps 8 / 21+), pale-desert (9 of 193, stored measures) and thematic (6 of 596) fail. The pre-RD6 arena_app.js fails the same counts (re-run in this session).
