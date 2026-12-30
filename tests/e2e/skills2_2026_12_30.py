#!/usr/bin/env python3
"""SKILLS2 (2026-12-30) browser check of the card editor on the built index.html: Gain / Grant, a trigger's own parameters, and that a row redrawn
for another action takes nothing over from the old one (an Arrow used to come up ticked "– bramble – poison – bleed").
    python3 tests/e2e/skills2_2026_12_30.py      (build first; needs Playwright)     Screenshots: tests/out/screens/skills2/"""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vis3_2026_10_26 as V
from playwright.async_api import async_playwright
OUT = os.path.join(V.ROOT, 'tests', 'out', 'screens', 'skills2'); os.makedirs(OUT, exist_ok=True)
fails = []
def ok(c, m):
    print(('  ok  ' if c else '  FAIL ') + m, flush=True)
    if not c: fails.append(m)
STEPS = """(async()=>{ try{ await ensureGroup('admin'); }catch(e){} openCardEditor('otter-royal-guard'); await new Promise(z=> setTimeout(z, 1200));
  const q = f=> document.querySelector(`#triggerRows .trigger-row [data-t="${f}"]`), set = async(f, v)=>{ const e = q(f); if(!e) throw new Error('no control ' + f); e.value = v; e.dispatchEvent(new Event('change', {bubbles:true})); await new Promise(z=> setTimeout(z, 250)); };
  const now = ()=> ({t: JSON.parse(JSON.stringify(editingCard.effects.triggers[0])), say: document.querySelector('.trigger-preview').textContent, who: !!q('who'), ticks: ['bramble', 'withPoison', 'withBleed'].filter(f=> q(f) && q(f).checked)});
  const out = {start: now(), dos: [...q('do').options].map(o=> o.text), ons: [...q('onFamily').options].map(o=> o.text), whats: [...q('doWhat').options].map(o=> o.text)};
  await set('do', '@gain'); out.gain = now(); await set('doWhat', 'grant'); await set('grantSkill', 'armor'); out.skill = now(); await set('do', '@grant'); await set('sub', 'beside'); out.beside = now();
  await set('onFamily', 'onAfflict'); await set('status', 'poison'); out.afflict = now(); await set('onFamily', 'perTurn'); await set('every', '2'); await set('do', 'arrow'); await set('amount', '2'); await set('times', '5'); out.flurry = now(); return out; })()"""
async def main():
    h = V.serve(); url = f'http://127.0.0.1:{h.server_address[1]}/index.html'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=V.CHROME if os.path.exists(V.CHROME) else None, args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1366, 'height': 900}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(V.SKIP); await pg.goto(url); await pg.wait_for_function("typeof switchTab === 'function'", timeout=90000); await pg.wait_for_timeout(1500)
        r = await pg.evaluate(STEPS)
        ok(r['start']['say'] == 'On Emerge, grant every ally 3 Shield.', 'the Royal Guard: ' + r['start']['say'])
        ok('Gain' in r['dos'] and 'Grant' in r['dos'] and not [x for x in r['dos'] if x in ('Empower', 'Grant Shield', 'Harden', 'Embolden')], 'Gain and Grant in the Do list, the old ones gone')
        ok(not [x for x in r['ons'] if x in ('On Hit', 'On Round Start', 'On Column Spawn')] and 'At Half Health' in r['ons'], f"{len(r['ons'])} triggers in the On list")
        g = r['gain']; ok(g['t'].get('who') == 'self' and not g['who'] and g['say'] == 'On Emerge, gain 3 Shield.', 'Gain has no target, keeps its 3: ' + g['say'])
        s = r['skill']; ok(s['say'] == 'On Emerge, gain Armor 1.', 'a skill: ' + s['say'])
        s = r['beside']; ok(s['t'].get('sub') == 'beside' and s['say'] == 'On Emerge, grant each adjacent ally Armor 1.', 'Gain to Grant keeps the skill: ' + s['say'])
        s = r['afflict']; ok(s['t'].get('status') == 'poison' and '<<>>' not in s['say'] and 'Armor 1' in s['say'], 'another trigger keeps it in the preview: ' + s['say'])
        s = r['flurry']; ok(s['t'].get('every') == 2 and s['t'].get('times') == 5 and not s['ticks'] and s['say'] == 'Every 2 Turns (once Ready), Flurry of Arrows 2 (x5).', f"a fresh Arrow row, nothing ticked {s['ticks']}: {s['say']}")
        el = await pg.query_selector('#triggerRows'); await el.screenshot(path=os.path.join(OUT, 'rows.png'))
        ok(not errs, f'no page errors {errs[:2]}'); await b.close()
    print('FAIL ' + str(len(fails)) if fails else 'ok'); sys.exit(1 if fails else 0)
asyncio.run(main())
