#!/usr/bin/env python3
"""Turn a saved browser read of PixelLab's gallery into PNG files (owner 2026-12-30 15:23: no Save clicks).

The gallery holds its pictures inline (data:image/png;base64). The page read in .claude/skills/pixellab-pull
returns them as JSON; the result is too long for the chat, so the harness saves it to a file. This reads that file.

  python3 tools/art/pull_page.py <saved result .txt> --out art/staging/<pkg>/raw [--match "words of the prompt"]
Pictures already in --out (same bytes) are skipped. Prints one line per picture; index.json keeps prompt and size.
"""
import argparse, base64, hashlib, io, json, os, re, sys
from PIL import Image

def rows(path):
    d = json.load(open(path))
    if isinstance(d, list) and d and isinstance(d[0], dict) and 'text' in d[0]:
        text = d[0]['text']
        d, _ = json.JSONDecoder().raw_decode(text[re.search(r'["\[{]', text).start():])  # a note may follow the value
    d = json.loads(d) if isinstance(d, str) else d
    return d['pics'] if isinstance(d, dict) else d

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('file'); ap.add_argument('--out', required=True); ap.add_argument('--match', default='')
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    ix_path = os.path.join(a.out, 'index.json')
    index = json.load(open(ix_path)) if os.path.exists(ix_path) else {}
    new = bad = 0
    for r in rows(a.file):
        if a.match.lower() not in r['alt'].lower(): continue
        raw = base64.b64decode(r['src'].split(',', 1)[1])
        key = hashlib.sha1(raw).hexdigest()[:10]
        if key in index: continue
        try:
            im = Image.open(io.BytesIO(raw)); im.load()
            assert im.size == (r['w'], r['h']), f"size {im.size} is not {r['w']}x{r['h']}"
        except Exception as e:
            bad += 1; print('BAD ', r['alt'][:60], e); continue
        name = (re.sub(r'[^a-z0-9]+', '-', r['alt'].lower()).strip('-')[:40] or 'picture') + '-' + key + '.png'
        open(os.path.join(a.out, name), 'wb').write(raw)
        index[key] = {'file': name, 'prompt': r['alt'], 'w': r['w'], 'h': r['h']}
        new += 1; print('new ', name, f"{r['w']}x{r['h']}")
    json.dump(index, open(ix_path, 'w'), indent=1, ensure_ascii=False)
    print(f'{new} new, {bad} bad, {len(index)} in {a.out}')
    return 1 if bad else 0

if __name__ == '__main__':
    sys.exit(main())
