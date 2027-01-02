#!/usr/bin/env node
// 2026-12-25 (package VFXREEL1): the Admin effects reel (bramblewood-vfxreel.js, tools/build/vfxreel.py, lazy script grp-vfxreel). Checks:
//   1. build: the reel is its own script, the app holds only the button and the loader (under 3,000 characters)
//   2. nothing can be forgotten: every finish, every rarity and every live effect registered in the Effects Lab is an item of the reel, each chapter has its finale
//   3. browser (390): no button and no request for a player; an admin's button opens it; 20 items play with no page error and none skipped; reduced motion opens paused;
//      close leaves no canvas, stand-in fight, timer patch or hidden page, and Home is back
'use strict';
const path = require('path'), L = require('../tools/audit/lib');
const ROOT = L.ROOT, fs = L.fs, rd = f=> L.rawRead.call(fs, path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };

const js = fs.readdirSync(path.join(ROOT, 'assets/js')), appF = js.find(f=> /^app\./.test(f)), grpF = js.find(f=> /^grp-vfxreel\./.test(f));
ok(!!grpF, 'the reel is its own script'); const app = require('./lib/built-page.js').appText({raw: true}), grp = grpF ? rd('assets/js/' + grpF) : '';
ok(rd('index.html').includes('assets/js/' + grpF) && !/FXLAB_INVENTORY|BwVfxReel = \{/.test(app), 'the app names the script and holds none of it');
{ const src = rd('arena_app.js'), a = src.indexOf('function adminReelBtn('), b = src.indexOf('// VILLAGE2:BEGIN', a); ok(a > 0 && b - a < 3000, 'the app script grows by under 3,000 characters (' + (b - a) + ')'); }
const inv = JSON.parse(rd('docs/effects-inventory-2026-10-15.json')).filter(e=> e.status === 'live').map(e=> e.id);

(async()=>{
  const S = await L.serve(), b = await L.launch();
  async function session(o){ const ctx = await b.newContext({viewport: {width: 390, height: 844}, reducedMotion: o.reduce ? 'reduce' : 'no-preference'}), pg = await ctx.newPage(), s = {pg, ctx, errs: [], reqs: []};
    await pg.addInitScript(L.INIT + "localStorage.setItem('bramblewood_main_menu', 'list');" /* VILLAGE2: in the village the reel is a row of your own menu */); pg.on('pageerror', e=> s.errs.push(String(e).slice(0, 200))); pg.on('request', r=> s.reqs.push(r.url()));
    await pg.goto('http://127.0.0.1:' + S.port + '/index.html', {waitUntil: 'load'}); await pg.waitForFunction('typeof switchTab === "function"'); await pg.waitForTimeout(1500);
    await pg.evaluate(on=>{ setAdminMode(on); switchTab('home'); }, !!o.admin); await pg.waitForTimeout(300); return s; }
  const fetched = s=> s.reqs.filter(u=> /grp-vfxreel/.test(u)).length;
  { const s = await session({}); ok(await s.pg.$('#adminReelBtn') === null, 'a player has no button'); await s.pg.evaluate(()=> adminReelOpen()); await s.pg.waitForTimeout(300);
    ok(fetched(s) === 0 && await s.pg.$('#vfxReel') === null, 'a player fetches nothing, even by calling it'); await s.ctx.close(); }
  { const s = await session({admin: true}), {pg} = s; ok(await pg.$('#adminReelBtn') !== null, 'an admin has the button'); ok(fetched(s) === 0, 'nothing is fetched before the tap');
    const before = await pg.evaluate(()=> ({st: String(setTimeout), rb: String(renderBoard), names: [...document.body.children].filter(e=> getComputedStyle(e).display !== 'none').map(e=> e.tagName + '#' + e.id + '.' + (e.getAttribute('class') || '')), kids: [...document.body.children].filter(e=> getComputedStyle(e).display !== 'none').length}));
    await pg.evaluate(()=> document.getElementById('adminReelBtn').click()); await pg.waitForFunction('window.BwVfxReel && BwVfxReel.isOpen', null, {timeout: 60000}); ok(fetched(s) === 1, 'the tap fetches it once');
    const r = await pg.evaluate(()=> ({ids: BwVfxReel.items().map(i=> i.id), noDemo: BwVfxReel.noDemo(), fin: BwVfxReel.lists.finishes(), rar: BwVfxReel.lists.rarities(), game: [[...new Set(CI_FINISHES)].length, RARITY_DEFS.filter(x=> !x.derived).length], bad: window.BWREEL_BAD || [], prob: FXLAB.problems,
      grids: BwVfxReel.chapters().filter(c=> !BwVfxReel.items().some(i=> i.chapter === c && i.grid)), regs: FXLAB.list().filter(x=> x.entry.status === 'live').map(x=> x.id)})), have = new Set(r.ids);
    ok(r.fin.length === r.game[0] && r.fin.every(f=> have.has('reel-fin-' + f)), 'every finish is in the reel (' + r.fin.length + ')'); ok(r.rar.length === r.game[1] && r.rar.every(f=> have.has('reel-rar-' + f)), 'every rarity is in the reel (' + r.rar.length + ')');
    const shown = id=> have.has(id) || have.has(id.replace(/^foil-/, 'reel-fin-holo-')), miss = [...new Set(inv.concat(r.regs))].filter(id=> !shown(id)); ok(!miss.length, 'every live effect of the lab is in the reel; missing: ' + miss.join(' '));
    ok(!r.bad.length && !r.prob.length && !r.noDemo.length, 'the lab demos all load ' + r.bad.concat(r.prob, r.noDemo.map(x=> x.id)).join(' ')); ok(!r.grids.length, 'each chapter has its finale ' + r.grids.join(' '));
    const seen = new Set(); for(let i = 0; i < 20; i++){ seen.add(await pg.evaluate(()=>{ BwVfxReel.step(1); return document.getElementById('vrName').textContent; })); await pg.waitForTimeout(500); }
    ok(seen.size >= 18, '20 items play (' + seen.size + ' names)'); const bad = await pg.evaluate(()=> BwVfxReel.failed()); ok(!bad.length && !s.errs.length, 'no effect threw, no page error ' + JSON.stringify(bad) + s.errs.join('|'));
    if(process.env.CI || process.env.REEL_FULL){ // on GitHub: the whole Best of tour by itself, then every item of the reel started once
      const best = await pg.evaluate(()=> BwVfxReel.bestOf().length); await pg.evaluate(()=>{ BwVfxReel.run('best'); BwVfxReel.play(true); }); await pg.waitForFunction(()=>{ const x = BwVfxReel.state; if(x.i > x.list.length - 3) window.__toured = 1; return window.__toured; }, null, {timeout: 300000, polling: 200}); await pg.evaluate(()=> BwVfxReel.play(false));
      const t = await pg.evaluate(async()=>{ const l = BwVfxReel.items(); for(const i of l){ BwVfxReel.go(i.id); await new Promise(r=> BwVfxReel.state.h.st.call(window, r, 90)); } return {n: l.length, bad: BwVfxReel.failed()}; });
      ok(!t.bad.length && !s.errs.length, 'the tour (' + best + ') and all ' + t.n + ' items play ' + JSON.stringify(t.bad) + s.errs.join('|')); }
    const c = await pg.evaluate(async()=>{ BwVfxReel.close(); await new Promise(r=> setTimeout(r, 600)); return {canvas: document.querySelectorAll('#vfxReel canvas, body > canvas:not([id])').length, gl: [...BramblewoodShaders._layers].filter(l=> !l.host.closest('#view-home')).length, reel: !!document.querySelector('#vfxReel, #vfxReelUi, [data-vr-off]'), ms: matchState,
      st: String(setTimeout), rb: String(renderBoard), ts: gsap.globalTimeline.timeScale(), names: [...document.body.children].filter(e=> getComputedStyle(e).display !== 'none').map(e=> e.tagName + '#' + e.id + '.' + (e.getAttribute('class') || '')), kids: [...document.body.children].filter(e=> getComputedStyle(e).display !== 'none').length, home: currentTab === 'home' && !!document.getElementById('adminReelBtn')}; });
    ok(!c.canvas && !c.gl && !c.reel, 'close leaves no running canvas and no reel ' + JSON.stringify(c)); ok(c.ms === null && c.st === before.st && c.rb === before.rb && c.ts === 1, 'the game has its own functions, clock and fight back'); ok(c.kids - c.names.filter(x=> /signInBanner/.test(x) && !before.names.includes(x)).length /* 2027-01-02: the sign-in strip has its own clock */ <= before.kids && c.home, 'Home is back as it was (' + before.kids + ' > ' + c.kids + ') new: ' + c.names.filter(x=> !before.names.includes(x)).join(' '));
    await s.ctx.close(); }
  { const s = await session({admin: true, reduce: true}); await s.pg.evaluate(()=> adminReelOpen()); await s.pg.waitForFunction('window.BwVfxReel && BwVfxReel.isOpen', null, {timeout: 60000}); await s.pg.waitForTimeout(400);
    ok(await s.pg.evaluate(()=> !BwVfxReel.state.on && !BwVfxReel.state.playing), 'reduced motion opens paused'); await s.pg.mouse.click(195, 380); await s.pg.waitForTimeout(200); ok(await s.pg.evaluate(()=> !!BwVfxReel.state.playing && !BwVfxReel.state.on), 'a tap shows the item, still paused'); await s.ctx.close(); }
  await b.close(); S.srv.close();
  console.log(fail ? `vfxreel1: ${fail} of ${n} FAILED` : `vfxreel1: ${n} checks passed`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
