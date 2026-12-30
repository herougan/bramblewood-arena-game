#!/usr/bin/env python3
"""2026-12-30 (package DESIGNS5, owner A1 "the UI labelling screenshots so we can work together better"): our pages with numbered pins and a legend.
    bash tools/pipeline/locked.sh --class ui python3 tools/ui/label.py shoot [page ...] [--rev COMMIT] [--raw DIR]   # browser, once per release
    python3 tools/ui/label.py draw [page ...] [--out docs/design/designs5]                                            # no browser
    python3 tools/ui/label.py find <page> <390|1366> [text]                                                            # which selectors are on a shot
`shoot` saves each page's picture and its HTML with every visible box (data-r), so names can be added or moved in tools/ui/label_pages.py and
drawn again without the browser. The build must be current; this never builds. Pages, codes, names: label_pages.py. Say "Map, number 7"."""
import argparse, asyncio, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); TOOLS = os.path.dirname(HERE); ROOT = os.path.dirname(TOOLS)
sys.path += [HERE, TOOLS]
from label_pages import pages, say

RAW = os.environ.get('LABEL_RAW', '/home/claude/out/designs5/raw')
BOXED = """()=>{ const all = [...document.querySelectorAll('body, body *')], put = []; for(const e of all){ const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    if(r.width < 2 || r.height < 2 || cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0 || r.right < 3 || r.bottom < 3 || r.left > innerWidth - 3 || r.top > innerHeight - 3) continue;
    const l = Math.max(0, r.left), t = Math.max(0, r.top); put.push([e, [l, t, Math.min(innerWidth, r.right) - l, Math.min(innerHeight, r.bottom) - t].map(v=> Math.round(v)).join(',')]); }
  put.forEach(([e, v])=> e.setAttribute('data-r', v)); const c = document.body.cloneNode(true); put.forEach(([e])=> e.removeAttribute('data-r'));
  c.querySelectorAll('script, style, noscript, svg > *').forEach(e=> e.remove()); c.querySelectorAll('*').forEach(e=>{ ['src', 'style', 'srcset', 'data-props'].forEach(a=>{ if((e.getAttribute(a) || '').length > 200) e.removeAttribute(a); }); }); return c.outerHTML; }"""

async def shoot(names, rev, raw):
    import uigloss1_shots as U, shot
    from playwright.async_api import async_playwright
    os.makedirs(raw, exist_ok=True); httpd = shot.serve(rev); url = f'http://127.0.0.1:{httpd.server_address[1]}/index.html'; bad = 0
    async with async_playwright() as p:
        exe = shot.CHROME if os.path.exists(shot.CHROME) else '/opt/pw-browsers/chromium'
        b = await p.chromium.launch(executable_path=exe, args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'])
        for s in pages():
            if names and s['key'] not in names: continue
            for w, h, dpr in [(1366, 860, 2 if s.get('crop') else 1), (390, 844, 2)]:
                h = s.get('h', {}).get(w, h); ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, reduced_motion='reduce'); base = os.path.join(raw, f"{s['key']}-{w}"); errs = []
                try:
                    pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
                    await pg.add_init_script(U.INIT); await pg.goto(url); await pg.wait_for_function("typeof switchTab === 'function' && typeof FEATURE_SPOTS !== 'undefined'", timeout=120000)
                    await pg.wait_for_timeout(1200); await pg.evaluate(U.SETUP)
                    for step in s['go']:
                        if isinstance(step, int): await pg.wait_for_timeout(step)
                        else:
                            try: await pg.evaluate(f"(async()=>{{ {step} }})()")
                            except Exception as e: errs.append('step: ' + str(e)[:240])
                    await pg.wait_for_timeout(s.get('wait', 1500))
                    await pg.evaluate("document.querySelectorAll('.toast, .coach-tip, .coach-shield, .fxv-dp" + ('' if s.get('keepDock') else ', #dialogueDock') + "').forEach(t=> t.remove())")
                    for _ in range(6):  # the boxes and the picture must show the same layout: take both, and again while something still moves
                        dom = await pg.evaluate(BOXED); await pg.screenshot(path=base + '.png', timeout=120000, animations='disabled'); again = await pg.evaluate(BOXED); rects = lambda h: re.findall(r'data-r="([^"]*)"', h)[:400]
                        if rects(dom) == rects(again): break
                        await pg.wait_for_timeout(900)
                    open(base + '.html', 'w').write(again)
                    json.dump({'w': w, 'h': h, 'dpr': dpr}, open(base + '.json', 'w'))
                except Exception as e: errs.append('SHOT: ' + str(e)[:300]); bad += 1
                print(s['key'], w, 'ERRORS: ' + ' | '.join(errs[:3]) if errs else 'ok', flush=True); await ctx.close()
        await b.close()
    httpd.shutdown(); return 1 if bad else 0

def soup(raw, key, w):
    from bs4 import BeautifulSoup
    return BeautifulSoup(open(os.path.join(raw, f'{key}-{w}.html')).read(), 'html.parser')

def boxes(raw, s, w):
    dom, out = soup(raw, s['key'], w), []
    for name, sels, nth, does in s['parts']:
        box = None
        for sel in [sels] if isinstance(sels, str) else sels:
            els = [e for e in dom.select(sel) if e.get('data-r')]
            if els and nth < len(els): box = [float(v) for v in els[nth]['data-r'].split(',')]; break
        out.append(box)
    return out

def find(raw, key, w, text):
    seen = {}
    for e in soup(raw, key, w).select('[data-r]'):
        sig = e.name + ('#' + e['id'] if e.get('id') else '') + ''.join('.' + c for c in e.get('class', []))
        if sig == e.name: continue
        seen.setdefault(sig, [0, e['data-r'], ' '.join(e.get_text(' ').split())[:60]])[0] += 1
    for k, (n, r, t) in seen.items():
        if not text or text.lower() in (k + ' ' + t).lower(): print(f'{n:3} {r:20} {k[:110]}  | {t}')

BG, INK, MUTED, PIN, WHITE = (250, 244, 228), (44, 30, 20), (105, 86, 68), (196, 20, 112), (255, 255, 255)
def font(size, bold=False):
    from PIL import ImageFont
    for p in (f"/usr/share/fonts/truetype/dejavu/DejaVuSans{'-Bold' if bold else ''}.ttf",):
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default(size)

def legend_rows(s, db, pb):
    rows = []
    for i, (name, _, _, does) in enumerate(s['parts']):
        if not db[i] and not pb[i]: continue  # on neither picture: not in the legend
        rows.append((i + 1, name + ('' if db[i] and pb[i] else ' (PC only)' if db[i] else ' (phone only)'), does))
    return rows

def pinned(raw, s, w, width, r):
    from PIL import Image
    import uigloss1_draw as G
    im = Image.open(os.path.join(raw, f"{s['key']}-{w}.png")).convert('RGB'); im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    b = boxes(raw, s, w); G.pins(im, b, width / w, r); return im, b

def sheet(raw, out, s):
    """one page: PC with pins, the phone with the same pins, the legend beside it. 1600 px wide, text 19 px and up."""
    from PIL import Image, ImageDraw
    import uigloss1_draw as G
    W, GAP, PW = 1600, 24, 520
    desk, db = pinned(raw, s, 1366, W - PW - 3 * GAP, 15); phone, pb = pinned(raw, s, 390, PW, 17)
    rows = legend_rows(s, db, pb); top = 100; probe = ImageDraw.Draw(Image.new('RGB', (1, 1))); nf, tf = font(20, True), font(19)
    cols = 2; cw = (desk.width - GAP) // cols; laid = [(n, G.wrap(probe, a, nf, cw - 56), G.wrap(probe, b, tf, cw - 56)) for n, a, b in rows]
    hs = [max(46, 26 * len(a) + 24 * len(b)) + 14 for _, a, b in laid]; half = 0
    while half < len(hs) and sum(hs[:half + 1]) <= sum(hs) / 2 + 30: half += 1
    ly = top + desk.height + 20; H = max(top + phone.height, ly + max(sum(hs[:half] or [0]), sum(hs[half:] or [0]))) + GAP
    im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
    d.text((GAP, 18), s['title'], font=font(38, True), fill=INK)
    d.text((GAP, 66), f"Say \"{say(s)}, number {rows[0][0] if rows else 1}\". Left: PC. Right: phone. The same number is the same thing.", font=font(20), fill=MUTED)
    im.paste(desk, (GAP, top)); im.paste(phone, (desk.width + 2 * GAP, top))
    for c, part in enumerate((laid[:half], laid[half:])):
        x, y = GAP + c * (cw + GAP), ly
        for n, a, b in part:
            d.ellipse([x, y, x + 40, y + 40], fill=PIN); d.text((x + 20, y + 20), str(n), font=font(20, True), fill=WHITE, anchor='mm'); yy = y
            for t in a: d.text((x + 52, yy), t, font=nf, fill=INK); yy += 26
            for t in b: d.text((x + 52, yy), t, font=tf, fill=MUTED); yy += 24
            y += max(46, 26 * len(a) + 24 * len(b)) + 14
    os.makedirs(out, exist_ok=True); path = os.path.join(out, f"label-{s['key']}.webp")
    for q in (88, 80, 72, 62):
        im.save(path, quality=q, method=6)
        if os.path.getsize(path) < 900_000: break
    miss = [p[0] for p, a, b in zip(s['parts'], db, pb) if not a and not b]
    print(os.path.relpath(path, ROOT), im.size, os.path.getsize(path) // 1024, 'KB', len(rows), 'pins', ('NOT FOUND: ' + ', '.join(miss)) if miss else '')

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('cmd', choices=['shoot', 'draw', 'find']); ap.add_argument('names', nargs='*'); ap.add_argument('--rev'); ap.add_argument('--raw', default=RAW); ap.add_argument('--out', default=os.path.join(ROOT, 'docs/design/designs5'))
    a = ap.parse_args()
    if a.cmd == 'shoot': raise SystemExit(asyncio.run(shoot(a.names, a.rev, a.raw)))
    if a.cmd == 'find': find(a.raw, a.names[0], a.names[1], a.names[2] if len(a.names) > 2 else '')
    else: [sheet(a.raw, a.out, s) for s in pages() if (not a.names or s['key'] in a.names) and os.path.exists(os.path.join(a.raw, s['key'] + '-390.png')) and s['parts']]
