# Field-level 3-way merge of canonical/cards.json (2026-10-21, workflow audit). Run during an open merge.
# Per card (by id) and per top-level field: a field changed on one side only takes that side (including removals); both sides
# making the same change is fine; both changing it differently is a real conflict, listed, and the file is left untouched.
# Card order follows ours; cards only theirs added are appended in their order. Writes the file in its usual format
# (indent 2, ASCII escapes), so an unchanged card stays byte-identical.
import json, os, subprocess, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import card_art  # 2026-12-18 (SHRINK4): card art is a path (art/cards/<id>.png); a branch cut before the flip may still carry a data URI
P = 'canonical/cards.json'
def show(ref):
    return json.loads(subprocess.check_output(['git', 'show', f'{ref}:{P}']))
mb = subprocess.check_output(['git', 'merge-base', 'HEAD', 'MERGE_HEAD']).decode().strip()
base, ours, theirs = show(mb), show('HEAD'), show('MERGE_HEAD')
def git_bytes(ref, path):
    try: return subprocess.check_output(['git', 'show', f'{ref}:{path}'], stderr=subprocess.DEVNULL)
    except subprocess.CalledProcessError: return None
art_notes, art_conflicts = [], []
def norm_art(cards, side):
    # 2026-12-18 (SHRINK4): every side's data-URI art becomes the path, so the merge compares paths. A URI on their side that differs from
    # the file in the tree and from the base picture is a new picture: its bytes are written to the file (printed), unless ours changed it too.
    for c in cards:
        a = c.get('art')
        if not isinstance(a, str) or not a.startswith('data:'): continue
        data = card_art.art_bytes(a); rel = card_art.art_path(c['id']); cur = card_art.art_bytes(rel)
        if side == 'theirs' and data != cur:
            bm = next((x for x in base if x['id'] == c['id']), None)
            bb = card_art.art_bytes(bm['art']) if bm and (bm.get('art') or '').startswith('data:') else git_bytes(mb, rel)
            if data != bb:
                if cur is None or cur == bb: card_art.set_art_file(c['id'], data); art_notes.append(f'{c["id"]}: new art from their branch written to {rel}')
                else: art_conflicts.append(f'{c["id"]}.art (both sides changed the picture)')
        c['art'] = rel
for _cards, _side in ((theirs, 'theirs'), (base, 'base'), (ours, 'ours')): norm_art(_cards, _side)  # theirs first: it reads the base's data: art
B = {c['id']: c for c in base}; T = {c['id']: c for c in theirs}; O = {c['id']: c for c in ours}
MISSING = object()
conflicts, out = [], []
def merge_card(cid, b, o, t):
    if t is None:  # removed on their side
        return None if b is not None and o == b else o
    if b is None and o is not None and o != t:
        conflicts.append(f'{cid}: added on both sides with different data'); return o
    r = {}
    for k in list(o.keys()) + [k for k in t.keys() if k not in o]:
        bv, ov, tv = b.get(k, MISSING), o.get(k, MISSING), t.get(k, MISSING)
        if ov == tv: v = ov
        elif ov == bv: v = tv
        elif tv == bv: v = ov
        else: conflicts.append(f'{cid}.{k}'); v = ov
        if v is not MISSING: r[k] = v
    return r
for c in ours:
    m = merge_card(c['id'], B.get(c['id']), c, T.get(c['id']))
    if m is not None: out.append(m)
for c in theirs:
    if c['id'] not in O and c['id'] not in B: out.append(c)
conflicts += art_conflicts
for n in art_notes: print('merge_cards: ' + n)
if conflicts:
    print('merge_cards: real conflicts, resolve by hand:\n  ' + '\n  '.join(conflicts[:30])); sys.exit(1)
open(P, 'w', encoding='utf-8').write(json.dumps(out, indent=2, ensure_ascii=True) + '\n')
print(f'merge_cards: {len(out)} cards merged field by field')
