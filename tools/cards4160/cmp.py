# CARDS4160 scratch: before vs trial rows on Maps 41-49 (curve fights): per fight win, gap, band; per map sum of |gap| change; fights that fell under their band
#   python3 cmp.py <before.jsonl> <trial.jsonl> [cards csv: mark fights holding them]
import json, sys
def load(f): return {r['map'] + ':' + r['key']: r for r in map(json.loads, open(f)) if r.get('curve') and 41 <= r['mapNo'] <= 49 and r.get('target') is not None}
A, T = load(sys.argv[1]), load(sys.argv[2]); mark = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else set()
bym = {}; fell = []; tally = {'b': [0, 0, 0], 't': [0, 0, 0]}
def band(r): return r['lo'] <= r['win'] <= r['hi']
def cnt(r, k):
    g = abs(r['win'] - r['target']); tally[k][0] += band(r); tally[k][1] += g <= 10; tally[k][2] += g > 20
for k, t in sorted(T.items(), key=lambda kv: (kv[1]['mapNo'], kv[1]['code'])):
    b = A.get(k)
    if not b: continue
    cnt(b, 'b'); cnt(t, 't')
    gb, gt = b['win'] - b['target'], t['win'] - t['target']; d = abs(gt) - abs(gb)
    m = bym.setdefault(t['mapNo'], [0, 0]); m[0] += d; m[1] += 1
    held = [c for c in t['deck'] if c in mark]
    flag = ''
    if t['win'] < t['lo'] and not b['win'] < b['lo']: flag = ' FELL-UNDER'; fell.append(t['code'])
    elif t['win'] < t['lo']: flag = ' under(before too)'
    if abs(t['win'] - b['win']) > 0.01 or held:
        print('%-8s %-9s %5.1f -> %5.1f  target %4.1f  gap %+5.1f -> %+5.1f  (|gap| %+5.1f)%s %s' % (t['code'], t['role'], b['win'], t['win'], t['target'], gb, gt, d, flag, ','.join(held)))
print('by map (sum of |gap| change, fights):', ' '.join('%d:%+.1f/%d' % (m, v[0], v[1]) for m, v in sorted(bym.items())))
print('in band / within 10 / beyond 20: before %s -> trial %s' % ('/'.join(map(str, tally['b'])), '/'.join(map(str, tally['t']))))
print('fell under band:', fell)
