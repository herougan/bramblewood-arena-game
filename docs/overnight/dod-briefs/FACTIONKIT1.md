# FACTIONKIT1 (pointer: running inside GUESTDECK4 + FACTIONKIT1 since 03:15) — DoD check for the even faction start
Brief in force: /home/claude/briefs/gd4kit.md (item 1). Matrix row R20 (tutorial) Balance, R1 Balance (Maps 25-49 via GUESTDECK4): /home/claude/briefs/dod-matrix.md.
Why it ranks 2nd: the tutorial asks every new player to pick a side; on the Hummingbirds the Maps 0-4 road reads 17 points harder (Map 0 39% vs 69%, GUESTDECK2-2). Half the players meet the worst-tuned stretch of the game first.
## Cells it must close
- **R20 Balance:** both factions within 5 points on Maps 0-4 (`skirmish_pass measure --ref=gd2-hb --maxmap=24` and the Otters' reference), on both seeds (7300, 9100), run ids named.
- **R1 Balance (GUESTDECK4 half):** Maps 25-49 measured on the PG-walk reference (no `--walk=legacy`), beyond-20 fights retuned; in band / within 10 / beyond 20 per range on both seeds.
## Done looks like
- Decisions DONE (<100 words) with the numbers; docs/evaluation-protocol.md reference section updated; CHANGELOG.
- tests: smoke + `--only 'card-pass|budget2|bal12|bal24|ref6|prog|fave|road|winrate|tutorial'`, failures compared with the batch head.
- If the fix touches `TUTORIAL_CFG_DEFAULT` (arena_app.js) or canonical/cards.json, say so: NAME2 and JUNIOR1-FACTION3 wait for this merge.
