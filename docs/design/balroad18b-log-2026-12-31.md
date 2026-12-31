# BALROAD18b log (branch balroad18b from batch-1023e daf4eec7f, worktree /home/claude/wt-balroad17)

Order (coordinator, 12-31 15:20): (1) item 5, the PRO decks and the data tests, then hand back; (2) item 4, decks built for fun; (3) item 6, Parasite and Poison 2, then 39-7 and 45-3.
A check that pins yesterday's numbers reads the data or gets a dated reason; a real fault is fixed in the data; a file a tool wrote is regenerated. Not mine: the build, arena_app.js functions, tests ui29, uiq2, fx14, sfx2, opt*.

- 15:25 Start: baseline of the 23 listed tests.
- 15:28 Baseline: `bal2` passes since the merge; the rest fails as listed. `pro` 223, `deck1` 28, `bal9`, `bal24` 75, `pref`, part of `bal14` have one cause: PRO decks and marks older than the lists. Plan: card and list fixes first (they change the pools), then the SKIR1 builder (`tools/skir1/refdecks_2026_11_11.js`) on today's lists for every map with an entry, on GitHub, then `pro_ease` for the marks.
