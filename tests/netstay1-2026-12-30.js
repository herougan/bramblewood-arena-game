// 2026-12-30 (package NETSTAY1, owner C-8: "When going in and out of internet zones, bramblewood force refreshes it seems."):
// the game never reloads by itself. Source: every reload / replace is behind a tap, no service worker, no meta refresh.
// Page: offline and back on the map, in a fight and in the deck editor with unsaved changes keeps the same document, the same fight
// and the unsaved deck; a new version only shows its notice; a cloud save arriving mid-session does not redraw under a text box.
'use strict';
const fs = require('fs'), path = require('path');
const L = require('../tools/modesweep/lib');
let bad = 0; const ok = (c, m)=>{ console.log((c ? '  ok ' : '  FAIL ') + m); if(!c) bad++; };
const read = f=> fs.readFileSync(path.join(L.ROOT, f), 'utf8');
const src = read('arena_app.js'), tpl = read('arena_template.html');

const calls = src.split('\n').filter(l=> !/^\s*\/\//.test(l) && /location\.(reload|replace|assign)\(|history\.go\(/.test(l));
// 3 account buttons of the debug bar, the clean reload behind them, Update, sign out, 3 admin resets
ok(calls.length === 9, 'every reload call in arena_app.js is one of the 9 known ones, all behind a tap (' + calls.length + '); a new one must be a tap too');
ok(calls.filter(l=> /versionBanner\(/.test(l)).every(l=> /'Reload', \(\)=> location\.reload\(\)/.test(l)), 'the damaged-data notices reload only from their button');
ok((src.match(/ui27GoUpdate\(/g) || []).length === 2 && /'Update', \(\)=> ui27GoUpdate\(/.test(src), 'the new version loads only from the Update button');
ok(!/controllerchange/.test(src + tpl) && !/http-equiv=["']refresh/i.test(tpl), 'the service worker (OPT6, 12-31) never turns the page over by itself, no meta refresh');

(async()=>{
  const {chromium} = L.pwLib();
  const b = await chromium.launch({args: ['--no-sandbox']}), s = await L.serve();
  const pg = await L.open(b, `http://127.0.0.1:${s.address().port}/index.html`, 1366, 768, {signed: true});
  let navs = 0; pg.on('framenavigated', f=>{ if(f === pg.mainFrame()) navs++; });
  const cycle = async()=>{ for(let i = 0; i < 2; i++){ await pg.ctx.setOffline(true); await L.sleep(500); await pg.ctx.setOffline(false); await L.sleep(900); } };
  const alive = ()=> pg.evaluate(()=> window.__alive === 1);
  await pg.route(/version\.json/, r=> r.fulfill({contentType: 'application/json', body: '{"build":"a-newer-one"}'}));
  await pg.evaluate(()=>{ window.__alive = 1; sessionStorage.removeItem(VERSION_SEEN_KEY); playSubTab = 'conquest'; switchTab('play'); });
  await L.sleep(2500);

  await pg.evaluate(()=>{ const m = document.querySelector('.conquest-main'); m.scrollTop = 120; window.__main = m; window.__y = m.scrollTop; });
  await pg.evaluate(()=>{ window.__said = []; const t = showToast; showToast = (m, k)=>{ window.__said.push(String(m)); return t(m, k); }; });
  await cycle();
  ok(await alive() && !navs, 'map: offline and back, no reload');
  ok(await pg.evaluate(()=> window.__main.isConnected && window.__main.scrollTop === window.__y), 'map: the same map, not scrolled');
  ok(await pg.evaluate(()=> !!document.querySelector('#versionBanner.is-update')), 'a new version shows the small notice');
  const said = await pg.evaluate(()=> window.__said);
  ok(said.length <= 1, 'at most one quiet line about it ' + JSON.stringify(said));

  const redraw = await pg.evaluate(()=>{ const m = document.querySelector('.conquest-main'); m.scrollTop = 120; const y = m.scrollTop;
    const inp = document.createElement('input'); document.getElementById('playSubBody').appendChild(inp); inp.value = 'typed'; inp.focus(); netRedraw(); const held = inp.isConnected && inp.value === 'typed';
    inp.remove(); netRedraw(); return new Promise(r=> setTimeout(()=> r({held, y, after: document.querySelector('.conquest-main').scrollTop}), 100)); });
  ok(redraw.held, 'a cloud save arriving while you type redraws nothing');
  ok(redraw.after === redraw.y, 'and a redraw keeps the map scroll (' + redraw.y + ' -> ' + redraw.after + ')');

  await pg.evaluate(async()=>{ switchTab('deck'); await new Promise(r=> setTimeout(r, 800)); window.__was = Object.assign({}, myDeckCounts); const id = Object.keys(myDeckCounts)[0]; myDeckCounts[id]++; markDeckDirty(); window.__deck = JSON.stringify(myDeckCounts); });
  await cycle();
  ok(await alive() && !navs && await pg.evaluate(()=> deckDirty && JSON.stringify(myDeckCounts) === window.__deck && currentTab === 'deck'), 'deck editor: the unsaved change is still there');

  await pg.evaluate(async()=>{ myDeckCounts = window.__was; deckDirty = false; playSubTab = 'arena'; switchTab('play'); await startMatch('ai'); await new Promise(r=> setTimeout(r, 1500)); window.__m = matchState; });
  await cycle();
  ok(await pg.evaluate(()=> !!window.__m), 'a fight starts');
  ok(await alive() && !navs && await pg.evaluate(()=> matchState === window.__m), 'fight: the same fight goes on');
  ok(!pg.errs.filter(e=> e.startsWith('pageerror')).length, 'no page errors ' + pg.errs.slice(0, 3).join(' | '));
  await b.close(); s.close();
  console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
