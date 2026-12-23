#!/usr/bin/env node
// 2026-12-18 (package UIUX1-D): the Conquest map: a leader portrait on every stop that has one, ticks on cleared stops; the node sheet (Fight in the bottom 25% at 390; Esc / scrim / Back close it; it never survives a reload);
// the boss: locked at the top in mist, unlocked and centred after the scroll; the reveal runs once and is a fade under reduced motion; 3 texts in 12 packs.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));";
(async()=>{
  const tx = fs.readFileSync(path.join(ROOT, 'bramblewood-texts.js'), 'utf8');
  for(const k of ['locked', 'ready']){ /* 2026-12-24 (NAV6): the scroll hint and its key are gone */ ok(tx.includes(`"ui.uiux1d-${k}"`), 'key ' + k);
    const en = new RegExp(`"ui\\.uiux1d-${k}": "([^"]+)"`).exec(tx)[1];
    const bad = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].filter(c=> !JSON.parse(fs.readFileSync(path.join(ROOT, 'lang/' + c + '.json'), 'utf8'))[en]);
    ok(!bad.length, k + ' translated ' + bad); }
  const b = await pw().chromium.launch({executablePath: EXE});
  for(const [w, h, calm] of [[390, 844, false], [1366, 860, true]]){
    const ctx = await b.newContext({viewport: {width: w, height: h}, reducedMotion: calm ? 'reduce' : 'no-preference'}); await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
    const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 90000});
    await pg.waitForFunction("typeof switchTab === 'function' && typeof openMapSheet === 'function'", null, {timeout: 90000}); await pg.waitForTimeout(1500);
    const go = async(clearMap)=> pg.evaluate(async (clearMap)=>{
      const sleep = ms=> new Promise(r=> setTimeout(r, ms)); localStorage.setItem(TUTORIAL2_KEY, '1'); window.isMapUnlocked = ()=> true; window.releaseHeldPacks = ()=>{}; window.mapTrailOn = ()=> false; /* 2026-12-19 (UIUX1-D2): a trail map docks its sheet (tests/uiux1d2); this file keeps the modal sheet of the other maps */ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};
      const m = mainConquestMaps().find(x=> mapBossNode(x) && x.id === 'mc'), p = loadConquestProgress(), boss = mapBossNode(m); p.completed = p.completed.filter(id=> !id.startsWith(m.id + ':'));
      m.nodes.forEach(nd=>{ if(nd === boss) return; if(clearMap || nd === m.nodes[0]) p.completed.push(conquestNodeId(m.id, nd.key)); }); saveConquestProgress(p);
      try{ sessionStorage.setItem('bw_fxg_map_titles', JSON.stringify([m.id])); }catch(e){}
      switchTab('play'); playSubTab = 'conquest'; conquestSelectedMap = m.id; conquestWorldView = false; renderPlay(); await sleep(3500); return m.id; }, clearMap);
    // locked boss
    await go(false);
    const L = await pg.evaluate(()=>{ const bs = document.getElementById('mapBoss'), mn = document.getElementById('conquestMain'); const r = bs && bs.getBoundingClientRect(), mr = mn.getBoundingClientRect();
      return {locked: !!bs && bs.classList.contains('is-locked'), top: r && r.top - document.getElementById('conquestCanvas').getBoundingClientRect().top, faces: document.querySelectorAll('#conquestCanvas .map-node-face').length, withLeader: [...document.querySelectorAll('#conquestCanvas .map-node[data-lkey]')].filter(e=> !e.classList.contains('map-node-hidden') && !e.classList.contains('kind-tutorial')).length, ticks: document.querySelectorAll('#conquestCanvas .map-node-tick').length}; });
    ok(L.locked, `${w}: the boss is locked while the stops before it are open`); ok(L.top != null && L.top < 0, `${w}: a locked boss sits at the top (${L.top} above the trail)`);
    ok(L.faces > 0, `${w}: stops carry a leader portrait (${L.faces} of ${L.withLeader})`); ok(L.ticks >= 1, `${w}: a cleared stop has a tick`);
    // the sheet
    const opened = await pg.evaluate(async ()=>{ const el = [...document.querySelectorAll('#conquestCanvas button.map-node[data-nodekey]:not(.done)')][0]; if(!el) return null; el.click(); await new Promise(r=> setTimeout(r, 600));
      const f = document.getElementById('mapSheetFight'), r = f && f.getBoundingClientRect(); return {sheet: !!document.querySelector('.bw-sheet'), panelHidden: document.getElementById('conquestNodePanel').hidden, fightY: r && (r.top + r.height / 2) / innerHeight, faces: document.querySelectorAll('.bw-sheet .hv2-card, .bw-sheet .hv2-back').length}; });
    ok(opened && opened.sheet && opened.panelHidden, `${w}: a stop opens the sheet, not the panel`); if(w === 390) ok(opened && opened.fightY > 0.75, `${w}: the sheet's Fight is in the bottom 25% (${opened && opened.fightY})`);
    ok(opened && opened.faces >= 1, `${w}: enemy faces show`);
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(300); ok(!(await pg.evaluate(()=> !!document.querySelector('.bw-sheet'))), `${w}: Esc closes the sheet`);
    const reopen = ()=> pg.evaluate(async ()=>{ document.querySelector('#conquestCanvas button.map-node[data-nodekey]:not(.done)').click(); await new Promise(r=> setTimeout(r, 400)); return !!document.querySelector('.bw-sheet'); });
    ok(await reopen(), `${w}: it opens again`); await pg.mouse.click(w / 2, 20); await pg.waitForTimeout(300); ok(!(await pg.evaluate(()=> !!document.querySelector('.bw-sheet'))), `${w}: the scrim closes it`);
    ok(await reopen(), `${w}: and again`); await pg.goBack().catch(()=>{}); await pg.waitForTimeout(400); ok(!(await pg.evaluate(()=> !!document.querySelector('.bw-sheet'))), `${w}: Back closes it`);
    // unlocked boss: centred over the trail (2026-12-24, NAV6: no scroll), the reveal runs once
    await go(true); await pg.waitForFunction('mapBossRevealRuns >= 1', null, {timeout: 40000}).catch(async()=>{ console.log('  busy:', await pg.evaluate(()=> JSON.stringify({s1l: s1lBusy(), story: storyWindowUp(), title: mapTitleHold(), pl2: !!window.__pl2MapReturnBusy, dlg: dialoguesPending.size, lvl: !!document.querySelector('.fxf-lvlh, .fxf-lvl')}))); }); await pg.waitForTimeout(1500);
    const U = await pg.evaluate(()=>{ const bs = document.getElementById('mapBoss'), r = bs.getBoundingClientRect(), cv = document.getElementById('conquestCanvas').getBoundingClientRect();
      return {ready: bs.classList.contains('is-ready'), dx: Math.abs((r.left + r.width / 2) - (cv.left + cv.width / 2)), over: r.bottom <= cv.top + 2 && r.top >= 0, cls: bs.className, runs: mapBossRevealRuns, name: !!bs.querySelector('.mb-name'), ticks: document.querySelectorAll('#conquestCanvas .map-node-tick').length}; });
    ok(U.ready && U.name, `${w}: the boss is lit with his name once the stops are cleared`); ok(U.dx <= 4 && U.over, `${w}: the boss is centred above the trail (off by ${U.dx})`);
    ok(U.runs === 1, `${w}: the reveal ran once (${U.runs})`); ok(U.cls.includes(calm ? 'reveal-fade' : 'reveal-mist'), `${w}: ${calm ? 'a fade under reduced motion' : 'the mist lifts'} (${U.cls})`);
    await go(true); ok((await pg.evaluate(()=> mapBossRevealRuns)) === 1, `${w}: a second visit does not replay it`);
    ok(U.ticks >= 1, `${w}: cleared stops carry ticks`);
    // never sticks after a reload
    await pg.evaluate(async ()=>{ document.querySelector('#conquestCanvas button.map-node[data-nodekey]').click(); await new Promise(r=> setTimeout(r, 400)); });
    await pg.reload(); await pg.waitForFunction("typeof switchTab === 'function'", null, {timeout: 90000}); await pg.waitForTimeout(1500);
    ok(!(await pg.evaluate(()=> !!document.querySelector('.bw-sheet, .bw-sheet-ov'))), `${w}: no sheet after a reload`);
    // a restored selection (after a reload or a loss): one tap opens the sheet, never starts a fight
    const R = await pg.evaluate(async ()=>{ const sleep = ms=> new Promise(r=> setTimeout(r, ms)); localStorage.setItem(TUTORIAL2_KEY, '1'); /* 2026-12-23 (TESTFIX1223): headless file:// sometimes drops storage on reload, and the road then starts in the Tutorial map */ window.isMapUnlocked = ()=> true; window.mapTrailOn = ()=> false; const m = mainConquestMaps().find(x=> x.id === 'mc'); conquestSelectedMap = m.id; conquestWorldView = false; switchTab('play'); playSubTab = 'conquest'; renderPlay(); await sleep(1500);
      const el = document.querySelector('#conquestCanvas button.map-node[data-nodekey]:not(.done)'); if(!el) return null; conquestSelectedNodeKey = el.getAttribute('data-nodekey'); renderConquestSubTab(document.getElementById('conquestMain') ? document.getElementById('conquestMain').parentElement : null); await sleep(300);
      document.querySelectorAll('.cq-pill-row').forEach(e=> e.remove()); /* 2026-12-19 (UIUX1-D2): this file tests the modal sheet of authored layouts; the pill is tests/uiux1d2's */ document.querySelector('#conquestCanvas button.map-node[data-nodekey="' + conquestSelectedNodeKey + '"]').click(); await sleep(600); return {sheet: !!document.querySelector('.bw-sheet'), match: !!(typeof matchState !== 'undefined' && matchState)}; });
    ok(R && R.sheet && !R.match, `${w}: a restored selection: one tap opens the sheet and starts no fight (${JSON.stringify(R)})`);
    ok(!errs.length, `${w}: no page errors ${errs.slice(0, 2)}`); await ctx.close(); }
  await b.close(); console.log(`uiux1d: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
