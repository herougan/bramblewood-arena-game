#!/usr/bin/env python3
"""A biome border as a picture (2026-12-18, package MUSIC8): the last seconds of one map's loop joined to the first seconds of the next,
before (top) and after (bottom), as spectrograms on a log frequency axis, so the new voices show where nobody can listen.

    python3 tools/music/border_strips.py <before dir> <after dir> <key A> <key B> <out.png> [--secs 8] [--title T] [--before-label T] [--after-label T]

Each dir holds NN-key.wav (gm_master.py's mastered loops). Under each row: its label (the voices on each side).
"""
import sys, os, glob
import numpy as np
from scipy.io import wavfile
from scipy.signal import stft


def clip(d, key, secs, tail):
    sr, x = wavfile.read(glob.glob(os.path.join(d, '[0-9][0-9]-%s.wav' % key))[0]); x = x.astype(np.float64); x = x.mean(1) if x.ndim == 2 else x
    n = int(secs * sr); return sr, (x[-n:] if tail else x[:n])


def strip(d, a, b, secs):
    sr, xa = clip(d, a, secs, True); _, xb = clip(d, b, secs, False); x = np.concatenate([xa, xb]) / 32768.0
    f, t, Z = stft(x, sr, nperseg=4096, noverlap=4096 - 512); return f, t, 20 * np.log10(np.abs(Z) + 1e-7)


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 5: sys.exit(__doc__)
    bd, ad, ka, kb, png = a[:5]; opt = lambda k, d: a[a.index(k) + 1] if k in a else d; secs = float(opt('--secs', 8))
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    fig, ax = plt.subplots(2, 1, figsize=(11, 6.4), sharex=True)
    for i, (d, lab) in enumerate(((bd, opt('--before-label', 'before')), (ad, opt('--after-label', 'after')))):
        f, t, S = strip(d, ka, kb, secs); sel = (f >= 40) & (f <= 12000); top = S[sel].max()
        ax[i].pcolormesh(t, f[sel], S[sel] - top, shading='auto', cmap='magma', vmin=-75, vmax=0, rasterized=True)
        ax[i].set_yscale('log'); ax[i].set_ylim(40, 12000); ax[i].set_ylabel('Hz'); ax[i].axvline(secs, color='#7fffd4', lw=1.4, ls='--')
        ax[i].set_title(lab, fontsize=9, loc='left')
        ax[i].text(secs * 0.5, 9000, ka, color='w', ha='center', fontsize=10); ax[i].text(secs * 1.5, 9000, kb, color='w', ha='center', fontsize=10)
    ax[1].set_xlabel('seconds (dashed line: the border; left the end of %s\'s loop, right the start of %s\'s)' % (ka, kb))
    fig.suptitle(opt('--title', '%s -> %s' % (ka, kb)), fontsize=11, x=0.01, ha='left'); fig.tight_layout(); fig.savefig(png, dpi=105); print(png)
