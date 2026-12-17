#!/usr/bin/env python3
"""Card art helper (SHRINK4, 2026-12-18). canonical/cards.json holds `"art": "art/cards/<id>.png"` (a path), no longer the base64
data URI (49 MB). Every reader accepts BOTH forms through art_bytes(); every writer goes through set_art_file().
  python3 tools/card_art.py --migrate   turn every data-URI art into its file and path (idempotent; a differing URI wins, it is what players see)
  python3 tools/card_art.py --check     exit 1 on any data-URI art or a path whose file is missing
"""
import base64, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CARDS = os.path.join(ROOT, 'canonical', 'cards.json')
_URI = re.compile(r'^data:image/[a-z+]+;base64,(.*)$', re.S)


def art_path(cid):
    return 'art/cards/%s.png' % cid


def art_bytes(card_or_art, root=ROOT):
    """Bytes of a card's art from either form (repo path or data URI), or None. Accepts a card dict or the art string."""
    a = card_or_art.get('art') if isinstance(card_or_art, dict) else card_or_art
    if not isinstance(a, str) or not a: return None
    m = _URI.match(a)
    if m: return base64.b64decode(m.group(1))
    p = os.path.join(root, a)
    return open(p, 'rb').read() if os.path.isfile(p) else None


def has_art(card):
    return art_bytes(card) is not None


def set_art_file(cid, data, root=ROOT):
    """Write art/cards/<cid>.png when the bytes differ; return the repo path to store in cards.json."""
    rel = art_path(cid); p = os.path.join(root, rel)
    if not (os.path.isfile(p) and open(p, 'rb').read() == data):
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, 'wb') as fh: fh.write(data)
    return rel


def uri_to_path(cid, uri, root=ROOT):
    """A data URI in, its file written, the path out (a non-URI string comes back unchanged)."""
    m = _URI.match(uri or '')
    return set_art_file(cid, base64.b64decode(m.group(1)), root) if m else uri


def _scan(text):
    """[(id, uri_start, uri_end)] of every data-URI art line in cards.json text (2-space list, 4-space keys)."""
    out = []
    for m in re.finditer(r'\n    "art": "(data:image/[a-z+]+;base64,[^"]*)"', text):
        b = text.rfind('\n  {\n', 0, m.start())   # the card's own block (a few cards list "art" before "id")
        e = text.find('\n  }', m.end())
        cid = re.search(r'\n    "id": "([^"]+)"', text[b:e]).group(1)
        out.append((cid, m.start(1), m.end(1)))
    return out


def migrate(path=CARDS, root=ROOT):
    text = open(path, encoding='utf-8').read()
    todo = _scan(text); changed = 0
    for cid, s, e in reversed(todo):
        rel = uri_to_path(cid, text[s:e], root)
        text = text[:s] + rel + text[e:]
    if todo:
        json.loads(text)  # still valid JSON, or fail before writing
        open(path, 'w', encoding='utf-8').write(text)
    print('%d to move' % len(todo) if not todo else 'moved %d card arts to art/cards/<id>.png' % len(todo))
    return len(todo)


def check(path=CARDS, root=ROOT):
    bad = []
    for c in json.load(open(path, encoding='utf-8')):
        a = c.get('art')
        if not a: continue
        if a.startswith('data:'): bad.append('%s: data-URI art (run python3 tools/card_art.py --migrate)' % c['id'])
        elif not os.path.isfile(os.path.join(root, a)): bad.append('%s: art file missing (%s)' % (c['id'], a))
    for b in bad[:20]: print('FAIL', b)
    if not bad: print('card art ok: every art is a path to an existing file')
    return not bad


if __name__ == '__main__':
    if '--migrate' in sys.argv: migrate()
    elif '--check' in sys.argv: sys.exit(0 if check() else 1)
    else: print(__doc__)
