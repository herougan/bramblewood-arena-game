#!/usr/bin/env python3
"""2027-01-01 (package SOUND5): assets/snd/beds.<hash>.mp3: the places' loops (beds.json), one after the other in one file, each a whole MP3 of its own (constant rate, nothing borrowed from the one before), so the
page asks for one loop's bytes only (HTTP Range; a server that sends the whole file is fine too). One file, because the itch.io build may hold 1,000. Each starts with the sync click of build_bank.py.
  python3 -I tools/audio/fetch_sources.py --src /tmp/s3 && python3 tools/audio/build_beds.py --src /tmp/s3      writes canonical/sound-bank.json "beds": {loops: {name: [first byte, bytes, start s, length s, gain]}}"""
import sys, os, json, glob, hashlib, subprocess, math
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_bank as B
SR, KBPS, X, LEVEL = 24000, 32, 2.0, .0042 # X: the seam's crossfade. LEVEL: A-weighted RMS in the ambience's mix, that of the made beds it replaces (tools/audio/build_beds.py --made prints them)
def rms(x): # A-weighted, over the whole loop
    P = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR); return math.sqrt((P * B.aweight(f) ** 2).sum() * 2) / len(x)
def layer(f, o, n):
    x = B.load(B.SRC + '/' + f[0] + '/' + f[2:], SR)[int(o.get('from', 0) * SR):]
    if 'twice' in o: # a short recording, then again 7% slower, the two blended over a second
        k, y = int(o['twice'] * SR), B.resample(x, .93); q = SR; t = np.arange(q) / q; x = np.concatenate([x[:k - q], x[k - q:k] * np.cos(t * np.pi / 2) + y[:q] * np.sin(t * np.pi / 2), y[q:]])
    if len(x) < n: x = np.pad(x, (0, n - len(x))); print('  short:', f, round(len(x) / SR, 1))
    x = x[:n]; return B.filt(x, SR, 'highpass', o['hp']) if 'hp' in o else x
def made(): # the made beds' level: the looping noise (bedNoise) through each recipe's filters
    r = np.random.default_rng(1); w = r.uniform(-1, 1, SR * 8); last, x = 0., np.zeros(len(w))
    for i, v in enumerate(w): last = (last + .04 * v) / 1.04; x[i] = v * .55 + last * 3.2
    for k, beds in dict(meadow=[('lowpass', 420, .04), ('bandpass', 1800, .018)], cave=[('lowpass', 200, .05)], beach=[('bandpass', 700, .03)], rain=[('highpass', 1500, .05), ('lowpass', 420, .03)], peaks=[('bandpass', 800, .05)]).items():
        print(k, round(rms(sum(B.filt(x, SR, 'lowpass' if t == 'lowpass' else 'highpass' if t == 'highpass' else 'lowpass', f * (1 if t != 'bandpass' else 1.6)) * g for t, f, g in beds)), 5))
if '--made' in sys.argv: made(); sys.exit()
T = json.load(open(B.ROOT + '/tools/audio/beds.json'))['beds']; out, loops = b'', {}
for name, d in T.items():
    L, q = int(d['secs'] * SR), int(X * SR); y = np.zeros(L + q)
    for f, db, o in d['layers']: z = layer(f, o, L + q); z = B.filt(z, SR, 'lowpass', o['lp']) if 'lp' in o else z; y += z / rms(z) * B.db(db)
    t = np.arange(q) / q; y[:q] = y[:q] * np.sin(t * np.pi / 2) + y[L:] * np.cos(t * np.pi / 2); y = y[:L] # what would come after the end runs into the start
    y *= .1 / rms(y); k = .6; o = np.abs(y) > k; y[o] = np.sign(y[o]) * (k + .3 * np.tanh((np.abs(y[o]) - k) / .3)) # a single loud drop or gust is rounded off
    h, c = int(.0006 * SR), int(B.CLICK_AT * SR); head = np.zeros(int(B.HEAD * SR)); head[c - h:c + h + 1] = .9 * np.cos(np.arange(-h, h + 1) / h * np.pi / 2)
    raw = np.concatenate([head, y, y[:int(.1 * SR)]]).astype(np.float32).tobytes()
    b = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '%dk' % KBPS, '-compression_level', '0', '-reservoir', '0', '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', '-f', 'mp3', '-'], input=raw, capture_output=True, check=True).stdout
    loops[name] = [len(out), len(b), B.HEAD, d['secs'], round(LEVEL * d.get('gain', 1) / .1, 4)]; out += b; print('%-7s %4.0f s %4d KB  peak %.2f' % (name, d['secs'], len(b) // 1024, np.abs(y).max()))
fn = 'beds.%s.mp3' % hashlib.sha256(out).hexdigest()[:10]
for f in glob.glob(B.OUT + '/beds.*.mp3'): os.remove(f)
open(B.OUT + '/' + fn, 'wb').write(out); J = B.ROOT + '/canonical/sound-bank.json'; bank = json.load(open(J)); bank['beds'] = {'file': fn, 'bytes': len(out), 'sr': SR, 'loops': loops, 'sources': sorted({l[0] for d in T.values() for l in d['layers']})}
json.dump(bank, open(J, 'w'), separators=(',', ':')); print(fn, len(out) // 1024, 'KB')
