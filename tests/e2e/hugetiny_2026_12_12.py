"""BLOOM2 part 3 (2026-12-12) browser check at 1366: in a real match, a Huge card played this turn shows "No play next turn"; the next turn starts
with its play used (the pill, the toast, the hand's reason, a plain card refused) while a Tiny card still goes down without ending the turn; Pass
ends it. Screens in tests/out/screens/bloom2/.
    python3 tests/e2e/hugetiny_2026_12_12.py      (build first; needs Playwright)"""
import asyncio, os, json, functools, threading, http.server, socketserver
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CHROME = '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'
OUT = os.path.join(ROOT, 'tests', 'out', 'screens', 'bloom2'); os.makedirs(OUT, exist_ok=True)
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
  // a Tiny test card (a copy of a cheap common with Tiny on it)
  const defs = getCardDefs(); const base = defs['earthworm'] || Object.values(defs).find(d=> !d.cardType && (d.cost||0) <= 1);
  defs['__tiny-test'] = Object.assign({}, base, {id:'__tiny-test', name:'Tiny Test', cost:1, effects: Object.assign({}, base.effects || {}, {tiny:true})});
  if(matchState && matchState.engine && matchState.engine.derivedDefs) {} return {mode: matchState && matchState.mode, round: matchState && matchState.round};""")
STATE = """(()=>{ const m = matchState, me = m.players[1]; return {round: m.round, played: !!me.playedThisTurn, lock: !!me.hugeLock, owed: me.hugeOwed || 0,
  pill: (document.querySelector('.bloom2-huge-pill') || {}).textContent || '', hand: me.hand.map(h=> h.defId), board: [...me.row.left, ...me.row.center, ...me.row.right].map(c=> c.defId), resolving: !!m.resolving}; })()"""

async def main():
    h = serve(); url = f'http://127.0.0.1:{h.server_address[1]}/index.html'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None, args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 1366, 'height': 860}); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        toasts = []; await pg.expose_function('bw2Toast', lambda t: toasts.append(t))
        await pg.add_init_script(SKIP); await pg.goto(url); await pg.wait_for_timeout(1500)
        r = await pg.evaluate(SETUP); print('   setup:', r)
        ok(r and r.get('round') == 1, 'a Conquest match is on, round 1')
        await pg.evaluate("(()=>{ const o = window.battleToast; window.battleToast = function(t, k){ try{ window.bw2Toast(String(t)); }catch(e){} return o.apply(this, arguments); }; })()")
        # round 1: play the Huge card (the Sperm Whale Elder); with Tiny cards in hand the turn stays open, then Pass
        await pg.evaluate(E("""const m = matchState, me = m.players[1]; me.lumber = 20; me.hand = [{uid: 880001, defId: 'sperm-whale-elder'}, {uid: 880002, defId: 'earthworm'}, {uid: 880003, defId: '__tiny-test'}, {uid: 880004, defId: '__tiny-test'}];
          renderMatchUI(); await new Promise(r=> setTimeout(r, 300)); await playCardByUid(880001, 0); await new Promise(r=> setTimeout(r, 400)); return 1;"""))
        s = await pg.evaluate(STATE); print('   round 1 after the Huge card:', json.dumps(s))
        ok('sperm-whale-elder' in s['board'] and s['played'] and s['owed'] == 1, 'the Huge unit is on the board; the play is used and the next one owed')
        ok(s['round'] == 1 and not s['resolving'], 'a Tiny card in hand keeps the turn open after the play (Pass ends it)')
        ok('No play next turn' in s['pill'], f'the HUD pill reads "No play next turn" ({s["pill"]})')
        await pg.evaluate(E("""await skipTurn(); return 1;"""))
        for _ in range(60):
            s = await pg.evaluate(STATE)
            if s['round'] >= 2 and not s['resolving']: break
            await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(600)
        s = await pg.evaluate(STATE); print('   round 2:', json.dumps(s))
        ok(s['round'] == 2 and s['played'] and s['lock'], 'Pass resolved round 1; round 2 starts with its play used (hugeLock)')
        ok('No play this turn' in s['pill'], f'the HUD pill reads "No play this turn" ({s["pill"]})')
        ok(any('Huge' in t for t in toasts), f'a toast says the Huge unit took the play ({toasts[-2:]})')
        why = await pg.evaluate("(()=>{ const me = matchState.players[1]; return unplayableReason(me, getCardDefs()['earthworm']); })()")
        ok('Huge' in why, f'the plain card\'s reason names Huge ({why})')
        await pg.screenshot(path=os.path.join(OUT, 'huge-lock-1366.png'))
        # a plain card is refused; a Tiny card goes down and the turn goes on; the last Tiny card ends the turn
        free = "(()=>{ const m = matchState; return m.engine.legalSlots(m.players[1], '__tiny-test'); })()"
        await pg.evaluate(E("""await playCardByUid(880002, 1); await new Promise(r=> setTimeout(r, 300)); return 1;"""))
        s = await pg.evaluate(STATE); ok('earthworm' in s['hand'] and s['round'] == 2, 'the plain card stays in hand')
        sl = await pg.evaluate(free); print('   free slots:', sl)
        await pg.evaluate(E(f"""await playCardByUid(880003, {sl[0]}); await new Promise(r=> setTimeout(r, 400)); return 1;"""))
        s = await pg.evaluate(STATE); print('   after a Tiny play:', json.dumps(s))
        ok(s['board'].count('__tiny-test') == 1 and s['round'] == 2 and not s['resolving'], 'a Tiny card goes down on the locked turn; the turn goes on (another Tiny card is left)')
        sl = await pg.evaluate(free)
        await pg.evaluate(E(f"""await playCardByUid(880004, {sl[0]}); await new Promise(r=> setTimeout(r, 300)); return 1;"""))
        for _ in range(60):
            s = await pg.evaluate(STATE)
            if s['round'] >= 3 and not s['resolving']: break
            await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(600)
        s = await pg.evaluate(STATE); print('   round 3:', json.dumps(s))
        ok(s['board'].count('__tiny-test') >= 1 and '__tiny-test' not in s['hand'], 'the second Tiny card went down and the turn resolved')
        ok(s['round'] == 3 and not s['played'] and not s['lock'] and not s['pill'], 'round 3: free again, no pill')
        ok(not errs, f'no page errors ({errs[:2]})')
        await b.close()
    h.shutdown()
    print(f"\nhugetiny browser: {'all passed' if not fails else str(len(fails)) + ' FAILED'}")
    raise SystemExit(1 if fails else 0)

asyncio.run(main())
