#!/usr/bin/env python3
"""One command that builds and checks the Master Hub (2026-11-07, package HUB3; owner: the hub should be maintainable by any agent).

    python3 tools/hub/build.py                 build .hub/ and check it
    python3 tools/hub/build.py --check-only    only check the existing .hub/
    python3 tools/hub/build.py --no-shots      skip the browser check (size and file count are still checked)

Steps: (0) tools/effects-lab/build.py rebuilds the Effects Lab page (.fxcat/effects.html, 2026-11-11);
(1) tools/hub/build_hub.py writes .hub/ (HUB_URL defaults to the published hub so links to the hub become tab links);
(2) the check. 2026-12-06 (package HUB5X, six tabs): index.html under 1.5 MB (was 15 MB; the owner asked for a small hub), the file count under
    the artifact cap, the whole .hub reported by size; in Chromium at 1366 px and 390 px: every view of the six tabs renders text, the three framed
    pages (Effects Lab, VFX Playground, Visual Library) load with text, a card's detail opens with its level table, the search finds results, the six
    tab buttons sit on one row at 390 px, and no page error. Claude's guide (and its snapshot splice) left the hub with HUB5X.
    2026-12-06 (HUB6): the VFX tab is one page (tags + filters, checked), Art keeps two views, the Visual Library frame is gone.
    2026-12-06 (HUB5Xb): + the Special monsters view renders, a card's Edit mode opens with its three stat inputs, the budget constants show their tiles and
    the cost editor its rows and Apply buttons.
Publishing is not done here: the coordinator publishes .hub/ with the Artifact tool (docs/workflows/release.md, hub section)."""
import functools, glob, http.server, json, os, re, socketserver, subprocess, sys, tempfile, threading
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import card_art  # 2026-12-18 (SHRINK4)

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, '.hub'); INDEX = os.path.join(OUT, 'index.html')
HUB_URL = 'https://claude.ai/artifact/45sGJuWwy9T6ocC1D4K99J'
# 2026-11-07 (HUB4): the publisher refuses a page over 16 MiB. 2026-12-06 (HUB5X): the hub is six tabs and index.html must stay under 1.5 MB (decimal);
# the whole .hub is printed (the Effects Lab page and its assets are most of it).
LIMIT = 1_500_000; MAX_FILES = 495
TABS = ['actions', 'cards', 'skills', 'premier', 'symm', 'biomes', 'fields', 'monsters', 'art', 'battlefields', 'gallery', 'vfx', 'docs', 'live']   # views whose panel text is counted (monsters: HUB5Xb)
SKP_JS = "(()=>{ const P = document.getElementById('p-VIEW'), sk = CARDS.skills || {}; const names = [...P.querySelectorAll('.bm-chip, .sl-p b, .pr-sk[data-k] b')].map(x=> x.childNodes[0].textContent.trim()); const bad = names.filter(t=> sk[t] && sk[t][0] !== t); return {rows: P.querySelectorAll('tbody tr').length, chips: names.length, bad: bad.length}; })()"
FRAMES = ['lab', 'playground']                                                         # views that are a framed page
SIX = ['actions', 'premier', 'cards', 'gallery', 'vfx', 'docs']   # 2026-12-24 (HUBPREM1): the main tabs; Biomes (with the Art views) is a page under Docs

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
FRAME_JS = '''(tab)=>{ const f = document.querySelector('#p-' + tab + ' iframe'); try{ return f && f.contentDocument && f.contentDocument.body ? f.contentDocument.body.innerText.length : -1; }catch(e){ return -2; } }'''
ROW_JS = '''()=>{ const b = [...document.querySelectorAll('nav.tabs6 [role=tab]')], n = document.querySelector('nav.tabs6');
  return {n: b.length, rows: new Set(b.map(x=> Math.round(x.getBoundingClientRect().top))).size, over: n.scrollWidth - n.clientWidth}; }'''
class _Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve():
    """2026-11-07 (HUB4): the page fetches search-index.json and lazy/*.html, which a file:// page cannot do, so the check serves .hub/ on localhost."""
    srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(_Quiet, directory=OUT)); srv.allow_reuse_address = True
    threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, f'http://127.0.0.1:{srv.server_address[1]}/'

def check(shots=True):
    ok = True; size = os.path.getsize(INDEX)
    files = [os.path.join(dp, f) for dp, _, fs in os.walk(OUT) for f in fs]; nfiles = len(files); total = sum(os.path.getsize(f) for f in files)
    big = sorted(((os.path.getsize(f), os.path.relpath(f, OUT)) for f in files), reverse=True)[:4]
    print(f'check: index.html {size / 1e6:.2f} MB (limit {LIMIT / 1e6:.1f} MB), {nfiles} files (cap {MAX_FILES}), whole .hub {total / 1e6:.1f} MB; largest: ' + ', '.join(f'{n} {b / 1e6:.1f} MB' for b, n in big))
    if size >= LIMIT: print(f'FAIL: index.html is over {LIMIT / 1e6:.1f} MB: move a block into a lazy file (build_hub.py LAZY_MIN) or cut it'); ok = False
    if nfiles > MAX_FILES: print('FAIL: too many files'); ok = False
    lab = os.path.join(OUT, 'effects.html'); labtxt = open(lab, encoding='utf-8').read() if os.path.exists(lab) else ''
    if 'id="ideas2"' not in labtxt or 'IdeasFX2' not in labtxt:  # 2026-11-11 (LAB3): the Lab tab has the "Ideas 11-11" candidates
        print('FAIL: effects.html has no "Ideas 11-11" tab (IdeasFX2): python3 tools/effects-lab/build.py, then build the hub again'); ok = False
    for f in ('playground.html', 'cards-thumbs.webp', 'search-index.json', 'lazy/cards-detail.json', 'lazy/vfx.json', 'lazy/artgal.json'):
        if not os.path.exists(os.path.join(OUT, f)): print('FAIL: .hub/' + f + ' is missing'); ok = False
    if shots:
        from playwright.sync_api import sync_playwright
        srv, base = serve()
        with sync_playwright() as p:
            b = p.chromium.launch(); errs = []
            for w, h in ((1366, 900), (390, 844)):
                for tab in TABS + FRAMES:
                    pg = b.new_page(viewport={'width': w, 'height': h}); pg.on('pageerror', lambda e, t=tab, w=w: errs.append(f'{t} @{w}: {e}'))
                    pg.goto(base + 'index.html#' + tab); pg.wait_for_timeout(1200)
                    if tab in FRAMES:
                        n = -1
                        for _ in range(30):
                            n = pg.evaluate(FRAME_JS, tab)
                            if n > 0: break
                            pg.wait_for_timeout(500)
                    else: n = pg.evaluate(CHECK_JS, tab)
                    if w == 1366: print(f'  view {tab}: {n} chars')
                    if n <= 0: print(f'FAIL: view {tab} @{w}px shows no text ({n})'); ok = False
                    pg.close()
                pg = b.new_page(viewport={'width': w, 'height': h}); pg.on('pageerror', lambda e, w=w: errs.append(f'cards/search @{w}: {e}'))
                pg.goto(base + 'index.html#cards'); pg.wait_for_timeout(1200)
                r = pg.evaluate(ROW_JS)
                if r['n'] != len(SIX) or r['rows'] != 1 or r['over'] > 1: print(f'FAIL: @{w}px the tab bar is not {len(SIX)} buttons on one row ({r})'); ok = False
                for g in SIX:
                    pg.click(f'[data-grp="{g}"]'); pg.wait_for_timeout(250)
                    if pg.evaluate("document.querySelector('main > .panel:not([hidden])') ? 1 : 0") != 1: print(f'FAIL: tab {g} @{w}px shows no view'); ok = False
                pg.click('[data-grp="cards"]'); pg.wait_for_timeout(300); pg.click('#cdGrid .cd'); pg.wait_for_timeout(500)
                rows = pg.evaluate("document.getElementById('cdSheet').hidden ? -1 : document.querySelectorAll('#cdBody .lv-t tbody tr').length")
                if rows <= 0: print(f'FAIL: @{w}px a card detail did not open with its level table ({rows})'); ok = False
                # 2026-12-06 (HUB5Xb): the editors: a card's Edit mode, the budget constants and the cost editor with its measured column and Apply
                ed = -1
                if pg.evaluate("(()=>{ const c = CARDS.cards.find(x=> !x.tok && hub.cardEditor && hub.cardEditor.has(x.id)); if(c) hub.openCard(c.id); return !!c; })()"):
                    pg.click('#cdBody [data-cedit]'); pg.wait_for_timeout(300)
                    ed = pg.evaluate("document.querySelectorAll('#cdEdit:not([hidden]) input[data-stat]').length")
                pg.keyboard.press('Escape')
                pg.evaluate("location.hash = 'art'"); pg.wait_for_timeout(600); ai = pg.evaluate(ART_JS)
                if w == 1366: print(f'  art queue: {len(ai)} cards listed, thumbs checked against their own art'); ok = art_thumb_ok(ai) and ok
                pg.evaluate("location.hash = 'budget'"); pg.wait_for_timeout(600)
                tiles = pg.evaluate("document.querySelectorAll('#hbSum .sc-tile').length + '/' + document.querySelectorAll('#hbBody input[data-const]').length")
                pg.evaluate("location.hash = 'costs'"); pg.wait_for_timeout(600)
                cost = pg.evaluate("document.querySelectorAll('#scRows .sc-row').length + '/' + document.querySelectorAll('#scRows .sc-apply').length")
                if w == 1366: print(f'  editors: card Edit {ed} inputs; budget tiles / constants {tiles}; cost rows / Apply buttons {cost}')
                if ed != 3 or tiles.startswith('0') or cost.startswith('0') or cost.endswith('/0'): print(f'FAIL: @{w}px an editor did not render (card {ed}, budget {tiles}, costs {cost})'); ok = False
                # 2026-12-06 (HUB6): the one VFX page lists every effect with the three tags, and its filters narrow the list
                pg.evaluate("location.hash = 'vfx'"); pg.wait_for_timeout(600)
                vx = pg.evaluate("document.querySelectorAll('#vxList .vx').length + '/' + document.getElementById('vxN').textContent")
                pg.select_option('#vxS', 'previous'); pg.wait_for_timeout(200)
                vp = pg.evaluate("[...document.querySelectorAll('#vxList .vx .vx-existing, #vxList .vx .vx-proposed')].length + '/' + document.querySelectorAll('#vxList .vx .vx-previous').length")
                if w == 1366: print(f'  vfx page: {vx}; previous filter (other tags / previous): {vp}')
                if vx.startswith('0') or not vp.startswith('0/') or vp.endswith('/0'): print(f'FAIL: @{w}px the VFX page or its status filter did not work ({vx}, {vp})'); ok = False
                # 2026-12-06 (HUB7): no skill is named by its data key where the game has a label (Stampede, not overwhelm); 2026-12-24 (HUBPREM1): on the Premier
                # skills tab (a row per map, element styles) and Biomes, which is reached from the Docs index
                sp = []
                pg.evaluate("location.hash = 'premier'"); pg.wait_for_timeout(600); sp.append(pg.evaluate(SKP_JS.replace('VIEW', 'premier')))
                fam = pg.evaluate("[...new Set([...document.querySelectorAll('#p-premier tbody .pr-sk')].map(x=> getComputedStyle(x).fontFamily + getComputedStyle(x).fontStyle + getComputedStyle(x).textTransform + getComputedStyle(x).fontVariantCaps + getComputedStyle(x).fontWeight))].length")
                pg.click('[data-grp="docs"]'); pg.wait_for_timeout(200); pg.click('#p-docs .dc-page button'); pg.wait_for_timeout(600)
                on = pg.evaluate("!document.getElementById('p-biomes').hidden && document.querySelector('[data-grp=docs]').getAttribute('aria-selected') === 'true'")
                sp.append(pg.evaluate(SKP_JS.replace('VIEW', 'biomes')))
                if w == 1366: print(f'  premier skills: {sp[0]["rows"]} map rows, {sp[0]["chips"]} skill names, {fam} type treatments; Docs -> Biomes: {on}; data keys shown instead of the label: {sp[0]["bad"] + sp[1]["bad"]}')
                if sp[0]['rows'] < 40 or sp[0]['chips'] < 50 or sp[0]['bad'] or sp[1]['bad'] or fam < 8 or not on: print(f'FAIL: @{w}px Premier skills / Biomes under Docs ({sp}, {fam}, {on})'); ok = False
                # 2026-12-12 (HUBART1): the 🎨 Art tab: every sub-tab lists its pictures, its atlas file exists and loads, a click opens the larger view, the search narrows
                pg.evaluate("location.hash = 'gallery'"); pg.wait_for_timeout(600)
                ag = []
                for tid in pg.evaluate("[...document.querySelectorAll('#agTabs button')].map(b=> b.dataset.ag)"):
                    pg.click(f'#agTabs [data-ag="{tid}"]'); pg.wait_for_timeout(120)
                    ag.append((tid, pg.evaluate("document.querySelectorAll('#agList .ag-i').length"), pg.evaluate("(async()=>{ const t = document.querySelector('#agList .ag-t'); if(!t) return -1; const u = t.style.backgroundImage.slice(5, -2); const i = new Image(); i.src = u; try{ await i.decode(); }catch(e){ return 0; } return i.naturalWidth; })()")))
                bad = [a for a in ag if a[1] <= 0 or a[2] <= 0]
                pg.click('#agTabs [data-ag="cards"]'); pg.wait_for_timeout(150); pg.fill('#agQ', 'otter'); pg.wait_for_timeout(150)
                nq = pg.evaluate("document.querySelectorAll('#agList .ag-i').length"); pg.click('#agList .ag-i'); pg.wait_for_timeout(200)
                lb = pg.evaluate("!document.getElementById('agBox').hidden && document.querySelector('#agBox .ag-t').offsetWidth > 100"); pg.keyboard.press('Escape')
                if w == 1366: print('  art tab: ' + ', '.join(f'{a[0]} {a[1]}' for a in ag) + f'; card search "otter": {nq}; larger view opens: {lb}')
                if bad or len(ag) < 13 or nq <= 0 or not lb: print(f'FAIL: @{w}px the Art tab ({bad}, {len(ag)} sub-tabs, search {nq}, larger view {lb})'); ok = False
                pg.evaluate("location.hash = 'cards'"); pg.wait_for_timeout(300)
                pg.fill('#hubQ', 'otter'); pg.wait_for_timeout(400)
                hits = pg.evaluate("document.querySelectorAll('#hubRes .hs-i').length")
                pg.fill('#hubQ', 'savanna'); pg.wait_for_timeout(400)
                types = pg.evaluate("[...document.querySelectorAll('#hubRes .hs-g')].map(g=> g.textContent.split(' ')[1]).join(',')")
                if w == 1366: print(f'  card detail: {rows} level rows; search "otter": {hits} results; "savanna" groups: {types}')
                if hits <= 0 or 'Biome' not in types: print(f'FAIL: @{w}px the search found too little ({hits}, {types})'); ok = False
                pg.close()
            ok = live_check(b, base) and ok   # 2026-12-16 (LIVEHUB1)
            b.close()
        srv.shutdown()
        if errs: print('FAIL: page errors', errs[:4]); ok = False
    ok = check_art_flags() and ok
    print('hub check:', 'ok' if ok else 'FAILED'); return ok

LIVE_JS = """()=>{ const P = document.getElementById('p-live'), r = x=> P.querySelectorAll(x).length, d = document.documentElement;
  return {tiles: r('.lv-tile:not(.lv-wait)'), wait: r('.lv-wait'), svg: r('svg.lv-svg'), rects: r('svg.lv-svg rect'), rows: r('.lv-tbl tbody tr'), dep: r('.lv-dep li'), bad: r('.lv-bad'), text: P.innerText.length,
    over: Math.max(P.scrollWidth - P.clientWidth, d.scrollWidth - d.clientWidth), tabsHidden: getComputedStyle(document.querySelector('nav.tabs6')).display === 'none', fill: getComputedStyle(P.querySelector('svg.lv-svg rect') || P).fill}; }"""
def live_check(b, base):
    """2026-12-16 (LIVEHUB1): the 📡 Live view at 390 and 1366, light and dark: with a fake claude.use (fixture payloads in three shapes) it shows tiles, charts, the server table and the
    deploys with no page error or horizontal scroll, the tab bar hides and the Thinking button brings it back; with claude.use returning null it shows only the connect message."""
    ok = True; fx = open(os.path.join(ROOT, 'tools', 'hub', 'live_fixture.js'), encoding='utf-8').read(); res = {}
    for w, h in ((1366, 900), (390, 844)):
        for scheme in ('light', 'dark'):
            for nomcp in (False, True):
                cx = b.new_context(viewport={'width': w, 'height': h}, color_scheme=scheme); errs = []
                cx.add_init_script(fx + (';window.__NOMCP = true;' if nomcp else ''))
                pg = cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(base + 'index.html#actions'); pg.wait_for_timeout(500)
                t0 = pg.evaluate("performance.getEntriesByType('resource').some(r=> /lazy\\/live\\.js/.test(r.name)) || window.hubLive !== undefined")
                pg.click('[data-mode="live"]'); pg.wait_for_timeout(1800); r = pg.evaluate(LIVE_JS); txt = pg.evaluate("document.getElementById('p-live').innerText")
                tag = f'@{w}px {scheme} {"no mcp" if nomcp else "fixture"}'
                if t0: print(f'FAIL: {tag} the Live code was loaded before Live opened'); ok = False
                if errs: print(f'FAIL: {tag} page errors {errs[:2]}'); ok = False
                if r['over'] > 1: print(f'FAIL: {tag} Live scrolls sideways ({r["over"]} px)'); ok = False
                if not r['tabsHidden']: print(f'FAIL: {tag} the tab bar shows in Live'); ok = False
                if nomcp:
                    if 'Connect Supabase / Vercel in claude.ai to see live data' not in txt or r['svg'] or r['tiles']: print(f'FAIL: {tag} the no-connector message is wrong ({txt[:80]!r})'); ok = False
                else:
                    if r['tiles'] < 6 or r['svg'] < 2 or r['rects'] < 20 or r['rows'] < 2 or r['dep'] < 2 or r['wait'] != 3 or r['bad'] < 1 or 'waiting on PERFTEL1-1' not in txt: print(f'FAIL: {tag} Live is missing parts ({r})'); ok = False
                    res[(w, scheme)] = r['fill']
                pg.click('[data-mode="think"]'); pg.wait_for_timeout(300)
                if pg.evaluate("getComputedStyle(document.querySelector('nav.tabs6')).display") == 'none' or not pg.evaluate("document.getElementById('p-live').hidden"): print(f'FAIL: {tag} Thinking did not bring the tabs back'); ok = False
                if w == 1366 and scheme == 'light' and not nomcp: print(f'  live view: {r["tiles"]} tiles, {r["svg"]} charts, {r["rows"]} server rows, {r["dep"]} deploys, {r["wait"]} waiting cards')
                cx.close()
    for w in (1366, 390):
        if res.get((w, 'light')) == res.get((w, 'dark')): print(f'FAIL: @{w}px the chart colour is the same in light and dark ({res.get((w, "light"))})'); ok = False
    return ok

def check_art_flags():
    """2026-12-06 (HUB6b): the hide rule (a stamped flag shows only while its stamp equals the game's art stamp) and each flag / redo thumb is its own card's art."""
    import base64, io
    from PIL import Image, ImageChops, ImageStat
    ok = True; j = json.load(open(os.path.join(OUT, 'art-flags-check.json')))
    for f in j['all']:
        want = (not f['stamp']) or f['stamp'] == f['cur']
        if want != (f['id'] in j['shown']): print(f"FAIL: art flag {f['id']} is {'hidden' if want else 'shown'} against the hide rule (stamp {f['stamp']}, game {f['cur']})"); ok = False
    for cid in ('mudpuppy', 'plague-gnat-cloud'):   # re-arted 2026-11-26, after their flags
        if cid in j['shown']: print(f'FAIL: {cid} was re-arted after its flag and must be hidden'); ok = False
    return ok

ART_JS = """() => [...document.querySelectorAll('#p-art .aq-i')].map(li=>{ const id = li.querySelector('[data-card-open]').dataset.cardOpen, c = CARDS.cards.find(x=> x.id === id), th = li.querySelector('.th.img');
  return {id, t: c ? c.t : -9, x: th ? th.style.getPropertyValue('--x') : '', y: th ? th.style.getPropertyValue('--y') : '', cols: CARDS.cols}; })"""

def art_thumb_ok(items):
    """each listed card's tile in cards-thumbs.webp is that card's own art (canonical/cards.json), at the position the page points to"""
    import base64, io
    from PIL import Image, ImageChops, ImageStat
    ok = True; sheet = Image.open(os.path.join(OUT, 'cards-thumbs.webp')).convert('RGBA'); T = 80
    canon = {c['id']: c for c in json.load(open(os.path.join(ROOT, 'canonical', 'cards.json'), encoding='utf-8'))}
    if not items:  # 2026-12-06 (coordinator): an empty queue is right only when no card carries a flag or a redo mark (ART25 answered them all)
        want = [c['id'] for c in canon.values() if (c.get('artReview') or {}).get('status') in ('rejected', 'redo')]
        if want: print('FAIL: the Art queue lists no card, but these are flagged:', want[:5]); return False
        print('art queue: empty (no flagged card)'); return True
    for it in items:
        if it['t'] < 0 or int(it['x']) != it['t'] % it['cols'] or int(it['y']) != it['t'] // it['cols']: print(f"FAIL: art thumb of {it['id']} points at the wrong tile ({it})"); ok = False; continue
        ab = card_art.art_bytes(canon[it['id']])   # 2026-12-18 (SHRINK4): a path or a data URI
        if ab is None: continue
        own = Image.open(io.BytesIO(ab)).convert('RGBA').resize((T, T))
        tile = sheet.crop(((it['t'] % it['cols']) * T, (it['t'] // it['cols']) * T, (it['t'] % it['cols'] + 1) * T, (it['t'] // it['cols'] + 1) * T))
        bg = Image.new('RGBA', (T, T), (128, 128, 128, 255))   # cut-outs are compared over grey; own tiles differ by 6-8, another card's by 30-140
        d = sum(ImageStat.Stat(ImageChops.difference(Image.alpha_composite(bg, own).convert('RGB'), Image.alpha_composite(bg, tile).convert('RGB'))).mean) / 3
        if d > 25: print(f"FAIL: the thumb of {it['id']} is not its own art (difference {d:.0f})"); ok = False
    return ok

def run_build_hub():
    env = dict(os.environ); env.setdefault('HUB_URL', HUB_URL); env['PYTHONHASHSEED'] = '0'  # fixed hash seed: set order, and so the page, is the same every build (diffable)
    return subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'hub', 'build_hub.py')], env=env, cwd=ROOT).returncode

def main(a):
    if '--check-only' in a: return 0 if check('--no-shots' not in a) else 1
    build_lab()
    r = run_build_hub()
    if r: return r
    return 0 if check('--no-shots' not in a) else 1

if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
