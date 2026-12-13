#!/usr/bin/env python3
# SKNEW1 (2026-12-12): apply the pipeline's measures (docs/balance/pipeline/measures.json, global context, bramble 15; tools/sknew1/measure_loop.sh) to the
# new skills' rows in canonical/skill-costs.json (owner 12-06 11:43: "SKILL repricing can always happen as we go. don't need to ask me."). A scale-n row
# takes worth / N a point (no pow: a measure at one N), a fixed row the worth. Confidence as the pipeline's: se = interval / 3.92; high when se <=
# max(0.3, 0.15 |worth|), medium within twice that, else low. The row before is kept as sknew1Est. Prints one line a row.
import json, sys
ROOT = '/home/claude/rd-scratch/'
M = json.load(open(ROOT + 'docs/balance/pipeline/measures.json'))['results']
P = ROOT + 'canonical/skill-costs.json'
ITEMS = sys.argv[1:] or ['dart=2', 'poisonDart=3', 'iceDart=2', 'fireDart=5', 'serratedDart=3', 'blast=1', 'fireBlast=1', 'waterBlast=1', 'poisonBlast=1', 'shockBlast=1',
  'serratedArrow=2', 'poisonArrow=2', 'endurance=1', 'temper=2', 'sharpen=2', 'hibernate=1', 'gorge=1', 'harden=1', 'embolden=1', 'enfeeble=1', 'brittle=1', 'haste=1', 'acidBolt=2', 'corrode=1', 'leader=1']
lines = open(P).read().split('\n')
start = next(i for i, l in enumerate(lines) if l.startswith(' "skills": ['))
end = next(i for i in range(start + 1, len(lines)) if lines[i].startswith(' ]'))
def idx(id_):
    for i in range(start + 1, end):
        l = lines[i].strip().rstrip(',')
        if l.startswith('{') and json.loads(l).get('id') == id_: return i
    return None
for it in ITEMS:
    k, n = it.split('='); n = float(n)
    r = M.get('global|' + it)
    if not r: print('no measure', it); continue
    w = r['test']['worthRuler']; m, lo, hi = w['m'], w['lo'], w['hi']; se = (hi - lo) / 3.92; tol = max(0.3, 0.15 * abs(m))
    conf = 'high' if se <= tol else 'medium' if se <= 2 * tol else 'low'
    i = idx(k)
    if i is None: print('no row', k); continue
    row = json.loads(lines[i].strip().rstrip(','))
    if 'sknew1Est' not in row: row['sknew1Est'] = {x: row[x] for x in ('scale', 'value', 'pow', 'payDefault') if x in row}
    fixed = row.get('scale') == 'fixed' or (row.get('scale') == 'half' and k == 'acidBolt' and False)
    if k in ('acidBolt',):  # a Bolt kind keeps its scale (half: value x (1 + floor(N/2)))
        val = round(m / (1 + int(n) // 2), 2)
    elif fixed: val = round(m, 2)
    else: row['scale'] = 'n'; row.pop('pow', None); val = round(m / n, 2)
    row['value'] = val; row['measuredS'] = val; row['measuredConf'] = conf; row['measuredSE'] = round(se / (1 if fixed or k == 'acidBolt' else n), 2)
    row['theoretical'] = False
    row['measuredHow'] = (f"2026-12-12 (SKNEW1): tools/pipeline/run.sh measure --skills {it} --fights 200,400 (ad hoc item; the canon's vanilla carriers, bramble 15, "
                          f"global context): worth {m} [{lo}, {hi}] at {r['fights']} fights; {'value = worth' if fixed else ('value = worth / (1 + floor(N/2))' if k == 'acidBolt' else 'value = worth / N')}")
    row['appliedAt'] = '2026-12-12 (package SKNEW1, owner 2026-12-06 11:43: measured skill prices apply without asking)'
    lines[i] = '  ' + json.dumps(row, ensure_ascii=False, separators=(',', ':')) + (',' if lines[i].rstrip().endswith(',') else '')
    print(f'{k:14s} N={n:g} worth {m:6.2f} [{lo}, {hi}] {r["fights"]} fights {conf:6s} -> value {val}')
txt = '\n'.join(lines); json.loads(txt); open(P, 'w').write(txt)
