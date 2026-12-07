# Test triage, 2026-12-08 (package TESTFIX38)

Source: the 21 tests that pass on the pre-push baseline 3d033b9fa (2026-12-07 02:02) and fail on the batch head 55b64b750 after the 12-07 / 12-08 packages (`/home/claude/testfix38-failures.log`). Each was run alone on head (worktree `pkg-testfix38`) and on base (a detached worktree of 3d033b9fa), two cores, through the runner's preload (`tests/lib/built-page.js`); the package was found with `git log -S` on the batch range.

**Verdicts.** **regression**: the game broke a rule the test protects; the game code is fixed. **re-point**: the test froze code that a batch package changed on purpose; the test now reads the new truth (dated comment), with what it protects kept. **load**: a timing flake on a busy machine; passes alone on head, left as is.

| Test | Cause | Package | Verdict and fix |
|---|---|---|---|
| ui51-2026-11-13 | `#view-deck > .play-subtabs-row{display:none}` (meant for the empty Camp row) also hid the deck editor's switcher row: deck chips, New, Manage decks, Delete | UXD | regression: the rule skips `.deck-switch-row` (arena_template.html) |
| ts-status-chips-2026-10-19 | UXC's phone `--sc-h:16px` also hit the raid board: a chip 16 of a 49 px card (33%, rule 24%) | UXC | regression: UXC's chip size is `#appWrap:not(.mb2-raid)` (the raid's zoomed cards keep the card-sized chips) |
| mx-2026-10-19 | (1) UXC's 15 px bramble Health on the raid's 50 px boss tile ran into the 🔷 Shield; (2) the page error below | UXC, AUDIT2 | regression: the 15 px rule is `#appWrap:not(.mb2-raid)`; (2) as reward-screens |
| reward-screens-2026-10-19 | `bwGate` ran `renderConquestSubTab(body)` after the ref-decks file loaded, on a view already replaced: `getElementById('conquestMapList')` null, a TypeError in a promise | AUDIT2 | regression: a detached `body` returns at once (the newer render draws the map) |
| ui1203-pills-2026-12-03 | UXC's 16 px chips: 3 statuses (23 + 23 + 24 px) on a 75 px phone card covered the Wait clock by 7.1 px | UXC | regression: beside a Wait clock the strip keeps 2 slots (a chip and "+N", as a small card); UXC's 11 px chip text kept |
| emoji-atlas-2026-10-18 | 🔈 🔉 on the Settings Master / Reduced sound rows not in used.json or the sets | SFX1207 | re-point of data: rescan + build_sets + build_atlas (630 emoji, 0 missing in each set) |
| fx1207-2026-12-05 | "one look an event object, 7 then 8": not a double fire; VFXD's ore glints add one per gain on a card (k of 5), and the second dispatch was a second gain on the same uids | VFXD | re-point: the second count starts on a fresh board (new uids), as the first |
| uiq3-2026-11-20 | `openCardEditor` is gated on the skill-cost data file: the first call returns a promise and opens later | AUDIT2 | re-point: the test awaits the first open |
| uiorder1-2026-11-28 | the trigger line reads On Perish | TRIG2 | re-point: looks for On Perish |
| personal3-2026-12-02 | VFX1207's landing dust line pushed `p3Landed(el)` past the 900-character window | VFX1207 | re-point: the call must sit inside `playLandingImpact` (before its closing brace) |
| ui27-2026-11-07 | #15: SoundKit's gate became `ui27Away() \|\| masterVolume <= 0` | SFX1207 | re-point: the new gate, ui27Away still first |
| cs-d-2026-10-30 | `.winloss-card .rw-seen-cards .card-tile { width:78px }`: UXC's one scrolling row of new cards on the phone results; no token is 78 px (full 86, compact 64) | UXC | re-point: listed in ALLOW with its reason |
| dk-2026-10-19 | facility tabs carry UXB's one `.chip` class | UXB | re-point: `class="chip facility-tab on "` |
| pl2-2026-10-25 | C #10: Songbook ducks with `cur.norm*(res ? PL2_RESULTS_DUCK : 1)` and fades the map in over `pl2WasResults ? PL2_MAP_FADE_IN : FADE_IN` | MUSIC2 | re-point: `FADE_IN`, and it must stay under the 4 s after results (2.2) |
| poll1-2026-11-17 | the calm player's `bwLoop(tick, 400, ...)` is gone; Songbook's tick is `bwLoop(tick, 300, ...)`, asleep while idle | MUSIC2 | re-point: Songbook's tick through bwLoop |
| bu-2026-10-19 | VFXC's `const lane = vfxcLane(el)` line sits between `onBar` and `dx`; a castle number still has `dx = onBar ? 0 : ...` | VFXC | re-point: the lane line allowed between |
| rel3-2026-11-19 | UXB's page fade and sign-in banner lines sit between `tabSwitchSeq++` and the `rel3CloseOnTabChange()` call | UXB | re-point: up to 3 lines allowed between |
| fx11-2026-11-16 | "Gorge: nothing left behind (6)" in the full run (49 s); alone on head 3 of 3 pass (28.9, 28.8, 29.0 s) | none | load: left |
| vfxd-2026-12-07 | "five pops ... never overlap" in the full run (53 s): the check sleeps 60 ms between pops in real time; alone on head 3 of 3 pass (30.8, 31.2, 31.6 s) | none | load: left |
| fin2-2026-10-26 | (1) 600 s kill in the full run: alone 40-42 s on head (5 runs) and 40 s on base (2 runs), with one slow-machine run each side (head 212 s, base 182 s); the editor's open costs the same (120 opens: base 20.0 s, head 21.2 s in a probe); (2) hidden behind the kill: "the editor opens on all 1043 cards" threw on the first 3, because `openCardEditor` is gated on the skill-cost data file | AUDIT2 | load for the time; re-point for (2): the test loads the skill-cost file before its loop, as a player's first open waits for it |
| lookahead-2026-11-22 | 600 s kill in the full run (its checks had passed); alone on head 3 of 3 pass in 213, 219, 216 s, on base 287 s (each run a fresh temp bench cache): no slowdown (ENGPREV1's swing aim refactor included) | none | load: left |

Noted, not changed (no failing test): UX1207 added `setInterval(()=>{ if(!document.hidden) ux1207TabFades(); }, 700)`, an always-on poll outside `bwLoop` (POLL1's rule).
