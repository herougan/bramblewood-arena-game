#!/usr/bin/env python3
"""2026-12-31 (OPT3): which emoji the first screens show -> tools/emoji/order.json {start: [...], play: [...]}; assemble_arena.py cuts the sheet by it, so the first
screen loads a small sheet and the others come when an emoji of theirs is on screen. Run after big UI changes; a key that is missing here only sits in a later sheet.
   bash tools/pipeline/locked.sh --class ui python3 tools/emoji/order.py"""
import asyncio, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..'))
import shot
from playwright.async_api import async_playwright
KEYS = "()=> [...new Set([...document.querySelectorAll('img.emo')].flatMap(e=> [...e.classList].filter(c=> c.startsWith('e-')).map(c=> c.slice(2))))]"
async def main():
    h = shot.serve(); start, play = [], []
    def put(l, ks): l.extend(k for k in ks if k not in start and k not in l)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=shot.CHROME)
        async def page(first, w=390, hh=844):
            pg = await b.new_page(viewport={'width': w, 'height': hh})
            if not first: await pg.add_init_script(shot.SKIP_INTRO)
            await pg.goto(f'http://127.0.0.1:{h.server_address[1]}/index.html'); await pg.wait_for_function("typeof switchTab === 'function' && document.readyState === 'complete'"); await pg.wait_for_timeout(6000); return pg
        pg = await page(True); put(start, await pg.evaluate(KEYS)); await pg.close()
        for w, hh in ((390, 844), (1366, 768)):
            pg = await page(False, w, hh); put(start, await pg.evaluate(KEYS))
            for t in ("switchTab('home')", "switchTab('play')"): await pg.evaluate(t); await pg.wait_for_timeout(1500); put(start, await pg.evaluate(KEYS))
            for t in ('deck', 'codex', 'shop', 'nest', 'profile', 'friends', 'ranking', 'achievements'):
                try: await pg.evaluate(f"switchTab('{t}')"); await pg.wait_for_timeout(1500); put(play, await pg.evaluate(KEYS))
                except Exception as e: print(t, str(e)[:80])
            # what the fights of Maps 0-12 show: the cards' and their skills' emoji
            await pg.evaluate("""()=>{ const d = document.createElement('div'), defs = getCardDefs(), g = new Set(); mainConquestMaps().slice(0, 13).forEach(m=> mpEntry(m.id).cards.forEach(id=>{ const c = defs[id]; if(!c) return; g.add(c.icon); Object.keys(c.effects || {}).forEach(k=> g.add(SKILL_ICON[k])); }));
              d.id = 'zzOrder'; d.textContent = [...g].filter(Boolean).join(' '); document.body.appendChild(d); }"""); await pg.wait_for_timeout(1500); put(play, await pg.evaluate(KEYS))
            await pg.close()
        await b.close()
    h.shutdown(); json.dump({'start': sorted(start), 'play': sorted(k for k in play if k not in start)}, open(os.path.join(HERE, 'order.json'), 'w'), separators=(',', ':')); print('start', len(start), 'play', len(play))
asyncio.run(main())
