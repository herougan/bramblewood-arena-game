#!/usr/bin/env python3
"""2027-01-01 (package SOUND3): builds the two recorded-sound files the game loads after the first touch, and their index.
  assets/snd/takes.<hash>.mp3   the cues' takes (tools/audio/takes.json says which recordings make each one)
  assets/snd/notes.<hash>.mp3   the instruments the music plays (NOTES below)
  canonical/sound-bank.json     where each take / note starts, how long it is, its root and loop: read by assemble_arena.py
Sources, CC0 1.0 only (licenses/, sources.json): VCSL and VSCO-2-CE (github.com/sgossner), Kenney's Casino, Impact, RPG and Foley packs, OpenGameArt and Freesound recordings (SOUND5). fetch_sources.py gets those of the takes:
  python3 -I tools/audio/fetch_sources.py --src /tmp/s3 && node tools/audio/old_cues.js /tmp/s3/old
  python3 tools/audio/build_bank.py --src /tmp/s3 [--only takes|notes] [--out DIR]     (docs/design/sound3-2027-01-01.md has the clone commands)
Both files start with a click at 50 ms: MP3 decoders add a lead-in that differs between browsers, so the page finds the click and counts every place from it."""
import sys, os, json, subprocess, hashlib, math, glob
import numpy as np
from scipy.signal import butter, sosfilt
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
SRC, OUT, ONLY = arg('--src', '/tmp/s3'), arg('--out', ROOT + '/assets/snd'), arg('--only')
OLD = arg('--old', SRC + '/old') # node tools/audio/old_cues.js <dir>
LIB = {'V': SRC + '/VCSL/', 'O': SRC + '/VSCO-2-CE/', 'K': SRC + '/mir/TokenTale-The-Elemental-Saga/game_asset_s/Audio/', 'G': SRC + '/G/', 'S': SRC + '/S/', 'N': SRC + '/N/'} # G, S, N: 2027-01-01 (SOUND5), listed in sources.json
CLICK_AT, HEAD, GAP = 0.05, 0.2, 0.05
db = lambda x: 10 ** (x / 20)

def load(f, sr):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).astype(np.float64)
def onset(x, th=0.03):
    i = int(np.argmax(np.abs(x) > np.abs(x).max() * th)); return i
def filt(x, sr, kind, f): return sosfilt(butter(2, min(f, sr * .48), kind, fs=sr, output='sos'), x)
def resample(x, r):  # r > 1: higher and shorter
    n = int(len(x) / r); return np.interp(np.arange(n) * r, np.arange(len(x)), x)
def fade_out(x, sr, secs):
    n = min(len(x), int(secs * sr)); x = x.copy(); x[len(x) - n:] *= .5 + .5 * np.cos(np.pi * np.arange(n) / n); return x
def aweight(f):
    f2 = f * f; return 12194 ** 2 * f2 * f2 / ((f2 + 20.6 ** 2) * np.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2)) * 1.2589
def loud(x, sr):  # A-weighted energy (a short sound's loudness follows its energy over the ear's 200 ms or so)
    X = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / sr); return math.sqrt((X * aweight(f) ** 2).sum() * 2 / len(x) / sr / .2)

def loud_win(x, sr):  # 2027-01-01 (SOUND5): the loudest 200 ms; over its whole energy a two-second howl came out 10 dB under the short sound it stands for
    w, h = int(.2 * sr), int(.05 * sr); return max(loud(np.pad(x[a:a + w], (0, max(0, w - len(x[a:a + w])))), sr) for a in range(0, max(1, len(x) - w + h), h))

def write(name, items, sr, kbps, extra):
    """items: [(key, samples)] -> one mp3 with the sync click, and [[key, start s, length s]]"""
    parts, at, idx = [np.zeros(int(HEAD * sr))], HEAD, []
    h = int(.0006 * sr); k = int(CLICK_AT * sr); parts[0][k - h:k + h + 1] = .9 * np.cos(np.arange(-h, h + 1) / h * np.pi / 2) # 1.2 ms: wide enough to come through a low bit rate whole, its top at 50 ms
    for key, x in items:
        idx.append([key, round(at, 5), round(len(x) / sr, 5)]); pad = np.zeros(int(GAP * sr)); parts += [x, pad]; at += (len(x) + len(pad)) / sr
    y = np.concatenate(parts).astype(np.float32); os.makedirs(OUT, exist_ok=True); tmp = OUT + '/' + name + '.tmp.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', str(kbps) + 'k', '-compression_level', '0', '-map_metadata', '-1', '-write_id3v2', '0', tmp], input=y.tobytes(), check=True)
    h = hashlib.sha256(open(tmp, 'rb').read()).hexdigest()[:10]
    for f in glob.glob(OUT + '/' + name + '.*.mp3'):
        if f != tmp: os.remove(f)
    fn = '%s.%s.mp3' % (name, h); os.replace(tmp, OUT + '/' + fn); b = os.path.getsize(OUT + '/' + fn)
    print('%s: %d pieces, %.1f s, %d KB' % (fn, len(items), len(y) / sr, b // 1024)); return dict({'file': fn, 'bytes': b, 'secs': round(len(y) / sr, 2), 'sr': sr}, **extra), idx

# ---- the instruments. (folder, file pattern, [names], octave the folder's names lack, kind, seconds, fade / loop crossfade, soft?)
P = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(n): return 12 * (int(n[-1]) + 1) + P[n[0]] + (1 if '#' in n else 0)
NOTES = {
  'flute': ('O', 'Woodwinds/Flute/susvib/LDFlute_susvib_%s_v1_1.wav', 'E3 A3 C4 E4 A4 C5 E5 A5', 12, 'loop', 1.75, .35),
  'oboe': ('O', 'Woodwinds/Oboe/Vib/Oboe_Vib_%s_v1_Main.wav', 'A#2 D3 F3 A#3 D4 F4', 12, 'loop', 1.6, .35),
  'clarinet': ('O', 'Woodwinds/Clarinet/susLong/DCClar_susLong_%s_v2_rr1_sum.wav', 'D2 A#2 F3 A#3 D4', 12, 'loop', 1.5, .3),
  'horn': ('O', 'Brass/F Horn/sus/MOHorn_sus_%s_v2_1.wav', 'D2 A2 C3', 12, 'loop', 1.7, .35),
  'strings': ('O', 'Strings/Violin Section/susVib/VlnEns_susVib_%s_v1.wav', 'G2 D3 F#3 A3 C4 E4 G4 B4', 12, 'loop', 1.9, .4),
  'pad': ('O', 'Strings/Viola Section/susvib/ViolaEns_susvib_%s_v1_1.wav', 'G2 B2 D3 F3', 12, 'loop', 2.4, .5),
  'harp': ('O', 'Strings/Harp/KSHarp_%s_mf.wav', 'C3 E3 G3 B3 D4 F4 A4 C5 E5 G5', 0, 'one', 1.9, .8),
  'lute': ('V', 'Chordophones/Composite Chordophones/Strumstick/Finger/Strumstick_Finger_%s_vl2_rr1.wav', 'Str1_Main_D2 Str1_Main_G2 Str2_Main_B2 Str3_Main_E3 Str3_Main_G3 Str3_Main_B3', 12, 'one', 1.4, .6),
  'pizz': ('O', 'Strings/Viola Section/pizz/ViolaEns_pizz_%s_rr1.wav|Strings/Viola Section/pizz/ViolaEns_pizz_%s_rr2.wav', 'E2_v1 G2_v1 B2_v1 D3_v1 F3_v1', 12, 'one', .55, .25),
  'celesta': ('O', 'Percussion/Glock/glock_medium_%s.wav', 'G4 C5 G5 C6', None, 'one', 1.7, .8),
  'bass': ('O', 'Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_%s_v1_rr1.wav', 'E0 A#0 D1 F#1 A1 E2', 12, 'one', 1.5, .6),
  'timp': ('O', 'Percussion/Timpani/Timpani%s_Hit_v1_rr1_Sum.wav', '1 3', None, 'one', 1.6, .8),
}
HITS = {'drum': ('O', ['VSCO 1 Percussion/drums/bass/bdrum_p_1.wav', 'VSCO 1 Percussion/drums/bass/bdrum_mp_1.wav', 'VSCO 1 Percussion/drums/bass/bdrum_mp_2.wav'], 1.1, .6),
  'shaker': ('O', ["VSCO 1 Percussion/varWood/Camo's Shaker/shake%d.wav" % i for i in (1, 2, 3, 5)], .2, .08),
  'tick': ('V', ['Idiophones/Struck Idiophones/Woodblock/wood_click_pp_rr%d.wav' % i for i in (1, 2)], .2, .1)}

def pitch(x, sr, at, guess):
    """cents of the note against its name: the autocorrelation peak within 60 cents of the name, an octave either way tried"""
    W = 8192; s = at + int(.25 * sr); y = x[s:s + W * 2]
    if len(y) < W * 2: y = np.pad(y, (0, W * 2 - len(y)))
    best = (9, guess)
    for o in (-12, 0, 12):
        f0 = 440 * 2 ** ((guess + o - 69) / 12); lo, hi = int(sr / f0 * .965), int(sr / f0 * 1.036) + 1
        lags = np.arange(max(2, lo), hi + 1); d = np.array([((y[:W] - y[l:l + W]) ** 2).sum() / ((y[:W] ** 2).sum() + (y[l:l + W] ** 2).sum() + 1e-12) for l in lags]); k = int(d.argmin())
        if d[k] < best[0] * .8:
            t = lags[k]
            if 0 < k < len(lags) - 1: a, b, c = d[k - 1], d[k], d[k + 1]; t = t + (a - c) / (2 * (a - 2 * b + c) or 1)
            best = (d[k], 69 + 12 * math.log2(sr / t / 440))
    return best
def partial(x, sr, at, lo, hi):
    n = 65536; y = x[at + int(.08 * sr):][:n]; y = np.pad(y, (0, n - len(y))) * np.hanning(n); X = np.abs(np.fft.rfft(y)); f = np.fft.rfftfreq(n, 1 / sr); m = (f > lo) & (f < hi); k = np.flatnonzero(m)[X[m].argmax()]; return 69 + 12 * math.log2(f[k] / 440)
def loop(x, sr, at, secs, xf, root):
    """attack, then a loop whose end is faded into what comes before its start (equal power), cut where the waves agree"""
    f0 = 440 * 2 ** ((root - 69) / 12); ls = int(.5 * sr); X = int(xf * sr); y = x[at:]; le0 = min(len(y) - int(.03 * sr), int(secs * sr)); T = int(sr / f0 * 6); w = 400
    best = max(range(max(ls + X + 1000, le0 - T), le0), key=lambda e: float((y[ls - w:ls + w] * y[e - w:e + w]).sum())) if le0 - T > ls + X + 1000 else le0
    y = y[:best + int(.03 * sr)].copy(); t = np.arange(X) / X; a, b = np.cos(t * np.pi / 2), np.sin(t * np.pi / 2)
    y[best - X:best] = y[best - X:best] * a + y[ls - X:ls] * b; y[best:] = y[ls:ls + len(y) - best]; return y, ls / sr, best / sr
def level(y, sr, secs=.5):
    n = min(len(y), int(secs * sr)); g = min(.2 / (math.sqrt((y[:n] ** 2).mean()) + 1e-9), .9 / np.abs(y).max()); return y * g

def notes():
    sr, items, zones = 32000, [], {}
    for inst, (lib, pat, names, octv, kind, secs, xf) in NOTES.items():
        for nm in names.split():
            for rr, p in enumerate(pat.split('|')):
                x = load(LIB[lib] + p % nm, sr); x = filt(x, sr, 'highpass', 25); at = max(0, onset(x) - int(.003 * sr))
                if inst == 'celesta': root = partial(x, sr, at, 380, 9000); fit = 0
                elif inst == 'timp': root = partial(x, sr, at, 60, 200); fit = 0
                else:
                    g = midi(nm.split('_')[0] if inst == 'pizz' else nm.split('_')[-1]) + octv; fit, r = pitch(x, sr, at, g); c = (r - g) * 100; octs = round(c / 1200); c -= 1200 * octs; root = g + c / 100 if abs(c) < 50 else g
                    if abs(c) >= 50 or fit > .3 or octs: print('  check %s %s: %.0f cents, %d oct, fit %.2f' % (inst, nm, c, octs, fit))
                if kind == 'loop': y, a, b = loop(x, sr, at, secs, xf, root); y = level(y, sr, 1.2)
                else: y = level(fade_out(x[at:at + int(secs * sr)], sr, xf), sr); a = b = 0
                n = min(24, len(y)); y[:n] *= np.arange(n) / n; items.append((inst, y)); zones.setdefault(inst, []).append([round(root, 2), rr] + ([round(a, 5), round(b, 5)] if b else []))
    for inst, (lib, files, secs, xf) in HITS.items():
        for rr, p in enumerate(files):
            x = load(LIB[lib] + p, sr); at = max(0, onset(x) - 32); items.append((inst, level(fade_out(x[at:at + int(secs * sr)], sr, xf), sr, .12))); zones.setdefault(inst, []).append([0, rr])
    meta, idx = write('notes', items, sr, int(arg('--nk', 40)), {}); seen = {}
    for key, s, d in idx: k = seen.get(key, 0); seen[key] = k + 1; zones[key][k][:0] = [s, d]
    meta['zones'] = zones; return meta # a zone: [start, length, root (MIDI), round robin, loop start, loop end]

# ---- the cues' takes: takes.json, {cue: {"was": level to match, "gain": dB on top, "takes": [[layer, ...], ...]}}; a layer = [file, dB, {at, rate, dur, fade, hp, lp, from}]
def takes():
    sr, T, items, out, used = 32000, json.load(open(ROOT + '/tools/audio/takes.json')), [], {}, set() # 2027-01-01 (SOUND5): 32 kHz at 56 kbps (was 44.1 at 80): a third less to send and to keep in memory for twice as many takes
    for cue, c in T['cues'].items():
        rows, L = [], loud_win if c.get('win') else loud
        for layers in c['takes']:
            parts = []
            for l in layers:
                f, g, o = l[0], l[1] if len(l) > 1 else 0, l[2] if len(l) > 2 else {}; f = T['alias'][f.split('/')[0]] + '/' + f.split('/', 1)[1] if f.split('/')[0] in T['alias'] else f
                x = load(LIB[f[0]] + f[2:], sr); used.add(f)
                x = x[max(0, onset(x, o.get('on', .05)) - int(.0015 * sr)):] if 'from' not in o else x[int(o['from'] * sr):]
                if 'rate' in o: x = resample(x, o['rate'])
                x = x[:int(o.get('dur', 9) * sr)]; x = fade_out(x, sr, min(o.get('fade', .06), len(x) / sr))
                if 'hp' in o: x = filt(x, sr, 'highpass', o['hp'])
                if 'lp' in o: x = filt(x, sr, 'lowpass', o['lp'])
                if 'in' in o: n = int(o['in'] * sr); x[:n] *= np.linspace(0, 1, n) ** 2
                x = x / (np.abs(x).max() + 1e-9) * db(g); parts.append((int(o.get('at', 0) * sr), x))
            y = np.zeros(max(a + len(x) for a, x in parts))
            for a, x in parts: y[a:a + len(x)] += x
            y = filt(y, sr, 'highpass', 30); pk = np.abs(y).max(); n = 16; y[:n] *= np.arange(n) / n
            w = int(.01 * sr); e = np.convolve(np.abs(y), np.ones(w) / w, 'same'); end = np.flatnonzero(e > e.max() * .012)[-1] + 1; y = fade_out(y[:end], sr, .03) # what is left of the room's noise after the sound goes
            y *= .07 / L(y, sr); t = .6; o_ = np.abs(y) > t; y[o_] = np.sign(y[o_]) * (t + .37 * np.tanh((np.abs(y[o_]) - t) / .37)) # its takes equally loud, the spikes rounded off instead of the whole take turned down
            items.append((cue, y)); rows.append(L(y, sr))
        old = np.fromfile(OLD + '/' + c['was'] + '.f32', np.float32).astype(np.float64); L0 = L(old, 44100); pk = max(np.abs(y).max() for k, y in items if k == cue)
        want = L0 / float(np.mean(rows)) * db(c.get('gain', 0)); g = min(want, .5 / pk) # matched to the made cue's loudness, its peak kept under -6 dBFS
        out[cue] = {'gain': round(g, 4), 'syn': c.get('syn', 0), 'room': c.get('room', .1), 'spread': c.get('spread', .03)}
        for k in ('for', 'delay'):
            if k in c: out[cue][k] = c[k]
        print('  %-14s %d takes %.2f s  gain %.3f%s' % (cue, len(c['takes']), np.mean([len(y) for k, y in items if k == cue]) / sr, g, '  peak-capped by %.1f dB' % (20 * math.log10(want / g)) if g < want * .97 else ''))
    meta, idx = write('takes', items, sr, int(arg('--tk', 56)), {}); cues = {}
    for key, s, d in idx: cues.setdefault(key, []).append([s, d])
    meta['cues'] = {k: dict(out[k], t=v) for k, v in cues.items()}; meta['sources'] = sorted(used); return meta

if __name__ == '__main__':
    J = ROOT + '/canonical/sound-bank.json'; bank = json.load(open(J)) if os.path.exists(J) else {}
    bank['_about'] = 'Generated by tools/audio/build_bank.py (SOUND3): where each recorded take and note lies in assets/snd/*.mp3. Sources, all CC0: licenses/, CREDITS.md.'
    if ONLY != 'takes': bank['notes'] = notes()
    if ONLY != 'notes': bank['takes'] = takes()
    json.dump(bank, open(J, 'w'), separators=(',', ':')); print('sound-bank.json', os.path.getsize(J), 'bytes')
