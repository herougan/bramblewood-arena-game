# UISWEEP4 log (2026-12-16, objective G1)
Harness: `tools/ui/overlaps.js` (own sweep; detect.py is a static-page lint and cannot walk screens). 31 screens (incl. 4 conquest maps) x 390 / 1366 x light / dark x guest / signed in. First-visit state (no tips seen, sign-in banner forced).
Test: `tests/uisweep4-2026-12-16.js`. Commands: `node tools/ui/overlaps.js --only REGEX --widths 390 --themes light --shots` (run 2 pages at most; the machine has 2 cores).

## Before (first full run, 4 shards, ~250 states)
| Finding | Where | Verdict |
|---|---|---|
| Sign-in banner over Home's Trail / Flea Market / Profile notes and over tip lines | home, 390 and 1366 | REAL, fixed: page reserves room (`has-signin-banner`, `--signin-h`) |
| Three first-visit toasts stacked over the map's lower nodes | Map 0 at 390 | REAL, fixed: one toast at a time at <=560 px |
| Home icon pinned (sticky) over a scrolled icon in the top row | every tab at 390 | by design (hidden under the pin), harness now only counts drawn boxes |
| "Card data damaged" banner over the header | random states | harness artefact (my card edits), removed in the sweep |
| Badge / emoji wider than its button by 4-6 px (dungeon key, wanderer "!", mx-roll, home-note, dt-slot) | many | not clipped; tolerance 8 px |
| Shop panel-sub under the Sign in button / pills | shop | hidden under another box, not drawn |
| Map title ribbon over the "Back to ..." chip on a locked map | m11 at 390 | transient (fx-g title, ~4 s), not changed |

## After
- 151 of ~250 states re-run clean except: deck-editor at 1366 (`.hp` of the leader card over the "Your Loadout" heading), codex-reference pips (`.ab-sk.eng28-pip` over `.al-foot`).
- A restart / load stop cut the second run short (load ~20 on 2 cores); the rest is covered by the test's subset.

## Final (second pass)
- Fixed: Map 11 stop labels (Map Codex / The Arena / The Forge) now stand side by side (`spreadMapSpots`); locked-map note and its Back chip sit above the title card; Codex page number clear of the last row's pips; the deck editor `.hp` was the aria-hidden blurred smear behind the deck header (sweep now skips decorative layers).
- Full sweep, all 124 states per width (31 screens + 4 maps x light / dark x guest / signed in): 390: 0 findings, 1366: 0 findings.
- Shots: docs/screens/uisweep4/ (home banner, Map 11 before / after at 390).
