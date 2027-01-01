#!/usr/bin/env python3
"""ART35 (2027-01-01): the pictures the Map 22-38 discoveries lacked (MAPS2238-ART). Nothing adds a file (the itch.io pack is full):
each one replaces a sprite in art/wayside. The beetle, the lizard, the ermine and the stone are composed from the old sprite plus the PixelLab sheets.

python3 tools/art/art35_curios_2027_01_01.py --src /home/claude/art35 --old <dir with the sprites before ART35>
"""
import argparse, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); OUT = os.path.join(ROOT, 'art', 'wayside')
ap = argparse.ArgumentParser(); ap.add_argument('--src', required=True); ap.add_argument('--old', required=True); A = ap.parse_args()

def cell(name, col, row):  # one 128 px picture of a 2x2 sheet, loose pixels dropped, trimmed
    a = np.array(Image.open(f'{A.src}/curio-{name}.png').convert('RGBA').crop((col*128, row*128, col*128+128, row*128+128)))
    lab, n = ndi.label(a[..., 3] > 127, np.ones((3, 3))); size = ndi.sum(a[..., 3] > 127, lab, range(1, n+1))
    a[~np.isin(lab, [i+1 for i, s in enumerate(size) if s >= .004*size.max()])] = 0
    o = Image.fromarray(a); return o.crop(o.getbbox())
def old(k): return Image.open(f'{A.old}/{k}.png').convert('RGBA')
def save(k, o):
    o = o.crop(o.getbbox()); o.quantize(200, method=Image.Quantize.FASTOCTREE).save(f'{OUT}/{k}.png', optimize=True); print(k, o.size)
def blank(w, h): return Image.new('RGBA', (w, h))

save('garden-tiger-moth', cell('moth', 0, 0))       # the moth in its web
save('electric-ray', cell('purse', 0, 0))           # the ray on the purse (the 'got' line clips the purse away)

c = cell('pots', 1, 0); q = np.array(c)            # the three pots only: the saturated clay and paint left of the lizard, with their dark outline
clay = (np.ptp(q[..., :3].astype(int), 2) > 85) & (q[..., 3] > 127) & (np.mgrid[:q.shape[0], :q.shape[1]][1] < q.shape[1]*.6)
lab, n = ndi.label(clay, np.ones((3, 3))); size = ndi.sum(clay, lab, range(1, n+1))
m = ndi.binary_fill_holes(ndi.binary_closing(np.isin(lab, [i+1 for i, v in enumerate(size) if v > 60]), np.ones((3, 3))))
q[~(m | (ndi.binary_dilation(m, iterations=2) & (q[..., :3].astype(int).sum(2) < 260)))] = 0
pots = Image.fromarray(q); pots = pots.crop(pots.getbbox())
pots = pots.resize((pots.width*3//2, pots.height*3//2), Image.NEAREST)
for k in ('horned-lizard', 'lizard-red', 'lizard-yellow', 'lizard-blue'):  # the same canvas for all four, so the lizard does not jump
    l = old(k); W = l.width + pots.width - 24; o = blank(W, l.height+6); o.alpha_composite(l, (0, 0)); o.alpha_composite(pots, (W-pots.width, o.height-pots.height)); save(k, o)

b = old('carrion-beetle').resize((212, 110), Image.NEAREST)  # sunk to its knees: a pool in front of its lower legs
pool = blank(260, 140); d = ImageDraw.Draw(pool)
d.ellipse((2, 74, 257, 138), fill=(22, 17, 18, 255), outline=(8, 6, 6, 255), width=3); d.arc((16, 84, 243, 132), 20, 160, fill=(96, 76, 72, 255), width=3)
o = pool.copy(); top = b.crop((0, 0, 212, 88)); o.alpha_composite(top, (24, 20))
d = ImageDraw.Draw(o); d.ellipse((34, 98, 226, 118), fill=(22, 17, 18, 255)); d.arc((34, 96, 226, 118), 0, 180, fill=(112, 92, 86, 255), width=3); d.arc((56, 96, 204, 126), 30, 150, fill=(66, 52, 52, 255), width=2)
for x, y, r in ((30, 104, 5), (232, 108, 7), (60, 126, 4)): d.ellipse((x-r, y-r, x+r, y+r), fill=(36, 28, 30, 255), outline=(112, 92, 86, 255), width=2)
save('carrion-beetle', o)

t = cell('beavers', 0, 0); q = np.array(t); yy, xx = np.mgrid[:q.shape[0], :q.shape[1]]
grey = (np.ptp(q[..., :3].astype(int), 2) < 30) & (q[..., 3] > 127)
lab, n = ndi.label(grey, np.ones((3, 3)))
for i in range(1, n+1):  # the pile of stones (they are out of stones) ...
    ys, xs = np.nonzero(lab == i)
    if len(ys) > 40 and ys.mean() > q.shape[0]*.7 and xs.mean() > q.shape[1]*.7:
        q[ndi.binary_dilation(lab == i, np.ones((3, 3)), 2) & ((q[..., :3].astype(int).sum(2) < 150) | grey)] = 0
# ... and the stone in the cup (drawn as the scene's prop, gone once it has flown): the cup is left empty
full = np.array(Image.open(f'{A.src}/curio-beavers.png').convert('RGBA').crop((0, 0, 128, 128)))
x0, y0 = full[..., 3].nonzero()[1].min(), full[..., 3].nonzero()[0].min()  # cell() trimmed the picture by this much
gy, gx = np.mgrid[:128, :128]; ball = ((gx-27.8)/6.6)**2 + ((gy-16.2)/6.4)**2 <= 1
part = ball[y0:y0+q.shape[0], x0:x0+q.shape[1]]; yy2 = yy + y0
q[part & (yy2 < 15)] = 0; q[part & (yy2 >= 15)] = (84, 52, 34, 255); q[part & (yy2 == 15)] = (34, 22, 16, 255)
lab, n = ndi.label(q[..., 3] > 127, np.ones((3, 3))); size = ndi.sum(q[..., 3] > 127, lab, range(1, n+1)); q[np.isin(lab, [i+1 for i, v in enumerate(size) if v < 6])] = 0
save('trebuchet-crew', Image.fromarray(q).resize((t.width*2, t.height*2), Image.NEAREST))

e = old('snow-ermine'); s = cell('stone', 1, 0); q = np.array(s)   # the flat stone: the grey body of the cell, no ermine, no ice
g = (np.ptp(q[..., :3].astype(int), 2) < 32) & (q[..., :3].mean(2) > 55) & (q[..., :3].mean(2) < 190) & (q[..., 3] > 127)
lab, n = ndi.label(g); size = ndi.sum(g, lab, range(1, n+1)); m = ndi.binary_fill_holes(lab == int(np.argmax(size))+1)
m2 = ndi.binary_dilation(m, iterations=2) & (q[..., 3] > 127) & (q[..., :3].astype(int).sum(2) < 200)
q[~(m | m2)] = 0; s = Image.fromarray(q); s = s.crop(s.getbbox()); s = s.resize((110, round(s.height*110/s.width)), Image.NEAREST)
o = blank(e.width+62, e.height+14); o.alpha_composite(e, (62, 0)); o.alpha_composite(s, (0, o.height-s.height)); save('snow-ermine', o)
