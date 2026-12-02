#!/usr/bin/env python3
"""ART21 (2026-12-03): import the redone Echo Matriarch (PixelLab Pro, 128x128, 2x2 sheet, variant B = top-right).

Owner 2026-12-03 00:57 "redo echo matriarch's art": the old art read demonic (glowing red eyes and rings).
The rejection is set first (so the workflow's rule holds), then ART2's set_art drops it with the new art.
    python3 tools/art/art21_import_2026_12_03.py --src <dir with echo-matriarch.png (the 128 px cell)>
"""
import argparse, base64, os, sys, json
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'art'))
import art2_import_2026_10_29 as a2  # noqa: E402
import art7_import_2026_11_03 as a7  # noqa: E402

PREFIX = 'Pokemon-style pixel art card illustration, clean dark outlines, rich readable palette, one bright accent, '
SUFFIX = ', a full scenic background filling the whole frame, no text'
REASON = 'owner 12-03 00:57 redo; old art read demonic (glowing red eyes/rings) on a natural Map 0-40 card'
PICKS = {'echo-matriarch': ('B',
    'natural animal anatomy, not anthropomorphic, no hands, anatomically correct greater horseshoe bat: furry body, two wings of thin brown membrane stretched over long finger bones, two small hind legs gripping the rock, big folded ears, dark round eyes, a large imposing colony matriarch with thick warm brown-grey fur, wings half spread, mouth open in a shriek, pale curved echolocation sound waves rippling from her mouth, a cave interior with her colony of bats hanging from the ceiling behind her')}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--src', required=True); a = ap.parse_args()
    cards = os.path.join(ROOT, 'canonical', 'cards.json'); text = open(cards, encoding='utf-8').read()
    for cid, (v, p) in PICKS.items():
        s, e = a2._block(text, cid)  # mark rejected with the reason, then the import clears it
        if '"artReview"' not in text[s:e]:
            text = text[:s] + text[s:e].replace('\n    "id": "%s",' % cid, '\n    "id": "%s",\n    "artReview": %s,' % (cid, json.dumps({'status': 'rejected', 'reason': REASON})), 1) + text[e:]
        assert a2.may_replace(text, cid)
        img = a7.finish(Image.open(os.path.join(a.src, cid + '.png')).convert('RGB'))
        path = os.path.join(ROOT, 'art', 'cards', cid + '.png'); img.save(path, optimize=True)
        open(os.path.join(ROOT, 'art', 'cards', cid + '.prompt.txt'), 'w').write(
            '# ART21 2026-12-03, PixelLab Create image (Pro, 128x128, 2x2), variant %s picked (4 runs); description sent:\n%s%s%s\n# rejection set then cleared: %s\n' % (v, PREFIX, p, SUFFIX, REASON))
        uri = 'data:image/png;base64,' + base64.b64encode(open(path, 'rb').read()).decode('ascii')
        text = a2.set_art(text, cid, uri); print('art:', cid, img.size)
    open(cards, 'w', encoding='utf-8').write(text)

if __name__ == '__main__':
    main()
