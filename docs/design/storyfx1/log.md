# STORYFX1 log (2027-01-02, branch storyfx1)
- 04:56 SGT: read the briefs, STORY2, StoryUI, the dock, Sound3, the backdrops. No PixelLab tool in this session: everything is code + art we have.
- The sound mirrors refuse the GitHub API here; the pinned addresses in sources.json and the npm package `game-sound-effects` (CC0 sounds) work.
- Decided: one module `bramblewood-storyfx.js` in the story's own lazy file; `StoryFx.mount(host, kind)`; big beats behind the speakers, small beats in a picture strip over their line.
- 05:09 SGT server restart. Seven big scenes drawn and looked at on a phone (comet, algae, sand, echo, fire, lantern, flies); the stage takes `opts.fx`. Scenes are edited in bramblewood-storyfx.js itself from now on.
- Disk below the 3 GB floor: took docs/balance, screens, art, owner-input, review and perf out of THIS checkout (git skip-worktree, nothing deleted from git). Back: `for d in ...; git ls-files -z $d | git update-index -z --no-skip-worktree --stdin; git checkout -- $d`.
