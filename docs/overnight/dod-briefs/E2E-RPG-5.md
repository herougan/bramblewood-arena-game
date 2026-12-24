# E2E-RPG-5: the NPC dialogue dock never sits over a modal
Matrix row R6 (Shop and packs) UI: /home/claude/briefs/dod-matrix.md. The E2E-RPG-5 line in docs/action-items.md.
Bug (found 12-24): the dialogue dock (`#dialogueDock`, reply buttons live) sits above the modal host's scrim. Over the guest's "Sign in to buy packs" window at 390 and 1366 the Wandering Traveller's "Let's trade. / Rumours?" stays bright and tappable. Pictures: /home/claude/out/e2erpg/390-dock-over-sign-in-window.png, 1366-dock-over-sign-in-window.png. A guest meets this on the early road.
**Agent:** ui-ux (cheaper model). **Touches arena_app.js:** maybe (`dialogueDock` ~L21519 if collapsing is needed); mainly arena_template.html z-index. Common rules: /home/claude/briefs/_common.md (worktree /home/claude/wt-e2erpg5, branch e2erpg5).
## Do
1. While any modal / auth gate is open (`#authGateOverlay` z 1100, the modal host, bwConfirm / bwChoice), the dock is under the scrim and not tappable (inert or `pointer-events:none`), or collapsed; it comes back as it was when the modal closes.
2. Check the other places that use the dock: the fight's barks, the story stage, the map NPCs, the tutorial coach tips. Nothing else may lose its dock.
## Tests
Extend tests/e2e/rpg_flow_2026_12_24.py or add tests/e2erpg5-2026-12-25.js (Playwright): guest, open the Shop's sign-in window with the Traveller talking, assert the dock's buttons are not hit-testable (`elementFromPoint`) at 390 and 1366; then the dock taps again after closing. `--only 'map-2026-10-24|story1lines|tt-2026-10-24|t-2026-10-19'` under the ui lock, smoke.
## Done looks like
Before / after shots at 390 and 1366 in docs/screens/e2erpg5/; the test passing fresh; the action-items line ticked; CHANGELOG.
