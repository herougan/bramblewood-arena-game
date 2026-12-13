#!/usr/bin/env python3
# 2026-12-13 (MAPS3): canonical/map-skills.json for Maps 0-40 from the owner's table (docs/design/skmap2-owner-table-2026-12-13.tsv): featured skills, special / lord skills as
# reference (ridesAlong), placeholders. The 13 maps that moved after Map 40 keep their rows with the new number. Run from the repo root after tools/maps3_2026_12_13.js.
import json, re, collections
OD = collections.OrderedDict
NUM = json.load(open('/tmp/maps3_newnum.json')); BYN = {v: k for k, v in NUM.items()}
d = json.load(open('canonical/map-skills.json'), object_pairs_hook=OD); maps = d['maps']
def split(s):  # commas outside brackets
    out, cur, dep = [], '', 0
    for ch in s:
        dep += (ch == '(') - (ch == ')')
        if ch == ',' and not dep: out.append(cur.strip()); cur = ''
        else: cur += ch
    return [x for x in out + [cur.strip()] if x]
PH = {22: [], 30: [('Fossil', 'starts')], 35: [('Evolution', 'starts'), ('Hatchling', ''), ('Baby', '')], 36: [('Scrap', 'scrap starts')], 40: [('Regenerable', 'placeholder: from Map 40 on')]}
FEAT = {30: ['Scavenger', 'Corrode'], 35: ['Tiny', 'Blind'], 36: ['Salvager', 'Dynamite', 'Poison Blast', 'Acid'], 40: ['Huge', 'Fire Blast', 'Refinement'], 14: ['Wave', 'Ink', 'Stun'], 13: ['Electric Bolt', 'Pierce', 'Cleave', 'Sweep']}
new = OD()
for l in open('docs/design/skmap2-owner-table-2026-12-13.tsv', encoding='utf-8').read().split('\n'):
    c = l.split('\t')
    if len(c) < 3 or not c[0].isdigit(): continue
    n = int(c[0]); ride = c[3].strip() if len(c) > 3 else ''
    feat = FEAT.get(n) or [re.sub(r'\s*\(.*\)$', '', s).strip() for s in split(c[2])]
    note = re.findall(r'\(([^)]*)\)', c[2]) if n == 14 else []
    new[BYN[n]] = OD([('number', n), ('name', c[1].strip()), ('ownerPicks', feat), ('added', []), ('featured', feat),
        ('ridesAlong', '; '.join(x for x in [ride] + note if x)), ('placeholders', [OD([('name', a), ('note', b)]) for a, b in PH.get(n, [])]),
        ('why', 'the owner\'s Maps 0-40 table (SKMAP2, 12-13)'), ('thematicAdditions', [])])
for k, v in maps.items():
    if k not in new: v['number'] = NUM[k]; new[k] = v
d['maps'] = OD(sorted(new.items(), key=lambda kv: kv[1]['number']))
d['_about'] = ("Skills featured per map on Maps 0-40, from the owner's table (2026-12-13, package MAPS3, docs/design/skmap2-owner-table-2026-12-13.tsv): featured = the owner's skills; ridesAlong = his special / lord skills "
  "(reference only, boss-card ideas for later); placeholders = names with no engine rule yet. A featured skill should have at least 2 carriers in that map's list and appear in a skirmish deck there; before its map a keyword skill is a light (<= 2 cards a map), "
  "anything else not before it. Keyed by map id; 'number' is the position in the game's order. Maps 43 and up moved after Map 40 and keep their earlier rows. Tools and the next card package read this file; MAP_FOCUS_SKILLS in arena_app.js is derived from it by tools/mapfocus_from_skills_2026_12_13.js.")
open('canonical/map-skills.json', 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
print(len(new), [k for k in new][:3])
