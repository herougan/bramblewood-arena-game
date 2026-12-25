#!/usr/bin/env node
// 2026-12-25 (package UISWARM1, CRIT2-1): the deck editor shows the first pool card on a phone's first screen.
//   --no-browser skips the browser part (the real page at 390).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
ok(!/deckManageBtn|deckFindBtn|deckAddHead/.test(app) && /id="deckListBtn"/.test(app), 'the duplicate buttons are gone; the list button stays');
ok(/tests\/uiswarm1-editor-2026-12-25\.js/.test(fs.readFileSync(path.join(ROOT, 'tests/run-all.sh'), 'utf8')), 'in run-all.sh');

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
    const c = await b.newContext({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true});
    await c.route(/supabase|googleapis|accounts\.google/, r=> r.abort());
    const pg = await c.newPage(); pg.on('pageerror', e=> errs.push(String(e))); pg.setDefaultTimeout(120000);
    await pg.addInitScript(INIT); await pg.goto(URL, {waitUntil: 'domcontentloaded', timeout: 180000}); await pg.waitForTimeout(2500);
    await pg.evaluate("(()=>{ try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} getDraftableIds().slice(0, 30).forEach(id=>{ try{ grantCardCopy(id); }catch(e){} }); switchTab('deck'); deckShowList = false; deckEditingId = activeDeckId; renderDeckSection(); })()"); await pg.waitForTimeout(1500);
    const at = await pg.evaluate("(()=>{ scrollTo(0, 0); const r = document.querySelector('#myDeckPool .card-tile').getBoundingClientRect(), l = document.getElementById('myDeckList'); return {top: Math.round(r.top), vh: innerHeight, row: l.scrollWidth > l.clientWidth, h: Math.round(l.getBoundingClientRect().height), shown: ['deckSearch','dkFiltersBtn','dkSort','deckKindFilter','neShiftHint'].filter(i=> document.getElementById(i).getClientRects().length)}; })()");
    ok(at.top < at.vh - 100, `the first pool card starts on the first screen ${JSON.stringify(at)}`);
    ok(at.row && at.h < 180 && at.shown.join() === 'deckSearch,dkFiltersBtn', `one deck row; search and Filters only ${JSON.stringify(at)}`);
    await pg.click('#deckAllBtn'); ok(await pg.evaluate("(()=>{ const l = document.getElementById('myDeckList'); return l.getBoundingClientRect().height; })()") > at.h * 1.5 && await pg.evaluate("document.getElementById('myDeckList').scrollWidth <= document.getElementById('myDeckList').clientWidth + 8"), 'the whole deck unfolds');
    await pg.click('#dkFiltersBtn');
    ok(await pg.evaluate("['dkSort','deckKindFilter','deckLevelFilter','neShiftHint'].every(i=> document.getElementById(i).getClientRects().length) && !/Shift/.test(document.getElementById('neShiftHint').textContent)"), 'Filters holds sort, kind, level and copy limits, with no Shift on touch');
    await pg.fill('#deckSearch', 'zzzz'); await pg.click('#deckClearBtn'); await pg.waitForTimeout(300);
    ok(await pg.evaluate("!document.getElementById('deckSearch').value && !!document.querySelector('#myDeckPool .card-tile')"), 'Clear search brings the cards back');
    await pg.click('#deckListBtn'); await pg.waitForTimeout(600); // layout A hides the bar's back on Camp
    ok(await pg.evaluate("!!document.querySelector('#deckMenuGrid .dl-row') && !document.getElementById('deckBuilderBody')"), 'the deck list is reachable from the editor');
    await c.close();
  } finally { await b.close(); srv.close(); }
  ok(!errs.length, 'no page errors (' + errs.slice(0, 2).join(' | ') + ')');
}

(process.argv.includes('--no-browser') ? Promise.resolve() : browser()).then(()=>{
  console.log(`uiswarm1-editor: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
}).catch(e=>{ console.log('  x', e && e.stack || e); console.log(`uiswarm1-editor: ${n - fail}/${n + 1} passed`); process.exit(1); });
