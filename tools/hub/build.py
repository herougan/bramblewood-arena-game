#!/usr/bin/env python3
"""One command that builds and checks the Master Hub (2026-11-07, package HUB3; owner: the hub should be maintainable by any agent).

    python3 tools/hub/build.py                 build .hub/, splice the guide docs, check it
    python3 tools/hub/build.py --check-only    only check the existing .hub/index.html
    python3 tools/hub/build.py --refresh-guide <published index.html>
                                               after a build: save the guide docs this build lacks (project-only docs, see below)
                                               from a published copy into tools/hub/guide-snapshot.html
    python3 tools/hub/build.py --no-shots      skip the Playwright check (size and file count are still checked)

Steps: (0) tools/effects-lab/build.py rebuilds the Effects Lab page (.fxcat/effects.html, 2026-11-11);
(1) tools/hub/build_hub.py writes .hub/ (HUB_URL defaults to the published hub so links to the hub become tab links);
(2) the guide splice: Claude's guide tab shows docs that live only in the claude.ai Project ("claude/<doc>.md"). When this checkout has no
    .guide-src/ for them, their rendered pages come from tools/hub/guide-snapshot.html (committed, refreshed with --refresh-guide);
(3) the check: index.html under 15.0 MB (served over http, because the page fetches lazy/ and search-index.json), file count under the artifact cap, every tab renders text and throws no page error.
Publishing is not done here: the coordinator publishes .hub/ with the Artifact tool (docs/workflows/release.md, hub section)."""
import functools, glob, http.server, json, os, re, socketserver, subprocess, sys, tempfile, threading

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, '.hub'); INDEX = os.path.join(OUT, 'index.html')
SNAP = os.path.join(ROOT, 'tools', 'hub', 'guide-snapshot.html')
HUB_URL = 'https://claude.ai/artifact/45sGJuWwy9T6ocC1D4K99J'
# 2026-11-07 (HUB4): the publisher refuses a page over 16 MiB once it has added its syntax-highlight runtime (~0.6 MB), so the real ceiling is about 15.4 MB.
# The check fails above 15.0 MB (decimal, 15,000,000 bytes), a margin for the runtime and for growth.
LIMIT = 15_000_000; MAX_FILES = 495
TABS = ['master', 'review', 'actions', 'cards', 'balance', 'ctable', 'mapcards', 'decisions', 'guide', 'changelog', 'doclib', 'battlefields']
GUIDE_HEAD = '<h2>The docs</h2><p class="note">Snapshots of the project docs at build time. The project copy is the source of truth. Pick one in the table above.</p>'
SUB = '<div class="subpane" data-group="guide" id="doc-'

def split_chunks(s, start):
    """The guide's subpanes in s from `start`: {id: (begin, end)}; the last one ends where its div closes."""
    body = s[start:]; st = [m.start() for m in re.finditer(re.escape(SUB), body)]; out = {}
    for i, k in enumerate(st):
        cid = re.match(re.escape(SUB) + r'([^"]+)"', body[k:]).group(1)
        if i + 1 < len(st): e = start + st[i + 1]
        else:
            depth = 0; e = None
            for m in re.finditer(r'<div\b|</div>', body[k:]):
                depth += 1 if m.group(0) != '</div>' else -1
                if depth == 0: e = start + k + m.end(); break
        out['doc-' + cid] = (start + k, e)
    return out

def guide_region(s):
    return s.index(GUIDE_HEAD) + len(GUIDE_HEAD)

def guide_file(out_dir):
    """2026-11-07 (HUB4): the file that holds Claude's guide: index.html (older builds) or the lazy/ file the build moved it to."""
    for f in [os.path.join(out_dir, 'index.html')] + sorted(glob.glob(os.path.join(out_dir, 'lazy', '*.html'))):
        if GUIDE_HEAD in open(f, encoding='utf-8').read(): return f
    raise SystemExit('guide docs not found in ' + out_dir)

def splice_guide():
    if not os.path.exists(SNAP): print('guide splice: no snapshot, skipped'); return
    gf = guide_file(OUT); new = open(gf, encoding='utf-8').read(); snap = open(SNAP, encoding='utf-8').read()
    have = split_chunks(new, guide_region(new)); snc = split_chunks(snap, 0)
    missing = [k for k in snc if k not in have]
    add = ''.join(snap[snc[k][0]:snc[k][1]] for k in missing)
    first = min(v[0] for v in have.values())
    open(gf, 'w', encoding='utf-8').write(new[:first] + add + new[first:])
    print('guide splice: added', [k[4:] for k in missing])

def refresh_guide(published):
    run_build_hub()  # a fresh build without the splice, so only the docs this checkout cannot render are saved
    new = open(guide_file(OUT), encoding='utf-8').read(); old = open(guide_file(os.path.dirname(os.path.abspath(published))) if not GUIDE_HEAD in open(published, encoding='utf-8').read() else published, encoding='utf-8').read()
    have = split_chunks(new, guide_region(new)); oc = split_chunks(old, guide_region(old))
    miss = [k for k in oc if k not in have]
    open(SNAP, 'w', encoding='utf-8').write(''.join(old[oc[k][0]:oc[k][1]] for k in miss))
    print('guide snapshot saved:', [k[4:] for k in miss], os.path.getsize(SNAP), 'bytes')

# 2026-11-29 (HUB8, owner 17:31: "on the "every combo used" section - can we make it dynamic - reacting to our updates?"): the two generated effects docs
# (the 🧩 Effects tab) are remade from the built game whenever index.html is newer than a doc or a doc's stamp "(build <id>)" is not version.json's build id.
# build_hub.py calls refresh_effects_docs() before it reads them. Nothing changed: two stat calls and two short reads. No Chromium: the last docs stay, one warning.
FX_DOCS = [('effects-cards-0-20.md', 'effects_cards_0_20.js'), ('effects-0-20.md', 'effects_0_20.js')]
def effects_docs_stale(root=ROOT):
    """Why the effects docs are out of date ([] = fresh, or no built game to read)."""
    idx = os.path.join(root, 'index.html')
    if not os.path.exists(idx): return []
    try: bid = json.load(open(os.path.join(root, 'version.json'), encoding='utf-8')).get('build', '')
    except Exception: bid = ''
    why = []
    for doc, _ in FX_DOCS:
        p = os.path.join(root, 'docs', doc)
        if not os.path.exists(p): why.append(doc + ' missing'); continue
        if os.path.getmtime(idx) > os.path.getmtime(p): why.append('index.html is newer than ' + doc)
        m = re.search(r'from the built game \(build ([^)]*)\)', open(p, encoding='utf-8').read(2000))
        if bid and (not m or m.group(1) != bid): why.append(f'{doc} is from build {m.group(1) if m else "?"}, the game is {bid}')
    return why

def refresh_effects_docs(root=ROOT):
    """Regenerate the effects docs if stale: 'fresh', 'regenerated' or 'kept' (a generator failed, e.g. no Chromium: the last docs stay)."""
    why = effects_docs_stale(root)
    if not why: print('effects docs: up to date'); return 'fresh'
    gens = [os.path.join(root, 'tools', 'hub', g) for _, g in FX_DOCS]
    try:
        ps = [subprocess.Popen(['node', g], cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True) for g in gens]  # both at once: ~5 s
        res = [(pr.communicate(timeout=300), pr.returncode) for pr in ps]
        err = [(o[1] or o[0]).strip().splitlines() for o, rc in res if rc]
    except Exception as e: err = [[str(e)]]
    if err:
        print('WARNING: effects docs not regenerated, the last ones stay (' + why[0] + '): ' + ((err[0] or ['?'])[-1])[:200]); return 'kept'
    print('effects docs: regenerated (' + why[0] + ')'); return 'regenerated'

LAB_BUILD = os.path.join(ROOT, 'tools', 'effects-lab', 'build.py')
def build_lab():
    """2026-11-11 (package LAB3): the ✨ Effects Lab tab is .fxcat/effects.html. Rebuild it first, so the hub shows the current Lab (its
    "Ideas 11-11" tab, bramblewood-fx-ideas2.js) and not a cache built weeks ago. A failed Lab build keeps the cached page; check() says so."""
    r = subprocess.run([sys.executable, LAB_BUILD], cwd=ROOT, capture_output=True, text=True)
    print('effects lab:', 'built' if r.returncode == 0 else 'build FAILED, the cached page is used: ' + (r.stderr or r.stdout).strip()[-300:])

CHECK_JS = '''(tab)=>{ const p = document.querySelector('#p-' + tab); return p ? p.innerText.length : -1; }'''
class _Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve():
    """2026-11-07 (HUB4): the page fetches search-index.json and lazy/*.html, which a file:// page cannot do, so the check serves .hub/ on localhost."""
    srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(_Quiet, directory=OUT)); srv.allow_reuse_address = True
    threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, f'http://127.0.0.1:{srv.server_address[1]}/'

def check(shots=True):
    ok = True; size = os.path.getsize(INDEX)
    nfiles = sum(len(fs) for _, _, fs in os.walk(OUT))
    big = sorted(((os.path.getsize(os.path.join(dp, f)), os.path.relpath(os.path.join(dp, f), OUT)) for dp, _, fs in os.walk(OUT) for f in fs), reverse=True)[:3]
    print(f'check: index.html {size / 1048576:.2f} MB (limit 15 MB), {nfiles} files (cap {MAX_FILES}); largest files: ' + ', '.join(f'{n} {b / 1048576:.1f} MB' for b, n in big))
    if size >= LIMIT: print('FAIL: index.html is over 15.0 MB (the publisher refuses 16 MiB once it adds its code-highlight runtime)'); ok = False
    if nfiles > MAX_FILES: print('FAIL: too many files'); ok = False
    lab = os.path.join(OUT, 'effects.html'); labtxt = open(lab, encoding='utf-8').read() if os.path.exists(lab) else ''
    if 'id="ideas2"' not in labtxt or 'IdeasFX2' not in labtxt:  # 2026-11-11 (LAB3): the Lab tab has the "Ideas 11-11" candidates
        print('FAIL: effects.html has no "Ideas 11-11" tab (IdeasFX2): python3 tools/effects-lab/build.py, then build the hub again'); ok = False
    if shots:
        from playwright.sync_api import sync_playwright
        srv, base = serve()
        with sync_playwright() as p:
            b = p.chromium.launch(); errs = []
            for tab in TABS:
                pg = b.new_page(viewport={'width': 1366, 'height': 900}); pg.on('pageerror', lambda e, t=tab: errs.append(f'{t}: {e}'))
                pg.goto(base + 'index.html#' + tab); pg.wait_for_timeout(1500)
                n = pg.evaluate(CHECK_JS, tab); print(f'  tab {tab}: {n} chars')
                if n <= 0: ok = False
                pg.close()
            b.close()
        srv.shutdown()
        if errs: print('FAIL: page errors', errs[:4]); ok = False
    print('hub check:', 'ok' if ok else 'FAILED'); return ok

def run_build_hub():
    env = dict(os.environ); env.setdefault('HUB_URL', HUB_URL); env['PYTHONHASHSEED'] = '0'  # fixed hash seed: set order, and so the page, is the same every build (diffable)
    return subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'hub', 'build_hub.py')], env=env, cwd=ROOT).returncode

def main(a):
    if '--check-only' in a: return 0 if check('--no-shots' not in a) else 1
    if '--refresh-guide' in a: refresh_guide(a[a.index('--refresh-guide') + 1]); return 0
    dm = os.path.join(ROOT, 'docs', 'decisions.md'); before = open(dm, 'rb').read() if os.path.exists(dm) else b''
    build_lab()
    r = run_build_hub()
    if r: return r
    if (open(dm, 'rb').read() if os.path.exists(dm) else b'') != before:
        # build_hub.py regenerates docs/decisions.md from decisions.json after it has already read the old one for Claude's guide tab: build again
        print('docs/decisions.md was regenerated; building again so the guide tab shows it'); r = run_build_hub()
        if r: return r
    splice_guide()
    return 0 if check('--no-shots' not in a) else 1

if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
