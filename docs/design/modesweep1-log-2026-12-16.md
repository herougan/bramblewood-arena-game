# MODESWEEP1 log (2026-12-16)
Brief /home/claude/briefs/modesweep1.md; worktree /home/claude/wt-mode, branch modesweep1.
- 08:57 started: reading code for the mode list; sweep script goes to tools/modesweep/sweep.js, CI workflow modesweep.yml.
- 09:30 sweep.js + lib.js written (fights / stress / screens; multi pending); first local runs next
- 10:20 first CI run: stress 390/1366 (hidden / shown, refresh mid-fight, double taps, slow network) clean; back-gesture case needed a real tap first (the back trap arms on pointerdown), harness fixed. Raid cases must start from the Raid tab (harness). multi (existing e2e: coop x3, live two-player) green.
- FOUND (static, by the sweep's native-dialog tap + grep): browser confirm / alert in player flows: log out, sign out, guild leave, Flea Market buy, Autobattler abandon, login, "opponent left" (alert froze the page), saved async match, raid points, card snapshot. FIXED: bwAsk (on-page) / toast; test tests/modesweep1-2026-12-16.js. Left: friends menu prompt() (needs new texts), admin editors' confirms.
