#!/usr/bin/env python3
"""2027-01-01 (package EXFX1): the strips of exfx_strip.js as one small sheet, before over after.   python3 tools/fx/exfx_sheet.py STRIPS_DIR OUT.webp WIDTH name name ... [--frames 1,2,4,5,7,9] [--w 120] [--q 62]"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
a = sys.argv[1:]; opt = lambda k, d: (a.pop(a.index(k) + 1), a.remove(k))[0] if k in a else d
fr = [int(x) for x in opt('--frames', '1,2,4,5,7,9').split(',')]; w = int(opt('--w', '120')); q = int(opt('--q', '62')); d, out, width, *names = a; rows = []
for n in names:
    for t in ('before', 'after'):
        f = Path(d) / f'{n}-{t}-{width}.webp'
        if not f.exists(): continue
        s = Image.open(f).convert('RGB'); c = s.width // 10; h = round((s.height - 14) * w / (c - 4)); r = Image.new('RGB', ((w + 3) * len(fr), h + 13), (24, 24, 28)); g = ImageDraw.Draw(r); g.text((3, 1), f'{n}, {t}', fill=(255, 220, 140))
        for i, k in enumerate(fr): r.paste(s.crop((k * c, 14, k * c + c - 4, s.height)).resize((w, h), Image.LANCZOS), (i * (w + 3), 13))
        rows.append(r)
cols = 2 if len(rows) > 4 else 1; per = -(-len(rows) // cols); per += per % 2 if cols == 2 else 0
S = Image.new('RGB', (rows[0].width * cols + 8 * (cols - 1), sum(r.height for r in rows[:per])), (60, 60, 66)); y = [0] * cols
for i, r in enumerate(rows): c = i // per; S.paste(r, (c * (r.width + 8), y[c])); y[c] += r.height
S.save(out, quality=q, method=6); print(out, S.size, Path(out).stat().st_size // 1024, 'KB')
