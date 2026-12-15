#!/usr/bin/env python3
# 2026-12-15 (package RULES2): the road re-tune after the element extras (ELEM1-1 a: Coral Current Eel's Spark now arcs through the Tide's Wet
# units). Lever (a), a fight's field from its own map's pool: 15-4 Riptide Channel tide+thunderstorm -> awash+thunderstorm (no two fights in a
# row on one set: 15-3 tide, 15-5 awash+tide). 1000 games: seeds 7300 66.3 -> 78.8, fresh seeds 5100 67.6 -> 80.2 (target 77.1, band 69.1-85.1).
# Writes docs/design/field3-2026-12-01.json (the one source), then tools/field3_apply.py writes canonical/map-fields.json. Safe to run twice.
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'docs/design/field3-2026-12-01.json')
FIGHTS = {'15': {'10-4': ['awash', 'thunderstorm']}}


def main():
    d = json.load(open(SRC, encoding='utf-8'))
    for num, fights in FIGHTS.items():
        m = d[num]
        for key, ids in fights.items():
            assert key in m['fights'] and all(x in m['pool'] for x in ids), (num, key, ids)
            m['fights'][key] = ids
    d['_meta']['rules2'] = '2026-12-15 (RULES2): 15-4 Riptide Channel takes awash+thunderstorm from its map\'s pool (tools/rules2_road_2026_12_15.py).'
    open(SRC, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
    subprocess.check_call([sys.executable, os.path.join(ROOT, 'tools/field3_apply.py')])


if __name__ == '__main__':
    main()
