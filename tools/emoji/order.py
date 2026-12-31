#!/usr/bin/env python3
"""2026-12-31 (OPT3): which emoji the first screens show -> tools/emoji/order.json {start: [...], fight: [...], play: [...]}; assemble_arena.py cuts the sheet by it, so the first
screen loads a small sheet and the others come when an emoji of theirs is on screen. Run after big UI changes; a key that is missing here only sits in a later sheet.
   bash tools/pipeline/locked.sh --class ui python3 tools/emoji/order.py"""
import asyncio, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..'))
import shot
from playwright.async_api import async_playwright
KEYS = "()=> [...new Set([...document.querySelectorAll('img.emo')].flatMap(e=> [...e.classList].filter(c=> c.startsWith('e-')).map(c=> c.slice(2))))]"
FIGHT = """async n=>{ const W = ms=> new Promise(r=> setTimeout(r, ms)), seen = new Set(); let on = true; const look = ()=>{ document.querySelectorAll('img.emo').forEach(e=>{ if(e.getClientRects().length) seen.add([...e.classList].find(c=> c.startsWith('e-')).slice(2)); }); if(on) setTimeout(look, 100); };
  const m = CONQUEST_MAPS.find(m=> mapNumberOf(m.id) === n && !m.sub); conquestSelectedMap = m.id; playSubTab = 'conquest'; startConquestMatch(m.id, nthFightKey(m.id, 2) || nthFightKey(m.id, 1), {skipEnergyCost: true, noOpener: true, noAmbush: true}); look(); await W(5000); try{ skipTriggerLesson(); }catch(e){}
  for(let t = 0; t < 2; t++){ const M = matchState; if(!M || M.over) break; const pl = M.players[1], c = pl.hand.find(h=> M.engine.canPlay(pl, h.defId, h.uid)), r0 = M.round, T0 = performance.now(); if(c) await playCardByUid(c.uid, 'left'); if(M.round === r0) afterPlayerAction(1); while(M.round === r0 && !M.over && performance.now() - T0 < 25000) await W(50); for(let k = 0; k < 60 && M.resolving; k++) await W(50); }
  on = false; return [...seen]; }"""
async def main():
    h = shot.serve(); start, fight, play = [], [], []
    def put(l, ks): l.extend(k for k in ks if k not in start and k not in fight and k not in l)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=shot.CHROME)
        async def page(first, w=390, hh=844):
            pg = await b.new_page(viewport={'width': w, 'height': hh})
            if not first: await pg.add_init_script(shot.SKIP_INTRO)
            await pg.goto(f'http://127.0.0.1:{h.server_address[1]}/index.html'); await pg.wait_for_function("typeof switchTab === 'function' && document.readyState === 'complete'"); await pg.wait_for_timeout(6000); return pg
        # 2026-12-31 (OPT15): the whole first visit: the name, the faction, the way into the first lesson (five sheets, 370 KB, came for a few symbols the start lacked)
        pg = await page(True); put(start, await pg.evaluate(KEYS))
        for sel, ms in (('#loginSubmitBtn', 5000), ('#factionOtterBtn', 7000)):
            try: await pg.click(sel, timeout=5000)
            except Exception as e: print(sel, str(e)[:80])
            for _ in range(ms // 1000): await pg.wait_for_timeout(1000); put(start, await pg.evaluate(KEYS))
        await pg.close()
        for w, hh in ((390, 844), (1366, 768)):
            pg = await page(False, w, hh); put(start, await pg.evaluate(KEYS))
            for t in ("switchTab('home')", "switchTab('play')"): await pg.evaluate(t); await pg.wait_for_timeout(1500); put(start, await pg.evaluate(KEYS))
            # 2026-12-31 (OPT19): the tips on Home come in a random order, one of their symbols brought a sheet of 84 KB
            await pg.evaluate("()=>{ const d = document.createElement('div'); d.id = 'zzTips'; d.textContent = GAME_TIPS.join(' '); document.body.appendChild(d); }"); await pg.wait_for_timeout(800); put(start, await pg.evaluate("()=> [...new Set([...document.querySelectorAll('#zzTips img.emo')].flatMap(e=> [...e.classList].filter(c=> c.startsWith('e-')).map(c=> c.slice(2))))]")); await pg.evaluate("document.getElementById('zzTips').remove()")
            for t in ('deck', 'codex', 'shop', 'nest', 'profile', 'friends', 'ranking', 'achievements'):
                try: await pg.evaluate(f"switchTab('{t}')"); await pg.wait_for_timeout(1500); put(play, await pg.evaluate(KEYS))
                except Exception as e: print(t, str(e)[:80])
            # 2026-12-31 (OPT8): two rounds of the first fights as a player sees them: they asked for nine sheets (650 KB) for twenty symbols the list below lacks
            own = re.search(r'const OWN = ("(?:[^"\\]|\\.)*")', open(os.path.join(HERE, '..', '..', 'tests', 'perf2-2026-11-11.js'), encoding='utf-8').read()).group(1)
            await pg.evaluate('(0, eval)(' + own + ')')
            for n in (0, 1, 2, 3):
                try:
                    await pg.evaluate("matchState = null; switchTab('home')")
                    ks = await pg.evaluate(FIGHT, n); put(fight, ks)
                except Exception as e: print('fight', n, str(e)[:160])
            # what the fights of Maps 0-12 show: the cards' and their skills' emoji
            await pg.evaluate("""()=>{ const d = document.createElement('div'), defs = getCardDefs(), g = new Set(); mainConquestMaps().slice(0, 13).forEach(m=> mpEntry(m.id).cards.forEach(id=>{ const c = defs[id]; if(!c) return; g.add(c.icon); Object.keys(c.effects || {}).forEach(k=> g.add(SKILL_ICON[k])); }));
              d.id = 'zzOrder'; d.textContent = [...g].filter(Boolean).join(' '); document.body.appendChild(d); }"""); await pg.wait_for_timeout(1500); put(play, await pg.evaluate(KEYS))
            await pg.close()
        await b.close()
    h.shutdown(); json.dump({'start': sorted(start), 'fight': sorted(k for k in fight if k not in start), 'play': sorted(k for k in play if k not in start and k not in fight)}, open(os.path.join(HERE, 'order.json'), 'w'), separators=(',', ':')); print('start', len(start), 'fight', len(fight), 'play', len(play))
asyncio.run(main())
