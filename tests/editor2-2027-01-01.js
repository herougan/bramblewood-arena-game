#!/usr/bin/env node
// 2027-01-01 (package EDITOR2): the deck editor on one glance: the pool's first full row on a phone's first screen, the deck stays in sight.
//   --no-browser skips the browser part.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
ok(/id="ed2Mini"/.test(app) && /function ed2Mini\(\)/.test(app), 'the glance row is in the editor');
ok((app.match(/\bed2Mini\(\);/g) || []).length >= 2, 'both redraws (full and count-only) refresh it');
ok(/tests\/editor2-2027-01-01\.js/.test(fs.readFileSync(path.join(ROOT, 'tests/run-all.sh'), 'utf8')), 'in run-all.sh');

async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ console.log('  (browser part skipped: no playwright)'); return; }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const http = require('http'), mime = {'.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json'};
  const srv = http.createServer((q, r)=>{ const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'Content-Type': mime[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r); });
  await new Promise(r=> srv.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${srv.address().port}/index.html`;
  const INIT = "try{ localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); }catch(e){}";
  const b = await pw.chromium.launch({executablePath: EXE, args: ['--no-sandbox']}); const errs = [];
  try{
    for(const [w, h] of [[390, 844], [360, 780], [820, 1180], [1366, 768]]){
      const c = await b.newContext({viewport: {width: w, height: h}, hasTouch: w < 900, isMobile: w < 900});
      await c.route(/supabase|googleapis|accounts\.google/, r=> r.abort());
      const pg = await c.newPage(); pg.on('pageerror', e=> errs.push(String(e))); pg.setDefaultTimeout(120000);
      await pg.addInitScript(INIT); await pg.goto(URL, {waitUntil: 'domcontentloaded', timeout: 180000}); await pg.waitForTimeout(2500);
      await pg.evaluate("(()=>{ window.showCoachTip = window.maybeShowCoachTip = window.queueDeckSwap = window.noteGainedForSwap = window.collCheck = window.schedulePackReveals = ()=>{}; try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} const gc = id=>{ try{ grantCardCopy(id, {shiny: false}); myUnlockedCardIds.add(id); }catch(e){} }; Object.entries(myDeckCounts).forEach(([id, k])=>{ for(let i = 0; i < k; i++) gc(id); }); getDraftableIds(true).slice(0, 30).forEach(gc); switchTab('deck'); deckShowList = false; deckEditingId = activeDeckId; renderDeckSection(); })()"); await pg.waitForTimeout(2000);
      // the bottom bar's top edge, or the screen's edge where there is none
      const at = await pg.evaluate("(()=>{ scrollTo(0, 0); const r = document.querySelector('#myDeckPool .card-tile').getBoundingClientRect(); const bar = [...document.querySelectorAll('nav, [role=tablist], [role=navigation]')].map(e=> e.getBoundingClientRect()).filter(b=> b.height && b.height < 100 && b.width > innerWidth * .9 && b.bottom > innerHeight - 8)[0]; return {top: Math.round(r.top), bottom: Math.round(r.bottom), floor: Math.round(bar ? bar.top : innerHeight), mini: document.querySelectorAll('#ed2Mini .ed2-curve i').length, lead: !!document.querySelector('#ed2Mini .ed2-lead')?.getClientRects().length, curves: [...document.querySelectorAll('.ed2-curve')].filter(e=> e.getClientRects().length).length, btns: ['deckSwapBtn','deckAllBtn'].map(i=> document.getElementById(i).getBoundingClientRect()).filter(r=> r.height).map(r=> Math.round(r.top)), gap: Math.min(...(()=>{ const l = [...document.querySelectorAll('.ed2-curve')].find(e=> e.getClientRects().length); const r = [...l.querySelectorAll('small')].map(t=>{ const g = document.createRange(); g.selectNodeContents(t); return g.getBoundingClientRect(); }); return r.slice(1).map((b, i)=> b.left - r[i].right); })()), unnamed: [...document.querySelectorAll('.deckbuilder-panel button, .deck-switch-row button')].filter(b=> b.getClientRects().length && !/[\\p{L}\\p{N}]/u.test(b.innerText || '') && !(b.getAttribute('aria-label') && b.title)).map(b=> b.id || b.className), order: (()=>{ const f = [...document.querySelectorAll('.deck-switch-row button, .deck-top button, .deck-top [tabindex="0"], .deck-count-row button')].filter(e=> e.getClientRects().length).map(e=> e.getBoundingClientRect()); return f.every((r, i)=> !i || r.top + r.height / 2 > f[i - 1].top && (r.left >= f[i - 1].left || r.top >= f[i - 1].bottom - 8)); })()}; })()");
      ok(at.bottom <= at.floor + (w === 360 ? 4 : 0), `${w}x${h}: the first pool row is whole on the first screen ${JSON.stringify(at)}`);
      ok(!at.lead && at.curves === 1, `${w}: at the top the leader stands once, the curve once ${JSON.stringify(at)}`);
      ok(at.gap >= 2, `${w}: the curve's labels do not run together ${JSON.stringify(at)}`);
      ok(at.btns.length === 2 ? Math.abs(at.btns[0] - at.btns[1]) < 12 : true, `${w}: the deck's buttons share a line ${JSON.stringify(at)}`);
      ok(!at.unnamed.length, `${w}: every icon button has a name and a tip ${JSON.stringify(at.unnamed)}`);
      if(w < 900) ok(at.order, `${w}: keyboard order follows the screen`);
      await pg.evaluate("scrollTo(0, 900)"); await pg.waitForTimeout(600);
      const on = await pg.evaluate("(()=>{ const r = document.getElementById('ed2Mini').getBoundingClientRect(), l = document.getElementById('myDeckList').getBoundingClientRect(); return {y: scrollY, mini: Math.round(r.top), list: Math.round(l.bottom), vh: innerHeight, lead: !!document.querySelector('#ed2Mini .ed2-lead')?.getClientRects().length, curve: !!document.querySelector('#ed2Mini .ed2-curve')?.getClientRects().length}; })()");
      ok(on.y > 200 && on.mini >= -2 && on.mini < 140 && on.list > 0 && on.list < on.vh, `${w}: scrolled, the deck is still in sight ${JSON.stringify(on)}`);
      ok(on.lead && on.curve, `${w}: scrolled, the strip shows the leader and the curve ${JSON.stringify(on)}`);
      await c.close();
    }
  } finally { await b.close(); srv.close(); }
  ok(!errs.length, 'no page errors (' + errs.slice(0, 2).join(' | ') + ')');
}

(process.argv.includes('--no-browser') ? Promise.resolve() : browser()).then(()=>{
  console.log(`editor2: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
}).catch(e=>{ console.log('  x', e && e.stack || e); console.log(`editor2: ${n - fail}/${n + 1} passed`); process.exit(1); });
