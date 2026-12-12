#!/usr/bin/env python3
# 2026-12-12 (MAPS2): canonical/map-skills.json from docs/design/skmap-2026-12-12.md (SKMAP1's table): map id -> the skills it features, what rides along, placeholders.
import json, re, collections
NUM = json.load(open('/tmp/newnum.json')); BYN = {v: k for k, v in NUM.items()}
rows = [l for l in open('docs/design/skmap-2026-12-12.md', encoding='utf-8').read().split('\n') if re.match(r'^\d+ \| ', l)]
def skills(s): return [re.sub(r'\*|\(new\)|\s+$', '', x).strip() for x in s.split(',') if x.strip()]
out = collections.OrderedDict()
for l in rows:
    c = [x.strip() for x in l.split('|')]; n = int(c[0]); c += [''] * (6 - len(c))
    ride = c[4]; ph = []
    for m in re.finditer(r'([A-Z]{4,}) ?(\(placeholders?\)|\(placeholder\))?(?:: ?([^;]*))?', ride):
        if m.group(2): ph.append({'name': m.group(1).title(), 'note': (m.group(3) or '').strip()})
    out[BYN[n]] = collections.OrderedDict([('number', n), ('name', c[1]), ('ownerPicks', skills(c[2])), ('added', skills(c[3])),
        ('featured', skills(c[2]) + skills(c[3])), ('ridesAlong', ride), ('placeholders', ph), ('why', c[5]),
        ('thematicAdditions', [re.sub(r'\*|\(new\)', '', x).strip() for x in c[2:4] for x in x.split(',') if '*' in x or '(new)' in x])])
d = collections.OrderedDict([('_about', "Skills featured per map on Maps 0-40 (2026-12-12, package MAPS2, from docs/design/skmap-2026-12-12.md, owner 12-12 01:56 list and picks): ownerPicks kept, added by Claude, featured = both. A featured skill has at least 2 carriers in that map's list and appears in at least one of its skirmish decks; before its map a keyword skill is a light (<= 2 cards a map), anything else not before it. Keyed by map id; 'number' is the position in the game's Maps 0-40 order at the date above. Tools and the next card package read this file; MAP_FOCUS_SKILLS in arena_app.js is the older in-game table and is NOT yet re-derived from it."), ('maps', out)])
open('canonical/map-skills.json', 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
print(len(out), [ (k, v['placeholders']) for k, v in out.items() if v['placeholders']])
