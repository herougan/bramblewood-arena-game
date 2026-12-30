#!/usr/bin/env node
// 2026-12-31 (OPT10X, owner 12-30 23:58 "go through every single service, every single call"): what a player WAITS at the start, on a simulated device.
// A local copy of the live hosting: HTTP/2, brotli, the Cache-Control of vercel.json, ETag / 304. Line and processor are slowed by Chromium. A real profile
// on disk, closed and opened between visits, so the cache and the compiled-code cache count. Supabase and Google are blocked (their time is measured apart).
//   bash tools/pipeline/locked.sh --class ui node tools/perf/start_wait.js [--root <built repo>] [--then <newer built repo>] [--dev slow,phone,laptop] [--runs 1] [--json out] [--top 12]
// paint = first text or picture; seen = something to press is on screen; works = the game's code behind it has loaded; usable = and no task over 50 ms ran for 1 s after it; blocked = time over 50 ms
// per task until then; MB = bytes over the line until usable / until 6 s later.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib'), crypto = require('crypto'), http2 = require('http2'), {execFileSync} = require('child_process');
const args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const ROOT = path.resolve(opt('--root', path.join(__dirname, '../..'))), THEN = opt('--then', ''), RUNS = +opt('--runs', 1), TOP = +opt('--top', 0);
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const DEV = {slow: {name: 'slow phone, weak 4G', kbps: 1600, up: 750, rtt: 150, cpu: 4, w: 390, h: 844}, phone: {name: 'good phone, 4G', kbps: 10000, up: 4000, rtt: 60, cpu: 2.5, w: 390, h: 844},
  laptop: {name: 'laptop, home line', kbps: 50000, up: 20000, rtt: 30, cpu: 1, w: 1366, h: 768}};
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2', '.avif': 'image/avif', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json'};
const TEXT = new Set(['.html', '.js', '.json', '.svg', '.css', '.webmanifest']);
const rules = root=> JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')).headers.map(h=> ({re: new RegExp('^' + h.source + '$'), has: h.has, missing: h.missing, cc: (h.headers.find(x=> x.key === 'Cache-Control') || {}).value})).filter(r=> r.cc);
const packed = new Map();
function body(f, br){ const st = fs.statSync(f), k = f + st.mtimeMs + br; if(!packed.has(k)){ const raw = fs.readFileSync(f); packed.set(k, {raw: raw.length, tag: '"' + crypto.createHash('md5').update(raw).digest('hex') + '"',
  data: br ? zlib.brotliCompressSync(raw, {params: {[zlib.constants.BROTLI_PARAM_QUALITY]: 5}}) : raw}); } return packed.get(k); }
function serve(state){ const d = fs.mkdtempSync(path.join(os.tmpdir(), 'bw-cert-')), key = path.join(d, 'k.pem'), crt = path.join(d, 'c.pem');
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', key, '-out', crt, '-days', '2', '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost'], {stdio: 'ignore'});
  const spki = crypto.createHash('sha256').update(new crypto.X509Certificate(fs.readFileSync(crt)).publicKey.export({type: 'spki', format: 'der'})).digest('base64');
  const s = http2.createSecureServer({key: fs.readFileSync(key), cert: fs.readFileSync(crt), allowHTTP1: true}, async (q, r)=>{ const u = new URL(q.url, 'https://x'); let p = decodeURIComponent(u.pathname);
    if(state.on) state.on(q.url); if(state.wait && state.wait(u)) await new Promise(ok=> setTimeout(ok, state.wait(u))); // tests/opt6: a log and a slow answer
    if(state.miss && state.miss[p] > 0){ state.miss[p]--; r.writeHead(404, {'cache-control': 'public, max-age=31536000, immutable'}); r.end('NOT_FOUND'); return; } // as the live host answers a missing piece
    if(state.over && state.over[p] != null){ r.writeHead(200, {'content-type': TYPES[path.extname(p)] || TYPES['.html'], 'cache-control': 'no-cache'}); r.end(state.over[p]); return; }
    let cc = 'public, max-age=0, must-revalidate'; for(const h of state.rules){ const v = u.searchParams.has('v'); if(h.re.test(p) && !(h.has && !v) && !(h.missing && v)) cc = h.cc; }
    const f = path.join(state.root, p === '/' ? '/index.html' : p); if(!f.startsWith(state.root) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ r.writeHead(404); r.end(); return; }
    const ext = path.extname(f), br = TEXT.has(ext), b = body(f, br); if(q.headers['if-none-match'] === b.tag){ r.writeHead(304, {etag: b.tag, 'cache-control': cc}); r.end(); return; }
    r.writeHead(200, Object.assign({'content-type': TYPES[ext] || 'application/octet-stream', 'cache-control': cc, etag: b.tag, 'content-length': b.data.length}, br ? {'content-encoding': 'br'} : {})); r.end(b.data); });
  return new Promise(res=> s.listen(0, '127.0.0.1', ()=> res({s, spki, port: s.address().port}))); }
const WATCH = `(()=>{ window.__lt = []; try{ new PerformanceObserver(l=> l.getEntries().forEach(e=> __lt.push([e.startTime, e.duration]))).observe({type: 'longtask', buffered: true}); }catch(e){}
  window.__lcp = 0; try{ new PerformanceObserver(l=> l.getEntries().forEach(e=> __lcp = e.startTime)).observe({type: 'largest-contentful-paint', buffered: true}); }catch(e){}
  const look = ()=>{ if(!window.__press){ const b = [...document.querySelectorAll('button, [role=button], a[href], .home-tile')].find(e=>{ const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 24 && r.top < innerHeight && r.bottom > 0 && document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))) && getComputedStyle(e).visibility !== 'hidden'; });
    if(b && typeof switchTab === 'function') window.__press = performance.now(); if(b && !window.__seen) window.__seen = performance.now(); } if(!window.__press) setTimeout(look, 100); }; setTimeout(look, 0); })()`;
async function visit(dir, D, sv, returning){
  const cx = await pw().chromium.launchPersistentContext(dir, {executablePath: fs.existsSync(EXE) ? EXE : undefined, viewport: {width: D.w, height: D.h}, args: ['--ignore-certificate-errors-spki-list=' + sv.spki, '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'] /* not cx.route(): it switches the browser's cache off */});
  try{ const pg = cx.pages()[0] || await cx.newPage(), cdp = await cx.newCDPSession(pg), got = new Map(), errs = []; pg.on('pageerror', e=> errs.push(String(e.message || e).slice(0, 160)));
    await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', {offline: false, latency: D.rtt, downloadThroughput: D.kbps * 125, uploadThroughput: D.up * 125}); await cdp.send('Emulation.setCPUThrottlingRate', {rate: D.cpu});
    cdp.on('Network.requestWillBeSent', e=> got.set(e.requestId, {u: e.request.url, t0: e.timestamp, n: 0, p: e.request.initialPriority}));
    cdp.on('Network.requestServedFromCache', e=>{ const g = got.get(e.requestId); if(g) g.c = 1; });
    cdp.on('Network.responseReceived', e=>{ const g = got.get(e.requestId); if(g){ g.s = e.response.status; g.c = g.c || e.response.fromDiskCache ? 1 : 0; } });
    cdp.on('Network.loadingFinished', e=>{ const g = got.get(e.requestId); if(g){ g.n = g.c ? 0 : e.encodedDataLength; g.t1 = e.timestamp; } });
    await pg.addInitScript(WATCH); if(returning) await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1');");
    await pg.goto('https://localhost:' + sv.port + '/', {waitUntil: 'commit', timeout: 180000});
    await pg.waitForFunction(()=> window.__press && document.readyState === 'complete' && (()=>{ const l = __lt.length ? __lt[__lt.length - 1] : [0, 0]; return performance.now() - Math.max(l[0] + l[1], __press) > 1500; })(), null, {timeout: 180000, polling: 200}).catch(()=>{});
    const m = await pg.evaluate(()=>{ const fcp = (performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime || 0; let use = Math.max(fcp, window.__press || 0); for(const [s, d] of __lt){ if(s + d > use && s < use + 1000) use = s + d; }
      return {paint: fcp, press: window.__press || 0, seen: window.__seen || 0, lcp: __lcp, usable: use, blocked: __lt.filter(x=> x[0] < use).reduce((a, x)=> a + Math.max(0, x[1] - 50), 0), long: Math.max(0, ...__lt.map(x=> x[1])), nodes: document.querySelectorAll('*').length, heap: performance.memory ? performance.memory.usedJSHeapSize / 1e6 : 0, dcl: performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd}; });
    await pg.waitForTimeout(6000); const rows = [...got.values()], t00 = Math.min(...rows.map(r=> r.t0)), at = r=> (r.t1 - t00) * 1000;
    m.mbUse = rows.filter(r=> r.t1 && at(r) <= m.usable + 50).reduce((a, r)=> a + r.n, 0) / 1e6; m.mb = rows.reduce((a, r)=> a + r.n, 0) / 1e6; m.req = rows.length; m.net = rows.filter(r=> r.n > 0).length; m.bad = rows.filter(r=> r.s >= 400).map(r=> r.u.split('/').slice(3).join('/'));
    m.errs = errs; m.rows = rows.map(r=> ({u: r.u.replace(/^https:\/\/localhost:\d+/, '').slice(0, 90), kb: Math.round(r.n / 100) / 10, from: Math.round((r.t0 - t00) * 1000), to: r.t1 ? Math.round(at(r)) : null, cache: !!r.c, p: r.p})); return m;
  }finally{ await cx.close(); } }
const med = (a, k)=>{ const s = a.map(x=> x[k]).sort((x, y)=> x - y); return s[s.length >> 1]; }, S = ms=> (ms / 1000).toFixed(1).padStart(5) + ' s';
module.exports = {serve, rules, pw, EXE};
if(require.main === module) (async()=>{ const state = {root: ROOT, rules: rules(ROOT)}, sv = await serve(state), out = [];
  for(const f of ['index.html']) body(path.join(ROOT, f), true);
  for(const k of opt('--dev', 'slow,phone,laptop').split(',')){ const D = DEV[k], acc = {first: [], again: [], update: []};
    for(let i = 0; i < RUNS; i++){ const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bw-start-')); state.root = ROOT; state.rules = rules(ROOT);
      acc.first.push(await visit(dir, D, sv, false)); await visit(dir, D, sv, true); acc.again.push(await visit(dir, D, sv, true)); // the third load is the one whose compiled scripts come from the disk
      if(THEN){ state.root = path.resolve(THEN); state.rules = rules(state.root); acc.update.push(await visit(dir, D, sv, true)); }
      fs.rmSync(dir, {recursive: true, force: true}); }
    for(const v of ['first', 'again', 'update']){ const a = acc[v]; if(!a.length) continue; const g = q=> med(a, q);
      console.log(`${D.name.padEnd(20)} ${v.padEnd(6)} paint ${S(g('paint'))} | button seen ${S(g('seen'))} | works ${S(g('press'))} | usable ${S(g('usable'))} | blocked ${S(g('blocked'))} longest ${Math.round(g('long'))} ms | ${g('mbUse').toFixed(2)} MB then ${g('mb').toFixed(2)} MB, ${g('net')} of ${g('req')} requests over the line | heap ${Math.round(g('heap'))} MB nodes ${g('nodes')}` + (a[0].errs.length ? ' | ERRORS ' + JSON.stringify(a[0].errs.slice(0, 3)) : '') + (a[0].bad.length ? ' | missing ' + a[0].bad.slice(0, 5) : ''));
      if(TOP) a[0].rows.slice().sort((x, y)=> y.kb - x.kb).slice(0, TOP).forEach(r=> console.log(`      ${String(r.kb).padStart(7)} KB  ${String(r.from).padStart(6)} -> ${String(r.to).padStart(6)} ms ${r.cache ? 'cache' : '     '} ${r.p || ''} ${r.u}`));
      out.push({dev: k, visit: v, root: v === 'update' ? THEN : ROOT, runs: a}); } }
  if(opt('--json', '')) fs.writeFileSync(opt('--json'), JSON.stringify(out)); sv.s.close(); process.exit(0);
})().catch(e=>{ console.error(e); process.exit(1); });
