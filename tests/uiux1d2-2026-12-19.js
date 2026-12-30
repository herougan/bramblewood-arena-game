#!/usr/bin/env node
// 2026-12-19 (package UIUX1-D2): Conquest at 390 / 1366 / 1920: the icon-only rail, the map-name pill (centred) and its list sheet, the world map with no separator and a 2x Map 20 -> 21 gap,
// board 1's trail with the docked sheet (Fight n of m, one card, the trail above it), board 7's fog and tag, a real win (endMatch + Back) lifting the fog one stop, the boss silhouette, 4 texts in 12 packs.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));";
(async()=>{
  const tx = fs.readFileSync(path.join(ROOT, 'bramblewood-texts.js'), 'utf8');
  for(const k of ['maps', 'pick', 'fog', 'fightn']){ ok(tx.includes(`"ui.uiux1d2-${k}"`), 'key ' + k);
    const en = new RegExp(`"ui\\.uiux1d2-${k}": "([^"]+)"`).exec(tx)[1];
    const bad = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].filter(c=> !JSON.parse(fs.readFileSync(path.join(ROOT, 'lang/' + c + '.json'), 'utf8'))[en]);
    ok(!bad.length, k + ' translated ' + bad); }
  const b = await pw().chromium.launch({executablePath: EXE});
  for(const [w, h] of [[390, 844], [1366, 860], [1920, 1000]]){
    const ctx = await b.newContext({viewport: {width: w, height: h}, reducedMotion: 'reduce'}); await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
    const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 90000});
    await pg.waitForFunction("typeof switchTab === 'function' && typeof openMapSheet === 'function'", null, {timeout: 90000}); await pg.waitForTimeout(1500);
    await pg.evaluate("FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); claimTutorialWin('otters'); window.deckSizeOkOrWarn = ()=> true; 1"); // as tests/mk: the headless save's deck is not under test
    const show = async(world, clearN)=> pg.evaluate(async ([world, clearN])=>{
      const sleep = ms=> new Promise(r=> setTimeout(r, ms)); localStorage.setItem(TUTORIAL2_KEY, '1'); window.isMapUnlocked = ()=> true; window.releaseHeldPacks = ()=>{}; window.showCoachTip = ()=>{};
      const m = mainConquestMaps().find(x=> mapBossNode(x) && x.id === 'mc' && x.sequential), p = loadConquestProgress(); p.completed = p.completed.filter(id=> !id.startsWith(m.id + ':'));
      const boss = mapBossNode(m); m.nodes.filter(nd=> nd !== boss).slice(0, clearN).forEach(nd=> p.completed.push(conquestNodeId(m.id, nd.key))); saveConquestProgress(p);
      switchTab('play'); playSubTab = 'conquest'; conquestSelectedMap = m.id; conquestWorldView = !!world; renderPlay(); await sleep(2500); return m.id; }, [world, clearN]);
    await show(false, 1);
    const pc = w >= 900;
    const R = await pg.evaluate(()=>{ const rail = document.getElementById('nav3Tabs'), lab = [...rail.querySelectorAll('.n3l')].filter(e=> e.getClientRects().length).length, ml = document.getElementById('conquestMapList');
      return {railW: rail.getBoundingClientRect().width, lab, listShown: !!ml && ml.getClientRects().length > 0, pill: !!document.getElementById('cqMapPill')}; });
    if(pc){ ok(R.railW === (w >= 1200 ? 224 : 92) && R.lab > 0, `${w}: the rail is the same as on every page (${R.railW}px, ${R.lab} labels)`); // 2026-12-23 (NAV5, owner: the side nav collapsed here)
      ok(!R.listShown, `${w}: no map-list window`); ok(R.pill, `${w}: the map-name pill`); }
    else ok(R.pill, `${w}: the map-name pill`);
    if(pc){ await pg.click('#cqMapPill'); await pg.waitForTimeout(300);
    const S = await pg.evaluate(()=> ({menu: !!document.querySelector('.cq-map-menu'), items: document.querySelectorAll('.cq-map-menu .cq-row').length, world: /World/.test((document.querySelector('.cq-map-menu .cq-row') || {}).textContent)})); // 2026-12-24 (NAV6): the list opens over the pill, not in a sheet
    ok(S.menu && S.items > 2 && S.world, `${w}: the pill opens the map list (${S.items} rows)`); await pg.keyboard.press('Escape'); await pg.waitForTimeout(200); }
    // 2026-12-24 (NAV6): the pill is at the top right, the current stop's sheet is docked at rest and the trail stays above it
    const P = await pg.evaluate(()=>{ const pl = document.getElementById('cqMapPill').getBoundingClientRect(), mn = document.getElementById('conquestMain').getBoundingClientRect(), dk = document.getElementById('mapDock'), dr = dk && dk.getBoundingClientRect(), cur = document.querySelector('#conquestCanvas .map-node:not(.done):not(.map-node-hidden)'), cr = cur && cur.getBoundingClientRect();
      const tb = document.querySelector('#pageBackBar .pb-shortcuts'), t = tb && tb.getBoundingClientRect(); return {pl: {l: pl.left - mn.left, t: pl.top, gap: t ? pl.left - t.right : null, under: t ? pl.top - t.bottom : null}, dock: !!dk, fight: !!document.getElementById('mapDockFight'), clear: !dr || !cr || cr.bottom <= dr.top + 2 || cr.right <= dr.left /* NAV6: beside it on PC */, shown: !!document.querySelector('.cq-trail'), kicker: (document.querySelector('#mapDock .hv2-kicker') || {}).textContent || '', cards: document.querySelectorAll('#mapDock .hv2-card').length, over: (()=>{ const hit = (a, b)=> a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top, bk = (mapBossNode(CONQUEST_MAPS.find(x=> x.id === conquestSelectedMap)) || {}).key, rs = [...document.querySelectorAll('#conquestCanvas .map-node:not(.done)')].filter(e=> e.dataset.lkey !== bk).map(e=> e.getBoundingClientRect()), tg = document.querySelector('.map-fog-tag'), tr = tg && tg.getBoundingClientRect(); return [pl, dr].filter(Boolean).some(b=> rs.some(r=> hit(r, b)) || (tr && hit(tr, b))); })(), ch: document.getElementById('conquestCanvas').offsetHeight}; });
    ok(P.ch >= 180, `${w}: the trail canvas has room (${P.ch})`); // NAV6: it takes what the boss and sheet leave
    ok(P.pl.l <= 24 && P.pl.gap === null && (w < 900 || P.pl.t <= 16) /* 2026-12-30 (NAVMAP2, owner A4): no Road tabs beside it any more */, `${w}: the pill is in the top bar, beside the left nav ${JSON.stringify(P.pl)}`); ok(P.dock && P.fight, `${w}: the current stop's sheet is docked with a Fight button`); ok(P.clear, `${w}: the dock does not cover the current stop`); ok(/^Fight \d+ of \d+/.test(P.kicker) && P.cards === 1, `${w}: the dock says Fight n of m with one enemy card (${P.kicker}, ${P.cards})`); ok(!P.over, `${w}: the pill and the dock cover no shown stop and not the fog tag`);
    // fog
    const F = await pg.evaluate(()=>{ const nodes = [...document.querySelectorAll('#conquestCanvas .map-node[data-nodekey]')], boss = document.getElementById('mapBoss'), fog = document.getElementById('mapFog');
      return {shown: nodes.filter(n=> !n.classList.contains('done')).length, fog: !!fog, tag: fog && fog.textContent, boss: !!boss && boss.classList.contains('is-locked') && !!boss.querySelector('.mb-eyes') && boss.getBoundingClientRect().width > 0}; });
    ok(F.fog && /Clear .+ to reveal more/.test(F.tag || ''), `${w}: the fog tag shows (${F.tag})`); ok(F.shown >= 1 && F.shown <= 4, `${w}: only the current and next stops show (${F.shown})`); ok(F.boss, `${w}: the locked boss shows through`);
    // a win lifts the fog one stop: the next stop shows, the boss silhouette stays
    const before = await pg.evaluate(()=> ({fog: conquestFogSeen[conquestSelectedMap], shown: document.querySelectorAll('#conquestCanvas .map-node[data-nodekey]:not(.done)').length}));
    // a real win: the fight ends (endMatch draws the map), then the win screen's Back draws it again in the same task; the lift must survive both
    const key = await pg.evaluate(()=> [...document.querySelectorAll('#conquestCanvas .map-node[data-lkey]:not(.done):not(.map-node-hidden)')].map(e=> e.getAttribute('data-lkey'))[0]);
    await pg.evaluate(`startConquestMatch(conquestSelectedMap, '${key}', {skipEnergyCost:true, noAmbush:true})`);
    for(let i = 0; i < 30; i++){ if(await pg.evaluate("(()=>{ const v = document.querySelector('.vs-screen'); if(v) v.click(); return !!(matchState && matchState.mode === 'conquest' && document.getElementById('rowMine')); })()")) break; await pg.waitForTimeout(300); }
    await pg.waitForTimeout(1000); await pg.evaluate("window.__w = matchState; matchState.players[2].hq.shield = 0; matchState.players[2].hq.hp = 0; resolveRound(); 1");
    for(let i = 0; i < 80; i++){ if(await pg.evaluate("!!(window.__w.rewardRecorded)")) break; await pg.waitForTimeout(250); }
    for(let i = 0; i < 60; i++){ if(await pg.evaluate("(()=>{ const rr = document.querySelector('.rr-stage'); if(rr){ rr.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true})); return false; } const q = document.getElementById('wlQuitBtn'); return !!(q && !q.disabled); })()")) break; await pg.waitForTimeout(250); }
    await pg.click('#wlQuitBtn'); await pg.waitForTimeout(900);
    const after = await pg.evaluate(()=> ({fog: conquestFogSeen[conquestSelectedMap], lifting: !!document.querySelector('#mapFog.is-lifting') || !document.getElementById('mapFog'), shown: document.querySelectorAll('#conquestCanvas .map-node[data-lkey]:not(.done)').length, cls: document.getElementById('conquestCanvas').className, boss: !!document.querySelector('#mapBoss .mb-eyes') && document.getElementById('mapBoss').getBoundingClientRect().width > 0}));
    ok(after.fog < before.fog, `${w}: a win lifts the fog one stop (${before.fog} -> ${after.fog} fogged)`); ok(after.lifting && /fog-lift/.test(after.cls), `${w}: the lift animates (${after.cls})`); ok(after.shown >= 1, `${w}: the next stop shows after the win (${after.shown} to fight)`); ok(after.boss, `${w}: the boss silhouette still shows`);
    if(pc){ const D = await pg.evaluate(async ()=>{ const m = CONQUEST_MAPS.find(x=> isDailyDungeonMap(x)); if(!m) return null; window.isMapUnlocked = ()=> true; conquestSelectedMap = m.id; conquestWorldView = false; renderPlay(); await new Promise(r=> setTimeout(r, 1500)); return {pill: !!document.getElementById('cqMapPill'), shown: !!document.getElementById('cqMapPill') && document.getElementById('cqMapPill').getClientRects().length > 0}; }); ok(!D || (D.pill && D.shown), `${w}: a daily dungeon keeps the pill (${JSON.stringify(D)})`); }
    // world
    if(pc){ await show(true, 1);
    const W = await pg.evaluate(()=>{ const y = i=> document.querySelector(`.world-stop[data-stop="${i}"]`).getBoundingClientRect().top;
      return {band: document.querySelectorAll('.world-atlas .world-band, [role="separator"]').length, g: y(21) - y(20), n: y(20) - y(19), n2: y(19) - y(18)}; });
    ok(W.band === 0, `${w}: no separator on the world map`); ok(W.g > W.n * 1.8 && W.g < W.n * 2.3, `${w}: Map 20 -> 21 is about twice the gap (${W.g} vs ${W.n})`); }
    ok(!errs.length, `${w}: no page errors ${errs.join('|').slice(0, 200)}`); await ctx.close(); }
  // 2026-12-19 (UIUX1-D3): at rest no stop (the boss too) sits under the pill, the bars or the dock; the XP bar and the pill never overlap
  for(const [w, h] of [[390, 844], [1366, 860], [2560, 1300]]){
    const ctx = await b.newContext({viewport: {width: w, height: h}, reducedMotion: 'reduce'}); await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
    const pg = await ctx.newPage(); await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 90000});
    await pg.waitForFunction("typeof switchTab === 'function' && typeof openMapSheet === 'function'", null, {timeout: 90000}); await pg.waitForTimeout(1500);
    await pg.evaluate("FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); claimTutorialWin('otters'); window.deckSizeOkOrWarn = ()=> true; 1");
    for(const id of ['m1', 'm5', 'm20', 'm36']){
      const R = await pg.evaluate(async (id)=>{ const sleep = ms=> new Promise(r=> setTimeout(r, ms)); localStorage.setItem(TUTORIAL2_KEY, '1'); window.isMapUnlocked = ()=> true; window.releaseHeldPacks = ()=>{}; window.showCoachTip = ()=>{};
        const m = CONQUEST_MAPS.find(x=> x.id === id); if(!m) return null; switchTab('play'); playSubTab = 'conquest'; conquestSelectedMap = id; conquestWorldView = false; renderPlay(); await sleep(3200);
        const hit = (a, c)=> a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top, bars = ['.topbar-wrap', '#cqMapPill', '#mapDock', '#nav3Tabs'].map(q=> document.querySelector(q)).filter(e=> e && e.getClientRects().length).map(e=> [q => q, e.getBoundingClientRect()][1]);
        const bad = [...document.querySelectorAll('#conquestCanvas .map-node:not(.map-node-hidden), #mapBoss')].filter(e=> e.getClientRects().length && e.getBoundingClientRect().width > 0).filter(e=> { const r = e.getBoundingClientRect(); return bars.some(b=> hit(r, b)); }).map(e=> e.dataset.lkey || e.id);
        return {bad, trail: !!document.querySelector('.cq-trail'), boss: !!document.querySelector('#mapBoss')}; }, id);
      ok(!R || R.trail, `${w}: ${id}: the trail shows`); if(R && R.trail) ok(!R.bad.length, `${w}: ${id}: no stop under the pill, bars or dock (${R.bad})`); }
    const X = await pg.evaluate(async ()=>{ const sleep = ms=> new Promise(r=> setTimeout(r, ms)); conquestSelectedMap = 'm5'; renderPlay(); await sleep(1500);
      const pl = document.getElementById('cqMapPill'); if(!pl || !pl.getClientRects().length) return {none: true}; localStorage.setItem('bramblewood_xp', JSON.stringify({xp: 50})); pl1XpPending = {from: -5, at: Date.now()}; window.xpBarReady = ()=> true; window.loadXp = ()=> ({xp: 50}); pl1XpOnMapShow(); const el = document.querySelector('.pl1-xp-float'); if(!el) return {noBar: true};
      const q = el.getBoundingClientRect(), a = {left: q.left, right: q.right, top: el.offsetTop, bottom: el.offsetTop + el.offsetHeight}, c = pl.getBoundingClientRect(); el.remove(); /* layout box: the entry animation shifts the painted one */ return {over: a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top}; });
    ok(X.none || (!X.noBar && !X.over), `${w}: the XP bar and the pill do not overlap ${JSON.stringify(X)}`); await ctx.close(); }
  await b.close(); console.log(fail ? `uiux1d2: ${fail} failed of ${n}` : `uiux1d2: ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
