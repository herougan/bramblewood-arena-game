#!/usr/bin/env python3
"""2027-01-01 (package SOUND5): writes the list of single recordings into CREDITS.md (between the SOUND5 marks) from tools/audio/sources.json. python3 tools/audio/credits_sounds.py"""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); S = json.load(open(ROOT + '/tools/audio/sources.json', encoding='utf-8'))['files']
esc = lambda t: re.sub(r'([|\[\]*_<>])', r'\\\1', re.sub(r'\s+', ' ', t)).strip(); P = {}
for k, v in S.items(): P.setdefault(v['page'], [v, [], k[0]])[1].append(k[2:].split('/')[-1])
rows = ['| %s | %s | [%s](%s) | %d | %s |' % (esc(v['title']), esc(v['by']), {'G': 'OpenGameArt', 'S': 'Freesound', 'N': 'Freesound'}[h], p, len(f), v['lic']) for p, (v, f, h) in sorted(P.items(), key=lambda a: (a[1][2], a[1][0]['title'].lower()))]
A, B = '<!-- SOUND5:BEGIN (tools/audio/credits_sounds.py) -->', '<!-- SOUND5:END -->'; f = ROOT + '/CREDITS.md'; t = open(f, encoding='utf-8').read(); i, j = t.index(A), t.index(B)
t = t[:i] + A + '\n| Recording or pack | By | Page | Files used | Licence |\n|---|---|---|---|---|\n' + '\n'.join(rows) + '\n' + t[j:]; open(f, 'w', encoding='utf-8').write(t); print(len(rows), 'pages,', len(S), 'files,', len({v['by'] for v in S.values()}), 'people')
