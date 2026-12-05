#!/usr/bin/env python3
"""2026-12-05 (MAPORDER3, owner 12-05 12:06): move the Maps 0-20 premieres with their maps in docs/design/skdist2-2026-12-03.json (maps0to20) and the
road-0-40 table (the hub's Design-tab skill list reads both). Premieres come from tools/skdist2_premieres.py (the hub's own computation) on today's lists;
label / side / runCarriers / light stay as the record had them. Prints the skills that moved and any new one. Run: python3 tools/maporder3_skdist_2026_12_05.py"""
import json, os, re, sys, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import skdist2_premieres as SP
P = SP.premieres()
JF = os.path.join(ROOT, 'docs/design/skdist2-2026-12-03.json'); RF = os.path.join(ROOT, 'docs/design/road-0-40-2026-12-03.md')
raw = open(JF, encoding='utf-8').read(); d = json.loads(raw, object_pairs_hook=collections.OrderedDict)
old = d['maps0to20']; byskill = {}
for m in old:
    for e in m['premieres']: byskill[e['skill']] = (m['map'], e)
listid = {}
for mid, no, sub in P['maps']:
    if not sub: listid.setdefault(no, mid)
# map facts that follow the id (name, run); number -> id from the lists
idof = {}
for m in old:
    ids = {e['list'] for e in m['premieres'] if not e['side']}
    if len(ids) == 1: idof[m['map']] = ids.pop()
MV = {3: 16, 4: 3, 6: 4, 7: 6, 8: 7, 9: 8, 10: 9, 11: 10, 12: 11, 13: 12, 14: 13, 15: 14, 16: 15}
# the map's own facts (name, run) move with the map's old number
facts = {m['map']: {k: v for k, v in m.items() if k != 'premieres'} for m in old}
out = {}
for n0, f in facts.items():
    n = MV.get(n0, n0); f = dict(f); f['map'] = n
    if n0 == 3: f['run'] = 'F Hot'   # the Long Grass leads into the Savanna now
    out[n] = {'facts': f, 'premieres': [], 'forms': [], 'kinds': []}
seen = set()
for sk, (n0, e) in byskill.items():
    nn = P['families'].get(sk)
    if nn is None: print('NO PREMIERE', sk, n0); nn = n0
    if nn > 20: print('past 20', sk, nn); continue
    e = dict(e); e['carriers'] = P['carriers'].get(sk, e['carriers'])
    if nn != n0 and nn != MV.get(n0, n0): print('skill', sk, 'old Map', n0, '->', nn, '(map moved to', MV.get(n0, n0), ')')
    e['list'] = idof.get(nn) or listid.get(nn, e['list']); out[nn]['premieres'].append(e)
for f, n in P['families'].items():
    if n <= 20 and f not in byskill: print('NEW family', f, n)
# keep the old within-map order; new arrivals after
order = {}
for m in old:
    for i, e in enumerate(m['premieres']): order[e['skill']] = (m['map'], i)
for n, v in out.items():
    v['premieres'].sort(key=lambda e: (order.get(e['skill'], (99, 0))[0] != n and 1 or 0, order.get(e['skill'], (0, 99))[1]))
# forms and kinds by the tool
for form, n in P['forms'].items():
    if n <= 20: out[n]['forms'].append(form)
for kd, n in P['kinds'].items():
    if n <= 20: out[n]['kinds'].append(kd)
newlist = []
for n in sorted(out):
    f = out[n]['facts']; e = collections.OrderedDict(f); e['premieres'] = out[n]['premieres']
    allf = [x for m in old for x in m['forms']]
    e['forms'] = sorted(out[n]['forms'], key=lambda s: allf.index(s) if s in allf else 99)
    e['kinds'] = out[n]['kinds']
    newlist.append(e)
d['maps0to20'] = newlist
open(JF, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=(1 if raw.startswith('{\n ') else None)) + '\n')
# road-0-40 table: the rows of Maps 3-16 move with their maps; the Premieres column is rebuilt from the record
lines = open(RF, encoding='utf-8').read().split('\n'); rows = {}; first = last = None
for i, ln in enumerate(lines):
    c = [x.strip() for x in ln.strip().strip('|').split('|')]
    if len(c) >= 4 and c[0].isdigit():
        rows[int(c[0])] = c; first = i if first is None else first; last = i
new = {}
for n0, c in rows.items():
    n = MV.get(n0, n0); c = list(c); c[0] = str(n); new[n] = c
for e in newlist:
    n = e['map']; new[n][3] = ', '.join(p['label'] for p in e['premieres']) or '—'
for k, n in enumerate(sorted(new)):
    lines[first + k] = '| ' + ' | '.join(new[n]) + ' |'
open(RF, 'w', encoding='utf-8').write('\n'.join(lines))
