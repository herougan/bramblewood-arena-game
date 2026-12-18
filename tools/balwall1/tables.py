#!/usr/bin/env python3
# 2026-12-19 (package BALWALL1): before / after tables from road measures on three seeds (Markdown): the totals (Maps 0-20 and 21-40, main and
# side, in band / within 10 / beyond 20, as tools/ci/road_summary.js counts), per moved fight, and per Maps 21-40 map (mean gap to target).
#   python3 tools/balwall1/tables.py <fixes.jsonl> <base A> <final A> <base B> <final B> <base C> <final C>   (tags of docs/balance/skirmish-pass-<tag>.jsonl[.gz])
import json, sys, gzip, os
B = os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'balance')
def rd(t):
    f = os.path.join(B, 'skirmish-pass-%s.jsonl' % t); txt = open(f).read() if os.path.exists(f) else gzip.open(f + '.gz', 'rt').read()
    d = {}
    for l in txt.splitlines():
        if l.strip(): r = json.loads(l); d[r['map'] + ':' + r['key']] = r
    return d
fx, tags = sys.argv[1], sys.argv[2:8]; S = [rd(t) for t in tags]; names = ['A 7300', 'B 9100', 'C']
at = lambda r: max(r['mapNo'], r.get('unlock') or 0)
road = lambda r: r.get('target') is not None and not r.get('endless') and r['map'] not in ('mtut', 'mm', 'muc')
def tot(d, lo, hi, side):
    rs = [r for r in d.values() if road(r) and lo <= at(r) <= hi and bool(r['side']) == side and (hi <= 20 or r.get('curve') is not False)]
    g = lambda r: r['win'] - r['target']
    return '%d / %d / %d' % (sum(r['lo'] <= r['win'] <= r['hi'] for r in rs), sum(abs(g(r)) <= 10 for r in rs), sum(abs(g(r)) > 20 for r in rs)), len(rs)
print('| Road fights (in band / within 10 / beyond 20) | ' + ' | '.join('%s before -> after' % n for n in names) + ' |'); print('|---|---|---|---|')
for lab, lo, hi, side in [('Maps 0-20 main', 0, 20, False), ('Maps 0-20 side', 0, 20, True), ('Maps 21-40 main', 21, 40, False), ('Maps 21-40 side', 21, 40, True)]:
    cells = []; n = 0
    for i in range(3): a, n = tot(S[2 * i], lo, hi, side); b, _ = tot(S[2 * i + 1], lo, hi, side); cells.append('%s -> **%s**' % (a, b))
    print('| %s (%d) | %s |' % (lab, n, ' | '.join(cells)))
same = sum(1 for i in range(3) for k, r in S[2 * i].items() if at(r) <= 20 and k in S[2 * i + 1] and S[2 * i + 1][k]['win'] == r['win'])
alln = sum(1 for i in range(3) for k, r in S[2 * i].items() if at(r) <= 20)
print('\nMaps 0-20 rows identical before and after: %d of %d (three seeds).\n' % (same, alln))
F = [json.loads(l) for l in open(fx) if l.strip()]
print('| Fight | Target (band) | ' + ' | '.join(names) + ' | Swap |'); print('|---|---|---|---|---|---|')
for f in sorted(F, key=lambda f: [int(x) if x.isdigit() else x for x in f['code'].replace('-', ' ').split()]):
    k = f['map'] + ':' + f['key']; r = S[0][k]
    cells = ['%s -> **%s**' % (S[2 * i][k]['win'], S[2 * i + 1][k]['win']) for i in range(3)]
    print('| %s %s | %.1f (%.1f-%.1f) | %s | %s |' % (f['code'], r['name'], r['target'], r['lo'], r['hi'], ' | '.join(cells), f.get('swap', '')))
print('\n| Map | Mean gap to target, ' + ' | '.join(names) + ' (before -> after) | Fights in band |'); print('|---|---|---|---|---|')
mp = {}
for k, r in S[0].items():
    if road(r) and 21 <= r['mapNo'] <= 40 and not r['side'] and r.get('curve') is not False: mp.setdefault(r['mapNo'], []).append(k)
moved = {f['map'] + ':' + f['key'] for f in F}
for no in sorted(mp):
    ks = mp[no]
    if not any(k in moved for k in ks): continue
    g = lambda d: sum(d[k]['win'] - d[k]['target'] for k in ks) / len(ks)
    ib = lambda d: sum(d[k]['lo'] <= d[k]['win'] <= d[k]['hi'] for k in ks)
    print('| %d %s | %s | %s |' % (no, S[0][ks[0]]['mapName'], ' | '.join('%+.1f -> **%+.1f**' % (g(S[2 * i]), g(S[2 * i + 1])) for i in range(3)),
        ' / '.join('%d -> %d' % (ib(S[2 * i]), ib(S[2 * i + 1])) for i in range(3)) + ' of %d' % len(ks)))
