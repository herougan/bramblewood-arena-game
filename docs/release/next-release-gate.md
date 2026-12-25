# Gate for the next release (owner 12-25 10:58: everything "production-polished")
Release only when every row is met with evidence, and the owner says yes. A row without evidence is open.

| # | System | Done means | Package |
|---|---|---|---|
| G1 | Every RPG page | its rows in docs/design/ui-catalogue-2026-12-25.md built; shots at 390 / 1366, light / dark, viewed; no boxy panels | MAPUI1, BATTLE1, PROFILE2, ui-* |
| G2 | Raids and dungeons | each kind entered, played, won, lost, left and resumed in a browser run, with no error or dead end; rewards paid once; win rates measured | ui-raid, RAIDPOLISH1 |
| G3 | Expedition loop | fight -> card or 1 coin -> shop drops down -> system -> fight, for a whole run | EXLOOP1, EXSHELL1 |
| G4 | Expedition bots | plan a deck (buy, pass, synergy, curve); beat random bots clearly; used by the foes players meet | EXLOOP1 |
| G5 | Expedition balance | E3 bands met with those bots; no option picked over 80% or under 5%; skilled vs plain bots show a clear gap | EXBAL2 |
| G6 | Rank and Elo | shown in the Expedition and Ranking pages; placement, climb and monthly reset tested; server SQL applied by the owner's "apply it" | RANK2 (12-25: built and tested, SQL proposed; open: "apply it", RANK2-1) |
| G7 | Hearts and healing | every heart and Health change is shown and explained; no stated cost differs from the real one | EXLOOP1, EXSHELL1 |
| G8 | Puzzles | 5 kinds playable, or the unbuilt kinds hidden | PUZZLE2-4 |
| G9 | Feel | three passes over the main flows by a fresh critic, each pass's top items fixed before the next | POLISH1-3 |
| G10 | Tests | no test fails that passes on main; the full suite and browser runs read on the release commit | release |
| G11 | Story | small beat every 3 maps, big every 7, Maps 0-49; each plays once, skippable, never blocks a tap | STORY2 |
