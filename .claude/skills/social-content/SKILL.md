---
name: social-content
description: Use when Bramblewood Arena needs TikTok or Instagram Reels posts - tutorials ("win your first fight", "what Quick does") or secrets - planned, written, designed and cut: "make social posts", "plan next week's TikToks", "produce post p03", "the content calendar". Runs planner (owner approves), then copywriter, designer and video editor, with the commands. Produces files for the owner to upload; never posts, signs in or buys anything.
---

# Social content: plan, write, design, cut

Owner 12-09 08:18: "Skills able to produce tiktoks and instagrams of my game (tutorial) and secrets in a systematic manner, with a planner, copy writer, designer, and video editor. Only human in the loop is with the planner." Spec format and tools: `docs/social/README.md`. Brand: `docs/social/brand.md`.

## 1. Plan (agent `content-planner`) - the owner's only gate
- Brief: "Plan the next two weeks in `docs/social/calendar.md`: releases since <date>, tutorials and secrets, 3 hooks each."
- Show the owner the calendar's table and each post's three hooks. **Wait for his picks and "approve".** Record them (✅, status `approved`). Posts marked "needs owner OK" stay out until he says yes.

## 2. Words (agent `copywriter`), per approved post
- Brief: "Write `docs/social/posts/<id>.json` for calendar post N (hook ✅ ...): captions, CTA, TikTok and Instagram copy, facts."
- If the scene has no capture yet, the editor records first so captions can anchor to marks:
  `node tools/social/capture.js --scene <scene> --seed 7 --max 40 --shots --out /home/claude/social1-out/<id>/cap`

## 3. Look (agent `social-designer`)
- Brief: "Cover and end card for `<id>`: pick the frame, check the safe area with `--guides`."
- `node tools/social/cover.js --spec '{"kind":"cover","kicker":"Secret 02","secret":true,"title":"...","card":"/assets/cards/<card>.png"}' --bg frame.png --guides --out /tmp/c.png`

## 4. Cut (agent `video-editor`)
```bash
python3 tools/social/edit.py docs/social/posts/<id>.json --review            # cut, captions, music, end card, cover, copy, checks
python3 tools/social/edit.py docs/social/posts/<id>.json --recapture --review # record the scene again first
node tools/social/music.js --piece boss --secs 30 --out /tmp/boss.wav         # the game's own music, if you want to hear it alone
```
- Read every `/home/claude/social1-out/<id>/review/*.png` and `cover.png`. Fix and render again until there is no cut-off text, no blank board, no debug UI and no caption over a coach tip.
- Done when the last line says `OK:` (at most 30 s, under 50 MB, h264 1080x1920, about -14 LUFS). Set the status to `ready`.

## 5. Hand over
- Tell the owner the paths: `<id>.mp4`, `cover.png`, `captions.srt`, `copy.md` (TikTok and Instagram copy, and the music note). He posts; he sets `posted`.
- Commit the spec and calendar changes by path (`docs/social/`, `tools/social/`), never video. A short `docs/CHANGELOG.md` entry when tools change.

## Rules
- Every claim matches the game (`facts` in each spec). Easter egg inspirations never reach a post.
- No posting, no accounts, no sign-ins, no purchases, no downloaded music.
- Captions phone-readable and inside TikTok's safe area (clear of the right 120 px and bottom 320 px).
- Keep captures short (2 cores, other agents): `--max` 15-45; `flex` cuts absorb a slow capture.

## Report (under 10 lines)
Posts ready (paths, length), hooks waiting on the owner, posts blocked (a scene to build, an owner OK).
