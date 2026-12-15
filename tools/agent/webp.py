#!/usr/bin/env python3
"""Pictures as WebP (2026-12-15, package AGENT2): docs/screens keeps only WebP; this converts and fixes the links.

  python3 tools/agent/webp.py FILE... [--to DIR] [--rewrite] [--delete]

Lossless when the picture has at most 4096 colours (pixel art, flat UI, every GIF frame), quality 90 otherwise (screenshots with
gradients, JPEG sources: the same to the eye at about a third of the size). An animated GIF becomes an animated WebP.
--to DIR      write there instead of beside the source (keep a test's picture: webp.py tests/out/shots/x.png --to docs/screens/<pkg>)
--rewrite     in every tracked text file, '<folder>/<name>.<ext>' becomes '<folder>/<name>.webp' (only when that tail names one file)
--delete      remove the source after a good conversion
"""
import argparse, re, subprocess, sys
from pathlib import Path
from PIL import Image, ImageSequence

ROOT = Path(__file__).resolve().parents[2]
TEXT = ('.md', '.json', '.js', '.py', '.html', '.sh', '.txt', '.yml', '.css', '.mmd', '.tsv', '.csv')


def flat(im):
    return im.convert('RGBA').getcolors(4096) is not None


def convert(src, dest):
    im = Image.open(src)
    frames = getattr(im, 'n_frames', 1)
    if frames > 1:
        fr = [f.convert('RGBA') for f in ImageSequence.Iterator(im)]
        dur = [f.info.get('duration', im.info.get('duration', 100)) for f in ImageSequence.Iterator(Image.open(src))]
        fr[0].save(dest, 'WEBP', save_all=True, append_images=fr[1:], duration=dur, loop=im.info.get('loop', 0), lossless=True, method=4)
        return 'animated'
    im.load()
    im = im.convert('RGBA' if 'A' in im.getbands() or im.mode == 'P' else 'RGB')
    if flat(im):
        im.save(dest, 'WEBP', lossless=True, method=4)
        return 'lossless'
    im.save(dest, 'WEBP', quality=90, method=4)
    return 'q90'


def tracked_text():
    """Docs, skills, tools and tests: where links to pictures live (not the game's data, built files or language packs)."""
    out = subprocess.run(['git', '-C', str(ROOT), 'ls-files', 'docs', '.claude', 'tools', 'tests', '*.md'], capture_output=True, text=True).stdout.split('\n')
    return [f for f in out if f.endswith(TEXT) and not f.startswith(('docs/screens/', 'docs/balance/', 'tests/golden/'))]


def rewrite(pairs):
    """pairs: (old repo path, new repo path). Replace '<folder>/<name>.<ext>' tails that name exactly one tracked file."""
    allf = subprocess.run(['git', '-C', str(ROOT), 'ls-files'], capture_output=True, text=True).stdout.split('\n')
    tails = {}
    for f in allf:
        t = '/'.join(f.split('/')[-2:])
        tails[t] = tails.get(t, 0) + 1
    subs = []
    for old, new in pairs:
        t = '/'.join(old.split('/')[-2:])
        if tails.get(t, 0) > 1:
            print(f'  link tail {t} names {tails[t]} files: links not rewritten')
            continue
        subs.append((t, '/'.join(new.split('/')[-2:])))
    if not subs:
        return 0
    to = dict(subs)
    rx = re.compile(r'(?<![\w.-])(' + '|'.join(re.escape(a) for a in sorted(to, key=len, reverse=True)) + r')(?![\w-])')
    changed = 0
    for f in tracked_text():
        p = ROOT / f
        try:
            s = p.read_text()
        except (OSError, UnicodeDecodeError):
            continue
        s2 = rx.sub(lambda m: to[m.group(1)], s)
        if s2 != s:
            p.write_text(s2)
            changed += 1
    return changed


def main(argv):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('files', nargs='+'); ap.add_argument('--to'); ap.add_argument('--rewrite', action='store_true')
    ap.add_argument('--delete', action='store_true')
    o = ap.parse_args(argv)
    pairs, before, after, kinds = [], 0, 0, {}
    for f in o.files:
        src = Path(f).resolve()
        if src.suffix.lower() == '.webp':
            continue
        dest = (Path(o.to).resolve() if o.to else src.parent) / (src.stem + '.webp')
        dest.parent.mkdir(parents=True, exist_ok=True)
        try:
            k = convert(src, dest)
        except Exception as e:  # a broken picture stays as it is
            print(f'  FAILED {f}: {e}')
            continue
        kinds[k] = kinds.get(k, 0) + 1
        before += src.stat().st_size; after += dest.stat().st_size
        try:
            pairs.append((src.relative_to(ROOT).as_posix(), dest.relative_to(ROOT).as_posix()))
        except ValueError:
            pass
        if o.delete:
            src.unlink()
    n = rewrite(pairs) if o.rewrite and pairs else 0
    print(f'webp: {sum(kinds.values())} converted {kinds}, {before / 1e6:.1f} MB -> {after / 1e6:.1f} MB'
          + (f'; links rewritten in {n} files' if o.rewrite else ''))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
