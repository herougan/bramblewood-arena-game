#!/usr/bin/env python3
"""ZONEFX: sheet.js's pictures as one contact sheet.  python3 docs/design/zonefx/sheet.py OUT.webp DIR [--w 118]"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
G = [('Good: a round plot, a cream rim', ['healing', 'cleansing', 'armoured', 'sharpening', 'power', 'mist']), ('Bad: torn edge, a black rim', ['fragile', 'weak', 'spikes', 'acidSlime', 'web', 'powder', 'putrid', 'bounty', 'curse']), ('Neither: a broken line', ['sun', 'shade', 'puddle', 'teleport'])]
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; f, g = ImageFont.truetype(F, 12), ImageFont.truetype(F, 15); out, d = sys.argv[1:3]; w = int(sys.argv[sys.argv.index("--w") + 1]) if "--w" in sys.argv else 118
im = Image.open(f'{d}/healing-unit.png'); h = round(im.height*w/im.width); cw = w*2 + 14; cols = 6; rows = [(t, ks[i:i + cols], i == 0) for t, ks in G for i in range(0, len(ks), cols)]
S = Image.new('RGB', (cols*cw + 8, sum(h + 24 + (26 if a else 0) for _, _, a in rows) + 6), (24, 24, 28)); D = ImageDraw.Draw(S); y = 4
for t, ks, a in rows:
    if a: D.text((8, y + 3), t, fill=(240, 220, 130), font=g); y += 26
    for i, k in enumerate(ks):
        x = 8 + i*cw; D.text((x, y), k, fill=(230, 230, 230), font=f)
        for j, n in enumerate(('slot', 'unit')): S.paste(Image.open(f'{d}/{k}-{n}.png').convert('RGB').resize((w, h), Image.LANCZOS), (x + j*(w + 2), y + 17))
    y += h + 24
S.save(out, quality=88, method=6); print(out, S.size, os.path.getsize(out)//1024, 'KB')
