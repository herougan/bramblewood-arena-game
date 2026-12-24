#!/usr/bin/env python3
"""E2E-RPG-3 (2026-12-24): a new guest's own deck against the road, beside the road measure's reference deck, with the same pilot
(simulateReferenceFight: the smart CPU on your side, the map's CPU level on the other).
  python3 tests/e2e/rpg_flow_2026_12_24.winrate.py [save.json] [mapId:node,...|mapId:*] [games]
The default save (rpg_flow_2026_12_24.guest-map1.json) is the localStorage of the playthrough's guest standing at Map 1's boss: starter
deck after the tutorial (Otters), Map 0 and 1-1..1-4 cleared, one Camp swap and the won-card swaps. Run under the ui lock.
"""
import asyncio, json, sys, os
from playwright.async_api import async_playwright
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
URL = 'file://' + ROOT + '/index.html'
EXE = os.environ.get('BW_CHROMIUM', '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell')
SAVE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'tests/e2e/rpg_flow_2026_12_24.guest-map1.json')
NODES = (sys.argv[2] if len(sys.argv) > 2 else 'mf:*').split(',')  # mapId:nodeKey, or mapId:* for every fight of the map
G = int(sys.argv[3]) if len(sys.argv) > 3 else 200

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=EXE)
        ctx = await b.new_context(viewport={'width': 1366, 'height': 860})
        async def offline(r):
            u = r.request.url
            if u.startswith(('file:', 'data:', 'blob:')): await r.continue_()
            else: await r.abort()
        await ctx.route('**/*', offline)
        pg = await ctx.new_page()
        data = open(SAVE).read()
        await pg.add_init_script("(()=>{ if(sessionStorage.getItem('l')) return; sessionStorage.setItem('l', '1'); localStorage.clear(); const d = " + data + "; Object.keys(d).forEach(k=> localStorage.setItem(k, d[k])); })()")
        await pg.goto(URL); await pg.wait_for_function("typeof simulateReferenceFight === 'function' && typeof myDeckCounts !== 'undefined'", timeout=60000)
        await pg.wait_for_timeout(3000)
        await pg.evaluate("(async()=>{ try{ await bwData('ref-decks'); }catch(e){} try{ await bwData('skill-costs'); }catch(e){} })()")
        await pg.wait_for_timeout(2000)
        info = await pg.evaluate("""(()=>{ const defs = getCardDefs(); const d = myDeckCounts; const lv = Object.keys(d).map(id=> [id, d[id], topCopyLevel(id)]);
            return {deck: lv, total: deckTotal(d), playerLevel: typeof playerLevel === 'function' ? playerLevel() : null}; })()""")
        print('guest deck', json.dumps(info))
        exp = []
        for nk in NODES:
            if nk.endswith(':*'): exp += [nk[:-1] + k for k in await pg.evaluate("(m)=> CONQUEST_MAPS.find(x=> x.id === m).nodes.filter(n=> n.kind !== 'tutorial' && n.deck).map(n=> n.key)", nk[:-2])]
            else: exp.append(nk)
        for nk in exp:
            mid, key = nk.split(':')
            r = await pg.evaluate("""async ([mid, key, G])=>{ const f = findConquestNode(mid, key); const node = f.node;
                const ref = await simulateReferenceFight(mid, node, G);
                const lvls = Object.keys(myDeckCounts).map(id=> { try{ return topCopyLevel(id); }catch(e){ return null; } }).filter(x=> x != null);
                const avg = lvls.length ? lvls.reduce((a, b)=> a + b, 0) / lvls.length : null;
                const guestAtRef = await simulateReferenceFight(mid, node, G, {deck: Object.assign({}, myDeckCounts)});
                const guestAtOwn = avg != null ? await simulateReferenceFight(mid, node, G, {deck: Object.assign({}, myDeckCounts), level: Math.round(avg)}) : null;
                return {node: key, name: node.name, cpu: ref.cpu, refWin: ref.win, refLevel: ref.level, refStage: ref.stage + ' ' + ref.deckMap,
                  guestAtRefLevel: guestAtRef.win, guestAvgLevel: avg, guestAtOwnLevel: guestAtOwn && guestAtOwn.win}; }""", [mid, key, G])
            print(json.dumps(r))
        await b.close()
asyncio.run(main())
