#!/usr/bin/env python3
"""VILLAGEART1 (2026-12-30, owner 17:42: the scene's colours do not go with the bars): the village kit's one 48-colour palette.
The first rows are the bars' own creams and browns (tokens in arena_template.html). Writes art/village/kit/palette.{json,png}."""
import json, os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RAMPS = {
  'cream (bars)':  '#fff6e4 #f5ecd6 #f2e9cf #e8dcb8 #dccf9e #c9b483',
  'brown (bars)':  '#c9985f #8e5418 #7d4a15 #4a3520 #2f2013 #15100a',
  'green':         '#cfe0bd #a8b565 #7f9446 #5f7a39 #3f5c3a #2c3f28',
  'sea':           '#cfe3dc #8fbcb0 #5f9a98 #3f7a82 #2f5b6b #24404f',
  'stone':         '#d8cdb8 #b3a68f #8f8371 #6b6156 #4d463f #332f2b',
  'roof and fire': '#f2c94c #e8a04a #d9713a #b84a2e #8f3326 #5c231f',
  'dusk':          '#f6d9a8 #eab58a',
  'moss':          '#c0b955 #999d4e #8b9249 #6e7439 #57653e #3e4e35', # 2026-12-30: from the wide plate's own take; they replace the purples and one blue
  'accent':        '#6fb3cc #82c25f #e17564 #ffffff',
}
cols = [c for r in RAMPS.values() for c in r.split()]
assert len(cols) == 48 and len(set(cols)) == 48
out = os.path.join(ROOT, 'art/village/kit'); os.makedirs(out, exist_ok=True)
json.dump({'colors': cols, 'ramps': {k: v.split() for k, v in RAMPS.items()}}, open(os.path.join(out, 'palette.json'), 'w'), indent=1)
im = Image.new('RGB', (6 * 16, 8 * 16))
for i, c in enumerate(cols):
    im.paste(c, (i % 6 * 16, i // 6 * 16, i % 6 * 16 + 16, i // 6 * 16 + 16))
im.save(os.path.join(out, 'palette.png'))
