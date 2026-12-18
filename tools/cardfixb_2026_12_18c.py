#!/usr/bin/env python3
# 2026-12-18 (package CARDFIXB, second road measure): Cottonmouth Matriarch, Arctic Fox Raider and Talon Archer go back to the batch's version
# (their trimmed forms moved Gatorback's 6-5 / 6-6 by +20, 37-2 and 11-5 / 11-7 out of band); they stay three-skill thematic exceptions
# (tests/bf5 THEMATIC, decision CARDFIXB-1). usage: python3 tools/cardfixb_2026_12_18c.py <batch-ref>
import json, subprocess, sys
ref = sys.argv[1]; p = 'canonical/cards.json'
old = {c['id']: c for c in json.loads(subprocess.check_output(['git', 'show', ref + ':canonical/cards.json']))}
d = json.load(open(p))
for i, c in enumerate(d):
    if c['id'] in ('cottonmouth-matriarch', 'arctic-fox-raider', 'talon-archer'): d[i] = old[c['id']]
open(p, 'w').write(json.dumps(d, indent=2, ensure_ascii=True) + '\n')
