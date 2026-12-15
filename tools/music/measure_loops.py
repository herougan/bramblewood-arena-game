#!/usr/bin/env python3
"""Numbers for a folder of music loops (NN-key.wav), since nobody here can listen (2026-12-16, package AICAP2).

    python3 tools/music/measure_loops.py <dir> [--ref <dir of the same NN-key.wav>] [--json out.json]

Per loop: I / LRA / TP (ffmpeg ebur128, as render_maps.js), PLR (TP - I), crest (sample peak over RMS); the share of energy per band
(sub < 60, low 60-250, lowmid 250-1k, mid 1-4k, high 4-10k, air > 10k Hz) and the spectral centroid; a2k, the A-weighted share above
2 kHz (MUSIC3 / MUSIC4's "harsh" measure); corr, left-right correlation (1 = mono); Opus 64 kbps size in kB a minute; rep, how much the
loop repeats itself (chroma, every 0.25 s frame's best match 4 s or more away, averaged: 1 = exact repeats); seam, the wrap's jump as a
percentile of ordinary sample steps (under 99.9: no click); with --ref, dspec, the mean |dB| gap of the five lower bands against the
reference loop of the same name. Prints the averages (the worst for TP and seam).
"""
import sys, os, glob, json, re, subprocess
import numpy as np
from scipy.io import wavfile

BANDS = [(20, 60, 'sub'), (60, 250, 'low'), (250, 1000, 'lowmid'), (1000, 4000, 'mid'), (4000, 10000, 'high'), (10000, 20000, 'air')]


def rd(f):
    sr, x = wavfile.read(f); x = x.astype(np.float64) / (32768.0 if x.dtype == np.int16 else 1.0)
    return sr, (x if x.ndim == 2 else np.repeat(x[:, None], 2, 1))


def ebur(f):
    t = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    t = t[t.rfind('Summary:'):]
    return [float(re.search(p, t).group(1)) for p in (r'I:\s+(-?[\d.]+) LUFS', r'LRA:\s+(-?[\d.]+) LU', r'Peak:\s+(-?[\d.]+) dBFS')]


def measure(f):
    sr, x = rd(f); m = x.mean(1); I, LRA, TP = ebur(f)
    N = 8192; win = np.hanning(N); P = sum(np.abs(np.fft.rfft(m[i:i + N] * win)) ** 2 for i in range(0, len(m) - N, N // 2))
    fr = np.fft.rfftfreq(N, 1 / sr); inb = (fr >= 20) & (fr < 20000); tot = P[inb].sum()
    f2 = np.maximum(fr, 1) ** 2; ra = (12194 ** 2 * f2 ** 2) / ((f2 + 20.6 ** 2) * np.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2)); PA = P * ra ** 2
    o = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', f, '-c:a', 'libopus', '-b:a', '64k', '-f', 'ogg', '-'], capture_output=True).stdout
    sel = (fr >= 55) & (fr <= 5000); pc = (np.round(12 * np.log2(fr[sel] / 440.0)) % 12).astype(int); C = []
    for i in range(0, len(m) - N, sr // 4):
        c = np.bincount(pc, np.abs(np.fft.rfft(m[i:i + N] * win))[sel], 12); C.append(c / (np.linalg.norm(c) + 1e-12))
    C = np.array(C); S = C @ C.T; idx = np.arange(len(C)); far = np.abs(idx[:, None] - idx[None]) >= 16
    steps = np.abs(np.diff(x, axis=0)).max(1); jump = np.abs(x[0] - x[-1]).max()
    r = dict(I=I, LRA=LRA, TP=TP, PLR=TP - I, crest=float(20 * np.log10(np.abs(x).max() / np.sqrt((x ** 2).mean()))),
             centroid=float((P * fr)[inb].sum() / tot), a2k=float(PA[fr >= 2000].sum() / PA[inb].sum()), corr=float(np.corrcoef(x[:, 0], x[:, 1])[0, 1]),
             kBmin=len(o) / 1000 / (len(m) / sr / 60), seam=float((steps < jump).mean() * 100), secs=len(m) / sr)
    r.update({'b_' + nm: float(P[(fr >= lo) & (fr < hi)].sum() / tot) for lo, hi, nm in BANDS})
    if far.any(): r['rep'] = float(np.where(far, S, -1).max(1)[far.any(1)].mean())   # a loop under 4 s has nothing to repeat
    return r


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: sys.exit(__doc__)
    ref = a[a.index('--ref') + 1] if '--ref' in a else None; res = {}
    for f in sorted(glob.glob(os.path.join(a[0], '[0-9][0-9]-*.wav'))):
        r = res[os.path.basename(f)[3:-4]] = measure(f); g = os.path.join(ref or '', os.path.basename(f))
        if ref and os.path.exists(g):
            q = measure(g); r['dspec'] = float(np.mean([abs(10 * np.log10(max(r['b_' + n], 1e-6) / max(q['b_' + n], 1e-6))) for _, _, n in BANDS[:5]]))
    if '--json' in a: json.dump(res, open(a[a.index('--json') + 1], 'w'), indent=1)
    avg = lambda k: np.mean([r[k] for r in res.values() if k in r])
    print('%d loops: I %.2f  LRA %.1f  TP max %.1f  centroid %.0f Hz  a2k %.2f%%  corr %.3f  Opus64 %.0f kB/min  rep %.3f  seam max %.1f%s' % (
        len(res), avg('I'), avg('LRA'), max(r['TP'] for r in res.values()), avg('centroid'), 100 * avg('a2k'), avg('corr'), avg('kBmin'), avg('rep') if any('rep' in r for r in res.values()) else float('nan'),
        max(r['seam'] for r in res.values()), ('  dspec %.1f dB' % avg('dspec')) if ref else ''))
