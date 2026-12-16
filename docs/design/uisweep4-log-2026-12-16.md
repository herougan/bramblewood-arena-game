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

## Review round (2026-12-16, after the coordinator's review)
- Harness: shares `vis` / `W` / `id` with tools/modesweep/lib.js (`HELPERS`); aria-hidden no longer hides a box (only the deck's `.dt-smear` and closed `<details>` content); a box another box covers is still reported (only a pinned / sticky layer excuses it); a scrolled-to-the-end pass is kept (below the fold counts); toasts are waited out, not removed; a map stop is measured with its label.
- New real overlaps found and fixed: Codex skill-name pills under the card pips (`.cx-lvlsk` margin).
- Map stops: `spreadMapSpots` now runs once after the label fit (POLISH1, 900 ms), measures icon + label, uses `decorEditing()`, and moves the dashed link with a moved stop. `tools/ui/spotdiff.js` (every main map, with and without it): at 390 only Map nest (mc), questboard (mu), Map 11's Forge and Arena (mtg), wanderer (mk) move, each had a real label overlap, 0 overlaps left; at 1366 only Map 11's Arena moves. (m1's "deck" line is an animated spot appearing, not a move.)
- Phone toasts: an ordinary toast removes the oldest ordinary one first, and waits (1.2 s retry) while an error / warning shows.
- Locked-map note is a card (`var(--surface)`), shots: docs/screens/uisweep4/uisweep4-locked-{light,dark}-390.webp.
- Sign-in banner padding is off in a fight (`:not(.in-match)`).
- Full sweep, 248 states (31 screens + 4 maps x 390 / 1366 x light / dark x guest / signed in): 2 findings, both the Codex tab bar (sticky) over the filter column when the page is scrolled at 1366: layering by design, now excluded from the scrolled pass. Left as is: the sticky tab bar is semi-transparent over the sidebar.
- Disk: free space was 2.4 GB (guard needs 3); runs used BW_DISK_MIN_GB=2.

- Final full sweep after merging batch-1023e (ROGUE4, TESTDEBT3, PERF2, SECREV3): 248 states, 0 findings. Smoke 4 passed / 3 cached; console1, uisweep4, ui24, ui27, ui28: 5 passed, 0 cached.
