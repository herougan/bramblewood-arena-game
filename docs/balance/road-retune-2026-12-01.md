# Road re-tune of Maps 0-20 after the map rebuild (MAPORDER1-F step 2, 2026-12-01)

Order: design, then budget (fight levels), then simulation (owner 12-01 00:00). Deck contents and fight levels only: no card stats, skills, map lists, fields, Shield or Health changed.

**Not in the game yet.** A UI agent held `arena_app.js` (where the fight decks live), so the rounds ran in a scratch checkout of c66bda049 (no sim input has changed since then). To put them in the game, run `node tools/skirmish_pass.js apply --fixes=road-retune-2026-12-01` and rebuild. That command applies the 94 fights in `docs/balance/road-retune-2026-12-01.jsonl` with dated comments. Checked: on the committed file it gives exactly the decks measured below.

## 1. Design (`tools/maporder1f/survey_2026_12_01.js`)
- Boss unit in an earlier fight of its map: none (BOSSLVL1 holds).
- Cards off the map's list: only pinned `leaders` (10-6, 11-1, 13-1, 13-6, 14-2, 4-A-4, 9-A-3). The list rule exempts these (tests/list1), so no change.
- Boss with no leader: only Map 0's ender 0-4. It is a skirmish, and Map 0 has no leaders by rule. Flag: four boss fights pin a showcase that is not in their deck, so the Auto pick leads instead. 3-7 The Horse-Lord is led by Border Collie (pinned showcase: Talon Archer). The others: 8-8 Alligator Gar, 11-8 Monarch Wingblade, 16-5 Mantis Shrimp. Leaders were kept (owner rule). This is for the owner to look at.
- Fields: none changed. 17-8 (First Blood 3 + Heatwave) is at 3%, and its weakest legal deck still wins only 5%.
- Raid (10-B-3 / 10-B-4): the gate does not need Pitch Black + Crushing Depths. The raid opens on the 10-B-4 boss clear (`isMapUnlocked`, Raid Banner `after:'10-B-4'`, OWN-1119-1), and fields play no part. The pairing is only raidgate check 5 (atmosphere), which is left failing for the owner. The Deep Dark is Map 36, outside Maps 0-20.

## 2. Budget (fight levels)
Every fight follows the road schedule, with two exceptions:
- the challenge fights (11-4, 7-A-2): Enemy level is part of their design, kept;
- 20-9 The Quicksand Queen: its Enemy level 3 was left over from when it ended a side map. It is cleared, so the fight is now Lv 5 by the road schedule, with the boss unit at Lv 5 (BOSSLVL1). Result: 87 → 34.5 (target 40).

## 3. Simulation
`curve 40 --decks-only --keep-leaders --keep-first --keep-size --pool --distinct` (rounds 3-4 also `--wide`, more steps), on tune seeds 7300 / 7700 / 8100 / 8500. Each touched fight was then re-measured at 400 games on the road seeds (9100). A deck was kept only if it closed the gap by 2+ points, otherwise reverted (`tools/maporder1f/keep_2026_12_01.js`).

| 151 road fights | in band | within 10 | beyond 20 | decks tried / kept |
|---|---|---|---|---|
| post1201a (start) | 38 | 51 | 72 | |
| round 1 | 72 | 85 | 37 | 87 / 73 |
| round 2 | 80 | 94 | 33 | 44 / 25 |
| round 3 | 92 | 107 | 24 | 43 / 21 |
| round 4 | 100 | 111 | 23 | 32 / 15 |
| **post1201f** (full measure, 400 games) | **100** | **111** (73.5%) | **23** (14 too hard, 9 too easy) | mean win 68.4 |

The rounds stopped after 4, short of the 85% within-10 target. post1201f gives exactly the round-4 state (max difference 0).

## Fights still beyond 20 (post1201f) and why
- **Too hard (14):** 15-2 −48, 4-A-4 −41, 9-5 −40, 10-1 −40, 17-8 −37, 15-7 −35, 17-7 −34, 17-6 −34, 15-3 −28, 17-4 −26, 0-4 −26, 10-3 −25, 5-7 −23, 7-A-1 −21. No swap within the rules closes the gap. A diagnostic rebuild from each fight's own list (`skirmish_pass weak`, 40 games, `rt1201-weak-diag.jsonl`, not applied) shows that even the weakest legal deck stays under band on 12 of them, e.g. 17-8 5%, 15-2 10%, 15-3 12.5%, 4-A-4 15%, 15-7 15%. So the cause is the bramble (Shield / Health overrides), the fields or the level, not the cards. Only 0-4 and 9-5 reach band with a full rebuild (47.5 and 57.5), which is more than swaps allow.
- **Too easy (9):** 19-7 +52, 3-7 +36, 6-6 +35, 12-3 +34, 3-6 +33, 11-4 +32, 6-5 +26, 7-6 +22, 3-3 +21. These are small decks (10-16 cards), and `--keep-size` forbids adding cards. On 11-4 and 12-3 the list has no stronger legal swap at all. Growing the deck toward 20 is the lever: an owner call.

Other test changes: the deck tests (list1, road-rarity, lead, decisions-2026-10-18, pale-desert, maporder1e) fail exactly as on HEAD, plus one new failure: pale-desert 5 "18-A-9 live 33% vs stored 83%". That check flags stale stored measures and already fails for every other Pale Desert fight. Re-run its `--measure` after apply.

Files: `skirmish-pass-post1201f.jsonl`, `road-retune-2026-12-01.jsonl` (net fixes), `road-retune-2026-12-01-design.jsonl`, `rt1201-r{1-4}-fixes / -revert.jsonl`, `skirmish-pass-rt1201-r{1-4}-after / -state.jsonl`, `rt1201-weak-diag.jsonl`.
