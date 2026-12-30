---
name: pixellab-pull
description: Use whenever pictures made on PixelLab (pixellab.ai Creator gallery) must come into Bramblewood Arena, instead of any download button. Reads the gallery's pictures straight from the page, so the owner never sees a Save window, no secret key or connector is needed, and nothing lands in his Downloads.
---

# PixelLab pictures without a Save click

Owner 2026-12-30 15:23: "please use a different way to download without using me to click 'save' ... DO NOT ASK ME TO CLICK SAVE AS IM BUSY."

**Never:** press a Download button, make a download link, ask him to save or allow downloads, open the Account page (it shows a secret key), or read, use or print a key.

## Why it works
The Creator gallery keeps each picture inside the page as `data:image/png;base64,...` at full size. A page read returns them as text. A read that long is not shown in the chat: it is saved to a file, and `tools/art/pull_page.py` turns that file back into the exact PNGs.

## Steps
1. Open `https://www.pixellab.ai/create` in the built-in browser and wait for the gallery (newest first; scroll it for older pictures, only those on the page can be read).
2. Read the page with `javascript_tool` (built-in: `mcp__remote-devices__Claude_Browser__javascript_tool`; the same code works on the page in Chrome):
```js
JSON.stringify({pics:[...document.images].filter(i=>i.src.startsWith('data:image')&&i.naturalWidth>0).map(i=>({alt:i.alt||'',w:i.naturalWidth,h:i.naturalHeight,src:i.src})),pad:'.'.repeat(300000)})
```
   `pad` keeps the answer above the size limit, so even one small picture goes to a file and never fills the chat. Never return a picture without it.
3. The tool answers "result exceeds maximum allowed tokens. Output has been saved to <file>". That is the success case. Do not read the file; run:
```bash
python3 -I tools/art/pull_page.py "<file>" --out art/staging/<pkg>/raw [--match "words from the prompt"]
```
   It checks each picture opens at its stated size, skips ones already there and keeps prompt and size in `index.json`.
4. Make one contact sheet and look at that, not at single pictures. Then crop, finish and run the QA gate of the matching art skill (art-battlefield, art-scene, art-map, art-card, art-icon).

## If it stops working
- No `data:` pictures: look at `document.images[0].src.split(':')[0]`. For `blob:` or an address on the same site, draw the picture on a canvas and return `canvas.toDataURL('image/png')` in the same shape.
- "Tainted canvas" or an empty list twice: tell the coordinator; still no download.
- The app or browser is offline: carry on with prompts and finishing work, say so in the report.

Checked 2026-12-30: 8 of 8 gallery pictures (344x192, 256x256, 256x116) came over whole in one read, about 630,000 characters.
PixelLab's own Claude connector is not needed for this: it is set up with the account's secret key, which only the owner may handle.
