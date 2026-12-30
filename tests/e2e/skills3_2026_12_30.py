#!/usr/bin/env python3
"""SKILLS3 (2026-12-30) browser check on the built index.html: Muster and Unleash in the card editor, and in a fight: Unleash goes off as the card is played, the
mustered card leaves the hand (disarmed if it was armed), flies up from its place there and stands on the field; the same fight at 390 px (muster-390.png).
    python3 tests/e2e/skills3_2026_12_30.py      (build first; needs Playwright)     Screenshots: tests/out/screens/skills3/"""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vis3_2026_10_26 as V
from playwright.async_api import async_playwright
OUT = os.path.join(V.ROOT, 'tests', 'out', 'screens', 'skills3'); os.makedirs(OUT, exist_ok=True)
fails = []
def ok(c, m):
    print(('  ok  ' if c else '  FAIL ') + m, flush=True)
    if not c: fails.append(m)
START = "(async()=>{ adminModeEnabled = true; forcedNextSeed = 777; window.deckSizeOkOrWarn = ()=> true; window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ skipTriggerLesson(); saveTutorial2Done(); }catch(e){} switchTab('play'); startConquestMatch('m1', '0-2', {skipEnergyCost:true, noOpener:true}); await new Promise(r=> setTimeout(r, 3500)); })()"
IDLE = "(()=>{ const m = matchState; return m && !m.resolving && !m._committing && !m._upkeep && !m.over; })()"
async def page(b, url, w=1366, h=900):
    pg = await b.new_page(viewport={'width': w, 'height': h}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.add_init_script(V.SKIP); await pg.goto(url); await pg.wait_for_function("typeof startConquestMatch === 'function'", timeout=90000); await pg.wait_for_timeout(1500); return pg, errs
EDIT = """(async()=>{ try{ await ensureGroup('admin'); }catch(e){} openCardEditor('otter-royal-guard'); await new Promise(z=> setTimeout(z, 1200));
  const q = f=> document.querySelector(`#triggerRows .trigger-row [data-t="${f}"]`), set = async(f, v)=>{ const e = q(f); if(!e) throw new Error('no control ' + f); e.value = v; e.dispatchEvent(new Event('change', {bubbles: true})); await new Promise(z=> setTimeout(z, 150)); };
  const now = ()=> ({t: JSON.parse(JSON.stringify(editingCard.effects.triggers[0])), say: document.querySelector('.trigger-preview').textContent}), out = {};
  await set('onFamily', 'onPlay'); await set('do', 'muster'); out.any = now();
  await set('fit-wait', '<='); await set('fitn-wait', '2'); out.wait = now(); await set('fit-type', 'Wolf'); out.wolf = now(); await set('musterWho', 'enemy'); out.foe = now(); return out; })()"""
# the hand is one card that musters as it is played, and one other unit; the first is played, and what flies is watched
FIGHT = """(async()=>{ const m = matchState, pl = m.players[1], defs = getCardDefs(), units = ()=> pl.row.left.concat(pl.row.center, pl.row.right), sleep = ms=> new Promise(r=> setTimeout(r, ms));
  pl.lumber = 20; const plain = h=>{ const d = defs[h.defId]; return d && !d.cardType && !d.field && m.engine.canPlay(pl, h.defId, h.uid); };
  const two = pl.hand.filter(plain), a = two[0], b = two.find(h=> h.defId !== a.defId), c2 = b && {uid: 990001, defId: b.defId}; if(!a || !b) return {none: true, hand: pl.hand.map(h=> h.defId)};
  defs[a.defId].effects = {triggers: [{on: 'onPlay', do: 'muster', count: 2}]}; pl.hand = [a, b, c2]; renderHand(); await sleep(400);
  const t = document.querySelector(`.card-tile[data-handuid="${b.uid}"]`).getBoundingClientRect(), had = new Set(units().map(c=> c.uid)); let from = null; const flown = [];
  const set0 = pendingEntranceOrigins.set; pendingEntranceOrigins.set = function(k, v){ if(v && v.kind === 'hand' && v.fromTile){ const at = {k: String(k), x: v.x, y: v.y}; if(Math.abs(v.x - (t.left + t.width / 2)) < 3) from = at; flown.push(String(k)); } return set0.call(this, k, v); };
  m.selectedUid = b.uid; /* b is armed for a play as it is mustered */ playCardByUid(a.uid, 'right'); await sleep(60);
  const news = units().filter(c=> !had.has(c.uid) && c.defId === b.defId), c = news.find(c=> from && String(c.uid) === from.k) || news[0], out = {a: a.defId, b: b.defId, came: news.length, armed: m.selectedUid, flew: news.filter(x=> flown.includes(String(x.uid))).length, hand: pl.hand.map(h=> h.uid), had: b.uid, from, tile: {x: t.left + t.width / 2, y: t.top + t.height / 2}, uid: c && String(c.uid), wait: c && c.wait};
  for(let i = 0; i < 40 && !(c && boardCardEl(c.uid)); i++) await sleep(50);
  await sleep(1200); const e = c && boardCardEl(c.uid); out.shown = !!(e && e.getBoundingClientRect().width && getComputedStyle(e).visibility !== 'hidden'); out.tileGone = !document.querySelector(`.card-tile[data-handuid="${b.uid}"]`);
  out.log = [...document.querySelectorAll('#battleLog *, .log-line')].map(x=> x.textContent).find(x=> /musters/.test(x)) || ''; out.foeLog = logText({type: 'spawn', kind: 'muster', cause: 'triggerSpawn', side: 'B', defId: b.defId, byDefId: a.defId, byUid: 1, nearUid: null, uids: [1], count: 1}).text; return out; })()"""
async def main():
    h = V.serve(); url = f'http://127.0.0.1:{h.server_address[1]}/index.html'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=V.CHROME if os.path.exists(V.CHROME) else None, args=['--no-sandbox'])
        pg, errs = await page(b, url); await pg.evaluate(START); await pg.wait_for_function(IDLE, timeout=120000); await pg.wait_for_timeout(500)
        r = await pg.evaluate(FIGHT); await pg.screenshot(path=os.path.join(OUT, 'fight.png')); print('  ', r)
        ok(r.get('came') == 2 and r['had'] not in r['hand'], 'Unleash: the played card musters the other two out of the hand')
        ok(r.get('flew') == 2, f"both fly up from the hand ({r.get('flew')} flights)")
        ok(r.get('from') and r['from']['k'] == r['uid'] and abs(r['from']['x'] - r['tile']['x']) < 3 and abs(r['from']['y'] - r['tile']['y']) < 3, 'it flies up from its place in the hand')
        ok(r.get('shown') and r['tileGone'], 'it stands on the field, its tile is gone from the hand')
        ok(r.get('armed') is None, f"the armed card that was mustered is disarmed ({r.get('armed')})")
        ok('musters' in r.get('log', ''), 'the log names it: ' + r.get('log', '')[:80])
        ok('makes the other side muster' in r.get('foeLog', ''), 'the log when the other side is made to muster: ' + r.get('foeLog', '')[:90])
        ok(not errs, f'no page errors in the fight {errs[:2]}'); await pg.close()
        pg, errs = await page(b, url, 390, 844); await pg.evaluate(START); await pg.wait_for_function(IDLE, timeout=120000); await pg.wait_for_timeout(500)
        r = await pg.evaluate(FIGHT); await pg.screenshot(path=os.path.join(OUT, 'muster-390.png'))
        ok(r.get('came') == 2 and r.get('flew') == 2 and r.get('shown') and r['tileGone'] and not errs, f"390 px: both fly up and stand on the field {r.get('came'), r.get('flew'), errs[:1]}"); await pg.close()
        pg, errs = await page(b, url)
        r = await pg.evaluate(EDIT)
        for k, say, fit in (('any', 'Unleash, muster any unit.', None), ('wait', 'Unleash, muster a unit (Wait ≤ 2).', {'wait': '<=2'}), ('wolf', 'Unleash, muster a Wolf unit (Wait ≤ 2).', {'wait': '<=2', 'type': 'Wolf'}), ('foe', 'Unleash, the enemy musters a Wolf unit (Wait ≤ 2).', {'wait': '<=2', 'type': 'Wolf'})):
            ok(r[k]['say'] == say and r[k]['t'].get('fit') == fit and (r[k]['t'].get('who') == 'enemy') == (k == 'foe'), f"the editor: {r[k]['say']} {r[k]['t']}")
        el = await pg.query_selector('#triggerRows'); await el.screenshot(path=os.path.join(OUT, 'rows.png'))
        ok(not errs, f'no page errors in the editor {errs[:2]}'); await b.close()
    print('FAIL ' + str(len(fails)) if fails else 'ok'); sys.exit(1 if fails else 0)
if __name__ == '__main__': asyncio.run(main())
