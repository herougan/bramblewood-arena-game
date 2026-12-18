#!/usr/bin/env node
// 2026-12-19 (package UIUX1-D2): Conquest: icon-only rail, map-name pill + list sheet, world map without separator (2x gap), fog of war on a map.
// the fog tag, the boss shows through.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));";
(async()=>{
  const tx = fs.readFileSync(path.join(ROOT, 'bramblewood-texts.js'), 'utf8');
  for(const k of ['maps', 'pick', 'fog']){ ok(tx.includes(`"ui.uiux1d2-${k}"`), 'key ' + k);
    const en = new RegExp(`"ui\\.uiux1d2-${k}": "([^"]+)"`).exec(tx)[1];
    const bad = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].filter(c=> !JSON.parse(fs.readFileSync(path.join(ROOT, 'lang/' + c + '.json'), 'utf8'))[en]);
    ok(!bad.length, k + ' translated ' + bad); }
  const b = await pw().chromium.launch({executablePath: EXE});
  for(const [w, h] of [[390, 844], [1366, 860], [1920, 1000]]){
    const ctx = await b.newContext({viewport: {width: w, height: h}, reducedMotion: 'reduce'}); await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
    const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 90000});
    await pg.waitForFunction("typeof switchTab === 'function' && typeof openMapSheet === 'function'", null, {timeout: 90000}); await pg.waitForTimeout(1500);
    const show = async(world, clearN)=> pg.evaluate(async ([world, clearN])=>{
      const sleep = ms=> new Promise(r=> setTimeout(r, ms)); localStorage.setItem(TUTORIAL2_KEY, '1'); window.isMapUnlocked = ()=> true; window.releaseHeldPacks = ()=>{}; window.showCoachTip = ()=>{};
      const m = mainConquestMaps().find(x=> mapBossNode(x) && x.id === 'mc' && x.sequential), p = loadConquestProgress(); p.completed = p.completed.filter(id=> !id.startsWith(m.id + ':'));
      const boss = mapBossNode(m); m.nodes.filter(nd=> nd !== boss).slice(0, clearN).forEach(nd=> p.completed.push(conquestNodeId(m.id, nd.key))); saveConquestProgress(p);
      switchTab('play'); playSubTab = 'conquest'; conquestSelectedMap = m.id; conquestWorldView = !!world; renderPlay(); await sleep(2500); return m.id; }, [world, clearN]);
    await show(false, 1);
    const pc = w >= 900;
    const R = await pg.evaluate(()=>{ const rail = document.getElementById('nav3Tabs'), lab = [...rail.querySelectorAll('.n3l')].filter(e=> e.getClientRects().length).length, ml = document.getElementById('conquestMapList');
      return {railW: rail.getBoundingClientRect().width, lab, listShown: !!ml && ml.getClientRects().length > 0, pill: !!document.getElementById('cqMapPill')}; });
    if(pc){ ok(R.railW <= 80 && R.lab === 0, `${w}: the rail is icons only (${R.railW}px, ${R.lab} labels)`); ok(!R.listShown, `${w}: no map-list window`); ok(R.pill, `${w}: the map-name pill`); }
    else ok(R.pill, `${w}: the map-name pill`);
    if(pc){ await pg.click('#cqMapPill'); await pg.waitForTimeout(300);
    const S = await pg.evaluate(()=> ({sheet: !!document.querySelector('.bw-sheet'), items: document.querySelectorAll('.bw-sheet .conquest-map-item').length, world: !!document.querySelector('.bw-sheet .world-chip')}));
    ok(S.sheet && S.items > 2 && S.world, `${w}: the pill opens the list sheet (${S.items} rows)`); await pg.keyboard.press('Escape'); await pg.waitForTimeout(200); }
    // the pill is centred in the pane (board 1), the current stop's sheet is docked at rest and the trail stays above it
    const P = await pg.evaluate(()=>{ const pl = document.getElementById('cqMapPill').getBoundingClientRect(), mn = document.getElementById('conquestMain').getBoundingClientRect(), dk = document.getElementById('mapDock'), dr = dk && dk.getBoundingClientRect(), cur = document.querySelector('#conquestCanvas .map-node:not(.done):not(.map-node-hidden)'), cr = cur && cur.getBoundingClientRect();
      return {off: Math.abs((pl.left + pl.width / 2) - (mn.left + mn.width / 2)), dock: !!dk, fight: !!document.getElementById('mapDockFight'), clear: !dr || !cr || cr.bottom <= dr.top + 2, shown: !!document.querySelector('.cq-trail'), ch: document.getElementById('conquestCanvas').offsetHeight, sh: parseInt(getComputedStyle(document.getElementById('conquestCanvas')).getPropertyValue('--trail-h'))}; });
    ok(Math.abs(P.ch - +P.sh) < 4, `${w}: the trail canvas keeps its height (${P.ch} vs ${P.sh})`);
    ok(P.off < 6, `${w}: the pill is centred (off ${P.off})`); ok(P.dock && P.fight, `${w}: the current stop's sheet is docked with a Fight button`); ok(P.clear, `${w}: the dock does not cover the current stop`);
    // fog
    const F = await pg.evaluate(()=>{ const nodes = [...document.querySelectorAll('#conquestCanvas .map-node[data-nodekey]')], boss = document.getElementById('mapBoss'), fog = document.getElementById('mapFog');
      return {shown: nodes.filter(n=> !n.classList.contains('done')).length, fog: !!fog, tag: fog && fog.textContent, boss: !!boss && boss.classList.contains('is-locked') && !!boss.querySelector('.mb-eyes') && boss.getBoundingClientRect().width > 0}; });
    ok(F.fog && /Clear .+ to reveal more/.test(F.tag || ''), `${w}: the fog tag shows (${F.tag})`); ok(F.shown >= 1 && F.shown <= 4, `${w}: only the current and next stops show (${F.shown})`); ok(F.boss, `${w}: the locked boss shows through`);
    await show(false, 2); const F2 = await pg.evaluate(()=> ({shown: document.querySelectorAll('#conquestCanvas .map-node[data-nodekey]:not(.done)').length, fogged: conquestFogSeen[conquestSelectedMap]}));
    ok(F2.fogged < 99, `${w}: more cleared, fog count ${F2.fogged}`); 
    // a win lifts the fog one stop: the next stop shows, the boss silhouette stays
    const before = await pg.evaluate(()=> ({fog: conquestFogSeen[conquestSelectedMap], shown: document.querySelectorAll('#conquestCanvas .map-node[data-nodekey]:not(.done)').length}));
    await pg.evaluate(async ()=>{ const m = CONQUEST_MAPS.find(x=> x.id === conquestSelectedMap), p = loadConquestProgress(), cur = [...document.querySelectorAll('#conquestCanvas .map-node[data-lkey]:not(.done):not(.map-node-hidden)')].map(e=> e.getAttribute('data-lkey'))[0];
      p.completed.push(conquestNodeId(m.id, cur)); saveConquestProgress(p); renderPlay(); await new Promise(r=> setTimeout(r, 1200)); });
    const after = await pg.evaluate(()=> ({fog: conquestFogSeen[conquestSelectedMap], lifting: !!document.querySelector('#mapFog.is-lifting') || !document.getElementById('mapFog'), cls: document.getElementById('conquestCanvas').className, boss: !!document.querySelector('#mapBoss .mb-eyes') && document.getElementById('mapBoss').getBoundingClientRect().width > 0}));
    ok(after.fog < before.fog, `${w}: a win lifts the fog one stop (${before.fog} -> ${after.fog} fogged)`); ok(after.lifting && /fog-lift/.test(after.cls), `${w}: the lift animates (${after.cls})`); ok(after.boss, `${w}: the boss silhouette still shows`);
    // world
    if(pc){ await show(true, 1);
    const W = await pg.evaluate(()=>{ const y = i=> document.querySelector(`.world-stop[data-stop="${i}"]`).getBoundingClientRect().top;
      return {band: document.querySelectorAll('.world-atlas .world-band, [role="separator"]').length, g: y(21) - y(20), n: y(20) - y(19), n2: y(19) - y(18)}; });
    ok(W.band === 0, `${w}: no separator on the world map`); ok(W.g > W.n * 1.8 && W.g < W.n * 2.3, `${w}: Map 20 -> 21 is about twice the gap (${W.g} vs ${W.n})`); }
    ok(!errs.length, `${w}: no page errors ${errs.join('|').slice(0, 200)}`); await ctx.close(); }
  await b.close(); console.log(fail ? `uiux1d2: ${fail} failed of ${n}` : `uiux1d2: ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
