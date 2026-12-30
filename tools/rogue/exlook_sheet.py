#!/usr/bin/env python3
"""2026-12-30 (EXLOOK2): labelled contact sheets of exlook.js pictures.  exlook_sheet.py DIR OUT.png [--width 390] [--cols 8] [--scale .5] [--before DIR2 (pairs)]"""
import argparse, glob, os
from PIL import Image, ImageDraw, ImageFont
a = argparse.ArgumentParser(); a.add_argument('dir'); a.add_argument('out'); a.add_argument('--width', default='390'); a.add_argument('--cols', type=int, default=8); a.add_argument('--scale', type=float, default=.5); a.add_argument('--before'); a.add_argument('--only', default='')
o = a.parse_args(); names = lambda d: {os.path.basename(p): p for p in sorted(glob.glob(f'{d}/{o.width}-*.png'))} if d else {}
A, B = names(o.dir), names(o.before); keys = [k for k in sorted(set(A) | set(B)) if not o.only or any(x in k for x in o.only.split(','))]
font = ImageFont.load_default(16); cells = []
for k in keys:
    ims = [(t, Image.open(d[k]).convert('RGB') if k in d else None) for t, d in ((('before', B), ('now', A)) if o.before else (('', A),))]
    ref = next(i for _, i in ims if i); w, h = int(ref.width * o.scale), int(ref.height * o.scale); c = Image.new('RGB', (w * len(ims) + 4 * (len(ims) - 1), h + 26), (24, 24, 28)); d = ImageDraw.Draw(c)
    for i, (t, im) in enumerate(ims):
        if im: c.paste(im.resize((w, int(im.height * o.scale)), Image.LANCZOS), (i * (w + 4), 26))
        d.text((i * (w + 4) + 4, 4), (k[len(o.width) + 1:-4].replace('-', ' ') + (' · ' if t else '') + t) if i == 0 else t, fill=(255, 220, 140), font=font)
    cells.append(c)
W, H = max(c.width for c in cells) + 8, max(c.height for c in cells) + 8; rows = -(-len(cells) // o.cols)
s = Image.new('RGB', (W * o.cols, H * rows), (60, 60, 66)); [s.paste(c, (i % o.cols * W + 4, i // o.cols * H + 4)) for i, c in enumerate(cells)]; s.save(o.out); print(o.out, s.size, len(cells))
