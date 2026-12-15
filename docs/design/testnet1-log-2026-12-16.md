# TESTNET1 log (2026-12-16)
- Found: the only client is arena_app.js initCloudSync (createClient, getSession, signInAnonymously); coop and the rest use sbClient. electron/main.js only lists the host in its CSP. CI (tests.yml) runs headless Chromium on every push to main / batch-*, so those runs were the likely source.
- Switch: navigator.webdriver (set by Playwright for tests/run.js e2e, tools/shot.py, CI). The client's fetch (ui17CountingFetch) rejects like a dead network; window.__bwAllowCloud opts in. Fake-client tests never use that fetch.
- Anonymous sign-ins: refused try remembered per device for 24 h (localStorage bw_anon_refused_at); not stored from automated browsers.
- Not covered: realtime websockets of the real SDK (only opened when signed in, never in tests); the test watches for them.
- Tests: testnet1 pass, smoke pass, sync2, mobfix1, ui12-save-guard, ui17, net1 pass. mobfix1 e2e hit my 280 s cap (rerun in background).
- Resumed after restart: mobfix1 e2e 49/49 (locked.sh). ui_smoke: 2 FAILs (pack deal) identical before this change; before: 20 requests to the project host, after: 0.
