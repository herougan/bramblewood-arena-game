# SKSPREAD2 log (2026-12-15)

Brief: /home/claude/briefs/skspread2.md. Worktree /home/claude/b1214, branch batch-1215, start HEAD 0bde0a0f6 (RULES2 done).
If resumed after a restart: read this log, then `git log --oneline -8`; the plan tool is tools/skspread2_2026_12_15.js (dry run prints the swaps).
Decision SKSPREAD2-1 is already DONE (owner's answer a); this package builds it and adds the outcome.

## Steps
- 12-15 start. Existing check: tools/skspread1_2026_12_06.js (analyse(): per map, counted premieres = skdist2_premieres families of that map, light flags
  left out, carried by a card of the map's list; debut = first road fight (step, index) whose deck holds a card with the skill) + tests/skspread1-2026-12-06.js.
  Extended analyse() to Maps 0-40 (it stopped at 20).
- Tool tools/skspread2_2026_12_15.js (plan + --write): per map the debut order of the premieres over the fights (first fight: 1 skill; later: 1, or 2 where
  two skills share every card that carries them), each fight repaired inside tests/skir1's deck rules (leader, first-clear card, test floors kept; the
  showcase may change: record docs/design/skdesign1-2026-12-02.json `show` follows), fewest changed copies wins. Usage line +1/+2 on 5 maps
  (docs/balance/skspread2/slack-2026-12-15.json, read by tests/skir1). Applied 12-15: 40 fights (docs/balance/skspread2/plan-2026-12-15.json = each card moved).
- Test tests/skspread2-2026-12-15.js (fails when a first fight shows 0 or 2+ new skills, or any fight more than 2), 322 checks. Exceptions (first fight):
  Map 4 shows 2 (9-card pond list, 3 cards without Wet), Map 27 shows 3 (every card of its list carries a premiere),
  Maps 5 / 22 / 23 / 25 / 33 / 37 show 0 (their premieres ride only on cards over the first fight's road rarity cap).
- Road before (400 games, seeds 7300 / 5100, current deck, /home/claude/work/sks2/road-before.txt) taken before the write.
