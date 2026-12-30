#!/usr/bin/env node
// 2026-12-17 (package MAPUI1): the map sits in its own chunk (no node under a bar, tab row or floating button at 390, 820 and 1366); no admin tools for a player;
// the travel-into pan runs once on the first arrival and a tap skips it; clearable notices sort first and carry the is-clearable class.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
ok(/GHOST_BANNERS = '\.conquest-main > \.conquest-headline'/.test(app), 'the admin bar is not one of the banners that fade');
async function adminPass(b, INIT){
  // admin mode on, at five widths: every admin map button is visible, on screen, under no bar, and the one a tap would hit
  for(const [w, h] of [[390, 844], [820, 1180], [1366, 860], [1920, 1080], [2560, 1300]]){
    const ctx = await b.newContext({viewport: {width: w, height: h}}); await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
    const pg = await ctx.newPage(); await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 90000});
    await pg.waitForFunction("typeof switchTab === 'function'", null, {timeout: 90000}); await pg.waitForTimeout(1500);
    const r = await pg.evaluate(async ()=>{
      const sleep = ms=> new Promise(r=> setTimeout(r, ms)); localStorage.setItem(TUTORIAL2_KEY, '1'); window.isMapUnlocked = ()=> true; const mains = mainConquestMaps();
      adminModeEnabled = true; switchTab('play'); playSubTab = 'conquest'; conquestSelectedMap = mains[26].id; conquestWorldView = false; renderPlay(); await sleep(6000);
      const hit = (a, c)=> a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top, out = {bad: [], n: 0};
      const bars = [...document.querySelectorAll('.topbar-wrap, .conquest-maps')].map(e=> e.getBoundingClientRect()).filter(x=> x.width);
      const btns = [...document.querySelectorAll('.conquest-main > .map-layout-bar button')]; out.n = btns.length;
      btns.forEach(e=>{ const r = e.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, top = document.elementFromPoint(cx, cy);
        if(!(r.width && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight)) out.bad.push(e.id + ' off screen');
        else if(bars.some(c=> hit(r, c))) out.bad.push(e.id + ' under a bar');
        else if(!(top && (top === e || e.contains(top)))) out.bad.push(e.id + ' covered by ' + (top && (top.id || top.className))); });
      const bar = document.querySelector('.conquest-main > .map-layout-bar'); out.opaque = !!bar && +getComputedStyle(bar).opacity === 1;
      const a = bar && bar.getBoundingClientRect(); out.clash = bar ? [...document.querySelectorAll('#conquestCanvas .map-node')].filter(e=> { const c = e.getBoundingClientRect(); return c.width && hit(a, c); }).length : -1;
      return out; });
    ok(r.n >= 4 && !r.bad.length, `admin ${w}px: ${r.n} buttons, all reachable (${r.bad.join('; ')})`); ok(r.opaque && r.clash === 0, `admin ${w}px: row opaque, no node under it (${r.opaque}, ${r.clash})`);
    await ctx.close();
  }
}
async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ try{ pw = require('/opt/npm-tools/node_modules/playwright'); }catch(e2){ console.log('  (browser part skipped: no playwright)'); return; } }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const b = await pw.chromium.launch({executablePath: EXE});
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));";
  try{
    await adminPass(b, INIT);
    for(const [w, h, world] of [[390, 844, 0], [390, 844, 1], [820, 1180, 0], [820, 1180, 1], [1366, 860, 0], [1366, 860, 1]]){
      const ctx = await b.newContext({viewport: {width: w, height: h}});
      await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
      const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 90000});
      await pg.waitForFunction("typeof switchTab === 'function'", null, {timeout: 90000}); await pg.waitForTimeout(1500);
      const r = await pg.evaluate(async (world)=>{
        const sleep = ms=> new Promise(r=> setTimeout(r, ms)), out = {};
        localStorage.setItem(TUTORIAL2_KEY, '1'); window.isMapUnlocked = ()=> true; const mains = mainConquestMaps();
        if(world){ // a save with Maps 0-26 cleared: the world map and the map strip are open
          const p = loadConquestProgress(); mains.slice(0, 27).forEach(m=> m.nodes.forEach(n=>{ const id = conquestNodeId(m.id, n.key); if(!p.completed.includes(id)) p.completed.push(id); })); saveConquestProgress(p);
          try{ sessionStorage.setItem('bw_fxg_map_titles', JSON.stringify([mains[26].id])); }catch(e){} window.releaseHeldPacks = ()=>{}; }
        switchTab('play'); playSubTab = 'conquest'; conquestSelectedMap = mains[26].id; conquestWorldView = false; renderPlay();
        for(let i = 0; i < 40; i++){ await sleep(250); const cv = document.getElementById('conquestCanvas'); if(cv && !document.querySelector('.map-veil') && !cv.classList.contains('tut-zoom') && getComputedStyle(cv).transform === 'none' || (cv && /matrix\(1, 0, 0, 1, 0, 0\)/.test(getComputedStyle(cv).transform) && !document.querySelector('.map-veil'))) break; }
        await sleep(2500);
        const vis = e=>{ const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 ? r : null; };
        const bars = [...document.querySelectorAll('.topbar-wrap, .play-subtabs-row, .conquest-maps, .conquest-fs-btn, .conquest-world-btn, .conquest-admin-btn, .conquest-main > .conquest-headline, .cq-pill, .map-dock')].map(e=> [e.className.toString().split(' ')[0], vis(e)]).filter(x=> x[1]);
        const trailOn = !!document.querySelector('.conquest-main.cq-trail'), bk = trailOn ? (mapBossNode(CONQUEST_MAPS.find(x=> x.id === conquestSelectedMap)) || {}).key : null, nodes = [...document.querySelectorAll(trailOn ? '#conquestCanvas .map-node:not(.done)' : '#conquestCanvas .map-node')].filter(e=> e.dataset.lkey !== bk).map(e=> [e.getAttribute('data-lkey') || e.dataset.nodeKey || 'node', vis(e)]).filter(x=> x[1]);
        const hit = (a, c)=> a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top;
        out.nodes = [...document.querySelectorAll('#conquestCanvas .map-node')].filter(e=> vis(e)).length; out.bars = bars.map(x=> x[0]); out.clash = [];
        nodes.forEach(([k, a])=> bars.forEach(([bn, c])=>{ if(hit(a, c)) out.clash.push(k + ' under ' + bn); }));
        const cvr = document.getElementById('conquestCanvas').getBoundingClientRect(); out.cvBottom = Math.round(cvr.bottom); out.vh = innerHeight; out.trail = !!document.querySelector('.conquest-main.cq-trail'); out.cvL = Math.round(cvr.left); out.cvR = Math.round(cvr.right); out.cvTop = Math.round(cvr.top);
        out.edgesOn = [...document.querySelectorAll('.world-edge')].map(e=> [e.getBoundingClientRect(), getComputedStyle(e).display]).filter(x=> x[1] !== 'none' && x[0].width).map(x=> x[0].bottom <= innerHeight && x[0].top >= 0 && x[0].right <= innerWidth && x[0].left >= 0).every(Boolean);
        out.adminBar = !!document.querySelector('.map-layout-bar'); out.adminBtn = !!document.querySelector('.conquest-admin-btn');
        adminModeEnabled = true; conquestAdminBarOpen = true; renderPlay(); await sleep(800); // the admin row, opened: in its own row, never over a node, not faded
        const ab = document.querySelector('.conquest-main > .map-layout-bar'); out.adminOpen = !!ab;
        if(ab){ const a = ab.getBoundingClientRect(); out.adminOpaque = +getComputedStyle(ab).opacity === 1;
          out.adminClash = [...document.querySelectorAll('#conquestCanvas .map-node')].filter(e=> { const c = e.getBoundingClientRect(); return c.width && hit(a, c); }).length; }
        adminModeEnabled = false; conquestAdminBarOpen = false; renderPlay(); await sleep(500);
        // the travel-into pan: first arrival, once, skippable (2026-12-30, NAVMAP2: by a tap on the next map's stop, there once every fight of Map 26 is won)
        if(world){
        localStorage.setItem('bramblewood_maps_opened', JSON.stringify(mains.slice(0, 27).map(m=> m.id)));
        conquestSelectedMap = mains[26].id; const runs0 = mapTravelRuns; renderPlay(); await sleep(300); document.getElementById('mapGate').click(); await sleep(300);
        out.runs1 = mapTravelRuns - runs0; const g = document.querySelector('.map-travel-ghost'); out.ghost = !!g;
        if(g){ g.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true})); await sleep(300); out.skipped = !document.querySelector('.map-travel-ghost'); }
        conquestSelectedMap = mains[26].id; renderPlay(); await sleep(300); document.getElementById('mapGate').click(); await sleep(500); out.runs2 = mapTravelRuns - runs0; } // the map is seen now: no second pan
        // clearable notices
        const q = loadQuestState(); const last = q.dailyList.slice().sort((a, b)=> a.slot - b.slot).pop(); q.daily = q.daily || {}; q.daily[last.counter] = (last.base || 0) + last.goal; saveQuestState(q);
        openQuestsModal(); await sleep(200);
        const notes = [...document.querySelectorAll('.qn-daily .qn-note')]; out.firstClear = !!notes[0] && notes[0].classList.contains('is-clearable') && notes[0].classList.contains('is-ready');
        out.clearN = document.querySelectorAll('.qn-note.is-clearable').length; const fl = notes.map(x=> x.classList.contains('is-clearable')); out.otherClear = fl.join().includes('false,true'); // all clearable ones come before any other
        return out; }, world);
      const t = w + 'px' + (world ? ' (world open)' : '');
      ok(r.nodes >= 2, /* 2026-12-19 (UIUX1-D2): the fog shows the current stop and the next */  `${t}: nodes drawn (${r.nodes})`); ok(r.bars.includes('topbar-wrap'), `${t}: top bar found (${r.bars})`);
      if(world && !r.trail) ok(r.bars.includes('conquest-maps') || w >= 900, `${t}: the map strip is counted as a bar (${r.bars})`);
      ok(r.trail /* 2026-12-19 (UIUX1-D2): a trail map is taller than the screen and scrolls: it must fit across */ ? (r.cvL >= -1 && r.cvR <= w + 1) : (r.cvBottom <= r.vh && r.cvTop >= 100), `${t}: the canvas sits on screen (${r.cvTop}..${r.cvBottom} of ${r.vh})`); ok(r.edgesOn, `${t}: the < > arrows are on screen`);
      ok(!r.clash.length /* 2026-12-19 (UIUX1-D2): on a trail map only the stops still to fight count; the pill and the dock are bars */, `${t}: no node under a bar: ${r.clash.join('; ')}`);
      ok(!r.adminBar && !r.adminBtn, `${t}: no admin tools for a player`);
      ok(r.adminOpen && r.adminOpaque && r.adminClash === 0, `${t}: the admin row is not faded and covers no node (${r.adminOpen}, ${r.adminOpaque}, ${r.adminClash})`);
      if(world){ ok(r.runs1 === 1 && r.ghost, `${t}: the travel pan ran once on the first arrival (${r.runs1})`); ok(r.skipped, `${t}: a tap skips the pan`); ok(r.runs2 === 1, `${t}: no second pan (${r.runs2})`); }
      ok(r.firstClear && r.clearN >= 1 && !r.otherClear, `${t}: a clearable notice sorts first and carries the class (${r.clearN})`);
      ok(!errs.length, `${t}: no page errors ${errs.join('|')}`); await ctx.close();
    }
  } finally { await b.close(); }
}
browser().then(()=>{ console.log(fail ? `mapui1: ${fail} failed` : `mapui1: ${n} checks passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('  x', e); process.exit(1); });
