# STORY1-STAGE log (2026-12-17)

Brief: `/home/claude/briefs/story1stage.md`. Spec: `docs/design/bigitems1-2026-12-17.md` sections 1.2-1.5. Branch `story1stage` (worktree `/home/claude/wt-story1stage`).

## Findings before building
- `outskirts_reveal` never plays today: `leavesRevealToMap()` is only called from the tutorial's Next battle button, and `nextBattleButtonHTML` returns '' in tutorials (since 2026-10-13). So the first out-of-fight meeting in the live flow is `training_wheels_off`, after Tutorial II (Traveller, then Shieldback's question).
- `boss_banter` plays in the dock 3.2 s into the boss fight (during the player's turn). The stage has to come before the fight starts.
- `startConquestMatch` callers that read `matchState` right after a true return: the PRO fight (`skipEnergyCost`), so the stage only runs for a paid start asked for by the player (`opts.stage` from the Fight button, the double tap and Next battle).
- Tests start boss fights directly (fx1206 starts 17-8 with the tutorial done): without `opts.stage` nothing changes for them.
- The portraits' cut / framed list is baked into StoryUI (a fetch of index.json fails on file:// and costs the 100 ms budget); a test keeps it equal to `art/portraits/index.json`.

## Steps
- 12-17: read the brief, the spec, StoryUI, playDialogue, the boss banter, the versus opener, the tutorial ends, settings wiring, the Lab's story manifest.
