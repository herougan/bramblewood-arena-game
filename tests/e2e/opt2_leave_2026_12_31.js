#!/usr/bin/env node
// Package OPT2 (2026-12-31): a save under way when the tab closes still reaches the server. The app's own fetch wrapper (ui17CountingFetch) under the real
// supabase-js in Chromium, against a local stand-in for the API (another origin, 120 ms an answer, so the CORS check comes first as on the live site).
// BW_APP_SRC=<file> runs it on another arena_app.js: before OPT2 only the CORS check arrived, never the save.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..');
const src = fs.readFileSync(process.env.BW_APP_SRC || path.join(ROOT, 'arena_app.js'), 'utf8');
const fnSrc = name=>{ const i = src.indexOf(`\nfunction ${name}(`); let d = 0; for(let k = src.indexOf('{', src.indexOf(')', i)); k < src.length; k++){ if(src[k] === '{') d++; else if(src[k] === '}'){ d--; if(!d) return src.slice(i, k + 1); } } return ''; };
const chromium = (()=>{ for(const m of ['playwright', 'playwright-core', '/opt/node22/lib/node_modules/playwright']) try{ return require(m).chromium; }catch(e){} return null; })();
const b64 = o=> Buffer.from(JSON.stringify(o)).toString('base64url');
(async ()=>{
  const seen = [], exp = Math.floor(Date.now() / 1000) + 3600, tok = b64({alg: 'HS256', typ: 'JWT'}) + '.' + b64({sub: 'u1', exp, role: 'authenticated'}) + '.x';
  const api = http.createServer((q, r)=>{ let n = 0; q.on('data', d=> n += d.length); q.on('end', ()=>{ seen.push(q.method + ' ' + q.url.split('?')[0].split('/').pop() + ' ' + n);
    r.setHeader('access-control-allow-origin', '*'); r.setHeader('access-control-allow-headers', q.headers['access-control-request-headers'] || '*'); r.setHeader('access-control-allow-methods', '*'); setTimeout(()=>{ r.setHeader('content-type', 'application/json'); r.end('[]'); }, 120); }); }).listen(0);
  const page = http.createServer((q, r)=>{ if(q.url === '/sb.js') return r.end(fs.readFileSync(path.join(ROOT, 'supabase.umd.js'))); if(q.url === '/sw.js'){ r.setHeader('content-type', 'text/javascript'); return r.end(fs.readFileSync(path.join(ROOT, 'bramblewood-sw.js'), 'utf8').replace('__PIECES__', '[]')); } // OPT6: the game's service worker sits between the page and the server r.setHeader('content-type', 'text/html');
    r.end(`<script src="/sb.js"></script><script>${fnSrc('ui17Net')}${fnSrc('ui17CountingFetch')}
      localStorage.setItem('sb-127-auth-token', '${JSON.stringify({access_token: tok, refresh_token: 'r', expires_at: exp, expires_in: 3600, token_type: 'bearer', user: {id: 'u1'}})}');
      const c = supabase.createClient('http://127.0.0.1:${api.address().port}', 'anon', {global: {fetch: (...a)=> ui17CountingFetch(...a)}});
      addEventListener('pagehide', ()=>{ c.from('wallet').upsert({gold: 125}).then(()=>{}, ()=>{}); });
      c.from('warm').select('*').then(async ()=>{ if(location.search === '?sw'){ await navigator.serviceWorker.register('/sw.js'); while(!navigator.serviceWorker.controller) await new Promise(r=> setTimeout(r, 50)); } document.title = 'ready'; });</script>`); }).listen(0);
  await new Promise(r=> setTimeout(r, 200)); const b = await chromium.launch(), cx = await b.newContext(); let bad = 0;
  for(const sw of ['', '?sw']) for(const how of ['close the tab', 'go to another page']){ const pg = await cx.newPage(); await pg.goto(`http://127.0.0.1:${page.address().port}/${sw}`); await pg.waitForFunction("document.title === 'ready'", null, {timeout: 15000}); seen.length = 0;
    if(how === 'close the tab') await pg.close(); else await pg.goto('about:blank'); await new Promise(r=> setTimeout(r, 1500));
    const okk = seen.some(x=> /^POST wallet [1-9]/.test(x)); if(!okk) bad++; console.log((okk ? '  ok ' : '  ✗ ') + how + (sw ? ' (service worker on)' : '') + ': the save arrives (' + seen.join(', ') + ')'); }
  await b.close(); api.close(); page.close(); console.log(`opt2_leave: ${4 - bad}/4 passed`); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
