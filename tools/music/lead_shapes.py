#!/usr/bin/env python3
"""How a lead line's notes are shaped, from dry solo stems (2026-12-18, package MUSIC8: owner 12-18 01:03 "the floutist simply plays each
note flat - starts flat, ends flat"). Nobody here can listen, so the shape is measured.

    python3 tools/music/lead_shapes.py <before dir> <after dir> <key> <out.png> [--title T] [--json out.json] [--secs 10]

Each dir holds NN-key.wav and info.json from `node tools/music/gm_render.mjs --solo flute --dry` (info.json lists the soloed notes:
t0, t1, m). Per note of the second loop (the one gm_master.py keeps): the level (RMS in 10 ms windows, 5 ms hops) 20 ms after the onset,
the note's peak and 20 ms before its end, in dB against the peak; the body's movement (max - min level between 60 ms in and 30 ms before
the end); the pitch (FFT peak within 60 cents of the written note, parabolic) at the onset, its mean and its swing (5th to 95th
percentile, cents) over the body. The PNG: level and pitch over the first --secs of the loop, before (grey) and after, and every note's
onset / end level against its peak.
"""
import sys, os, json, glob
import numpy as np
from scipy.io import wavfile

HOP, WIN = 0.005, 0.010


def load(d, key):
    f = glob.glob(os.path.join(d, '[0-9][0-9]-%s.wav' % key))[0]; sr, x = wavfile.read(f); x = x.astype(np.float64)
    x = x.mean(1) if x.ndim == 2 else x; info = json.load(open(os.path.join(d, 'info.json')))[key]
    L = info['loopSec']; notes = [n for n in info['notes'] if L - 1e-6 <= n['t0'] < 2 * L - 1e-6]
    return sr, x, L, notes


def level(sr, x):
    h, w = int(HOP * sr), int(WIN * sr); n = (len(x) - w) // h; idx = np.arange(n)[:, None] * h + np.arange(w)[None]
    return np.arange(n) * h / sr + WIN / 2, 10 * np.log10((x[idx] ** 2).mean(1) + 1e-12)


def pitch(sr, x, t, m):   # cents from the written note m at time t (None where the note is too quiet to read)
    N, Z = 2048, 32768; i = int(t * sr) - N // 2
    if i < 0 or i + N > len(x): return None
    seg = x[i:i + N] * np.hanning(N); S = np.abs(np.fft.rfft(seg, Z)); f0 = 440 * 2 ** ((m - 69) / 12)
    lo, hi = int(f0 * 2 ** (-60 / 1200) * Z / sr), int(f0 * 2 ** (60 / 1200) * Z / sr) + 1; k = lo + int(np.argmax(S[lo:hi]))
    if S[k] < 1e-4 * S.max() or k <= 0 or k >= len(S) - 1: return None
    a, b, c = np.log(S[k - 1:k + 2] + 1e-12); p = 0.5 * (a - c) / (a - 2 * b + c) if (a - 2 * b + c) else 0
    return 1200 * np.log2((k + p) * sr / Z / f0)


def shapes(sr, x, L, notes):
    T, D = level(sr, x); at = lambda t: float(np.interp(t, T, D)); rows = []
    for n in notes:
        t0, t1 = n['t0'], n['t1']; body = (T >= t0) & (T <= t1); pk = float(D[body].max()) if body.any() else at(t0)
        inner = (T >= t0 + 0.06) & (T <= t1 - 0.03); move = float(D[inner].max() - D[inner].min()) if inner.sum() > 2 else None
        ts = np.arange(t0 + 0.02, t1 - 0.02, 0.01); cs = [c for c in (pitch(sr, x, t, n['m']) for t in ts) if c is not None]
        bod = [c for t, c in zip(ts, [pitch(sr, x, t, n['m']) for t in ts]) if c is not None and t >= t0 + 0.08]
        rows.append(dict(t0=t0 - L, dur=t1 - t0, m=n['m'], onset=at(t0 + 0.02) - pk, end=at(t1 - 0.02) - pk, peak=pk, move=move,
                         c_on=float(np.mean(cs[:3])) if cs else None, c_mean=float(np.mean(bod)) if bod else None,
                         c_swing=float(np.percentile(bod, 95) - np.percentile(bod, 5)) if len(bod) > 4 else None))
    return rows


def summary(rows):
    g = lambda k, f=np.median: (lambda v: float(f(v)) if v else None)([r[k] for r in rows if r[k] is not None])
    lng = [r for r in rows if r['dur'] >= 0.4]; sw = [r['c_swing'] for r in lng if r['c_swing'] is not None]
    return dict(notes=len(rows), onset_db=g('onset'), end_db=g('end'), move_db=g('move'), c_on=g('c_on'), swing_long=float(np.median(sw)) if sw else None,
                peak_spread=float(np.std([r['peak'] for r in rows])))


def track(sr, x, L, notes, secs):   # level and pitch curves over the first secs of the second loop
    T, D = level(sr, x); sel = (T >= L) & (T < L + secs); pt, pc = [], []
    for n in notes:
        for t in np.arange(max(n['t0'], L), min(n['t1'], L + secs), 0.01):
            c = pitch(sr, x, t, n['m'])
            if c is not None: pt.append(t - L); pc.append(c)
    return T[sel] - L, D[sel], np.array(pt), np.array(pc)


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 4: sys.exit(__doc__)
    bdir, adir, key, png = a[:4]; title = a[a.index('--title') + 1] if '--title' in a else key; secs = float(a[a.index('--secs') + 1]) if '--secs' in a else 10
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    res = {}; fig, ax = plt.subplots(3, 1, figsize=(10, 7.2), gridspec_kw={'height_ratios': [1.2, 1, 1]})
    for lab, d, col in (('before', bdir, '#9a9a9a'), ('after', adir, '#7b3fa0')):
        sr, x, L, notes = load(d, key); rows = shapes(sr, x, L, notes); res[lab] = dict(summary=summary(rows), notes=rows)
        T, D, pt, pc = track(sr, x, L, notes, secs); pk = D.max()
        ax[0].plot(T, D - pk, color=col, lw=1.1, label=lab); ax[1].plot(pt, pc, '.', ms=2.2, color=col, label=lab)
        ix = np.arange(len(rows)); off = -0.15 if lab == 'before' else 0.15
        ax[2].plot(ix + off, [r['onset'] for r in rows], 'v', ms=4, color=col, label=lab + ': onset'); ax[2].plot(ix + off, [r['end'] for r in rows], '^', ms=4, color=col, alpha=0.6, label=lab + ': end')
        if lab == 'after':
            for n in notes:
                if n['t0'] - L < secs: ax[0].axvspan(n['t0'] - L, min(n['t1'] - L, secs), color='#7b3fa0', alpha=0.06, lw=0)
    s0, s1 = res['before']['summary'], res['after']['summary']
    ax[0].set_ylim(-42, 3); ax[0].set_ylabel('level, dB'); ax[0].set_xlim(0, secs); ax[0].legend(loc='lower right', fontsize=8, frameon=False)
    ax[0].set_title('%s: the lead alone, dry, first %.0f s of the loop (shaded: the notes)' % (title, secs), fontsize=10, loc='left')
    ax[1].set_ylim(-45, 45); ax[1].set_xlim(0, secs); ax[1].set_ylabel('pitch, cents'); ax[1].axhline(0, color='#ccc', lw=0.6); ax[1].set_xlabel('seconds')
    ax[2].axhline(0, color='#ccc', lw=0.6); ax[2].set_ylabel('dB vs the note peak'); ax[2].set_xlabel('note')
    ax[2].set_title('every note: level 20 ms in (v) and 20 ms before its end (^). Median onset %.1f -> %.1f dB, end %.1f -> %.1f dB; vibrato swing on long notes %.0f -> %.0f cents' % (
        s0['onset_db'], s1['onset_db'], s0['end_db'], s1['end_db'], s0['swing_long'] or 0, s1['swing_long'] or 0), fontsize=8.5, loc='left')
    ax[2].legend(fontsize=7, ncol=4, frameon=False, loc='lower left')
    for x_ in ax: x_.spines[['top', 'right']].set_visible(False)
    fig.tight_layout(); fig.savefig(png, dpi=110)
    if '--json' in a: json.dump(res, open(a[a.index('--json') + 1], 'w'), indent=1)
    for lab in res: print(lab, ' '.join('%s %s' % (k, ('%.2f' % v) if isinstance(v, float) else v) for k, v in res[lab]['summary'].items()))
