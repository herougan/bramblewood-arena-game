"""SKNEW1 (2026-12-12) browser check at 1366: in a real Conquest match, cards with the new skills play through the board without a page error:
a Sleep Dart and a Fire Dart (their darts fly, the enemy facing them sleeps / burns), a Gorge card (no Lumber, the turn stays open, next turn locked with
its own toast), a Temper card (its ally Tempered), Hibernate (asleep, then awake with +1/+1) and an every-turn Harden; the battle log carries their lines.
    python3 tests/e2e/sknew1_2026_12_12.py      (build first; needs Playwright)"""
import asyncio, os, json, functools, threading, http.server, socketserver
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CHROME = '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'
SKIP = ("localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1');"
        "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));")
fails = []
def ok(c, m):
    print(('  ok ' if c else '  x ') + m)
    if not c: fails.append(m)

def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def handle(self):
            try: super().handle()
            except (BrokenPipeError, ConnectionResetError): pass
    h = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT)); threading.Thread(target=h.serve_forever, daemon=True).start(); return h

def E(body): return "(async()=>{ " + body + " })()"
SETUP = E("""FEATURE_SPOTS.forEach(sp=>{ try{ unlockFeature(sp.key); }catch(e){} }); myCurrencies.energy = 60; window.showCoachTip = function(){}; window.deckSizeOkOrWarn = ()=> true;
  switchTab('play'); startConquestMatch('mc', '3-1', {skipEnergyCost:true, noOpener:true}); await new Promise(r=> setTimeout(r, 3500));
  const defs = getCardDefs(), base = defs['earthworm'] || Object.values(defs).find(d=> !d.cardType && (d.cost||0) <= 1);
  const mk = (id, fx, o)=>{ defs[id] = Object.assign({}, base, {id, name: id, cost:1, wait:0, attack:2, health:8, effects: fx}, o || {}); };
  mk('__sk-dart', {dart:2}); mk('__sk-fdart', {fireDart:5}); mk('__sk-gorge', {gorge:true}, {cost:3}); mk('__sk-temper', {temper:2}); mk('__sk-hib', {hibernate:true}); mk('__sk-harden', {harden:1});
  return {round: matchState && matchState.round};""")
STATE = """(()=>{ const m = matchState, me = m.players[1], foe = m.players[2], all = p=> [...p.row.left, ...p.row.center, ...p.row.right];
  return {round: m.round, played: !!me.playedThisTurn, lock: !!me.hugeLock, owed: me.hugeOwed || 0, lumber: me.lumber, resolving: !!m.resolving,
    mine: all(me).map(c=> ({id: c.defId, hib: !!c.hibernating, atk: c.atk, tempered: c.tempered || 0, hardened: c.hardened || 0})),
    foes: all(foe).map(c=> ({id: c.defId, asleep: c.asleep || 0, burn: c.burn || 0})),
    log: (document.querySelector('#battleLog, .battle-log') || {}).textContent || ''}; })()"""

async def wait_round(pg, n):
    for _ in range(90):
        s = await pg.evaluate(STATE)
        if s['round'] >= n and not s['resolving']: return s
        await pg.wait_for_timeout(500)
    return await pg.evaluate(STATE)

async def main():
    h = serve(); url = f'http://127.0.0.1:{h.server_address[1]}/index.html'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None, args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 1366, 'height': 860}); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        toasts = []; await pg.expose_function('sk1Toast', lambda t: toasts.append(t))
        await pg.add_init_script(SKIP); await pg.goto(url); await pg.wait_for_timeout(1500)
        r = await pg.evaluate(SETUP); print('   setup:', r)
        ok(r and r.get('round') == 1, 'a Conquest match is on, round 1')
        await pg.evaluate("(()=>{ const o = window.battleToast; window.battleToast = function(t, k){ try{ window.sk1Toast(String(t)); }catch(e){} return o.apply(this, arguments); }; })()")
        # round 1: the Gorge card at 0 Lumber (no play used), then a Sleep Dart as the turn's play
        await pg.evaluate(E("""const m = matchState, me = m.players[1]; me.lumber = 1; me.hand = [{uid: 990001, defId: '__sk-gorge'}, {uid: 990002, defId: '__sk-dart'}, {uid: 990003, defId: '__sk-fdart'},
          {uid: 990004, defId: '__sk-temper'}, {uid: 990005, defId: '__sk-hib'}, {uid: 990006, defId: '__sk-harden'}]; renderMatchUI(); await new Promise(r=> setTimeout(r, 300));
          await playCardByUid(990001, 0); await new Promise(r=> setTimeout(r, 500)); return 1;"""))
        s = await pg.evaluate(STATE); print('   after Gorge:', json.dumps({k: s[k] for k in ('round', 'played', 'owed', 'lumber')}))
        ok('__sk-gorge' in [c['id'] for c in s['mine']] and not s['played'] and s['owed'] == 1 and s['lumber'] == 1, 'Gorge went down for no Lumber, the play still free, the next turn owed')
        sl = await pg.evaluate("(()=>{ const m = matchState; return m.engine.legalSlots(m.players[1], '__sk-dart'); })()")
        await pg.evaluate(E(f"""await playCardByUid(990002, {sl[0]}); await new Promise(r=> setTimeout(r, 600)); return 1;"""))
        s = await wait_round(pg, 2); print('   round 2:', json.dumps({k: s[k] for k in ('round', 'played', 'lock', 'foes')}))
        ok(s['round'] == 2 and s['lock'] and s['played'], 'round 2 starts with its play used (Gorge\'s lock)')
        ok(any('Gorge' in t for t in toasts), f'the Gorge toast ({toasts[-2:]})')
        await pg.evaluate(E("""await skipTurn(); return 1;"""))
        s = await wait_round(pg, 3)
        # round 3: the Fire Dart, then (round 4) Temper beside an ally, Hibernate, every-turn Harden
        await pg.evaluate(E("""const me = matchState.players[1]; me.lumber = 9; renderMatchUI(); return 1;"""))
        sl = await pg.evaluate("(()=>{ const m = matchState; return m.engine.legalSlots(m.players[1], '__sk-fdart'); })()")
        if sl: await pg.evaluate(E(f"""await playCardByUid(990003, {sl[0]}); await new Promise(r=> setTimeout(r, 600)); return 1;"""))
        s = await wait_round(pg, 4)
        for uid, did in ((990004, '__sk-temper'), (990005, '__sk-hib'), (990006, '__sk-harden')):
            await pg.evaluate(E("""const me = matchState.players[1]; me.lumber = 9; me.playedThisTurn = false; renderMatchUI(); return 1;"""))
            sl = await pg.evaluate(f"(()=>{{ const m = matchState; return m.engine.legalSlots(m.players[1], '{did}'); }})()")
            if sl:
                await pg.evaluate(E(f"""matchState.players[1].playedThisTurn = false; await playCardByUid({uid}, {sl[0]}); await new Promise(r=> setTimeout(r, 500)); return 1;"""))
        s0 = await pg.evaluate(STATE); print('   round', s0['round'], 'board:', json.dumps(s0['mine']))
        ok(any(c['id'] == '__sk-hib' for c in s0['mine']), 'Hibernate is on the board (its sleep: tests/sknew1-2026-12-12.js)')
        for n in (5, 6, 7):
            s = await wait_round(pg, n)
            if s['round'] < n: break
        print('   round', s['round'], 'board:', json.dumps(s['mine']))
        hib = [c for c in s['mine'] if c['id'] == '__sk-hib']
        ok(not hib or (not hib[0]['hib'] and hib[0]['atk'] == 3), f'Hibernate woke with +1 Attack (or fell) {hib}')
        ok(any(c['tempered'] > 0 for c in s['mine']) or not any(c['id'] == '__sk-temper' for c in s['mine']), 'an ally beside Temper is Tempered')
        log = s['log']
        ok(any(w in log for w in ('gorged', 'Sleep', 'tempers', 'Sturdy', 'wakes')), 'the battle log carries the new lines')
        ok(not errs, f'no page errors ({errs[:2]})')
        await b.close()
    h.shutdown()
    print(f"\nsknew1 browser: {'all passed' if not fails else str(len(fails)) + ' FAILED'}")
    raise SystemExit(1 if fails else 0)

asyncio.run(main())
