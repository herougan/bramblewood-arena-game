#!/usr/bin/env python3
"""ART36: art/fx/anim36.png, the one sheet of PixelLab animations: 64 px cells, 10 a row; rows hammer (8), star (10), splash (10)."""
import os
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
S = Image.new('RGBA', (640, 192))
for row, n in enumerate(('hammer', 'star', 'splash')):
    t = Image.open(f'{ROOT}/docs/art/art36/{n}/{n}-strip.png').convert('RGBA'); S.paste(t, (0, row*64))
S.save(f'{ROOT}/art/fx/anim36.png', optimize=True)
print(os.path.getsize(f'{ROOT}/art/fx/anim36.png'), 'bytes')
