#!/usr/bin/env node
// OPT6 (2026-12-31): the service worker, in a real browser against a copy of the live hosting (HTTPS, its cache rules): the second visit from the device, offline, a slow line,
// a new release, the Update button on a slow line, an old tab's pieces, the off switch.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), W = require('../tools/perf/start_wait.js'), L = require('../tools/audit/lib.js'), ROOT = path.join(__dirname, '..');
let bad = 0; const ok = (c, m)=>{ console.log((c ? '  ok ' : '  FAIL ') + m); if(!c) bad++; };
const sleep = ms=> new Promise(r=> setTimeout(r, ms));
(async()=>{
  const log = [], state = {root: ROOT, rules: W.rules(ROOT), on: u=> log.push(u), over: {}, wait: null, miss: {}}, sv = await W.serve(state), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bw-opt6-')), base = 'https://localhost:' + sv.port + '/';
  const cx = await W.pw().chromium.launchPersistentContext(dir, {executablePath: fs.existsSync(W.EXE) ? W.EXE : undefined, viewport: {width: 390, height: 844}, args: ['--ignore-certificate-errors-spki-list=' + sv.spki, '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost']});
  const errs = [], go = async (q, o)=>{ const pg = await cx.newPage(); pg.on('pageerror', e=> errs.push(String(e).slice(0, 160))); const t0 = Date.now(); await pg.goto(base + (q || ''), {waitUntil: 'commit', timeout: 60000}); await pg.waitForFunction("typeof switchTab === 'function' && document.readyState === 'complete'", null, {timeout: 90000}); pg.took = Date.now() - t0; return pg; };
  // the line cut for real: the server hangs up and answers nobody (Playwright's own offline switch left a page waiting for a minute now and then on a busy machine, always at a new worker's first start)
  const socks = new Set(); sv.s.on('connection', c=>{ socks.add(c); c.on('close', ()=> socks.delete(c)); });
  const cut = async on=>{ if(on){ sv.s.close(); for(const c of socks) c.destroy(); await sleep(100); } else await new Promise(r=> sv.s.listen(sv.port, '127.0.0.1', r)); };
  // the worker has taken over before the line goes: until then the browser keeps every request of the page waiting (seen on a busy machine: the page stood for a minute)
  const calm = pg=> pg.waitForFunction(()=> navigator.serviceWorker.getRegistration().then(r=> !!r && !r.installing && !r.waiting && !!r.active && r.active.state === 'activated'), null, {timeout: 60000}).then(()=> sleep(300));
  const build = pg=> pg.evaluate(()=> BUILD_ID), mark = pg=> pg.evaluate(()=> document.documentElement.dataset.rel || '');
  try{
    const src = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), pieces = JSON.parse(/PIECES = (\[[^\]]*\])/.exec(src)[1]), html = L.rawRead.call(fs, path.join(ROOT, 'index.html'), 'utf8'); // raw: the runner's own read hands tests the page with its files put back in
    ok(pieces.length > 5 && pieces.every(p=> fs.existsSync(path.join(ROOT, p))) && !pieces.some(p=> /admin|card-notes|pro-fights|vfxreel|engine-text|skill-costs/.test(p)), `sw.js lists ${pieces.length} pieces, all there, none Admin-only`);
    const named = new Function('html', 'return ' + /const named = html=> (.*?);?(?: \/\/.*)?\n/.exec(src)[1])(html); ok(named.length === pieces.length && named.every(p=> pieces.includes(p)), `the worker finds the same ${named.length} pieces in the page itself, the late ones too (a kept page newer than its worker)`);
    let pg = await go(); ok(!(await pg.evaluate(()=> !!navigator.serviceWorker.controller)), 'the first visit starts without a worker'); const early = log.filter(u=> u.startsWith('/sw.js')).length; ok(early === 0, 'the worker is not asked for while the game starts');
    await pg.waitForFunction(()=> navigator.serviceWorker.controller, null, {timeout: 60000});
    const have = await pg.evaluate(async()=>{ const f = await (await caches.open('bw-files-v1')).keys(), p = await (await caches.open('bw-page-v1')).keys(); return {f: f.map(r=> new URL(r.url).pathname), p: p.map(r=> new URL(r.url).pathname)}; });
    ok(pieces.every(p=> have.f.includes(p)) && have.p.includes('/'), `then every piece and the page are on the device (${have.f.length} files)`); await pg.close();
    log.length = 0; pg = await go(); const asked = log.filter(u=> !/^\/(\?|$)|^\/version\.json/.test(u)); ok(!asked.some(u=> /^\/assets\/js|^\/page/.test(u)), `the second visit asks the line for no piece (${log.length} requests: ${asked.slice(0, 4)})`); await pg.close();
    // offline
    await cx.setOffline(true); pg = await go(); ok(true, `offline the game starts (${pg.took} ms)`); ok(await pg.evaluate(()=> document.fonts.ready.then(()=> document.fonts.check('700 16px Nunito'))), 'with its fonts'); await pg.close(); await cx.setOffline(false);
    // a slow line
    state.wait = u=> u.pathname === '/' ? 9000 : 0; pg = await go(); ok(pg.took < 6000, `the page's answer takes 9 s: the game starts from the device in ${pg.took} ms`); await pg.close(); state.wait = null; await sleep(9500); // the 9 s answer must be over: the browser queues requests for one address
    // a new release: another page, one piece renamed; the old piece is gone from the server
    const b0 = /BUILD_ID *= *['"]([0-9a-f]{12})/.exec(html), appOld = pieces.find(p=> /\/app\./.test(p)), appNew = appOld.replace(/\.[0-9a-f]+\.js$/, '.feedfacefe.js'); state.over['/'] = html.replace('<html', '<html data-rel="new"').split(appOld.slice(1)).join(appNew.slice(1));
    state.over[appNew] = fs.readFileSync(path.join(ROOT, appOld)); state.over['/sw.js'] = src.split(appOld).join(appNew);
    pg = await go(); ok(await mark(pg) === 'new', 'a new release shows at the next visit on a normal line');
    await pg.evaluate(()=> navigator.serviceWorker.getRegistration().then(r=> r.update())); await pg.waitForFunction(p=> caches.open('bw-files-v1').then(c=> c.match(p)).then(r=> !!r), appNew, {timeout: 30000}); await pg.waitForFunction(()=> caches.open('bw-page-v1').then(c=> c.match('/')).then(r=> r.text()).then(t=> t.includes('data-rel="new"')), null, {timeout: 30000}); await sleep(500);
    ok(await pg.evaluate(p=> caches.open('bw-files-v1').then(c=> c.match(p)).then(r=> !!r), appOld), "the build before keeps its pieces for a tab still open on it");
    await calm(pg); await cut(true); await pg.close(); pg = await go(); ok(await mark(pg) === 'new', 'offline after that: the new release'); await pg.close(); await cut(false);
    // the next release reaches the page before its worker, and an older worker wakes up in between: the kept page keeps its pieces; its piece answers 404 once (a deploy rolling out)
    const app3 = appOld.replace(/\.[0-9a-f]+\.js$/, '.cafecafe01.js'); state.over[app3] = state.over[appNew]; state.miss[app3] = 1; state.over['/'] = state.over['/'].split(appNew.slice(1)).join(app3.slice(1)).replace('data-rel="new"', 'data-rel="third"');
    pg = await cx.newPage(); await pg.goto(base, {waitUntil: 'commit'}); await pg.waitForFunction(p=> caches.open('bw-files-v1').then(c=> c.match(p)).then(r=> !!r), app3, {timeout: 30000}); ok(true, 'a piece that answers 404 (kept for a year by the browser) is asked for again past its cache'); await sleep(1500);
    state.over['/sw.js'] += '\n// woken again\n'; await pg.evaluate(()=> navigator.serviceWorker.getRegistration().then(r=> r.update())); await sleep(1500); await calm(pg); await pg.close();
    await cut(true); pg = await go(); ok(await mark(pg) === 'third', 'two releases close together: offline the kept page still has all its pieces'); await pg.close(); await cut(false);
    // the Update button on a slow line waits for the new page, never the kept old one
    state.over['/'] = state.over['/'].replace('data-rel="third"', 'data-rel="newer"'); state.wait = u=> u.pathname === '/' ? 3000 : 0; pg = await go('?v=abc'); ok(await mark(pg) === 'newer', 'Update (?v=) on a slow line opens the new page'); state.wait = null; await pg.close();
    // the off switch
    state.over['/sw.js'] = "self.addEventListener('install', ()=> self.skipWaiting());\n"; state.over['/version.json'] = JSON.stringify(Object.assign(JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')), {sw: false}));
    pg = await go(); await pg.evaluate(()=> checkGameVersion(true)); await sleep(1500); ok(await pg.evaluate(async()=> (await navigator.serviceWorker.getRegistrations()).length === 0 && !(await caches.keys()).some(k=> k.startsWith('bw-'))), '"sw": false takes the worker and its files off the device'); await pg.close();
    ok(!errs.length, 'no page error ' + JSON.stringify(errs.slice(0, 3)));
  }catch(e){ ok(false, String(e && e.stack || e).slice(0, 600)); }
  await cx.close(); sv.s.close(); fs.rmSync(dir, {recursive: true, force: true}); console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
})();
