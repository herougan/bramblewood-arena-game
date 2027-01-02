#!/usr/bin/env python3
"""2027-01-02 (VFXHUB1): the moving tiles of the VFX hub. Plays every effect of the built Effects Lab (.fxcat/effects.html) on its stage at half
speed, crops to what changes, and keeps 5 small frames side by side in .vfxthumbs/<id>.webp (gitignored, like .fxcat). Only missing ones are played.
    python3 tools/hub/vfx_capture.py [--minutes 9] [--all]        prints "left: N"; run again until it is 0 (about 40 minutes for all of them)
"""
import asyncio, io, json, os, re, subprocess, sys, time
from PIL import Image, ImageChops

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
W, H, N = 144, 112, 5
def cache_dir(name):
    """this checkout's cache, else the main checkout's (a worktree has none of its own)"""
    own = os.path.join(ROOT, name)
    if os.path.isdir(own): return own
    try:
        g = subprocess.run(['git', 'rev-parse', '--path-format=absolute', '--git-common-dir'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
        if g and os.path.isdir(os.path.join(os.path.dirname(g), name)): return os.path.join(os.path.dirname(g), name)
    except Exception: pass
    return own
CACHE = cache_dir('.vfxthumbs')
def thumb(i): return os.path.join(CACHE, re.sub(r'[^\w.-]', '_', i) + '.webp')

def strip(frames):
    """frames (PIL) -> one strip: cropped to what changed (never under 45% of the stage), 1 frame if nothing moved"""
    base = frames[0]; moved = []; heat = None
    for k, f in enumerate(frames[1:], 1):
        if f.size != base.size: continue
        d = ImageChops.difference(base, f).convert('L').resize((f.width // 8, f.height // 8), Image.BOX)  # 8 px cells: drizzle and noise average out
        if d.getextrema()[1] > 9: moved.append(k)
        heat = d if heat is None else ImageChops.lighter(heat, d)
    bb = None
    if moved:  # where it changes most: cells within a third of the strongest one
        t = max(9, heat.getextrema()[1] * .33); bb = heat.point(lambda v: 255 if v > t else 0).getbbox()
    fw, fh = base.size
    if bb:
        x0, y0, x1, y1 = (v * 8 for v in bb)
        cw = max((x1 - x0) * 1.15, (y1 - y0) * 1.15 * W / H, fw * .38)
        cw = min(cw, fw, fh * W / H); ch = cw * H / W
        x = min(max((x0 + x1) / 2 - cw / 2, 0), fw - cw); y = min(max((y0 + y1) / 2 - ch / 2, 0), fh - ch)
        a, z = moved[0], moved[-1]
        pick = [round(a + (z - a) * j / (N - 1)) for j in range(N)]
        if len(set(pick)) < 2: pick = [0] + [a] * (N - 1)
    else:
        cw = min(fw, fh * W / H); ch = cw * H / W; x, y = (fw - cw) / 2, (fh - ch) / 2; pick = [len(frames) - 1]
    out = Image.new('RGB', (W * len(pick), H))
    for j, k in enumerate(pick): out.paste(frames[k].resize((W, H), Image.LANCZOS, box=(x, y, x + cw, y + ch)), (j * W, 0))
    return out, len(pick)

async def worker(b, ids, deadline, meta, done):
    async def fresh():
        pg = await b.new_page(viewport={'width': 780, 'height': 720})
        await pg.goto('file://' + os.path.join(cache_dir('.fxcat'), 'effects.html')); await pg.wait_for_timeout(2000)
        await pg.evaluate("window.name = 'vx-solo'")  # the Lab as one stage, as the hub shows it: a light page to draw
        await pg.add_style_tag(content=open(os.path.join(ROOT, 'tools', 'hub', 'vfxhub_solo.css')).read()); await pg.add_script_tag(content=open(os.path.join(ROOT, 'tools', 'hub', 'vfxhub_solo.js')).read())
        await pg.evaluate("document.getElementById('fxlDock').classList.add('is-open'); window.__end = ''; FXLAB.on((t, d)=>{ if(t === 'end' && d.id) window.__end = d.id; }); FXLAB.setSpeed(.6)")
        return pg
    pg = await fresh(); k = 0
    while ids and time.time() < deadline:
        i = ids.pop(0); k += 1
        if k % 80 == 0: await pg.close(); pg = await fresh()
        try:
            await pg.evaluate("id=>{ FXLAB.stop(); window.__end = ''; scrollTo(0, 0); FXLAB.play(id); }", i)
            frames = []; t = time.time()
            while len(frames) < 12:
                box = await pg.evaluate("(()=>{ const r = document.getElementById('fxlFrame').getBoundingClientRect(); return {x:r.x, y:Math.max(0, r.y), width:r.width, height:Math.min(r.height, innerHeight - Math.max(0, r.y))}; })()")
                frames.append(Image.open(io.BytesIO(await pg.screenshot(clip=box, type='jpeg', quality=80))).convert('RGB'))
                el = time.time() - t
                if el > 2.6 or (el > .8 and await pg.evaluate('window.__end') == i): break
            frames = [f for f in frames if f.size == frames[-1].size]
            img, n = strip(frames); img.save(thumb(i), 'WEBP', quality=30, method=5); meta[i] = n; done.append(i)
        except Exception as e:
            print('  capture failed:', i, str(e)[:120]); meta[i] = 0; await pg.close(); pg = await fresh()

async def main(a):
    from playwright.async_api import async_playwright
    os.makedirs(CACHE, exist_ok=True)
    mp = os.path.join(CACHE, 'meta.json'); meta = json.load(open(mp)) if os.path.exists(mp) and '--all' not in a else {}
    deadline = time.time() + 60 * float(a[a.index('--minutes') + 1] if '--minutes' in a else 600)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        pg = await b.new_page(); await pg.goto('file://' + os.path.join(cache_dir('.fxcat'), 'effects.html')); await pg.wait_for_timeout(2500)
        reg = await pg.evaluate("FXLAB.list().map(r=>({id:r.id, name:r.entry.name, area:r.entry.area, trigger:r.entry.trigger || '', hook:r.inGameHook || r.entry.inGameHook || '', v:r.variants.map(x=>[x.key, x.label || ''])}))")
        await pg.close()
        json.dump(reg, open(os.path.join(CACHE, 'registry.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
        ids = [r['id'] for r in reg if r['id'] not in meta or (meta[r['id']] and not os.path.exists(thumb(r['id'])))]
        ids.sort(key=lambda i: not i.startswith('fun-'))  # the newest packages' effects first: they stand on the front page
        done = []
        async def saver():
            while True:
                await asyncio.sleep(15); json.dump(meta, open(mp, 'w'))
        s = asyncio.create_task(saver())
        await asyncio.gather(*[worker(b, ids, deadline, meta, done) for _ in range(2)])
        s.cancel(); json.dump(meta, open(mp, 'w'))
        await b.close()
    print(f'captured {len(done)}, effects {len(reg)}, left: {len(ids)}')

if __name__ == '__main__': asyncio.run(main(sys.argv[1:]))
