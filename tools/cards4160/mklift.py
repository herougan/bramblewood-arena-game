# CARDS4160 (2026-12-18): BALROAD16's mklift.py repointed to Maps 41-49 (the same rule: N x (1 + 0.004 x (map - 20)), at most +15% of 3A+H)
# BALROAD16 lift (from BALROAD14's mklift.py; owner 12-17 "overbalance the cards there abit"): each chosen card gets BUFF1's fit against
# N x f(map), f = 1 + 0.004 x (map - 20) (scaled tinily by the map where the card is first met: Map 25 1.02 ... Map 36 1.064, Map 40 1.08 =
# BALROAD14's), BUFF_LOW 0.99 / TGT 0.98 / FLOOR 0.95 (fit_2026_12_03.js --buff --costs costs-m<map>.json), taken when it lifts 3A+H by 15%
# or less; else a capped lift (printed Health, Attack where the shape needs it, at most 15% of 3A+H, the level table unchanged).
# 2026-12-18 (review): the cap holds at EVERY level (3A+H at each level against the same level before) and the use stays inside N x f at
# every level: lvlcheck.js reads the lifted cards and this script exits 1 when a card breaks either (re-spread its level table by hand).
#   python3 mklift.py '<json {id: map}>' <out json> [cap=0.15]
import json, sys, math, os
import os.path as _p; R = _p.join(_p.dirname(_p.abspath(__file__)), '..', '..') + '/'; W = os.environ.get('LIFT_DIR', '.') + '/'  # 2026-12-18: the fit outputs (fixes-m<map>.json, cardsfit-m<map>.json, costs-m<map>.json) in LIFT_DIR
sel = json.loads(sys.argv[1]); out = sys.argv[2]; CAP = float(sys.argv[3]) if len(sys.argv) > 3 else 0.15
import os; BASE = os.environ.get('CARDS_BASE', R + 'canonical/cards.json')  # the cards before the lift
cards = {c['id']: c for c in json.load(open(BASE))}
res = []
for id, m in sel.items():
    F = {f['id']: f for f in json.load(open(W + 'fixes-m%d.json' % m))['cards']}
    T = {t['id']: t for t in json.load(open(W + 'cardsfit-m%d.json' % m))['cards']}
    c = cards[id]; a, h = c['attack'], c['health']; p0 = 3 * a + h; f = F.get(id); t = T.get(id)
    fac = round(1 + 0.004 * (m - 20), 3)
    FORCE = set(os.environ.get('FORCE_CAP', '').split(','))  # CARDS4160: a fit whose level table breaks the cap at some level takes the capped lift
    if f and id not in FORCE:
        to = f['to']; a1, h1 = to.get('attack', a), to.get('health', h)
        if (3 * a1 + h1) / p0 - 1 <= CAP + 1e-9:
            e = dict(f, pkg='cards4160', map=m, kind='fit x%s' % fac)
            if t: e['before'] = t['before']; e['after'] = t['after']
            res.append(e); print('%-26s m%d x%s fit    %d/%d -> %d/%d (+%.0f%%) %s' % (id, m, fac, a, h, a1, h1, 100 * ((3 * a1 + h1) / p0 - 1), (t or {}).get('after', {}).get('L10', ''))); continue
    if not f and id not in FORCE:  # no stat line from the fit: hsearch.js's largest printed Health lift inside 98% of the map's scaled N (none: not lifted)
        import subprocess
        hs = json.loads(subprocess.run(['node', _p.join(_p.dirname(_p.abspath(__file__)), 'hsearch.js'), id, str(m)], capture_output=True, text=True).stdout)
        if not hs['dH']: print('%-26s m%d no lift (no fit; +1 Health already over 98%% of N x%s: %s)' % (id, m, fac, hs['before'])); continue
        res.append({'id': id, 'pkg': 'cards4160', 'map': m, 'kind': 'health x%s' % fac, 'from': {'health': h}, 'to': {'health': h + hs['dH']}, 'before': hs['before'], 'after': hs['after'],
                    'note': '%d/%d -> %d/%d: printed Health only (no BUFF1 line; inside 98%% of N x%s), use %s -> %s' % (a, h, a, h + hs['dH'], fac, hs['before'], hs['after'])})
        print('%-26s m%d x%s health %d/%d -> %d/%d %s -> %s' % (id, m, fac, a, h, a, h + hs['dH'], hs['before'], hs['after'])); continue
    P = max(1, math.floor(CAP * p0 + 1e-9))
    q = h / a if a else None
    if a and (h + P) / a > max(4.0, q) + 1e-9 and P >= 3: dA, dH = 1, P - 3
    else: dA, dH = 0, P
    a1, h1 = a + dA, h + dH
    note = '%d/%d -> %d/%d: a capped lift (+%.0f%% of 3A+H, CARDS4160, map %d x%s), the level table unchanged' % (a, h, a1, h1, 100 * ((3 * a1 + h1) / p0 - 1), m, fac)
    to = {'health': h1}; fr = {'health': h}
    if dA: to['attack'] = a1; fr['attack'] = a
    res.append({'id': id, 'pkg': 'cards4160', 'map': m, 'kind': 'capped x%s' % fac, 'from': fr, 'to': to, 'note': note}); print('%-26s m%d capped %d/%d -> %d/%d (+%.0f%%)%s' % (id, m, a, h, a1, h1, 100 * ((3 * a1 + h1) / p0 - 1), '' if f else ' (no fit)'))
json.dump({'_about': 'CARDS4160 (2026-12-18, BALROAD16 rule; owner 12-17 "overbalance the cards there a bit"): Maps 41-49 lifts on cards first met there, N x (1 + 0.004 x (map - 20)); a proposal: apply with tools/budget3/apply_2026_12_03.js <this file>', 'prices': [], 'cards': res}, open(out, 'w'), indent=1)
print(len(res))
# 2026-12-18 (review): the per-level check on the lifted cards (the fixes applied in memory, the apply tool's rule: each `to` field replaces the card's)
import subprocess, tempfile
lifted = [dict(c) for c in json.load(open(BASE))]; byl = {c['id']: c for c in lifted}
for e in res:
    for k, v in e['to'].items():
        if v is None: byl[e['id']].pop(k, None)
        else: byl[e['id']][k] = v
tmp = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False); json.dump(lifted, tmp); tmp.close()
tl = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False); json.dump({'cards': res}, tl); tl.close()
chk = subprocess.run(['node', _p.join(_p.dirname(_p.abspath(__file__)), 'lvlcheck.js'), BASE, tmp.name, tl.name], capture_output=True, text=True)
print(chk.stdout, end='')
if chk.returncode: sys.exit('per-level check: a lift breaks the +15% cap or the map scale at some level (see CAP / SCALE above)')
