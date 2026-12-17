#!/usr/bin/env node
// 2026-12-17 (package MAPUI1): the map sits in its own chunk (no node under a bar, tab row or floating button at 390, 820 and 1366); no admin tools for a player;
// the travel-into pan runs once on the first arrival and a tap skips it; clearable notices sort first and carry the is-clearable class.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
ok(/GHOST_BANNERS = '\.conquest-main > \.conquest-headline'/.test(app), 'the admin bar is not one of the banners that fade');
async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ try{ pw = require('/opt/npm-tools/node_modules/playwright'); }catch(e2){ console.log('  (browser part skipped: no playwright)'); return; } }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const b = await pw.chromium.launch({executablePath: EXE});
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));";
  try{
    for(const [w, h] of [[390, 844], [820, 1180], [1366, 860]]){
      const ctx = await b.newContext({viewport: {width: w, height: h}});
      await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
      const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 90000});
      await pg.waitForFunction("typeof switchTab === 'function'", null, {timeout: 90000}); await pg.waitForTimeout(1500);
      const r = await pg.evaluate(async ()=>{
        const sleep = ms=> new Promise(r=> setTimeout(r, ms)), out = {};
        localStorage.setItem(TUTORIAL2_KEY, '1'); window.isMapUnlocked = ()=> true; const mains = mainConquestMaps();
        switchTab('play'); playSubTab = 'conquest'; conquestSelectedMap = mains[26].id; conquestWorldView = false; renderPlay();
        for(let i = 0; i < 40; i++){ await sleep(250); const cv = document.getElementById('conquestCanvas'); if(cv && !document.querySelector('.map-veil') && !cv.classList.contains('tut-zoom') && getComputedStyle(cv).transform === 'none' || (cv && /matrix\(1, 0, 0, 1, 0, 0\)/.test(getComputedStyle(cv).transform) && !document.querySelector('.map-veil'))) break; }
        await sleep(2500);
        const vis = e=>{ const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 ? r : null; };
        const bars = [...document.querySelectorAll('.topbar-wrap, .play-subtabs-row, .conquest-fs-btn, .conquest-world-btn, .conquest-admin-btn, .world-edge, .world-edge-here')].map(e=> [e.className.toString().split(' ')[0], vis(e)]).filter(x=> x[1]);
        const nodes = [...document.querySelectorAll('#conquestCanvas .map-node')].map(e=> [e.getAttribute('data-lkey') || e.dataset.nodeKey || 'node', vis(e)]).filter(x=> x[1]);
        const hit = (a, c)=> a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top;
        out.nodes = nodes.length; out.bars = bars.map(x=> x[0]); out.clash = [];
        nodes.forEach(([k, a])=> bars.forEach(([bn, c])=>{ if(hit(a, c)) out.clash.push(k + ' under ' + bn); }));
        out.adminBar = !!document.querySelector('.map-layout-bar'); out.adminBtn = !!document.querySelector('.conquest-admin-btn');
        // the travel-into pan: first arrival by the clearing win, once, skippable
        localStorage.setItem('bramblewood_maps_opened', JSON.stringify(mains.slice(0, 27).map(m=> m.id)));
        conquestSelectedMap = mains[26].id; conquestAutoAdvanceTo = mains[27].id; const runs0 = mapTravelRuns; renderPlay(); await sleep(300);
        out.runs1 = mapTravelRuns - runs0; const g = document.querySelector('.map-travel-ghost'); out.ghost = !!g;
        if(g){ g.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true})); await sleep(300); out.skipped = !document.querySelector('.map-travel-ghost'); }
        conquestSelectedMap = mains[26].id; conquestAutoAdvanceTo = mains[27].id; renderPlay(); await sleep(300); out.runs2 = mapTravelRuns - runs0; // the map is seen now: no second pan
        // clearable notices
        const q = loadQuestState(); const last = q.dailyList.slice().sort((a, b)=> a.slot - b.slot).pop(); q.daily = q.daily || {}; q.daily[last.counter] = (last.base || 0) + last.goal; saveQuestState(q);
        openQuestsModal(); await sleep(200);
        const notes = [...document.querySelectorAll('.qn-daily .qn-note')]; out.firstClear = !!notes[0] && notes[0].classList.contains('is-clearable') && notes[0].classList.contains('is-ready');
        out.clearN = document.querySelectorAll('.qn-note.is-clearable').length; const fl = notes.map(x=> x.classList.contains('is-clearable')); out.otherClear = fl.join().includes('false,true'); // all clearable ones come before any other
        return out; });
      const t = w + 'px';
      ok(r.nodes >= 3, `${t}: nodes drawn (${r.nodes})`); ok(r.bars.includes('topbar-wrap'), `${t}: top bar found (${r.bars})`);
      ok(!r.clash.length, `${t}: no node under a bar: ${r.clash.join('; ')}`);
      ok(!r.adminBar && !r.adminBtn, `${t}: no admin tools for a player`);
      ok(r.runs1 === 1 && r.ghost, `${t}: the travel pan ran once on the first arrival (${r.runs1})`); ok(r.skipped, `${t}: a tap skips the pan`); ok(r.runs2 === 1, `${t}: no second pan (${r.runs2})`);
      ok(r.firstClear && r.clearN >= 1 && !r.otherClear, `${t}: a clearable notice sorts first and carries the class (${r.clearN})`);
      ok(!errs.length, `${t}: no page errors ${errs.join('|')}`); await ctx.close();
    }
  } finally { await b.close(); }
}
browser().then(()=>{ console.log(fail ? `mapui1: ${fail} failed` : `mapui1: ${n} checks passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('  x', e); process.exit(1); });
