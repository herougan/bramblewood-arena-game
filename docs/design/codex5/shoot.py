#!/usr/bin/env python3
# 2027-01-02 (CODEX5): the Card album for a player a few maps in, at four sizes, light and dark.
#   bash tools/pipeline/locked.sh --class ui python3 docs/design/codex5/shoot.py <out dir> <prefix> [shelf] [sizes]
import asyncio, sys, http.server, threading, functools, json
from pathlib import Path
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parents[3]
OUT, PRE = Path(sys.argv[1]), sys.argv[2]
SHELF = sys.argv[3] if len(sys.argv) > 3 else 'default'
SIZES = {'390': (390, 844, False), '360': (360, 740, False), '1366': (1366, 768, False), '2576': (2576, 1290, False), '390-dark': (390, 844, True), '1366-dark': (1366, 768, True)}
WANT = sys.argv[4].split(',') if len(sys.argv) > 4 else list(SIZES)
# Maps 0-3 won, their cards and the starters owned, some others met; no dialogue, no level toast already owed.
STATE = """(()=>{ awardXp=()=>{}; checkXpMilestones=()=>{}; playDialogue=()=>{}; maybeRarityLesson=()=>{}; FEATURE_SPOTS.forEach(s=> unlockFeature(s.key));
  const pr = loadConquestProgress(); mainConquestMaps().slice(0, 4).forEach(m=> m.nodes.forEach(n=>{ const k = conquestNodeId(m.id, n.key); if(!pr.completed.includes(k)) pr.completed.push(k); })); saveConquestProgress(pr);
  const defs = getCardDefs(), at = new Set(mainConquestMaps().slice(0, 5).map(m=> m.id)), met = [];
  Object.keys(defs).forEach((id, i)=>{ const d = defs[id]; if(d.test || d.token || isEasterEgg(d)) return; const s = cardSourceOf(d);
    if(s.kind === 'map' && at.has(s.id)){ if(i % 3) unlockCardForPlayer(id, 'admin'); else met.push(id); } });
  noteSighted(met); invalidateCardDefs(); try{ packRevealQueue.length = 0; }catch(e){} })()"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    OUT.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for name in WANT:
            w, h, dark = SIZES[name]
            pg = await b.new_page(viewport={'width': w, 'height': h}, color_scheme='dark' if dark else 'light')
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.route(lambda u: not u.startswith('http://127.0.0.1'), lambda r: r.abort())
            await pg.add_init_script("localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_arena_faction','otters'); sessionStorage.setItem('bramblewood_seen_splash','1');")
            await pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
            await pg.wait_for_function("()=> typeof switchTab==='function' && typeof getCardDefs==='function'")
            await pg.wait_for_timeout(2500)
            await pg.evaluate(STATE)
            await pg.wait_for_timeout(500)
            if SHELF != 'default': await pg.evaluate(f"codexFilter.shelf = '{SHELF}'")
            await pg.evaluate("switchTab('codex')")
            await pg.wait_for_timeout(5500)
            await pg.screenshot(path=str(OUT / f'{PRE}-{name}.png'))
            from PIL import Image
            Image.open(OUT / f'{PRE}-{name}.png').save(OUT / f'{PRE}-{name}.webp', quality=82); (OUT / f'{PRE}-{name}.png').unlink()
            print(name, 'errors', errs[:3])
            await pg.close()
        await b.close()
    srv.shutdown()
asyncio.run(main())
