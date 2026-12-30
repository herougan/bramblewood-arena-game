#!/usr/bin/env python3
"""VILLAGEART1 (2026-12-30): put a village layout together from the kit. A layout is a ground plate and a list of
[piece, foot x, foot y] on its pixel grid (art/village/kit/layouts.json). Layer 1 lies flat, 2 is sorted by its foot,
3 flies above; standing pieces get a short shadow to the lower right (light from the upper left).
  python3 tools/art/village_compose.py <layout name> out.png [--scale 4]"""
import argparse, json, os, sys
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from village_quant import near
KIT = os.path.join(HERE, '..', '..', 'art', 'village', 'kit')
NO_SHADOW = {'boat', 'bird', 'port', 'bunting', 'plot', 'bridge'}

def compose(name):
    kit = json.load(open(os.path.join(KIT, 'kit.json'))); lay = json.load(open(os.path.join(KIT, 'layouts.json')))[name]
    im = Image.open(os.path.join(KIT, lay['ground'])).convert('RGBA'); px = im.load()
    order = sorted(lay['pieces'], key=lambda p: (kit[p[0]]['layer'], p[2]))
    for piece, x, y in order:
        k = kit[piece]; art = Image.open(os.path.join(KIT, piece + '.png')).convert('RGBA')
        if k['layer'] == 2 and k['group'] not in NO_SHADOW:
            rx = max(3, k['w'] * 0.36); ry = max(2, rx * 0.32); cx, cy = x + rx * 0.3, y - ry * 0.7
            m = Image.new('L', im.size, 0); ImageDraw.Draw(m).ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=255); md = m.load()
            for j in range(max(0, int(cy - ry)), min(im.height, int(cy + ry) + 2)):
                for i in range(max(0, int(cx - rx)), min(im.width, int(cx + rx) + 2)):
                    if md[i, j]: px[i, j] = (*near(tuple(int(v * 0.72) for v in px[i, j][:3])), 255)
        im.alpha_composite(art, (x - k['foot'][0], y - k['foot'][1])) if 0 <= x - k['foot'][0] and 0 <= y - k['foot'][1] else im.paste(art, (x - k['foot'][0], y - k['foot'][1]), art)
        px = im.load()
    return im.convert('RGB')

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('layout'); ap.add_argument('out'); ap.add_argument('--scale', type=int, default=4); a = ap.parse_args()
    im = compose(a.layout); im.resize((im.width * a.scale, im.height * a.scale), Image.NEAREST).save(a.out)
