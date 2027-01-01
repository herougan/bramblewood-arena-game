#!/usr/bin/env python3
"""ART34 (2027-01-01): map pictures for the redo maps above 40 and Maps 51 / 52, finished exactly as ART33's.
Prompts and picks: art34_prompts.json. A pick key map-<id>[_x] goes to art/tentative/map-<id>.png.
    python3 tools/art/art34_import_2027_01_01.py --src /home/claude/art34
"""
import argparse, json, os
import art33_import_2026_12_30 as a33

ap = argparse.ArgumentParser(); ap.add_argument('--src', required=True); a = ap.parse_args()
for key, v in json.load(open(os.path.join(a33.HERE, 'art34_prompts.json'))).items():
    if v.get('pick') and key.startswith('map-'):
        a33.PROMPTS[key] = v
        rel = a33.place(key, a.src)
        if '_' in key:  # a second try keeps the map's own file name
            new = rel.replace(key[key.index('_'):] + '.png', '.png'); os.replace(os.path.join(a33.ROOT, rel), os.path.join(a33.ROOT, new)); rel = new
        print(key, '->', rel)
