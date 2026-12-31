#!/usr/bin/env python3
"""ZONES2 (2027-01-01) browser check on the built index.html: zones on the board (sign, rim, tip on a tap), the Curse chip, the editor's pickers, the Codex's Zones chapter.
    python3 tests/e2e/zones2_2027_01_01.py      (build first; needs Playwright)     Screenshots: tests/out/screens/zones2/"""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vis3_2026_10_26 as V
import skills3_2026_12_30 as S
from playwright.async_api import async_playwright
OUT = os.path.join(V.ROOT, 'tests', 'out', 'screens', 'zones2'); os.makedirs(OUT, exist_ok=True)
fails = []
def ok(c, m):
    print(('  ok  ' if c else '  FAIL ') + m, flush=True)
    if not c: fails.append(m)
LAY = """(async()=>{ const m = matchState, e = m.engine, so = p=> p === 1 ? 'A' : 'B', ev = [], sleep = ms=> new Promise(r=> setTimeout(r, ms)), ids = Object.keys(getCardDefs());
  const spare = m.players[2].deck.map(x=> x.defId || x).concat(m.players[1].deck.map(x=> x.defId || x));
  [[1, 0], [1, 1], [2, 0], [2, 1]].forEach(([p, sl], i)=>{ if(![...m.players[p].row.left, ...m.players[p].row.center, ...m.players[p].row.right].some(c=> c.slot === sl)) e.debugSpawnCard(m.players, so, p, spare.filter(id=> !(getCardDefs()[id]||{}).cardType)[i], sl, m.stats, ev); });
  [[1, 0, 'healing', null], [1, 1, 'armoured', 3], [1, 2, 'mist', 'once'], [1, -1, 'sun', null], [2, 0, 'curse', null], [2, 1, 'fragile', 'once'], [2, 2, 'bounty', 3], [2, -1, 'spikes', null]].forEach(([p, sl, k, r])=> e.layTile(p, sl, k, k === 'healing' ? 2 : 1, null, so, ev, {by: 1, rounds: r}));
  const foe = m.players[2].row.center[0]; foe.curse = 3; m.replayCards = null; lastBoardSig[1] = lastBoardSig[2] = null; renderMatchUI(); await sleep(700);
  const t = [...document.querySelectorAll('#battlefieldEl .eq-floor.zn')], st = k=> { const x = document.querySelector('.eq-floor-' + k); return x && getComputedStyle(x).borderTopStyle; };
  return {n: t.length, once: st('mist'), fight: st('healing'), signs: t.map(x=> (x.querySelector('.zn-sign') || {}).textContent || '0').join(''), tip: document.querySelector('.eq-floor-healing').title, tip2: document.querySelector('.eq-floor-mist').title, tip3: document.querySelector('.eq-floor-bounty').title,
    curse: (document.querySelector('.zn-curse') || {}).textContent, ctitle: (document.querySelector('.zn-curse') || {}).title, over: document.documentElement.scrollWidth - innerWidth}; })()"""
EDIT = """(async()=>{ try{ await ensureGroup('admin'); }catch(e){} const d0 = rawCardDef('otter-royal-guard'), raw0 = rawCardDef; rawCardDef = id=> Object.assign(raw0(id), id === 'otter-royal-guard' ? {effects: {zoneHealing: 2, zoneHealingLife: 'once', triggers: [{on: 'onDeath', do: 'layTile', kind: 'curse', amount: 1, who: 'enemy', rounds: 'fight'}]}} : {}); openCardEditor('otter-royal-guard'); await new Promise(z=> setTimeout(z, 1200)); const sleep = ms=> new Promise(z=> setTimeout(z, ms));
  const row = [...document.querySelectorAll('.skill-row')].find(r=> r.querySelector('[data-sk="key"]').value === 'zoneHealing'), v0 = row.querySelector('[data-sk="val0"]'), v1 = row.querySelector('[data-sk="val1"]'), out = {life: v0.value, opts: [...v0.options].map(o=> o.textContent).join('|'), n: v1.value, hidden: v1.hidden};
  v0.value = 'fight'; v0.dispatchEvent(new Event('change', {bubbles: true})); await sleep(300); const l = document.querySelector('[data-t="tileLife"]'); out.tl = l && l.value; out.kinds = document.querySelector('[data-t="tileKind"]').options.length; out.say = document.querySelector('.trigger-preview').textContent; out.fx = JSON.parse(JSON.stringify(editingCard.effects)); return out; })()"""
BOOK = """(async()=>{ adminModeEnabled = true; const l = skillBookEntries(), z = l.filter(e=> e.ch === 'zn'), out = {n: z.length, first: z[0].key, heal: (z.find(e=> e.key === 'zone-healing') || {}).html, skill: (l.find(e=> e.key === 'zoneHealing') || {}).html, names: l.filter(e=> /^zone[A-Z]/.test(e.key)).length, dis: (l.find(e=> e.key === 'defuse') || {}).html};
  window.showToast = ()=>{}; window.playDialogue = async ()=>({}); FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); skillBookMemo = null; codexSubTab = 'skills'; switchTab('codex'); try{ BramblewoodPlaces.skip(); }catch(e){} await new Promise(r=> setTimeout(r, 1500)); const S = codexBookState; if(S && S.chStart && S.chStart.zn != null) bookGo(S.chStart.zn); await new Promise(r=> setTimeout(r, 1300)); out.head = [...document.querySelectorAll('.bk-page .bk-run, .bk-page h3, .bk-page h4')].map(x=> x.textContent).join(' / '); return out; })()"""
async def main():
    h = V.serve(); url = f'http://127.0.0.1:{h.server_address[1]}/index.html'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=V.CHROME if os.path.exists(V.CHROME) else None, args=['--no-sandbox'])
        for w, hh in ((390, 844), (1366, 900)):
            pg, errs = await S.page(b, url, w, hh); await pg.evaluate(S.START); await pg.wait_for_function(S.IDLE, timeout=120000); await pg.wait_for_timeout(500)
            r = await pg.evaluate(LAY); print('  ', r); await pg.screenshot(path=os.path.join(OUT, f'board-{w}.png'))
            ok(r['n'] == 8 and r['once'] == 'dashed' and r['fight'] == 'solid' and '+' in r['signs'] and '−' in r['signs'], f'{w}: eight zones, signs, the rim says how long')
            ok(r['tip'] == 'Healing zone: Heals 2 each round. · all fight' and r['tip2'].endswith('· once') and r['tip3'].endswith('· 3 rounds left'), f"{w}: tips: {r['tip']} / {r['tip2']} / {r['tip3']}")
            ok('3' in (r['curse'] or '') and '3 more' in (r['ctitle'] or '') and r['over'] <= 0, f"{w}: the Curse chip {r['curse']} {r['ctitle']}")
            await pg.evaluate("document.querySelector('.eq-floor-healing').click()"); await pg.wait_for_timeout(300)
            k = await pg.evaluate("(()=>{ const p = document.querySelector('.zn-peek'); if(!p) return null; const r = p.getBoundingClientRect(); return {t: p.textContent, l: r.left, r: innerWidth - r.right, top: r.top}; })()"); await pg.screenshot(path=os.path.join(OUT, f'tap-{w}.png'))
            ok(k and k['t'].startswith('Healing zone') and k['l'] >= 0 and k['r'] >= 0 and k['top'] >= 0, f'{w}: a tap says it, on the screen {k}')
            ok(not errs, f'{w}: no page errors {errs[:2]}'); await pg.close()
        pg, errs = await S.page(b, url); r = await pg.evaluate(EDIT); print('  ', r); el = await pg.query_selector('#skillRows .skill-row'); await (el or pg).screenshot(path=os.path.join(OUT, 'editor.png'))
        ok(r['life'] == 'once' and r['n'] == '2' and not r['hidden'] and 'for the whole fight' in r['opts'], 'the editor: life and N of a zone skill')
        ok(r['tl'] == 'fight' and r['kinds'] == 32 and 'Curse zone, for the whole fight' in r['say'], 'Lay Tile: kind, N and life; ' + r['say']); await pg.close()
        for w in (390, 1366):
            pg, e2 = await S.page(b, url, w, 844 if w == 390 else 900); r = await pg.evaluate(BOOK); await pg.screenshot(path=os.path.join(OUT, f'codex-{w}.png')); print('  ', r)
            ok(r['n'] == 32 and r['first'] == 'zone-life' and 'Wellspring' in r['heal'] and r['names'] == 24 and 'Zones' in r['head'], f'{w}: the Codex has the zones and their skills'); ok(not e2, f'{w}: no page errors {e2[:2]}'); await pg.close()
        await b.close()
    print('FAIL ' + str(len(fails)) if fails else 'ok'); sys.exit(1 if fails else 0)
if __name__ == '__main__': asyncio.run(main())
