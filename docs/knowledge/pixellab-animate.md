# PixelLab's Animate tool (looked at and used 2027-01-01, ART36)

Left rail, "Animate" (`https://www.pixellab.ai/create?creatorCategory=animate`). All of this is read off the page; no outside source.

| Tool | Takes | Gives | Price |
|---|---|---|---|
| **Create animated object (PRO)** `?tool=create_animated_pro` | a description, then an action sentence. No first frame | 32x32, 48x48, 64x64: **16 frames** (4x4 sheet, 256x256 at 64). 96x64, 64x96, 128x128: **4 frames** (2x2) | 10 generations a press |
| Animate with text, V3 (marked recommended) `?tool=animate_with_text` | a first frame (upload, PNG/JPG/GIF to 10 MB) and an action | 4, 8 or 16 frames | not shown until a frame is uploaded; not tried |
| Animate with text, PixMiniMax (beta) | same | up to 40 frames | not tried |
| Interpolate frames | first and last frame | the frames between | not tried |

Options on Create animated object: Remove background (on = clear PNG), colour palette (beta), max colours, custom size (beta). A press takes about a minute.

## What worked
- One press each for splash, hammer on anvil, falling star, chest, pack shimmer: all usable first time.
- Write the still like a painted symbol (outline, shading, light from the upper left), end with "plain flat white background" and tick Remove background.
- The action as a short order of events: "rises into a crown, drops fly out, then falls back into a flat ripple".
- Take 16 frames at 64 px and pick 8-10; the last frames often hold still (hammer 11-15).

## Limits and what to watch
- Higher than 64 px gives only 4 frames here. For a bigger smooth one, try Animate with text with a 128 px first frame.
- The hammer's handle changes length between frames (4 has a broken handle): leave such frames out.
- `python3 tools/art/art36_frames.py <sheet> <dir> <name> --pick ...` cuts frames, a strip and a GIF. Pull the sheet with the `pixellab-pull` skill (a 256x256 sheet is about 100-200 KB of text, saved to a file).
