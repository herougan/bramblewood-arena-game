# CHESTVID1 log (2026-12-24): chest-opening prototype videos

Owner 12-24 02:35: "Create >10 videos of chests openings, each with different art, rolling type and special effects ... also suggest a few additional types of improving dopamine (like superbonk) and create vfx and mp4 so i can see."
Branch chestvid1, worktree /home/claude/wt-chestvid1 (from 062003ad8). Outputs (not committed): /home/claude/out/chestvid1/.
Not touched: arena_app.js, the engine, assemble_arena.py (a standalone lab in tools/chest-lab/).

## Moment (one line)
Twelve ways a chest can open, each its own chest, roll and payoff, so the owner can point at the ones to build.

## Plan
- tools/chest-lab/index.html?clip=ID: one 1280x720 canvas; each clip is a pure function of time (draw(t)), so the renderer steps the clock and every frame is repeatable. lab.js holds the shared parts (the game's chest sprite rows from FX.V CHEST3 with new palettes, rarity colours from RARITY_DEFS, card art from art/cards, Fluent emoji from assets/emoji/fluent.js, Baloo 2 / Nunito, glow sprites at quarter size, a closed-form particle helper, the game's synth primitives for sound).
- tools/chest-lab/render.js: Playwright steps each clip at 30 fps, JPEG frames via canvas.toDataURL, the clip's cues rendered to a WAV in the page (the SoundKit's tone / sweep / fnoise maths), one ffmpeg encode (H.264, yuv420p, 1280x720, 30 fps). --stills for review frames. Run under tools/pipeline/locked.sh --class ui.
- Matrix (no two share a chest, roll or payoff):

| # | Chest | Roll | Big win | Pull |
|---|---|---|---|---|
| 01 | Iron-Bound | CS:GO reel | slow-mo near-miss, then upgrade | Iron Badger (Epic) -> Dragonscale Mail (Legendary) |
| 02 | Gilded | 3x4 grid, 6 slots: rarity, then item | god rays | Blue Dragon (Legendary) |
| 03 | Bramble | rarity ladder climb (a vine) | petal storm | Old Willow of the Ford (Legendary) |
| 04 | Mimic | 3-reel slot machine | coin fountain | Gold jackpot |
| 05 | Bone | dice (knucklebones) | lightning | Black Dragon (Ancient) |
| 06 | Frost | scratch-off | aurora | White Dragon (Divine) |
| 07 | Ember | wheel | fireworks | Red Dragon (Mythic) |
| 08 | Crystal | memory board | foil shimmer sweep | Cathedral Eagle (Legendary, foil) |
| 09 | Celestial | constellation | starfall | Starfall Owl (Legendary) |
| 10 | Mushroom | plinko | spore confetti | Terraumbra (Unique) |
| 11 | Tide / Coral | gacha capsule | rarity tide (screen-edge glow) | Fathom Leviathan (Legendary) |
| 12 | Wooden | card fan flip | shockwave + hit-stop | Unicorn (Mythic) |

- Dopamine extras (6): superbonk crit, escalating combo counter, streak flame meter, XP overflow fountain, loot magnet vacuum, set-complete slam.

## Steps
- 02:40 read the brief, CHEST3 log, DOPA1 / DOPA2, capture.js, edit.py, code-quality, style guide; picked the matrix and pulls (card art viewed).
- 02:55 lab.js (clock, chest kinds from the CHEST3 sprite, card / token tiles, glows, rays, closed-form particles, the SoundKit maths for WAVs), render.js (Playwright steps the clock, JPEG frames, one ffmpeg encode); clip 01 stills viewed: pipeline works.
- 03:05 clips 02-05 written; stills viewed. Fixes: alphas multiply (a faded group faded its cards), the text shine (source-atop painted a band across the whole frame; now a gradient fill), clip 02's god rays moved over the grid and onto the lifted card with a dim behind it, clip 03 one label a rung (gem left), denser petals, clip 04 eyes show before the teeth grow, the gold counter beside the mimic.
- 03:15 clips 06-12 and D1-D6 written (D clips: superbonk, combo counter, streak flame, XP overflow, loot magnet, set slam). Mushroom pull changed to Grovebearer Dragon-Turtle (Legendary: a mossy forest turtle; a Unique slot would break the plinko's symmetric slots). Waiting on the ui lock for stills (other packages' tests ahead).
- 03:35 stills 02-04, 06-09 viewed. Fixes: 02 darker behind the reveal; 04 the eyes drawn over the lower teeth, the counter pops as it starts; 06 a brighter, higher aurora, a softer glow behind the card; 07 slices reordered so the pointer meets Epic, Legendary, then Mythic, a crawl over the last three (it had stopped a second early), the tier label beside the wheel, softer burst flashes, fuller shells; 08 the "!" beside the last tile, holo stripes on the foil; 09 the constellation turns gold only when its last line is drawn (was 0.6 s early). Clip 02 capped at 12.0 s (the brief's 6-12 s).
- 03:45 sheet.py (key frames from the mp4s, one WebP); render.js keeps clips.json. Design doc drafted (docs/design/chestvid1-2026-12-24.md). Waiting on the ui lock (MAPRM2's long test run) for stills of 10-12 and D1-D6.
- 03:55 stills 10-12, D1-D6 viewed. Fixes: 11 chest left, globe and capsule right (the capsule sat on the chest), a gentler tide (the flood had turned the whole frame yellow), capsules spread through the globe; D1 the number fades as the K.O. lands; D2 numbers spread round the castle; D3 a finer flame (smaller squares, more of them), "5 WIN STREAK!" replaces "VICTORY!" (it overlapped the flame); D4 the XP chip flies into the bar's end, a fuller fountain; D5 the arena for a backdrop, more and bigger drops; D6 a stamp box the words fit.
- 04:00 Node checks with a stub canvas (scratch tools, not committed): every clip's cues synthesise (no missing cue), every draw(t) runs every 0.05 s without a throw or a NaN position. Full render queued under the ui lock.
- 04:02-04:13 first full render (all 18, about 6 s of capture a clip). The box's ffmpeg launcher swapped x264 to veryfast / CRF 16: 01, 03 and 07 came out at 8.3-8.4 MB (over the brief's 8 MB). Contact sheet from the mp4s viewed (three parts): fixes: 04 the gold count starts with the box (it showed +0), 07 a smaller burst flash, 11 a softer tide peak, D3 a finer flame (no white block at its root).
- 04:20 render.js caps the bitrate (-maxrate 5000k: every clip under 8 MB, and the launcher leaves a capped stream at medium / CRF 19). tests/chestlab-2026-12-24.js: 252/252. Full render again, queued under the ui lock.
- 05:10 second full render (waited about 45 min for the ui lock): all 18 encoded at medium / CRF 19 capped at 5 Mb/s (no preset swap), 1.2-5.8 MB, 1280x720, 30 fps, H.264 high, yuv420p BT.709, AAC 48 kHz stereo; loudness -14.8 to -18.2 LUFS.
- 05:12 render.js's audio chain gained a limiter (alimiter -1.5 dB, two clips peaked at 0 dBFS); the 18 mp4s got their audio swapped in with that chain (WAVs from lab.js's L.wav run in Node, the same code the page runs; video copied, not re-encoded). Two clips still show one or two AAC samples over full scale at a sharp click (06 at 1.2 s, 11 at 1.8 s), inaudible.
- 05:15 contact sheet rebuilt from the final mp4s (/home/claude/out/chestvid1/contact-sheet.webp, 18 x 5 frames) and viewed in three parts; a full-size frame of 03 viewed. The test stub's Image got addEventListener (a rejected promise at exit otherwise). Smoke (04:25): 4 passed, 0 failed, 3 cached. tests/chestlab-2026-12-24.js 252/252. Scratch (stills, the Node check scripts) moved to /home/claude/out/chestvid1-work/. Done.
