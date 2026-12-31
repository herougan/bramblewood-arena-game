#!/usr/bin/env python3
"""2026-12-30 (package PERFPACK1, owner C-1: "Super laggy on my Mac 2 when leveling from 30-31 and receiving the packs. Then opening
the packs and hovering on/off the won cards was laggy"). The real page at 1366x768, device scale factor 2, over http: a save one
win short of Level 31 on the Conquest map, then the XP, three reward packs, the tear, the cards, the summary and 20 hovers on/off.

    bash tools/pipeline/locked.sh --class ui python3 tests/e2e/pack_perf.py [--rates 1,4] [--anims]

Per phase: frames (median / max ms, how many over 32 ms), long tasks, main-thread ms (CDP), and for hovers the time from the
pointer event to the next frame. Headless raster is software, so compare runs of this script with each other, not with a Mac."""
import asyncio, os, sys, json, threading, functools, statistics, http.server
from playwright.async_api import async_playwright

ROOT = os.environ.get('BW_ROOT') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
EXE = os.environ.get('BW_CHROMIUM', '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell')
INIT = ("localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); localStorage.setItem('bramblewood_arena_faction','otters'); localStorage.setItem('bramblewood_map_revealed_v1','[\"*\"]'); localStorage.setItem('bramblewood_dialogue_flags_v1', JSON.stringify({'lesson:lumber':true,'lesson:rarity':true}));"
        "sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek']));")
HELP = """
window.__lt = []; new PerformanceObserver(l=> l.getEntries().forEach(e=> window.__lt.push(e.duration))).observe({entryTypes:['longtask']});
window.__fr = []; let last = 0; const tick = t=>{ if(last) window.__fr.push(t - last); last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
window.__hv = []; let armed = false; window.__arm = ()=>{ armed = true; };
addEventListener('pointermove', e=>{ if(!armed) return; armed = false; const t0 = e.timeStamp; requestAnimationFrame(()=> setTimeout(()=> window.__hv.push(performance.now() - t0), 0)); }, true);
window.__anims = ()=>{ const m = {}; document.getAnimations().forEach(a=>{ if(a.playState !== 'running') return; const t = a.effect && a.effect.target; if(!t) return;
  const ov = document.getElementById('packOpenOverlay'), k = (a.animationName || a.transitionProperty || 'waapi') + ' ' + t.tagName + '.' + String(t.className && t.className.baseVal === undefined ? t.className : '').split(' ').slice(0, 2).join('.') + (a.effect.pseudoElement || '') + (ov && !ov.hidden && !ov.contains(t) ? ' [behind]' : '');
  m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b)=> b[1] - a[1]).slice(0, 14).concat([['canvases', [...document.querySelectorAll('canvas')].filter(c=> c.offsetParent || getComputedStyle(c).position === 'fixed').map(c=> (c.id || c.className) + ' ' + c.width + 'x' + c.height)]]); };
1
"""

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

async def run(b, url, rate, show_anims):
    ctx = await b.new_context(viewport={'width': 1366, 'height': 768}, device_scale_factor=2)
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await ctx.route(__import__('re').compile(r'supabase\.co'), lambda r: r.abort())
    await pg.add_init_script(INIT)
    await pg.goto(url); await pg.wait_for_timeout(3000)
    await pg.evaluate("""(()=>{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); let need = 0; for(let L = 1; L < 31; L++) need += xpToNext(L);
      saveXp({xp: need - 10, milestones: []}); res3SaveLevelTrack({granted: 30}); refreshLevelBadge(); switchTab('play'); playSubTab = 'conquest'; renderPlay(); })()""")
    await pg.wait_for_timeout(4000)
    await pg.evaluate(HELP)
    cdp = await ctx.new_cdp_session(pg)
    await cdp.send('Performance.enable')
    await cdp.send('Emulation.setCPUThrottlingRate', {'rate': rate})
    out = {}
    async def metrics():
        return {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    async def phase(name, fn):
        await pg.evaluate('window.__fr.length = 0; window.__lt.length = 0; window.__hv.length = 0')
        a = await metrics(); await fn(); z = await metrics()
        r = await pg.evaluate('({fr: __fr.slice(), lt: __lt.slice(), hv: __hv.slice()})')
        fr = r['fr'] or [0]
        d = lambda k: round((z[k] - a[k]) * 1000)
        span = z['Timestamp'] - a['Timestamp']
        out[name] = {'med': round(statistics.median(fr)), 'max': round(max(fr)), 'over32': sum(1 for x in fr if x > 32), 'frames': len(fr),
                     'long': len(r['lt']), 'longMs': round(sum(r['lt'])), 'longMax': round(max(r['lt'] or [0])), 'main': d('TaskDuration'), 'style': d('RecalcStyleDuration'), 'layout': d('LayoutDuration'), 'script': d('ScriptDuration'), 'secs': round(span, 1)}
        if r['hv']:
            out[name]['hoverMed'] = round(statistics.median(r['hv'])); out[name]['hoverMax'] = round(max(r['hv']))
        print(f'  @{rate}x {name:8s} ' + json.dumps(out[name]), flush=True)
        if show_anims: print('      running:', json.dumps(await pg.evaluate('__anims()'), ensure_ascii=False))
    wait = pg.wait_for_timeout
    async def xp():
        await pg.evaluate("(()=>{ const f = loadXp().xp; awardXp(60, 'win'); pl1XpPending = {from: f, at: Date.now()}; pl1XpOnMapSoon(); res3CheckLevelTrack(); })()"); await wait(4500)
    async def arrive():
        await pg.evaluate("grantFactionPack(myFactionPackId(), 3)"); await pg.wait_for_selector('#poStrip', timeout=60000); await wait(2500)
    async def tear():
        await pg.evaluate("document.querySelector('#poStrip').click()"); await pg.wait_for_selector('.po2-card', timeout=60000); await wait(2000)
    async def reveal():
        for _ in range(4):
            await pg.evaluate("(()=>{ const c = document.querySelector('.po2-card.is-current'); if(c) c.click(); })()"); await wait(900)
    async def summary():
        await pg.evaluate("document.querySelector('.po2-sum-card') || document.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true}))"); await pg.wait_for_selector('.po2-sum-card', timeout=60000); await wait(2500)
    async def hover():
        boxes = await pg.evaluate("[...document.querySelectorAll('.po2-sum-card')].map(c=>{ const r = c.getBoundingClientRect(); return [r.x + r.width/2, r.y + r.height/2]; })")
        for i in range(20):
            x, y = boxes[i % len(boxes)]
            await pg.evaluate('__arm()'); await pg.mouse.move(x, y); await wait(180)
            await pg.evaluate('__arm()'); await pg.mouse.move(12, 700); await wait(180)
    async def still(): await wait(3000)
    async def openall():
        await pg.evaluate("(()=>{ const b = document.querySelector('#poOpenAll'); if(b) b.click(); })()"); await wait(3000)
    for name, fn in [('mapIdle', still), ('levelup', xp), ('arrive', arrive), ('packIdle', still), ('tear', tear), ('reveal', reveal), ('summary', summary), ('sumIdle', still), ('hover', hover), ('openAll', openall), ('hover2', hover)]:
        await phase(name, fn)
    if errs: print('  page errors:', errs[:5])
    await ctx.close()
    return out

async def main():
    rates = [int(x) for x in (sys.argv[sys.argv.index('--rates') + 1] if '--rates' in sys.argv else '1').split(',')]
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    print('load', os.getloadavg())
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=EXE, args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--no-sandbox'])
        for r in rates:
            await run(b, f'http://127.0.0.1:{srv.server_address[1]}/index.html', r, '--anims' in sys.argv)
        await b.close()
    print('load', os.getloadavg())
    srv.shutdown()

asyncio.run(main())
