# EXPASYNC5L-2 (pointer: running since 03:15) — DoD check for the Expedition's progress pages and rewards
Brief in force: /home/claude/briefs/exp5l2.md. Matrix row X15: /home/claude/briefs/dod-matrix.md.
## Cells it must close
- **UI:** the Trail Tree page and the unlocks / achievements page (`treeView`, `bundlesView`, `achievementsView` get callers), the Expedition Level chip and ex: badges on the shared profile card; shots at 390 and 1366 (light and dark) in docs/screens/expasync5l2/.
- **Art:** the 159 Level items in canonical/cosmetics.json, granted (BramblewoodCosmetics) and wearable.
- **Texts:** 31 badge names + 159 item names in the 12 packs (drafts named); a tip line for the tree.
- **Tests:** expasync5 extended (both pages, a badge earned, an item granted and worn, the chip), expunlock1, rogue6, i18n-ui pass fresh.
## Not in scope
Feel for Level up / unlocks: EXFEEL1 (after this merges, same block). Ranks on the chip: RANK2.
