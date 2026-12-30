#!/usr/bin/env python3
"""VILLAGE1 mock-up (2026-12-30): what index.html needs beside the kit (art/village/kit).
   python3 docs/design/village1-mock/prep.py   -> kit.js (kit.json and layouts.json in one script, so the page also opens from a folder) and art/
Run it after changing layouts.json. Night is a colour change made here once, so the page needs no filter."""
import importlib.util, json, os, re, shutil
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../..')); KIT = os.path.join(ROOT, 'art/village/kit'); OUT = os.path.join(HERE, 'art')
sp = importlib.util.spec_from_file_location('vc', os.path.join(ROOT, 'tools/art/village_compose.py')); vc = importlib.util.module_from_spec(sp); sp.loader.exec_module(vc)
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT + '/night')
used = {'plot', 'plot-b', 'campfire-2', 'bird-1', 'bird-2', 'signpost', 'gate'} | {e[0] for L in (vc.LAY['wide'], vc.LAY['tall']) for k, v in L.items() if k.startswith('map ') for e in v} | {f'{p}-{n}' for p in vc.NAMES if p not in vc.ONE for n in (1, 2)}
def night(im, name): a = np.asarray(im.convert('RGBA')).astype(float).copy(); a[..., :3] = a[..., :3] * [.34, .42, .56] + [10, 14, 30]; Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(f'{OUT}/night/{name}.png', optimize=True)
pieces = {}
for n in sorted(used):
    im, foot, g = vc.art(n); pieces[n] = [im.width, im.height, *foot, vc.BOOK.get(n, {}).get('map') or 0, g]; night(im, n)
    if n == 'statue': im.save(OUT + '/statue.png', optimize=True)
for g in ('ground-wide', 'ground-tall'): night(Image.open(f'{KIT}/{g}.png'), g)
plank = Image.new('RGB', (48, 14), '#4a3520'); d = ImageDraw.Draw(plank); d.line([(0, 0), (47, 0)], fill='#5f4429'); d.line([(0, 13), (47, 13)], fill='#2f2013'); [d.line([(x, y), (x + w, y)], fill='#422e1b') for x, y, w in ((2, 4, 9), (20, 3, 12), (36, 6, 8), (8, 9, 11), (28, 10, 7))]; plank.save(OUT + '/plank.png')
small = lambda src, dst: Image.open(f'{ROOT}/art/{src}.png').convert('RGBA').resize((112, 112), Image.LANCZOS).save(f'{OUT}/{dst}.webp', quality=85)
for dst, src in dict(p0='earthworm', p3='jay-pilferer', p9='cave-cricket', p12='badger-lumberjack', p25='reef-manta-glider', p31='badger-trench-digger').items(): small('cards/' + src, dst)
small('portraits/traveller', 'traveller')
size = {g: Image.open(f'{KIT}/ground-{g}.png').size for g in ('wide', 'tall')}
open(HERE + '/kit.js', 'w').write('// made by prep.py from art/village/kit/kit.json and layouts.json: change those, then run it. pieces: [width, height, foot x, foot y, from map, group]; spans: the outline of each piece, row by row [left, right]\nwindow.KIT = ' + json.dumps({'spans': {n: [s or 0 for s in vc.spans(n)] for n in pieces}, 'pieces': pieces, 'size': size, 'lay': {k: vc.LAY[k] for k in size}}, separators=(',', ':')) + ';\n')
print(len(pieces), 'pieces')
