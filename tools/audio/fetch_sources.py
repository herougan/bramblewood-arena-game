#!/usr/bin/env python3
"""2027-01-01 (package SOUND5): gets the recordings build_bank.py and build_beds.py need, each from its pinned commit, into a folder outside the repository.
  python3 -I tools/audio/fetch_sources.py --src /tmp/s3
V: VCSL, O: VSCO-2-CE, K: Kenney's packs (SOUND3) come by path; the rest is listed one by one in sources.json with author, page and licence: G: OpenGameArt's CC0 sound effects (mirror github.com/zuujis-cc0),
S: and N: Freesound CC0 recordings (mirrors patrick-hanley/sound-picker, 16 kHz, and ChrisWu132/game-sfx). Files are data: nothing in them is run."""
import sys, os, json, subprocess, urllib.parse
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); SRC = sys.argv[sys.argv.index('--src') + 1] if '--src' in sys.argv else '/tmp/s3'
RAW, BASE = 'https://raw.githubusercontent.com/', {'V': ('VCSL/', 'sgossner/VCSL/7f9e4b50cf48d03092cbcb8091c77bc67cd81409/'), 'O': ('VSCO-2-CE/', 'sgossner/VSCO-2-CE/52ceb8232052f43e60090dbdccc6eff7d0252ac2/'),
  'K': ('mir/TokenTale-The-Elemental-Saga/game_asset_s/Audio/', 'DickyDicky7/TokenTale-The-Elemental-Saga/8cf4a7001515d975e82ccc76018e2d908201eaad/game_asset_s/Audio/')}
J = lambda f: json.load(open(os.path.join(ROOT, f)))
T, S, jobs = J('tools/audio/takes.json'), J('tools/audio/sources.json')['files'], {}
for c in T['cues'].values():
    for l in (l for t in c['takes'] for l in t):
        a, _, rest = l[0].partition('/'); f = T['alias'][a] + '/' + rest if a in T['alias'] else l[0]
        if f[0] in BASE: d, u = BASE[f[0]]; jobs[SRC + '/' + d + f[2:]] = RAW + u + urllib.parse.quote(f[2:])
for k, v in S.items(): jobs[SRC + '/' + k[0] + '/' + k[2:]] = v['url']
def get(j):
    if not os.path.exists(j[0]): os.makedirs(os.path.dirname(j[0]), exist_ok=True); subprocess.run(['curl', '-sSf', '--max-time', '120', '-o', j[0], j[1]])
    return os.path.exists(j[0])
with ThreadPoolExecutor(8) as e: ok = list(e.map(get, jobs.items()))
print(sum(ok), 'of', len(ok), 'files'); sys.exit(0 if all(ok) else 1)
