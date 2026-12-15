#!/usr/bin/env node
// 2026-12-16 (package TESTNET1, SECREV2 finding: 5,216 of 7,965 refused anonymous sign-ins in a day came from test runs). Checks:
//   1. an automated browser (navigator.webdriver) loads the built page and makes NO request (fetch, XHR, websocket) to the project host
//   2. the interception itself works: with window.__bwAllowCloud the same page does reach the host (answered by this test, never sent out)
//   3. a refused anonymous sign-in is remembered for a day: a second load in the same browser profile asks once less
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), HOST = 'xjctfwobcsyiztecutrb.supabase.co';
let fail = 0; const ok = (c, m)=>{ if(!c){ fail++; console.log('  ✗', m); } };
const A = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
ok(/function cloudTestOffline\(\)\{ try\{ return !!navigator\.webdriver && !window\.__bwAllowCloud;/.test(A) && /function ui17CountingFetch\(input, init\)\{\s*if\(typeof cloudTestOffline === .function. && cloudTestOffline\(\)\) return Promise\.reject/.test(A), '1. the client fetch fails in an automated browser');
ok(/cloudAnonRefusedRecently\(\)/.test(A) && /CLOUD_ANON_REFUSED_KEY/.test(A), '3. the refused anonymous sign-in is remembered');
ok(/Package TESTNET1/.test(fs.readFileSync(path.join(ROOT, 'docs/CHANGELOG.md'), 'utf8')), 'CHANGELOG names the package');
function pwLib(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ try{ return require('/opt/npm-tools/node_modules/playwright'); }catch(e3){ return null; } } } }
const serve = ()=> new Promise(res=>{ const s = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
  fs.readFile(f, (e, b)=>{ if(e){ r.writeHead(404); r.end(); return; } const t = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css'}[path.extname(f)] || 'application/octet-stream'; r.writeHead(200, {'content-type': t}); r.end(b); }); }); s.listen(0, '127.0.0.1', ()=> res(s)); });
(async()=>{
  const PW = pwLib();
  if(!PW || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped)'); return end(); }
  const s = await serve(), url = `http://127.0.0.1:${s.address().port}/index.html`;
  const b = await PW.chromium.launch({args: ['--no-sandbox']});
  // one profile; every request to the host is caught here and answered locally (nothing leaves this machine)
  const load = async(ctx, allow)=>{ const hits = [], pg = await ctx.newPage();
    await pg.route(u=> new URL(u).hostname === HOST, r=>{ hits.push(r.request().method() + ' ' + new URL(r.request().url()).pathname); r.fulfill({status: 422, contentType: 'application/json', body: '{"msg":"test"}'}); });
    pg.on('websocket', w=>{ if(w.url().includes(HOST)) hits.push('WS ' + w.url().slice(0, 40)); });
    if(allow) await pg.addInitScript('window.__bwAllowCloud = true;');
    await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1');");
    await pg.goto(url); await pg.waitForTimeout(2500); await pg.evaluate(async()=>{ try{ await cloudInitPromise; }catch(e){} }); await pg.close(); return hits; };
  try{
    const ctx1 = await b.newContext(); const h1 = await load(ctx1, false); ok(h1.length === 0, '1. no request to the project host from an automated browser (saw: ' + h1.slice(0, 4).join(', ') + ')'); await ctx1.close();
    const ctx2 = await b.newContext(); const h2 = await load(ctx2, true), h3 = await load(ctx2, true);
    const anon = h=> h.filter(x=> /\/auth\/v1\/signup/.test(x)).length;
    ok(h2.length > 0 && anon(h2) === 1, '2. the opt-in reaches the host, one anonymous sign-in try (saw: ' + h2.slice(0, 4).join(', ') + ')');
    ok(anon(h3) === 0, '3. the second load in the same profile does not try again (saw ' + anon(h3) + ')'); await ctx2.close();
    // 4. a dead network (status 0) is not a refusal: nothing is remembered
    const ctx3 = await b.newContext(), pg3 = await ctx3.newPage(); await pg3.route(u=> new URL(u).hostname === HOST, r=> r.abort());
    await pg3.addInitScript('window.__bwAllowCloud = true;'); await pg3.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1');");
    await pg3.goto(url); await pg3.waitForTimeout(2500); await pg3.evaluate(async()=>{ try{ await cloudInitPromise; }catch(e){} });
    ok(await pg3.evaluate(()=> localStorage.getItem('bw_anon_refused_at')) === null, '4. a failed (status 0) sign-in stores no refusal'); await ctx3.close();
  }catch(e){ ok(false, 'browser part threw: ' + String(e).slice(0, 200)); }
  await b.close(); s.close(); end();
})();
function end(){ console.log(fail ? `testnet1: ${fail} failed` : 'testnet1: all passed'); process.exit(fail ? 1 : 0); }
