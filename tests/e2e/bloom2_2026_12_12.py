"""BLOOM2 (2026-12-12) browser check at 1366: the card editor's Bloom row is a condition list (one select a line, + Add condition, a − a line,
an and / or toggle, a Lumber number); it loads the card's {when, mode, lumber}, adds and removes lines, and the form read writes the object back.
Screens in tests/out/screens/bloom2/.
    python3 tests/e2e/bloom2_2026_12_12.py      (build first; needs Playwright)"""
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
ROW = """(()=>{ const s = [...document.querySelectorAll('#skillRows [data-sk="key"]')].find(x=> x.value === 'bloomCopy'); const r = s && s.closest('.skill-row'); if(!r) return null;
  return {conds: [...r.querySelectorAll('[data-sk="bl2c"]')].map(x=> x.value), rm: r.querySelectorAll('[data-bl2rm]').length, add: r.querySelectorAll('[data-bl2add]').length,
    mode: (r.querySelector('[data-sk="bl2mode"]') || {}).value, lumber: (r.querySelector('[data-sk="bl2lum"]') || {}).value, opts: r.querySelector('[data-sk="bl2c"]') ? r.querySelector('[data-sk="bl2c"]').options.length : 0}; })()"""
def SEL(q): return f"""(()=>{{ const s = [...document.querySelectorAll('#skillRows [data-sk="key"]')].find(x=> x.value === 'bloomCopy'); const r = s && s.closest('.skill-row'); return r ? r.querySelector('{q}') : null; }})()"""

async def main():
    h = serve(); url = f'http://127.0.0.1:{h.server_address[1]}/index.html'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None, args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 1366, 'height': 860}); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(SKIP); await pg.goto(url); await pg.wait_for_timeout(1500)
        await pg.evaluate(E("""adminModeEnabled = true; openCardEditor('fungal-colossus'); await new Promise(r=> setTimeout(r, 1200)); return 1;"""))
        r = await pg.evaluate(ROW); print('   loaded:', json.dumps(r))
        ok(r and r['conds'] == ['wet', 'sunny'] and r['mode'] == 'and' and r['lumber'] == '1', f'Fungal Colossus loads Wet & Sunny, all, 1 Lumber ({r})')
        ok(r and r['rm'] == 2 and r['add'] == 1 and r['opts'] == 16, 'two lines with a − each, one + Add condition, 16 conditions a line')
        # + Add condition, then pick Another dies on it, switch to any (or), Lumber 2
        await pg.evaluate("(()=>{ const s = [...document.querySelectorAll('#skillRows [data-sk=\"key\"]')].find(x=> x.value === 'bloomCopy'); s.closest('.skill-row').querySelector('[data-bl2add]').click(); })()"); await pg.wait_for_timeout(400)
        r = await pg.evaluate(ROW); ok(r and len(r['conds']) == 3, f'+ Add condition adds a third line ({r and r["conds"]})')
        await pg.evaluate("""(()=>{ const s = [...document.querySelectorAll('#skillRows [data-sk="key"]')].find(x=> x.value === 'bloomCopy'); const row = s.closest('.skill-row');
          const c = row.querySelectorAll('[data-sk="bl2c"]')[2]; c.value = 'death'; c.dispatchEvent(new Event('change', {bubbles:true}));
          const l = row.querySelector('[data-sk="bl2lum"]'); l.value = '2'; l.dispatchEvent(new Event('change', {bubbles:true}));
          const m = row.querySelector('[data-sk="bl2mode"]'); m.value = 'or'; m.dispatchEvent(new Event('change', {bubbles:true})); })()"""); await pg.wait_for_timeout(500)
        r = await pg.evaluate(ROW); ok(r and r['conds'] == ['wet', 'sunny', 'death'] and r['mode'] == 'or' and r['lumber'] == '2', f'the picks survive the redraw: Wet, Sunny, Another dies, any, 2 Lumber ({r})')
        await pg.evaluate("(()=>{ const s = [...document.querySelectorAll('#skillRows [data-sk=\"key\"]')].find(x=> x.value === 'bloomCopy'); s.closest('.skill-row').querySelectorAll('[data-bl2rm]')[1].click(); })()"); await pg.wait_for_timeout(400)
        r = await pg.evaluate(ROW); ok(r and r['conds'] == ['wet', 'death'] and r['rm'] == 2, f'− removes the second line (Sunny) ({r and r["conds"]})')
        joins = await pg.evaluate("[...document.querySelectorAll('#skillRows .bl2-join')].map(x=> x.textContent)"); ok(joins == ['or'], f'the lines join with "or" ({joins})')
        saved = await pg.evaluate("(()=>{ const c = readEditorFormIntoCard(); const x = (typeof BramblewoodSkillParams !== 'undefined' && BramblewoodSkillParams.expand) ? BramblewoodSkillParams.expand(c.effects) : c.effects; return x.bloomCopy; })()")
        print('   form read:', json.dumps(saved))
        ok(saved == {'when': ['wet', 'death'], 'mode': 'or', 'lumber': 2}, f'the form read writes {{when: [wet, death], mode: or, lumber: 2}} ({saved})')
        prev = await pg.evaluate("(()=>{ const el = document.getElementById('cePreview'); return el ? el.textContent : ''; })()")
        await pg.evaluate("(()=>{ const s = [...document.querySelectorAll('#skillRows [data-sk=\"key\"]')].find(x=> x.value === 'bloomCopy'); s.closest('.skill-row').scrollIntoView({block:'center'}); })()"); await pg.wait_for_timeout(300)
        shot = os.path.join(OUT, 'editor-bloom-conditions-1366.png'); await pg.screenshot(path=shot); print('   screen:', os.path.relpath(shot, ROOT))
        # a new Bloom row starts as Wet & Sunny
        await pg.evaluate(E("""openCardEditor('rock-crab'); await new Promise(r=> setTimeout(r, 900)); editingCard._skillRows = deriveSkillRows(editingCard); editingCard._skillRows.push({key:'bloomCopy', value: defaultSkillValue('bloomCopy')}); renderEditor(); await new Promise(r=> setTimeout(r, 400)); return 1;"""))
        r = await pg.evaluate(ROW); ok(r and r['conds'] == ['wet', 'sunny'] and r['mode'] == 'and' and r['lumber'] == '0', f'a new Bloom row: Wet & Sunny, all, no Lumber ({r})')
        ok(not errs, f'no page errors ({errs[:2]})')
        await b.close()
    h.shutdown()
    print(f"\nbloom2 browser: {'all passed' if not fails else str(len(fails)) + ' FAILED'}")
    raise SystemExit(1 if fails else 0)

asyncio.run(main())
