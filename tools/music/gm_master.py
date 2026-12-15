#!/usr/bin/env python3
"""Master the GM renders of tools/music/gm_render.mjs (2026-12-16, package AICAP2): MUSIC7's chain, a tone match, a seamless loop, an MP3.

    python3 tools/music/gm_master.py <raw dir> <out dir> [--match <MUSIC7 wav dir>] [--only m1,mf]

Per theme: render_maps.js's master() (acompressor, two-pass loudnorm to -16 LUFS / -1.5 dBTP on both loops); with --match, Matchering 2.0
(GPL-3, a tool we run: pip install matchering) moves the tone, level and width toward MUSIC7's render of the same theme (NN-key.wav) and
is resampled back to 48 kHz (it works at 44.1); then the second loop is cut out and its last 40 ms crossfaded into the end of the first
loop, which runs into the cut's first sample (a SoundFont synth applies events on 128-sample blocks, so loop 3 is not sample-identical to
loop 2); gain to -16 LUFS, never past -1 dBTP (where that cap would leave a theme quiet, a limiter at -2 dBFS on both loops first); an MP3 at 96 kbps with 10 ms edge fades, re-encoded once if LAME moved the loudness.
Writes <out>/NN-key.wav, NN-key.mp3 and measures.json (LUFS, LRA, true peak of the MP3, length, the seam percentile).
"""
import sys, os, json, re, subprocess
import numpy as np
from scipy.io import wavfile

SR, XF = 48000, 0.04


def rd(f):
    sr, x = wavfile.read(f); x = x.astype(np.float64) / (32768.0 if x.dtype == np.int16 else 1.0)
    return sr, (x if x.ndim == 2 else x[:, None])


def ff(*a): subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *a], check=True)


def ff_err(src, af): return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', src, '-af', af, '-f', 'null', '-'], capture_output=True, text=True).stderr


def loud(src):
    t = ff_err(src, 'ebur128=peak=true'); t = t[t.rfind('Summary:'):]
    return {k: float(re.search(p, t).group(1)) for k, p in (('I', r'I:\s+(-?[\d.]+) LUFS'), ('LRA', r'LRA:\s+(-?[\d.]+) LU'), ('TP', r'Peak:\s+(-?[\d.]+) dBFS'))}


def master(src, dst, loop, ref=None):
    full = dst + '.full.wav'; comp = 'acompressor=threshold=0.1:ratio=2:attack=20:release=250:knee=4,'
    e = ff_err(src, comp + 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json'); j = json.loads(e[e.rfind('{'):e.rfind('}') + 1])
    ln = ('loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true'
          % (j['input_i'], j['input_tp'], j['input_lra'], j['input_thresh'], j['target_offset']))
    ff('-i', src, '-af', comp + ln + ',aresample=%d' % SR, '-c:a', 'pcm_f32le', full)
    if ref:
        import matchering as mg
        mg.log(lambda *a: None); out = dst + '.mt.wav'
        mg.process(target=full, reference=ref, results=[mg.Result(out, subtype='FLOAT', use_limiter=False, normalize=False)])
        ff('-i', out, '-af', 'aresample=%d:resampler=soxr:precision=28' % SR, '-c:a', 'pcm_f32le', full); os.unlink(out)
    sr, x = rd(full); L = int(round(loop * SR)); n = int(XF * SR)
    assert sr == SR and len(x) >= 2 * L, '%s: %d Hz, %d samples for a %d-sample loop' % (src, sr, len(x), L)
    def cut(x):
        y = x[L:2 * L].copy(); t = np.linspace(0, np.pi / 2, n)[:, None]; y[-n:] = y[-n:] * np.cos(t) + x[L - n:L] * np.sin(t); return y
    def lvl(y): wavfile.write(full, SR, y.astype(np.float32)); return loud(full)
    y = cut(x); m = lvl(y)
    if -1 - m['TP'] < -16 - m['I']:   # the -1 dBTP cap would leave it quiet: the gain and a limiter at -2 dBFS on both loops, then the cut again
        wavfile.write(full, SR, (x * 10 ** ((-16 - m['I']) / 20)).astype(np.float32)); lim = dst + '.lim.wav'
        ff('-i', full, '-af', 'alimiter=limit=0.794:attack=1:release=60:level=false:latency=true', '-c:a', 'pcm_f32le', lim)
        sr, x = rd(lim); os.unlink(lim); y = cut(x); m = lvl(y)
    os.unlink(full)
    wavfile.write(dst, SR, np.clip(np.round(y * 10 ** (min(-16 - m['I'], -1 - m['TP']) / 20) * 32767), -32768, 32767).astype(np.int16))
    mp3 = dst[:-4] + '.mp3'; edge = 'afade=t=in:d=0.01,afade=t=out:st=%.4f:d=0.01' % (loop - 0.01)
    ff('-i', dst, '-af', edge, '-c:a', 'libmp3lame', '-b:a', '96k', mp3)
    m1 = loud(mp3); g = min(-16 - m1['I'], -1 - m1['TP'])
    if abs(g) > 0.15 or m1['TP'] > -1: ff('-i', dst, '-af', 'volume=%.2fdB,%s' % (g, edge), '-c:a', 'libmp3lame', '-b:a', '96k', mp3); m1 = loud(mp3)
    _, z = rd(dst); steps = np.abs(np.diff(z, axis=0)).max(1); jump = np.abs(z[0] - z[-1]).max()
    return dict(m1, secs=len(z) / SR, seam=float((steps < jump).mean() * 100), mp3kB=os.path.getsize(mp3) / 1000)


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 2: sys.exit(__doc__)
    raw, out = a[0], a[1]; ref = a[a.index('--match') + 1] if '--match' in a else None; only = a[a.index('--only') + 1].split(',') if '--only' in a else None
    os.makedirs(out, exist_ok=True); info = json.load(open(os.path.join(raw, 'info.json'))); res = {}
    for key, it in info.items():
        if only and key not in only: continue
        r = res[key] = master(os.path.join(raw, it['file'] + '.wav'), os.path.join(out, it['file'] + '.wav'), it['loopSec'],
                              os.path.join(ref, it['file'] + '.wav') if ref else None)
        print(it['file'], ' '.join('%s %.2f' % kv for kv in r.items()), flush=True)
    json.dump(res, open(os.path.join(out, 'measures.json'), 'w'), indent=1)
