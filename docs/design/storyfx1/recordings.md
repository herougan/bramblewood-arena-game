# The 34 recordings of the story scenes: where they came from

Two libraries, both CC0 1.0 (free for any use, no credit needed; we credit anyway in `CREDITS.md`). No account, purchase or download button: each file was fetched with `curl` from a **pinned commit of a public GitHub mirror** (the same mirrors SOUND5 used), cut and levelled by `tools/audio/build_story.py`, and packed into one file, `assets/snd/story.6213c25dd1.mp3` (84.6 s, 496 KB). Every address, author, page and licence is a line in `tools/audio/sources.json`; `tools/audio/story.json` says which part of which file makes which sound. `fetch_sources.py` gets them again.

| Site (original page) | Reached through | Licence as stated in | What we took |
|---|---|---|---|
| opengameart.org | github.com/zuujis-cc0 `opengameart-sound-effect-*` | the mirror's LICENSE (CC0 1.0) and its README, author and page per pack | hammers, hand saw, falling wood and stone, quake, cave-in, fire, fireball, crickets, surf, winds, cave water, rain |
| freesound.org | github.com/patrick-hanley/sound-picker | its README ("All sounds are CC0 from Freesound") and `library.json`, licence per sound | ropes, chain, thump of a beam, paper, broom, tea poured, a mouse |

The GitHub API refused these mirrors in this session, so nothing was browsed there: only files named in lists we could read (`sources.json`, the mirrors' README, `library.json`, the npm package `game-sound-effects`) were fetched, at their plain raw.githubusercontent.com addresses, as `fetch_sources.py` does.

28 source files; 13 are new for this package (5 OpenGameArt, 8 Freesound, all numbered under 720,000, before made-up uploads became common); the rest were already in the game's library. 25 takes of 14 sounds, 9 loops.

**What we cannot rule out:** that an uploader marked as CC0 something that was not theirs. The comet, the lantern and the light in the water have no recording: a few bell tones from the game's own sound kit.
