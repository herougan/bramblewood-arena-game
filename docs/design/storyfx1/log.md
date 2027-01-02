# STORYFX1 log (2027-01-02, branch storyfx1)
- 04:56 SGT: read the briefs, STORY2, StoryUI, the dock, Sound3, the backdrops. No PixelLab tool in this session: everything is code + art we have.
- The sound mirrors refuse the GitHub API here; the pinned addresses in sources.json and the npm package `game-sound-effects` (CC0 sounds) work.
- Decided: one module `bramblewood-storyfx.js` in the story's own lazy file; `StoryFx.mount(host, kind)`; big beats behind the speakers, small beats in a picture strip over their line.
- 05:09 SGT server restart. Seven big scenes drawn and looked at on a phone (comet, algae, sand, echo, fire, lantern, flies); the stage takes `opts.fx`. Scenes are edited in bramblewood-storyfx.js itself from now on.
- Disk below the 3 GB floor: took docs/balance, screens, art, owner-input, review and perf out of THIS checkout (git skip-worktree, nothing deleted from git). Back: `for d in ...; git ls-files -z $d | git update-index -z --no-skip-worktree --stdin; git checkout -- $d`.
- 05:17 to 06:45: all twelve scenes, eighteen beats, strips, sounds, texts, build, Lab entries; the test found two real faults (a drag begun on the ring, and one beside the speakers on a wide screen, turned the page): fixed. Sheets, half-speed film.
- Left: cost at 4x (cost.js), the neighbours' tests.
- 08:11 to 09:00: batch merged; the suite's findings. A drag is read once a frame; the scene asks for 30 frames a second from a timer, so the page commits 30 times, not 60. lagscan: its drawing loop is reviewed (one, only while a talk is up, stops with it).
- Cost (cost.js, phone, CPU 4x, a shared and noisy machine; main thread ms a second): a scene 260 to 800, the same talk with its old still picture 10 to 260; a picture takes 0.5 to 11 ms to draw (sand 11, algae 9.5, the rest under 6.5); 20 to 27 pictures a second.
