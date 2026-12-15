# TESTDEBT2 log (2026-12-16)
Brief: /home/claude/briefs/testdebt2.md. Branch batch-1023e (live ef8a5d295). Commit by path; push batch-1023e only.

## Progress
- 1. df3-2026-10-24: started
- 1. df3 (936/936 now; all four are re-points, no engine rule broke; engine lines 4544 / 4557 / 11386 intact):
  - Snow Veil 0.00: SKMAP1-CARDS 1674e1d0d / 434d4af01 (12-12) gave Snow Ermine an On Play ice dart that freezes the swinger: 0 swings. Test copy: Evasive-only ermine.
  - Sand Veil 0.23: SKMAP1-CARDS 4d8befe87 (12-12) gave Beaver Builder a water bolt; its hit is a shot (no sandstorm roll), half the counted blows. Test copy: plain swinger.
  - Restless Dead undefined: same bolt + swing killed the skeleton twice. Plain swinger: 1 -> 8/8.
  - Road pair {2:2}: MAPS2 step 1 1873366e1 (owner order 12-12) moved Caves & Alcoves 33 -> 9 beside Briar Garden (10). Decision TESTDEBT2-1 (a: keep both, 8-5 the named exception pinned to Map 9).
- 2. ui27 #11: SKPREM1 5c1060bc4 (12-14) obtain maps moved Dormouse / Water Shrew to Map 7; Nocturnal moved to the keeps-gate list. Browser run pending.
- keywords-w3: data gap. DATAFIX f3ab0a7dc (11-18) re-ranked Contradiction / Fire Drake Hatchling to Super Rare; heroic pool 3 cards; floors 47-49 same Lv20 deck 1688. Fix: TOWER_POOLS.heroic + rivergate-consul (floors 30-50 change; worst 12). w3 pass, fix6 74/74. Needs build.
- skir1: the 9 list checks pass (MOVES reader: SKMAP1/SKMAP2/SKPREM1 plan lines, BALROAD3/BALDEC1/CONSIST1 add|drop notes; every diff had a dated note). 15 left = road-deck data (14-2/14-3 Spitting Cobra off m5 since SKMAP1-CARDS; family pairs 2-A-1/2-A-4/8-7; m4 lumber, md plain; 9-3 reward kept) + 25-1..7 (MAPS2 new map mtg, not in SKIR1/SKDESIGN1 records). Left for the road track (BALROAD7 is on the decks).
- fx1206: board() waits for landings (enteringTimelines / boardAnimationsBusy), as fx1207 TESTFIX1215B. CI-only; not on the 12-15 CI list.
- ed: probe shows the first Camp click pays the layout of the test's own setup render (getBoundingClientRect in deckCardClick); in-place clicks 1-100 ms. Probe with layout flushed running.
- 3. CI before: 82 failing / 528 passed (run 49584499965 on ef8a5d295 = run 49586853732 on 99f0c011e, same list). Picking cheap ones.
- list1: same MOVES reader (+ date floor 12-02: MAPEXEC1's 11-25 notes are inside CARDMAP1) + two SKMAP1-CARDS moves its notes don't spell out (Anvil Thrush back on mb; Man o' War off m7, plan-11-20c). 413/414; check 4 (CLAUDE_NEW bake) left.
- 3. fixed (pass now): gates (MAPS2/MAPS3 pins + DATA: daily dungeon slot 3 mapNumber 40 -> 57; it read "Opens around Map 40" for no dungeon), raidgate (m4 Map 9), econ1 (Sunken Grove opens Map 15 since MAPS2), arrow1 (Fire Arrow featured on Map 20 by the owner's SKMAP2 table), skill2 (haste row renamed hasteAura by SKNEW1), keywords-14e (Wither placed on the maps the table features it), content4 (MAPS2 5 + MAPS3 11 mapFields; mcm pending), list1 (MOVES), emoji-atlas (regenerated used.json, sets, atlases: 9 new emoji). tools1 137/138 (stubs for guard.py / queue.py; #5 = .claude/skills/interrogate description, left: config file). Built.
- Not cheap (left): node-ids (Undercroft mapNumber 25 vs host Map 46: a difficulty call), pvp1 (deck 19 card unattainable: deck search), side1 (dated report vs today's lists), skir1's 15 road-deck checks.
- ed: cause = the first timed click paid the layout of the test's own setup render (deckCardClick reads getBoundingClientRect). Probe, layout flushed first, 3 CPU burners: Camp click1 2 ms (was 183-766), layout 227-244 ms moved out; popup <= 84 ms. Fix: flush before timing; limit = max(old, the same panel redrawn in the same run). ed passes (runner, 54 s).
- uisweep3: upper bounds + settle waits + slack = what Shop's swap (no curtain) takes beyond the 400 ms already allowed, timed in another page of the run; lower bounds unchanged.
- tipfix1: CODEXDISC1 (12-12) hides undiscovered skills; the scene meets Thorns / Snipe (coachSeen) first.
- Committed ab351a0e1 (part 1). Smoke 7/7. Node set via runner: 17 passed, 2 failed (skir1, tools1: expected).
- Pushed 2a9a10f74 (part 2). GitHub suite: run 49611874859 (workflow_dispatch). Local uisweep3 still queued for the lock.
- fx1206 (coordinator note 12-16): not fixed: intermittent (CI fail 1 of 3), a root-cause run found no late landing (0/30 at 6x / 20x); cause open, suspect carry-over from the previous check. The landing wait stays (harmless); records corrected.
- uisweep3: local run failed 6 curtain checks with slack 58 ms (swap 993 vs 900): the draw baseline does not explain the lateness; change reverted, open. Local browser run: ui27, fx1206, tipfix1 pass.
- CI run 49611874859 (2a9a10f74): 70 failing / 540 passed (was 82 / 528). Fixed 13: arrow1 content4 df3 econ1 emoji-atlas gates keywords-14e keywords-w3 list1 raidgate skill2 tipfix1 ui27. New: adminreq1 (publish wait 1.5 s; unrelated code path).
