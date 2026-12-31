#!/usr/bin/env python3
"""VILLAGE2 (2026-12-31): the village's art and layout as the game loads them.
  python3 tools/art/village_pack.py           art/village/kit/*.png -> art/village/{day,night}.webp (every used piece on one sheet) and ground-{wide,tall}[-night].webp,
                                              sizes, outlines and layout -> vlKit() in bramblewood-village.js
  python3 tools/art/village_pack.py --check   exit 1 when bramblewood-village.js or a picture is not what the kit gives today
Run it after changing layouts.json, kit.json or a piece; then build. Night is a colour change made here once, so the page needs no filter."""
import hashlib, importlib.util, io, json, os, re, sys
import numpy as np
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); KIT = os.path.join(ROOT, 'art/village/kit'); OUT = os.path.join(ROOT, 'art/village'); JS = os.path.join(ROOT, 'bramblewood-village.js')
sp = importlib.util.spec_from_file_location('vc', os.path.join(ROOT, 'tools/art/village_compose.py')); vc = importlib.util.module_from_spec(sp); sp.loader.exec_module(vc)
SHAPES, GAP, WIDE = ('wide', 'tall'), 2, 340

used = {'plot', 'plot-b', 'campfire-2', 'bird-1', 'bird-2', 'signpost', 'gate'} | {f'{p}-{n}' for p in vc.NAMES if p not in vc.ONE for n in (1, 2)}
used |= {e[0] for s in SHAPES for k, v in vc.LAY[s].items() if k.startswith('map ') for e in v}
art = lambda n: vc.art('plinth-small' if n == 'statue' else n)  # the page draws the favourite card on the plinth itself
night = lambda im: Image.fromarray(np.dstack([np.clip(np.asarray(im)[..., :3] * [.34, .42, .56] + [10, 14, 30], 0, 255), np.asarray(im)[..., 3:]]).astype('uint8'), im.mode)
def webp(im): b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=6); return b.getvalue()

names = sorted(used, key=lambda n: (-art(n)[0].height, n)); at, x, y, row = {}, 0, 0, 0
for n in names:  # shelves, the tallest first; a gap of 2 so no piece shows its neighbour's edge at a broken scale
    w, h = art(n)[0].size
    if x + w > WIDE: x, y, row = 0, y + row + GAP, 0
    at[n] = (x, y); x += w + GAP; row = max(row, h)
sheet = Image.new('RGBA', (WIDE, y + row))
for n in names: sheet.paste(art(n)[0], at[n])
files = {'day': webp(sheet), 'night': webp(night(sheet))}
for s in SHAPES: g = Image.open(f'{KIT}/ground-{s}.png').convert('RGB'); files[f'ground-{s}'] = webp(g); files[f'ground-{s}-night'] = webp(night(g.convert('RGBA')).convert('RGB'))

lay = {s: {k: v for k, v in vc.LAY[s].items() if k != 'ground'} | {'size': Image.open(f'{KIT}/ground-{s}.png').size} for s in SHAPES}
kit = {'files': {f: f'art/village/{f}.webp?v={hashlib.sha256(b).hexdigest()[:8]}' for f, b in files.items()}, 'sheet': sheet.size,  # whole names: tools/build/release.py packs what the code names
      
       'pieces': {n: [*art(n)[0].size, *art(n)[1], *at[n], art(n)[2]] for n in sorted(used)},
       'spans': {n: [v for r in vc.spans('plinth-small' if n == 'statue' else n) for v in (r or [0, 0])] for n in sorted(used)}, 'lay': lay}
line = 'function vlKit(){ return vlKit.k || (vlKit.k = /*VL-KIT*/' + json.dumps(kit, separators=(',', ':')) + '/*VL-KIT-END*/); }'
src = open(JS, encoding='utf-8').read(); new = re.sub(r'function vlKit\(\)\{.*', lambda m: line, src)
if '--check' in sys.argv:
    bad = [f for f, b in files.items() if not os.path.exists(f'{OUT}/{f}.webp') or open(f'{OUT}/{f}.webp', 'rb').read() != b] + ([] if new == src and line in src else ['bramblewood-village.js'])
    print('village pack:', 'out of date: ' + ', '.join(bad) if bad else 'up to date'); sys.exit(1 if bad else 0)
for f, b in files.items(): open(f'{OUT}/{f}.webp', 'wb').write(b); print(f'{f}.webp', len(b))
open(JS, 'w', encoding='utf-8').write(new); print(len(names), 'pieces on', sheet.size, '| data', len(line), 'bytes')
