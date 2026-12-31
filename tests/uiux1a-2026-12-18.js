#!/usr/bin/env node
// 2026-12-18 (package UIUX1-A): the Rail + Sheet shell. A is the default; phone bar Home, Map, Camp, Shop, More; rail from 768 px (92 px, 224 px from 1200);
// bwSheet closes on Esc, the scrim, Back, switchTab and a match start; nothing is left open or inert after a reload; focus stays inside; dock and toasts sit above the bar.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg'};
// 2026-12-31 (VILLAGE2): the menu this test reads is Settings > Main menu > List now; the village has tests/village2-2026-12-31.js
const SKIP = "localStorage.setItem('bramblewood_main_menu','list'); localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const vis = sel=> `(()=>{ const e = document.querySelector(${JSON.stringify(sel)}); if(!e) return false; const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && s.visibility !== 'hidden' && s.display !== 'none'; })()`;
(async()=>{
  const tx = fs.readFileSync(path.join(ROOT, 'bramblewood-texts.js'), 'utf8');
  ok(/"ui\.uiux1a-more": "More"/.test(tx), 'the More key');
  { const bad = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].filter(c=> !JSON.parse(fs.readFileSync(path.join(ROOT, 'lang/' + c + '.json'), 'utf8'))['More']); ok(!bad.length, 'More translated in all 12 packs ' + bad); }
  ok(/function bwSheet\(/.test(fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8')), 'bwSheet exists');
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(w)=>{ const pg = await b.newPage({viewport: {width: w, height: 844}}); pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForFunction(()=> typeof bwSheet === 'function' && typeof switchTab === 'function', null, {timeout: 120000});
    await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} nav3Sync(); }); await pg.waitForTimeout(500); return pg; };
  const sheetOpen = pg=> pg.evaluate(()=> !!document.querySelector('.bw-sheet-ov'));
  const inertCount = pg=> pg.evaluate(()=> [...document.body.children].filter(e=> e.inert).length);
  try{
    // ---- the shell at three widths
    for(const [w, rail] of [[768, 92], [1024, 92], [1366, 224]]){
      const pg = await open(w);
      ok(await pg.evaluate(()=> document.documentElement.dataset.layout) === 'A', `${w}: A is the default`);
      await pg.evaluate(()=> switchTab('codex')); await pg.waitForTimeout(600); // 2026-12-23 (NAV5): the main menu has no nav bar; it is checked on a page
      const r = await pg.evaluate(()=>{ const t = document.getElementById('nav3Tabs').getBoundingClientRect(); return {w: Math.round(t.width), left: Math.round(t.left), sw: document.documentElement.scrollWidth, iw: innerWidth}; });
      ok(r.w === rail && r.left === 0 && r.sw <= r.iw, `${w}: rail ${rail} px (${JSON.stringify(r)})`);
      for(const k of ['road', 'codex', 'camp', 'shop', 'arena', 'dungeons', 'profile', 'settings']) ok(await pg.evaluate(vis(`#nav3Tabs [data-n3="${k}"]`)), `${w}: rail has ${k}`);
      ok(!(await pg.evaluate(vis('#nav3Tabs [data-n3="more"]'))), `${w}: no More on the rail`);
      const ys = await pg.evaluate(()=> ['profile', 'settings', 'dungeons'].map(k=> Math.round(document.querySelector(`#nav3Tabs [data-n3="${k}"]`).getBoundingClientRect().top)));
      ok(ys[0] > ys[2] && ys[1] > ys[0], `${w}: Profile and Settings at the foot (${ys})`);
      await pg.close();
    }
    { // the rail's Settings opens by mouse and by keyboard, and Esc gives focus back to it
      const rp = await open(1366); await rp.evaluate(()=> switchTab('codex')); await rp.waitForTimeout(600); const open2 = ()=> rp.evaluate(()=> { const p = document.getElementById('settingsPanel'); return !!p && !p.hidden; });
      await rp.click('#nav3Tabs [data-n3="settings"]'); await rp.waitForTimeout(500); ok(await open2(), 'rail Settings opens by mouse');
      await rp.keyboard.press('Escape'); await rp.waitForTimeout(400); ok(!(await open2()), 'Esc closes Settings');
      ok(await rp.evaluate(()=> document.activeElement && document.activeElement.dataset.n3 === 'settings'), 'focus is back on the rail Settings button');
      await rp.keyboard.press('Enter'); await rp.waitForTimeout(500); ok(await open2(), 'rail Settings opens by keyboard (Enter)');
      await rp.keyboard.press('Escape'); await rp.close(); }
    const pg = await open(390); await pg.evaluate(()=> switchTab('codex')); await pg.waitForTimeout(600);
    for(const k of ['road', 'camp', 'shop', 'more']) ok(await pg.evaluate(vis(`#nav3Tabs [data-n3="${k}"]`)), 'phone bar has ' + k);
    for(const k of ['codex', 'arena', 'dungeons', 'profile', 'settings']) ok(!(await pg.evaluate(vis(`#nav3Tabs [data-n3="${k}"]`))), 'phone bar leaves out ' + k);
    // ---- More sheet: opens, holds the five places, traps focus, closes four ways
    await pg.click('#nav3Tabs [data-n3="more"]'); await pg.waitForTimeout(300);
    ok(await sheetOpen(pg), 'More opens a sheet');
    const items = await pg.evaluate(()=> [...document.querySelectorAll('.bw-sheet [data-n3m]')].map(b=> b.dataset.n3m).join(','));
    ok(items === 'codex,arena,dungeons,profile,settings', 'the sheet lists Codex, Arena, Dungeons, Profile, Settings (' + items + ')');
    const sh = await pg.evaluate(()=>{ const r = document.querySelector('.bw-sheet').getBoundingClientRect(); return {h: r.height, ih: innerHeight, bottom: r.bottom}; });
    ok(sh.h <= sh.ih * 0.85 + 1 && Math.abs(sh.bottom - sh.ih) < 2, 'bottom sheet up to 85% high (' + JSON.stringify(sh) + ')');
    ok(await pg.evaluate(()=> document.activeElement && !!document.activeElement.closest('.bw-sheet')), 'focus is inside the sheet');
    ok((await inertCount(pg)) > 0, 'the page behind is inert');
    for(let i = 0; i < 12; i++) await pg.keyboard.press('Tab');
    ok(await pg.evaluate(()=> !!document.activeElement.closest('.bw-sheet')), 'Tab keeps focus inside');
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
    ok(!(await sheetOpen(pg)) && (await inertCount(pg)) === 0, 'Esc closes it and lifts the inert');
    await pg.click('#nav3Tabs [data-n3="more"]'); await pg.waitForTimeout(200);
    await pg.mouse.click(190, 60); await pg.waitForTimeout(150);
    ok(!(await sheetOpen(pg)) && (await inertCount(pg)) === 0, 'the scrim closes it');
    await pg.click('#nav3Tabs [data-n3="more"]'); await pg.waitForTimeout(200);
    await pg.goBack().catch(()=>{}); await pg.waitForTimeout(300);
    ok(!(await sheetOpen(pg)), 'Back closes it');
    await pg.click('#nav3Tabs [data-n3="more"]'); await pg.waitForTimeout(200);
    await pg.evaluate(()=> switchTab('shop')); await pg.waitForTimeout(300);
    ok(!(await sheetOpen(pg)) && (await inertCount(pg)) === 0, 'switchTab closes it');
    await pg.click('#nav3Tabs [data-n3="more"]'); await pg.waitForTimeout(200); await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
    ok(await pg.evaluate(()=> document.activeElement && document.activeElement.dataset.n3 === 'more'), 'closing the sheet returns focus to More');
    // an entry goes to its page and closes the sheet
    await pg.click('#nav3Tabs [data-n3="more"]'); await pg.waitForTimeout(200); await pg.click('.bw-sheet [data-n3m="codex"]'); await pg.waitForTimeout(900);
    ok(await pg.evaluate(()=> currentTab) === 'codex' && !(await sheetOpen(pg)), 'a More entry goes there and closes the sheet');
    ok(await pg.evaluate(()=> document.querySelector('#nav3Tabs [data-n3="more"]').classList.contains('is-here')), 'More is marked on a page it holds');
    // ---- a match start closes a sheet
    await pg.evaluate(()=>{ playSubTab = 'arena'; switchTab('play'); startMatch('ai'); }); await pg.waitForTimeout(1500);
    await pg.evaluate(()=>{ bwSheet({title: 'T', body: '<p>x</p>'}); [...document.querySelectorAll('button')].filter(x=> /Start the fight/.test(x.textContent)).forEach(x=> x.click()); }); await pg.waitForTimeout(2800);
    ok(await pg.evaluate(()=> !!matchState) && !(await sheetOpen(pg)) && (await inertCount(pg)) === 0, 'a match start closes the sheet and lifts the inert');
    // ---- a reload leaves nothing open
    await pg.evaluate(()=>{ switchTab('home'); bwSheet({title: 'T', body: '<p>x</p>'}); });
    await pg.reload(); await pg.waitForFunction(()=> typeof bwSheet === 'function', null, {timeout: 120000}); await pg.waitForTimeout(800);
    ok(!(await sheetOpen(pg)) && (await inertCount(pg)) === 0, 'after a reload nothing is open or inert');
    // ---- dock and toasts above the bar (phone)
    await pg.evaluate(()=>{ switchTab('codex'); /* 2026-12-23 (NAV5): the main menu has no bar */ showToast('hello there'); const d = document.querySelector('.dialogue-dock'); if(d){ d.classList.add('has-lines'); } }); await pg.waitForTimeout(500);
    const pos = await pg.evaluate(()=>{ const bar = document.getElementById('nav3Tabs').getBoundingClientRect().top, t = document.querySelector('.toast-host .toast'), d = document.querySelector('.dialogue-dock'); return {bar, toast: t ? t.getBoundingClientRect().bottom : null, dock: d ? d.getBoundingClientRect().bottom : null}; });
    ok(pos.toast !== null && pos.toast <= pos.bar + 1, 'toasts sit above the bar (' + JSON.stringify(pos) + ')');
    ok(pos.dock === null || pos.dock <= pos.bar + 1, 'the dialogue dock sits above the bar (' + JSON.stringify(pos) + ')');
    await pg.close();
  }catch(e){ ok(false, 'page run: ' + (e && e.stack || e)); }
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close();
  console.log(`uiux1a: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
