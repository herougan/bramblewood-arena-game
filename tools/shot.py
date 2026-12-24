#!/usr/bin/env python3
"""Screenshot any screen of the built game (2026-10-21, workflow audit), so a chat or agent can look at the game
without writing a new Playwright script each time.

    python3 tools/shot.py                                  # home screen, phone (390) and desktop (1366)
    python3 tools/shot.py --screen forge                   # named screen: home map codex deck nest shop profile admin forge fight
    python3 tools/shot.py --tab achievements               # any switchTab name
    python3 tools/shot.py --js "openSkirmishGallery()"     # any page-side call that opens a screen
    python3 tools/shot.py --js "switchTab('play'); startConquestMatch('m1','0-2')" --wait 2500 --name fight
    python3 tools/shot.py --widths 390 --full              # one width, full page
    python3 tools/shot.py --screen forge --clip ".forge-panel" --widths 390   # one element only: a fraction of the picture tokens
    python3 tools/shot.py --screen codex --dark            # dark mode (prefers-color-scheme: dark; the game has no other switch)

Writes tests/out/shots/<name>-<width>.webp (gitignored; `-clip` and `-dark` are added to the name when those options are used)
and prints the paths and any page errors. Build first. WebP since 2026-12-15 (AGENT2): lossless for flat pictures, quality 90 otherwise
(tools/agent/webp.py). To keep a picture in the repo: --out docs/screens/<pkg> (docs/screens holds WebP only).
Fonts: served over local http so the real fonts load (file:// falls back to system fonts).
Other builds (2026-12-16, AICAP2; tools/release/canary.py uses both): --rev <commit> serves that commit's files straight from git
(no checkout), --url <site> shoots a deployed site; --console also records console errors.
"""
import argparse, asyncio, http.server, os, socketserver, subprocess, threading, functools, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'
SKIP_INTRO = ("localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1');"
              "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));")

SCREENS = {  # --screen shortcuts: page-side calls that open each screen
    'home': "switchTab('home')", 'map': "switchTab('play')", 'codex': "switchTab('codex')", 'deck': "switchTab('deck')",
    'nest': "switchTab('nest')", 'shop': "switchTab('shop')", 'profile': "switchTab('profile')", 'admin': "switchTab('admin')",
    'forge': "codexSubTab='forge'; switchTab('codex')",
    'fight': "switchTab('play'); startConquestMatch('m1','0-2')",
}

def serve(rev=None):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if not rev: return super().do_GET()
            p = urllib.parse.unquote(urllib.parse.urlsplit(self.path).path).lstrip('/') or 'index.html'
            r = subprocess.run(['git', '-C', ROOT, 'cat-file', 'blob', f'{rev}:{p}'], capture_output=True)
            if r.returncode: return self.send_error(404)
            self.send_response(200); self.send_header('Content-Type', self.guess_type(p)); self.send_header('Content-Length', str(len(r.stdout)))
            self.end_headers(); self.wfile.write(r.stdout)
    handler = functools.partial(Quiet, directory=ROOT)
    httpd = socketserver.ThreadingTCPServer(('127.0.0.1', 0), handler)  # 2026-12-25 (CRIT2 harness note): threaded, a single-threaded server hung 2 of 5 fresh-guest loads on "Waking the woods…"
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd

async def main(a):
    from playwright.async_api import async_playwright  # imported here so --help works without Playwright
    httpd = serve(a.rev); failed = False
    url = a.url or f'http://127.0.0.1:{httpd.server_address[1]}/index.html'
    out = os.path.abspath(a.out) if a.out else os.path.join(ROOT, 'tests', 'out', 'shots'); os.makedirs(out, exist_ok=True)
    import importlib.util  # by file path: tools/agent on sys.path would hide the standard library's queue behind tools/agent/queue.py
    spec = importlib.util.spec_from_file_location('bw_webp', os.path.join(ROOT, 'tools', 'agent', 'webp.py')); wp = importlib.util.module_from_spec(spec); spec.loader.exec_module(wp); convert = wp.convert
    async with async_playwright() as p:
        exe = CHROME if os.path.exists(CHROME) else '/opt/pw-browsers/chromium'
        b = await p.chromium.launch(executable_path=exe, args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'])
        for w in [int(x) for x in a.widths.split(',')]:
            h = 844 if w < 700 else 860
            pg = await b.new_page(viewport={'width': w, 'height': h}, **({'color_scheme': 'dark'} if a.dark else {}))
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            if a.console: pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
            await pg.route('**/gsap.min.js', lambda r: r.fulfill(path=os.path.join(ROOT, 'gsap.min.js')) if os.path.exists(os.path.join(ROOT, 'gsap.min.js')) else r.continue_())
            await pg.add_init_script(SKIP_INTRO)
            await pg.goto(url); await pg.wait_for_timeout(1300)
            if not a.locked:
                await pg.evaluate("(()=>{ try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} })()")
            if a.screen: await pg.evaluate(f"(async()=>{{ {SCREENS[a.screen]} }})()")
            if a.tab: await pg.evaluate(f"switchTab({a.tab!r})")
            if a.js: await pg.evaluate(f"(async()=>{{ {a.js} }})()")
            await pg.wait_for_timeout(a.wait)
            f = os.path.join(out, f'{a.name or a.screen or a.tab or "home"}-{w}{"-clip" if a.clip else ""}{"-dark" if a.dark else ""}.webp')
            png = f[:-5] + '.png'
            if a.clip and await pg.locator(a.clip).count() == 0:
                print(f'no element matches --clip {a.clip!r} at width {w}'); failed = True; await pg.close(); continue
            if a.clip: await pg.locator(a.clip).first.screenshot(path=png, timeout=120000, animations='disabled')
            else: await pg.screenshot(path=png, full_page=a.full, timeout=120000, animations='disabled')
            convert(png, f); os.remove(png)
            print(f, ('ERRORS: ' + ' | '.join(errs if a.console else errs[:3])) if errs else '')
            await pg.close()
        await b.close()
    httpd.shutdown()
    return 1 if failed else 0

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--screen', choices=sorted(SCREENS)); ap.add_argument('--tab'); ap.add_argument('--js'); ap.add_argument('--name')
    ap.add_argument('--widths', default='390,1366'); ap.add_argument('--wait', type=int, default=900)
    ap.add_argument('--full', action='store_true'); ap.add_argument('--locked', action='store_true', help='keep features locked (a new player)')
    ap.add_argument('--clip', metavar='SELECTOR', help='screenshot only the first element matching this CSS selector (taken after --screen/--tab/--js and --wait)')
    ap.add_argument('--out', metavar='DIR', help='write here instead of tests/out/shots (keep a picture: --out docs/screens/<pkg>)')
    ap.add_argument('--dark', action='store_true', help='emulate prefers-color-scheme: dark (the dark-mode check of docs/style-guideline.md)')
    ap.add_argument('--rev', help='serve the build committed at this git revision (from git objects, no checkout)')
    ap.add_argument('--url', help='shoot this deployed page instead of a local build')
    ap.add_argument('--console', action='store_true', help='also record console errors (as live_check.js does)')
    raise SystemExit(asyncio.run(main(ap.parse_args())))
