#!/usr/bin/env python3
"""2026-12-24 (package UIGLOSS1, owner 11:51 #7): raw screenshots of each screen at 1366x860 and 390x844 (2x), plus the box of every
part named in tools/uigloss1_parts.py. Draw the callouts with tools/uigloss1_draw.py. Build the game first.
    bash tools/pipeline/locked.sh --class ui python3 tools/uigloss1_shots.py [screen ...]
Writes <out>/raw/<screen>-<w>.png and .json (out: /home/claude/out/uigloss1, or $UIGLOSS_OUT)."""
import asyncio, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.append(HERE)
from uigloss1_parts import SCREENS
import shot  # the local server, the intro skips and the Chromium path
from playwright.async_api import async_playwright

OUT = os.path.join(os.environ.get('UIGLOSS_OUT', '/home/claude/out/uigloss1'), 'raw')
INIT = shot.SKIP_INTRO + "localStorage.setItem('bramblewood_fx_level','low'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));"
# a player part way down the road: every feature open, tips off, a deck owned, resources and Energy to show
SETUP = """(()=>{ window.showCoachTip = ()=>{}; window.showToast = ()=>{}; window.uxgMapHint = ()=>{}; window.maybeShowCoachTip = ()=>{}; window.deckSizeOkOrWarn = ()=> true;
  FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); try{ localStorage.setItem(TUTORIAL2_KEY, '1'); claimTutorialWin('otters'); }catch(e){}
  Object.entries(myDeckCounts).forEach(([id,n])=>{ for(let i=0;i<n;i++) unlockCardForPlayer(id,'test'); });
  try{ saveEnergyState({current:60, lastRegenAt:Date.now()}); }catch(e){} })()"""
# visible box of the n-th match of a selector (css px of the viewport); [sel, n] or sel
BOXES = """(parts)=> parts.map(p=>{ for(const sel of [].concat(p[2])){ const nth = p[3] || 0;
  const els = [...document.querySelectorAll(sel)].filter(e=>{ const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && r.right > 2 && r.bottom > 2 && r.left < innerWidth - 2 && r.top < innerHeight - 2; });
  const e = els[nth < 0 ? els.length + nth : nth]; if(!e) continue;
  const r = e.getBoundingClientRect(); const l = Math.max(0, r.left), t = Math.max(0, r.top);
  return [l, t, Math.min(innerWidth, r.right) - l, Math.min(innerHeight, r.bottom) - t]; } return null; })"""

# UIGLOSS_DUMP=1: every visible element with an id or a class (first of each signature, with its count), to pick selectors from
DUMP = """()=>{ const seen = new Map(); document.querySelectorAll('body *').forEach(e=>{ if(!e.id && !(typeof e.className === 'string' && e.className)) return; const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
  if(r.width < 8 || r.height < 8 || cs.visibility === 'hidden' || r.right < 2 || r.bottom < 2 || r.left > innerWidth || r.top > innerHeight) return;
  const k = e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\\s+/).join('.') : '');
  const v = seen.get(k); if(v) v[1]++; else seen.set(k, [k, 1, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]); }); return [...seen.values()]; }"""

async def main(names):
    os.makedirs(OUT, exist_ok=True)
    httpd = shot.serve(); url = f'http://127.0.0.1:{httpd.server_address[1]}/index.html'
    async with async_playwright() as p:
        exe = shot.CHROME if os.path.exists(shot.CHROME) else '/opt/pw-browsers/chromium'
        b = await p.chromium.launch(executable_path=exe, args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'])
        for s in SCREENS:
            if names and s['key'] not in names: continue
            for w, h, dpr in [(1366, 860, 2 if s.get('crop') else 1), (390, 844, 2)]:
                h = s.get('h', {}).get(w, h) # a taller window where a card scrolls (the reward's buttons)
                ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, reduced_motion='reduce')
                pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
                await pg.add_init_script(INIT); await pg.goto(url)
                await pg.wait_for_function("typeof switchTab === 'function' && typeof FEATURE_SPOTS !== 'undefined'", timeout=120000)
                await pg.wait_for_timeout(1200); await pg.evaluate(SETUP)
                try:
                    for step in s['go']:
                        if isinstance(step, int): await pg.wait_for_timeout(step)
                        else: await pg.evaluate(f"(async()=>{{ {step} }})()")
                except Exception as e: errs.append('step: ' + str(e)[:300])
                await pg.wait_for_timeout(s.get('wait', 1500))
                await pg.evaluate("document.querySelectorAll('.toast, .coach-tip, .coach-shield, .fxv-dp" + ("" if s.get('keepDock') else ", #dialogueDock") + "').forEach(t=> t.remove())")
                boxes = await pg.evaluate(BOXES, s['parts'])
                base = os.path.join(OUT, f"{s['key']}-{w}")
                await pg.screenshot(path=base + '.png', timeout=120000, animations='disabled')
                json.dump({'w': w, 'h': h, 'dpr': dpr, 'boxes': boxes}, open(base + '.json', 'w'))
                if os.environ.get('UIGLOSS_DUMP'): json.dump(await pg.evaluate(DUMP), open(base + '.dom.json', 'w'))
                miss = [s['parts'][i][0] for i, x in enumerate(boxes) if not x]
                print(s['key'], w, 'missing:', miss, ('ERRORS: ' + ' | '.join(errs[:3])) if errs else '', flush=True)
                await ctx.close()
        await b.close()
    httpd.shutdown()

if __name__ == '__main__': asyncio.run(main(sys.argv[1:]))
