#!/usr/bin/env python3
"""Design-quality scan of rendered pages with the Impeccable detector (2026-12-14, package UITOOLS1).

    python3 tools/ui/detect.py /home/claude/page10-canvas/project/home-v2-*.dc.html   # mockup boards
    python3 tools/ui/detect.py index.html --viewport 1366x900                          # the built game, desktop
    python3 tools/ui/detect.py <files> --json out.json                                 # keep every finding

Serves each file's folder over local http (so fonts load), then runs the pinned detector
(`npx impeccable@4.13.14 detect`, Apache-2.0, github.com/pbakaus/impeccable; no LLM, no account) on the
rendered pages at a phone viewport. Its 60-odd rules cover contrast, tiny text, flat type ladders,
monotonous spacing, cramped padding, overflow, nested cards and the common generated-UI tells.
npm scripts are switched off; the binary comes from npm's optional dependency, checksum-checked by the shim.
Prints findings per page, grouped by rule. Exit 0 = clean, 2 = findings, 1 = scan failed.
"""
import argparse, collections, functools, http.server, json, os, socketserver, subprocess, sys, threading

PIN = 'impeccable@4.13.14'


def serve(folder):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    class Srv(socketserver.ThreadingTCPServer):
        daemon_threads = True
        def handle_error(self, *a): pass  # the browser drops connections it no longer needs
    httpd = Srv(('127.0.0.1', 0), functools.partial(Quiet, directory=folder))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('files', nargs='+', help='html files (one folder per call) or http(s) URLs')
    ap.add_argument('--viewport', default='390x844')
    ap.add_argument('--json', help='write all findings here')
    ap.add_argument('--advisory', action='store_true', help='also list advisory findings')
    a = ap.parse_args()
    urls, httpd = [], None
    for f in a.files:
        if f.startswith('http'):
            urls.append(f); continue
        f = os.path.abspath(f)
        httpd = httpd or serve(os.path.dirname(f))
        urls.append(f'http://127.0.0.1:{httpd.server_address[1]}/{os.path.basename(f)}')
    cmd = ['npx', '-y', PIN, 'detect', '--json', '--viewport', a.viewport] + ([] if a.advisory else ['--no-advisory']) + urls
    p = subprocess.run(cmd, capture_output=True, text=True, env={**os.environ, 'npm_config_ignore_scripts': 'true'}, timeout=600)
    try:
        found = json.loads(p.stdout or '[]')
    except json.JSONDecodeError:
        sys.exit(f'detector failed (exit {p.returncode}): {p.stderr[-800:]}')
    by_page = collections.defaultdict(list)
    for x in found:
        by_page[x['file'].rsplit('/', 1)[-1]].append(x)
    for u in urls:
        page = u.rsplit('/', 1)[-1]
        rows = by_page.get(page, [])
        print(f'{page}: {len(rows)} finding(s)')
        for rule, xs in collections.Counter(x['antipattern'] for x in rows).most_common():
            ex = next(x for x in rows if x['antipattern'] == rule)
            print(f'  {rule} x{xs}: {ex.get("snippet", "")[:110]}  [{ex.get("selector", "")[:60]}]')
    print(f'total: {len(found)} finding(s) on {len(urls)} page(s) at {a.viewport}')
    if a.json:
        json.dump(found, open(a.json, 'w'), indent=1)
    sys.exit(2 if found else 0)


if __name__ == '__main__':
    main()
