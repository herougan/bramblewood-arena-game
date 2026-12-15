# BALROAD5 log (2026-12-15)

Brief: /home/claude/briefs/balroad5.md. Worktree /home/claude/b1214, branch balroad5, base fbbcb87cf (RELEASE1215 live).
Road before: price6-3 (GitHub 49509270910): main 98 in band / 106 within 10 / 7 beyond 20 of 142; side 8 / 9 / 6 of 15
(docs/balance/skirmish-pass-price6-3.jsonl). Stop at 105+ in band, or two rounds bring nothing.

## Steps
- [ ] 1 Maps 5-7 reference decks: Lucky Hopper slots refreshed (protocol rules), re-measure; fight levers only where not enough
- [ ] 2 the other worst fights (3-A-4, 3-A-5, 17-7 too hard; 8-A-5, 10-7, 14-5, 10-6, 1-A-5, 12-2, 12-4 too easy), smallest lever first
- [ ] 3 road on GitHub (balroad5-N) until 105+ in band or two rounds bring nothing
- [ ] 4 tests (tools/tests_for_cards.sh, skirmish / road, card matrix if decks changed, smoke), CHANGELOG

## Notes
- 18:25 start: fresh (no log). Tree clean at fbbcb87cf. PRICE6 log read. Fight names: the brief mixes keys and codes (6-5/6-6/6-7 = keys of
  Map 7 m8 Venomlord's Coil / Crocodile Run / Adder Gauntlet; 5-6 = key of Cottonmouth Bog, code 6-6; 1-A-5 / 12-2 / 12-4 = keys).
  Also off and on the Lucky Hopper maps: 3-5 Eagle Stoop (code 5-5, -22).
- 18:35 step 1: tools/skirmish_pass.js decks gained --refresh=a,b (with --repair: those cards' slots re-picked as if stale, the card itself a
  candidate) and --repair-games=N. Ran `decks --from=5 --to=7 --repair --refresh=lucky-hopper --repair-games=48` (5.6 min): Map 5 Lucky Hopper
  x4 -> Salvager Hermit Crab x4 (78.3% on its fights at 48 games), Map 6 -> Pond Skater x4 (77.7%), Map 7 -> Mudpuppy x4 (70.1%).
  arena_app.js WINRATE_REF_DECKS + docs/balance/skirmish-pass-decks.json. Local check: measure 200 --only=mc,mw,m8 --tag=balroad5-l1.
- 18:45 local = GitHub (0-1, 10-7, 15-7 at 200 games: same numbers as price6-3), so local checks are exact. balroad5-l1 (Maps 5-7, 200 games,
  seeds 9100): in band 12 -> 11 of 22. Came in 6-6 Cottonmouth Bog 47 -> 57, 7-6 Crocodile Run 48.5 -> 57.5, 7-7 Adder Gauntlet 42.5 -> 52;
  better 5-5 Eagle Stoop 44 -> 52.5, 7-5 Venomlord's Coil 51 -> 56 (still under); left (too easy) 5-3 Rockfall 82 -> 89.5, 5-6 Avalanche Pass
  56 -> 72.5, 6-1 Leech Pools 93 -> 99.5, 7-8 Alligator King 46 -> 56; Map 6's 6-2..6-5 easier still (94.5, 88.5 at +22.5).
- 18:50 curve round 1 (all levers, smallest first: swaps, then Shield, then Health; keep leaders / first / size, pool, distinct; 50 games,
  seeds 7300) on 21 fights: the 11 Maps 5-7 fights out after the refresh + the brief's 10. Before file balroad5-b1 (price6-3 with Maps 5-7 from
  balroad5-l1). Fixes docs/balance/balroad5-fixes1.jsonl. Runner /home/claude/work/balroad5/curve_chain.sh (chunks of 4; resumable).
