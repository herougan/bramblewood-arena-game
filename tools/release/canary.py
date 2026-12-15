#!/usr/bin/env python3
"""Post-deploy canary (2026-12-16, AICAP2; idea from gstack's canary, see CREDITS.md): the key screens of what went live against the
build that was live before, headless, with tools/shot.py. live_check.js says the live page boots; this says what changed on screen.

    python3 tools/release/canary.py --live-rev <sha> --base <sha> [--live-build <id>] [--url https://bramblewood-arena.vercel.app]

--live-rev / --base: the commits of the new and the previous production deploys (Vercel list_deployments, meta.githubCommitSha).
--live-build: the build id the live version.json serves (read it with the Vercel connector's web_fetch_vercel_url when this shell
cannot reach the site); the canary checks the live commit's version.json names the same build, so the screens it shoots from git
are the game that is live. --url: shoot the live site itself for the new side (where the shell can reach it).
Per screen: errors on the new side that the old side does not have (page errors and console errors, the known cloud noise dropped),
a screen that did not draw (a failing screen is shot once more, both builds, and fails only if it fails again), and how much of the picture changed (mean difference, share of pixels moved). Writes
tests/out/canary/<screen>-{base,live}.webp and sheet.webp (changed screens side by side). Exit 1 on a new error, a blank screen
or a build mismatch; a changed picture is for a look, not a failure (a release changes screens on purpose).
"""
import argparse, json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SHOT = os.path.join(ROOT, 'tools', 'shot.py')
NOISE = re.compile(r'Failed to load resource|net::ERR_|supabase|realtime|websocket|\bauth\b|AuthApiError|AuthRetryableFetchError|Failed to fetch|NetworkError|Load failed', re.I)


def shoot(screen, side, out, width, rev=None, url=None):
    cmd = [sys.executable, SHOT, '--screen', screen, '--widths', str(width), '--console', '--wait', '2500', '--out', out, '--name', f'{screen}-{side}']
    cmd += ['--rev', rev] if rev else ['--url', url]
    f = os.path.join(out, f'{screen}-{side}-{width}.webp')
    if os.path.exists(f): os.remove(f)   # a picture left by an earlier run must not pass for this one
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
    line = next((l for l in r.stdout.splitlines() if l.endswith('.webp') or '.webp ' in l), '')
    errs = [e.strip() for e in line.split('ERRORS:', 1)[1].split(' | ')] if 'ERRORS:' in line else []
    errs = sorted({re.sub(r'\d+', '#', e)[:160] for e in errs if not NOISE.search(e)})
    if r.returncode: return None, errs, (r.stderr.strip().splitlines() or ['exit %d' % r.returncode])[-1]
    return (f if os.path.exists(f) else None), errs, ''


def compare(fa, fb):
    a = np.asarray(Image.open(fa).convert('RGB'), dtype=np.int16); b = np.asarray(Image.open(fb).convert('RGB'), dtype=np.int16)
    if a.shape != b.shape: return 255.0, 100.0
    d = np.abs(a - b).max(-1); return float(d.mean()), float((d > 24).mean() * 100)


def blank(f):
    a = np.asarray(Image.open(f).convert('L'), dtype=np.float32); return float(a.std()) < 4.0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--live-rev', required=True); ap.add_argument('--base', required=True); ap.add_argument('--live-build')
    ap.add_argument('--url'); ap.add_argument('--screens', default='home,map,codex,deck,shop,fight'); ap.add_argument('--width', type=int, default=390)
    ap.add_argument('--out', default=os.path.join(ROOT, 'tests', 'out', 'canary'))
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); bad = []
    git = lambda *x: subprocess.run(['git', '-C', ROOT, *x], capture_output=True, text=True).stdout.strip()
    built = lambda rev: json.loads(git('show', f'{rev}:version.json') or '{}').get('build')
    lb, bb = built(a.live_rev), built(a.base)
    print(f'canary: live {a.live_rev[:9]} (build {lb}) against {a.base[:9]} (build {bb})' + (f', live site {a.url}' if a.url else ''))
    if a.live_build and a.live_build != lb:
        bad.append('build'); print(f'  BUILD MISMATCH: the site serves {a.live_build}, {a.live_rev[:9]} builds {lb}')
    elif a.live_build: print(f'  build: ok, the site serves {a.live_build} = {a.live_rev[:9]}')
    changed = []
    def judge(sc):   # one try at a screen, both builds: (status, text, base picture, live picture, share changed)
        fb, eb, xb = shoot(sc, 'base', a.out, a.width, rev=a.base)
        fl, el, xl = shoot(sc, 'live', a.out, a.width, rev=None if a.url else a.live_rev, url=a.url)
        if not fb: return 'base', f'FAIL: the old build drew nothing {xb}', None, None, 0
        if not fl or blank(fl): return 'fail', f'FAIL: no picture or a blank screen {xl}', None, None, 0
        new = [e for e in el if e not in eb]; mean, share = compare(fb, fl)
        return ('fail' if new else 'ok'), (f'{"FAIL" if new else "ok  "} errors {len(el)} (new {len(new)}), picture changed {share:.1f}% of pixels (mean {mean:.1f})'
                                           + ''.join(f'\n         new: {e}' for e in new[:3])), fb, fl, share
    for sc in a.screens.split(','):
        st, txt, fb, fl, share = judge(sc)
        if st != 'ok':   # once more, both builds: a busy machine can miss a screen; FAIL only if it fails twice
            st, txt, fb, fl, share = judge(sc); txt += ' (on the retry)' if st != 'ok' else ' (passed on the retry)'
        if st == 'base': bad.append(sc + ' base')
        elif st == 'fail': bad.append(sc)
        elif share > 2: changed.append((sc, fb, fl, share))
        print(f'  {sc:6} {txt}')
    if changed:
        W = a.width; ims = [(Image.open(fb).convert('RGB'), Image.open(fl).convert('RGB')) for _, fb, fl, _ in changed]
        H = max(max(x.height, y.height) for x, y in ims); s = Image.new('RGB', (2 * W + 18, len(ims) * (H + 20) + 6), (24, 24, 24)); d = ImageDraw.Draw(s)
        for i, ((sc, _, _, share), (x, y)) in enumerate(zip(changed, ims)):
            s.paste(x, (6, 6 + i * (H + 20) + 14)); s.paste(y, (12 + W, 6 + i * (H + 20) + 14)); d.text((6, 6 + i * (H + 20)), f'{sc}: before | live ({share:.1f}% changed)', fill=(230, 230, 230))
        s.save(os.path.join(a.out, 'sheet.webp'), quality=85); print(f'  sheet: {os.path.relpath(os.path.join(a.out, "sheet.webp"), ROOT)} ({len(changed)} changed screens, look at them)')
    print(f'canary {"FAIL: " + ", ".join(bad) if bad else "PASS"}')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
