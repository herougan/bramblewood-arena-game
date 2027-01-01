#!/usr/bin/env python3
"""ART35 (2027-01-01): a painted ground for the slot zones on the road where it beat the flat one side by side: Wellspring, Palisade, Undermine. Haze,
Caltrops and Burrow keep theirs (the painting washed out their colour or their picture); Disarm has no tile. Writes the ZN_TEX block in bramblewood-fx-v.js: 26 x 41 cells, 8 colours and one digit a cell, so no file is added (the itch.io pack is full).
The rim, the sign and the foot row stay as code draws them.

python3 tools/art/art35_zones_2027_01_01.py --src /home/claude/art35/zones.png
"""
import argparse, json, os, re
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); JS = os.path.join(ROOT, 'bramblewood-fx-v.js')
ap = argparse.ArgumentParser(); ap.add_argument('--src', required=True); a = ap.parse_args()
S = Image.open(a.src).convert('RGB'); out = []
# kind: (column, row, the part of the 64 px tile kept across)
for k, (c, r, w) in {'healing': (0, 0, 41), 'armoured': (1, 0, 64), 'fragile': (3, 0, 41)}.items():
    x = c*64 + (64-w)//2
    t = S.crop((x, r*64, x+w, r*64+64)).resize((26, 41), Image.LANCZOS).quantize(8, dither=Image.Dither.NONE)
    p = t.getpalette()[:24]
    out.append("  %s: [%s, '%s']," % (k, json.dumps(['#%02x%02x%02x' % tuple(p[i:i+3]) for i in range(0, len(p), 3)]).replace('"', "'"), ''.join(map(str, t.tobytes()))))
block = '// ART35 textures (tools/art/art35_zones_2027_01_01.py writes these)\nconst ZN_TEX = {\n' + '\n'.join(out) + '\n};\n// ART35 end\n'
s = open(JS).read()
s = re.sub(r'// ART35 textures.*?// ART35 end\n', lambda m: block, s, flags=re.S) if '// ART35 textures' in s else s.replace('const znMix = ', block + 'const znMix = ', 1)
open(JS, 'w').write(s); print(len(block), 'bytes')
