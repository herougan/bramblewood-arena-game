#!/usr/bin/env python3
"""2027-01-02 (package STORYFX1): assets/snd/story.<hash>.mp3, the story scenes' recordings (story.json), and their places in canonical/sound-bank.json "story": {file, bytes, secs, sr, cues: {name: [[start s, length s], ...]}}.
  python3 -I tools/audio/fetch_sources.py --src /tmp/s3 && python3 tools/audio/build_story.py --src /tmp/s3      The page fetches the file when a scene opens, never before (bramblewood-storyfx.js)."""
import sys, os, json, math
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_bank as B
SR, KBPS, LEVEL, BED = 24000, 48, .11, .02 # LEVEL: A-weighted loudest 200 ms of a cue at 0 dB, BED: of a loop's whole length
T = json.load(open(B.ROOT + '/tools/audio/story.json'))
def piece(f, db, o):
    x = B.load(B.SRC + '/' + f[0] + '/' + f[2:], SR); a = B.onset(x) if 'from' not in o else 0; x = x[a + int(o.get('from', 0) * SR):]
    if 'rate' in o: x = B.resample(x, o['rate'])
    if 'dur' in o: x = x[:int(o['dur'] * SR)]
    for k, t in (('hp', 'highpass'), ('lp', 'lowpass')):
        if k in o: x = B.filt(x, SR, t, o[k])
    n = int(o.get('in', .002) * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x = B.fade_out(x, SR, o.get('fade', .05)); return x / (B.loud_win(x, SR) + 1e-9) * B.db(db), int(o.get('at', 0) * SR)
def cap(x, k=.7): o = np.abs(x) > k; x = x.copy(); x[o] = np.sign(x[o]) * (k + .25 * np.tanh((np.abs(x[o]) - k) / .25)); return x
items = []
for name, c in T['cues'].items():
    for take in c['takes']:
        ps = [piece(*l) for l in take]; y = np.zeros(max(len(x) + a for x, a in ps))
        for x, a in ps: y[a:a + len(x)] += x
        items.append((name, cap(y / B.loud_win(y, SR) * LEVEL * B.db(c['gain']))))
for name, c in T['loops'].items():
    f, o = c['src']; x, _ = piece(f, 0, dict(o, fade=.001)); L = int(c['secs'] * SR); q = min(int(1.2 * SR), max(1, len(x) - L)); x = x[:L + q]; L = len(x) - q; t = np.arange(q) / q
    y = x[:L].copy(); y[:q] = y[:q] * np.sin(t * np.pi / 2) + x[L:] * np.cos(t * np.pi / 2); P = np.abs(np.fft.rfft(y)) ** 2; r = math.sqrt((P * B.aweight(np.fft.rfftfreq(len(y), 1 / SR)) ** 2).sum() * 2) / len(y)
    items.append((name, cap(y / r * BED * B.db(c['gain']))))
m, idx = B.write('story', items, SR, KBPS, {}); cues = {}
for k, a, n in idx: cues.setdefault(k, []).append([a, n])
J = B.ROOT + '/canonical/sound-bank.json'; bank = json.load(open(J)); bank['story'] = dict(m, cues=cues); json.dump(bank, open(J, 'w'), separators=(',', ':')); print({k: [round(x[1], 2) for x in v] for k, v in cues.items()})
