#!/usr/bin/env node
// 2026-12-07 (package UXE): Home tiles compact on a phone, one Arena status row, the first-fight coach tip docked clear of the board
// (docs/design/uxe-2026-12-07.md). Trigger cues at Effects None are checked in tests/sfx2-2026-12-07.js.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'); const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const tpl = rd('arena_template.html'), app = rd('arena_app.js');
ok(/\/\* UXE:BEGIN[\s\S]*\/\* UXE:END \*\//.test(tpl) && tpl.indexOf('/* UXD:END */') < tpl.indexOf('/* UXE:BEGIN') && tpl.indexOf('/* UXD:END */') + 14 === tpl.indexOf('/* UXE:BEGIN'), 'UXE block sits directly after the UXD block');
ok(/uxe-2026-12-07\.js/.test(rd('tests/run-all.sh')) && /^## [0-9-]+ Package UXE /m.test(rd('docs/CHANGELOG.md')) && fs.existsSync(path.join(ROOT, 'docs/design/uxe-2026-12-07.md')), 'run-all.sh line, CHANGELOG entry, audit doc');
// 2026-12-07 (coordinator): the empty default deck was reverted (54 tests start a fight on a fresh profile with the old fallback deck; 11 of 17 sampled failed with no match), so no check on loadMyDeck here
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css'};
// 2026-12-31 (VILLAGE2): the menu this test reads is Settings > Main menu > List now; the village has tests/village2-2026-12-31.js
const SKIP = "localStorage.setItem('bramblewood_main_menu','list'); localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const R = s=> `(()=>{ const e = document.querySelector(${JSON.stringify(s)}); if(!e) return null; const r = e.getBoundingClientRect(); return {t: r.top, b: r.bottom, l: r.left, r: r.right, h: r.height, w: r.width}; })()`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  try{
    for(const scheme of ['light', 'dark']){
      const tag = `[390 ${scheme}] `, pg = await b.newPage({viewport: {width: 390, height: 844}, colorScheme: scheme}); pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForFunction(()=> typeof switchTab === 'function', null, {timeout: 120000});
      await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} }); await pg.waitForTimeout(1500);
      const go = async js=>{ await pg.evaluate(`(async()=>{ ${js} })()`); await pg.waitForTimeout(1200); };
      await go("switchTab('home')");
      let r = await pg.evaluate(R('.n5-dest')); ok(r && r.b <= 844, tag + 'home (NAV5): the destination buttons end on the first screen (' + (r && r.b) + ')');
      const t = await pg.evaluate("[...document.querySelectorAll('.n5-go')].filter(e=> e.getClientRects().length).map(e=> Math.round(e.getBoundingClientRect().height))"); ok(t.length >= 4 && t.every(h=> h <= 80), tag + 'home: the destinations are at most 80 px tall (' + t + ')');
      await go("homeGo('play','arena')");
      const a = await pg.evaluate(`(()=>{ const c = document.querySelector('.ar3-chips'), p = document.querySelector('#startPvpBtn'); if(!c || !p) return null; const cr = c.getBoundingClientRect(), pr = p.getBoundingClientRect(), ks = [...c.children].map(e=> Math.round(e.getBoundingClientRect().top));
        return {tk: !!c.querySelector('.ar3-tk'), sd: !!c.querySelector('#stdDeckBtn'), foot: !!document.querySelector('.ar3-pvp-foot'), oneRow: new Set(ks).size === 1, gap: pr.top - cr.bottom, first: pr.top}; })()`);
      ok(a && a.tk && a.sd && !a.foot, tag + 'arena: tickets, rank and Standard deck sit in the one status row');
      ok(a && a.oneRow && a.gap < 24 && a.first < 330, tag + `arena: one row on a phone and the first action right under it (gap ${a && a.gap}, top ${a && a.first})`);
      await pg.close();
    }
    const pg = await b.newPage({viewport: {width: 390, height: 844}}); pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(SKIP.replace(/localStorage.setItem\('bramblewood_coach_seen'[^;]*;/, '')); await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForFunction(()=> typeof startConquestMatch === 'function', null, {timeout: 120000});
    await pg.evaluate(()=>{ localStorage.removeItem('bramblewood_coach_seen'); try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} switchTab('play'); startConquestMatch('m3', '19-1', {skipEnergyCost: true, noAmbush: true, refSet: 'ladder-1'}); });
    let c = null; for(let i = 0; i < 40 && !c; i++){ await pg.waitForTimeout(500); c = await pg.evaluate("(()=>{ const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); const t = document.querySelector('.coach-tip:not(.is-blocking)'); return t && t.classList.contains('uxe-dock') ? 1 : 0; })()") || null; }
    if(!c){ await pg.screenshot({path: path.join(ROOT, 'tests/out/uxe-coach-fail.png')}); }
    const d = await pg.evaluate(`(()=>{ const t = document.querySelector('.coach-tip.uxe-dock'); if(!t) return null; const tr = t.getBoundingClientRect(), hit = e=>{ const r = e.getBoundingClientRect(); return r.width > 0 && tr.left < r.right && tr.right > r.left && tr.top < r.bottom && tr.bottom > r.top; };
      const bf = document.getElementById('battlefieldEl').getBoundingClientRect(), ok = t.querySelector('.coach-ok'), okr = ok && ok.getBoundingClientRect(), ps = document.getElementById('skipZone');
      return {board: tr.top < bf.bottom - 2 && tr.bottom > bf.top, units: [...document.querySelectorAll('.board-card[data-uid]')].some(hit), slots: [...document.querySelectorAll('.slot, .drop-slot, .landing-slot')].some(hit), hand: [...document.querySelectorAll('#handStrip .hand-card, #handStrip [data-hand]')].some(hit), pass: ps ? hit(ps) : false, okh: okr && okr.height, okw: okr && okr.width, inView: tr.bottom <= innerHeight && tr.left >= 0 && tr.right <= innerWidth}; })()`);
    ok(d, 'first-fight coach tip: docked on a phone (class uxe-dock)');
    if(d){ ok(!d.board && !d.units && !d.slots, 'coach tip: covers no part of the board, no unit and no landing slot ' + JSON.stringify(d)); ok(!d.pass && d.inView, 'coach tip: leaves Pass free and sits inside the screen'); ok(d.okh >= 40 && d.okw >= 40, `coach tip: Got it is a 40 px target (${d.okw} x ${d.okh})`); }
    await pg.close();
    ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  }catch(e){ ok(false, 'the browser part ran: ' + e.message); }
  await b.close(); srv.close();
  console.log(fail ? `uxe: ${n - fail}/${n} passed, ${fail} failed` : `uxe: all ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
