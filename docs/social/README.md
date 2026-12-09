# Social content pipeline (package SOCIAL1, 2026-12-09)

Owner, 12-09 08:18: "Social media content: Skills able to produce tiktoks and instagrams of my game (tutorial) and secrets in a systematic manner, with a planner, copy writer, designer, and video editor. Only human in the loop is with the planner, to look at release schedules, ideas and hook for the game."

Run it with the skill `.claude/skills/social-content/SKILL.md`. Four agents, one owner gate:

| Step | Agent | Writes | Owner? |
|---|---|---|---|
| 1. Plan | `content-planner` | `docs/social/calendar.md` (dates, platform, format, idea, 3 hooks, CTA, release, status) | **Reviews and approves**: picks a hook, OKs the dates |
| 2. Words | `copywriter` | `docs/social/posts/<id>.json`: `hook`, `captions`, `end.cta`, `copy` (TikTok, Instagram), `facts` | no |
| 3. Look | `social-designer` | the spec's `cover` and `end`, `docs/social/brand.md`, `tools/social/cover.html` | no |
| 4. Cut | `video-editor` | the spec's `scene`, `cuts`, `zooms`, `music`; `tools/social/capture.js` scenes; renders to `/home/claude/social1-out/<id>/` | no |

Nothing is posted by Claude: no accounts, no sign-ins, no purchases. The owner posts the files.

## Tools (`tools/social/`)
| Tool | Does |
|---|---|
| `capture.js` | Playwright drives the built game (`index.html`, served under `http://bramblewood.test/`, offline, seeded) at 360x640 x3 = 1080x1920 and records Chrome's screencast frames. Scenes: `tutorial` (T-1, first fight to Tutorial Complete!), `skill` (a skill's first-sight coach tip; `--map N`), `boss` (first boss from Map N), `pack` (tear and flip a Bronze pack), `chest` (CHEST2 slots), `secret-cave` (The Sea Grotto, Map 13), `secret-torch` (Caves & Alcoves, Map 33). Writes `raw.mp4` + `marks.json` (named moments: `play`, `drop`, `fight`, `victory`, `result`, `tap1`, `toast` ...). |
| `edit.py` | ffmpeg: jump cuts (with speed; `flex` cuts speed up to fit 30 s), punch-ins, the hook (first 1.5 s), captions burned in with Baloo 2 ExtraBold (from `fonts/`), end card, the game's music at -14 LUFS (or silence), H.264 1080x1920 30 fps, at most 30 s, under 50 MB. Also `cover.png`, `captions.srt`, `copy.md`, and with `--review` stills to look at. |
| `cover.html` + `cover.js` | The designer's template (cover and end card), rendered to PNG with Playwright; `--guides` draws the safe zones. |
| `music.js` | Renders a Songbook piece (the game's own synth: `battle` Mozart 40, `boss` Mountain King, `road` Greensleeves, `camp`, `menu`, `victory`) to WAV. |

## Post spec (`docs/social/posts/<id>.json`)
Times are capture marks with an offset (`"victory-0.6"`, `"tap2+1.0"`, `begin`, `finish`) or seconds; captions and zooms use the capture's clock, so a re-capture keeps them in place.
```json
{"id": "p01-first-fight", "kind": "tutorial", "scene": "tutorial", "capture": {"seed": 7, "maxSec": 45},
 "facts": ["each claim and the code / data it comes from"],
 "cuts": [{"from": "coach-g-hand-0.1", "to": "play"}, {"from": "play", "to": "drop+0.3", "flex": true, "speed": 1.5}],
 "zooms": [{"at": "play-0.1", "dur": 1.3, "scale": 1.2, "cx": 0.55, "cy": 0.6}, {"at": "tap1", "to": "toast", "scale": 1.7}],
 "hook": {"text": "First win?\n*3 rules.*", "secs": 1.5, "pos": "mid"},
 "captions": [{"at": "play-1.0", "dur": 2.3, "text": "1. Drag a card onto\n*your side*", "pos": "top"}],
 "end": {"secs": 1.6, "cta": "Play free\nin your browser", "small": "Follow for more secrets", "bgAt": "victory+1.0"},
 "music": {"piece": "battle", "from": 0, "gainDb": 0},
 "cover": {"frame": "victory+0.4", "zoom": {"scale": 1.5, "cx": 0.5, "cy": 0.4}, "kicker": "Tutorial 01", "title": "Win your\n*first* fight", "sub": "3 rules. That's it.", "card": "/assets/cards/pond-duck.png", "cardX": 640, "cardY": 900, "cardW": 300},
 "copy": {"tiktok": {"caption": "...", "hashtags": ["#indiegame"], "notes": "..."}, "instagram": {"caption": "...", "hashtags": []}}}
```
`*word*` is gold (the game's `--gold`), `\n` a line break. Caption `pos`: `low` (bottom edge at y 1480, default), `top` (y 300), `mid`. `"music": null` leaves the track silent and `copy.md` says to add a trending sound in the app.

## Rules every post keeps
- Every claim matches the game: a `facts` line per claim, from the code or `canonical/cards.json` (canonical sources in `/CLAUDE.md`). Easter egg inspirations (`docs/easter-eggs.md`) never reach a post.
- Phone-readable: captions at least 124 (51 px caps), the hook 190 (78 px caps), high contrast (cream on a wood box).
- Safe area (1080x1920): nothing to read in the top 180 px, the right 120 px or the bottom 320 px; covers keep the title inside Instagram's 3:4 grid crop (y 240-1680).
- At most 30 s, under 50 MB, 9:16 H.264. Video stays out of git (`/home/claude/social1-out/`).
- Look at the review stills before handing over: cut-off text, a blank board, debug UI, a toast under TikTok's caption.

## Known
- Captures run in real time: on a busy box the game's timers stretch (a drag can take seconds). `flex` cuts absorb it; check `delivery lag` and the fps line.
- At 360 px two map labels clip at the frame edge (The Sea Grotto: "Gilded" over "Wanderer's Camp"; Caves & Alcoves: "The Glimmer Dep..."); punch in past them.
