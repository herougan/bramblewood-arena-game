#!/usr/bin/env python3
"""ART20 (2026-12-16): the conquest-map icons drawn without a tile behind them.
Owner 12-16 12:43: "The conquest map icons: can they be without background. So a anvil looks just like an anvil in the map."
- CUT: arena, daily, nest, raid, market: rembg (u2net) matte on the painted 256 px tile, alpha cleaned (hard edge, no specks, small holes
  filled), recentred, scaled to fill the 128 px pixel grid, then x2 to 256. Source tiles are kept in art/areas/tiles/.
- STAND-IN: dungeon, forge, gate, smith are whole scenes (a cave, a room, a gate in a hedge) with no free-standing object to cut; a
  Fluent emoji (already transparent, tools/emoji atlas) stands in until a painted object is generated (docs/art/art20-map-icons.md).
Run:  python3 tools/art/art20_areas_cut.py [--keep-tiles]      (needs: pip install rembg onnxruntime; model from github releases)
"""
import json, os, shutil, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
AREAS = os.path.join(ROOT, 'art', 'areas'); TILES = os.path.join(AREAS, 'tiles')
CUT = ['arena', 'daily', 'nest', 'raid', 'market']
STANDIN = {'dungeon': '26cf', 'forge': '1f528', 'gate': '1f6aa', 'smith': '2692'}

def clean(rgba):
    a = np.array(rgba); al = a[..., 3] >= 140
    lab, n = ndi.label(al)
    if n:
        sizes = ndi.sum(al, lab, range(1, n + 1)); keep = np.zeros(n + 1, bool)
        keep[1:] = sizes >= max(150, sizes.max() * 0.04); al = keep[lab]
    holes = ndi.binary_fill_holes(al) & ~al; hl, hn = ndi.label(holes)
    for i in range(1, hn + 1):
        m = hl == i
        if m.sum() < 60: al |= m
    a[..., 3] = np.where(al, 255, 0); a[~al, :3] = 0
    return Image.fromarray(a)

def fit(img, box=116):
    small = img.resize((128, 128), Image.NEAREST); bb = small.getchannel('A').getbbox(); c = small.crop(bb)
    s = min(box / c.width, box / c.height); c = c.resize((max(1, round(c.width * s)), max(1, round(c.height * s))), Image.NEAREST)
    out = Image.new('RGBA', (128, 128), (0, 0, 0, 0)); out.paste(c, ((128 - c.width) // 2, (128 - c.height) // 2 + 2))
    return out.resize((256, 256), Image.NEAREST)

def emoji(key):
    d = json.load(open(os.path.join(ROOT, 'tools/emoji/atlas/fluent.json'))); i = d['keys'].index(key)
    p, c = d['pitch'], d['cell']; at = Image.open(os.path.join(ROOT, 'tools/emoji/atlas/fluent.webp')).convert('RGBA')
    x, y = (i % d['cols']) * p + d['pad'], (i // d['cols']) * p + d['pad']
    cell = at.crop((x, y, x + c, y + c)).resize((200, 200), Image.LANCZOS)
    out = Image.new('RGBA', (256, 256), (0, 0, 0, 0)); out.paste(cell, (28, 28)); return out

def main():
    os.makedirs(TILES, exist_ok=True)
    from rembg import remove, new_session
    s = new_session('u2net')
    for n in CUT + list(STANDIN):
        t = os.path.join(TILES, n + '.png')
        if not os.path.exists(t): shutil.copy(os.path.join(AREAS, n + '.png'), t)
    for n in CUT:
        out = fit(clean(remove(Image.open(os.path.join(TILES, n + '.png')).convert('RGB'), session=s)))
        out.save(os.path.join(AREAS, n + '.png'), optimize=True); print('cut', n)
    for n, k in STANDIN.items():
        emoji(k).save(os.path.join(AREAS, n + '.png'), optimize=True); print('stand-in', n, k)
main()
