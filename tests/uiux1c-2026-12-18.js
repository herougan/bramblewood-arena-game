#!/usr/bin/env node
// 2026-12-23 (NAV5): layout A's Home is the main menu: the tray became .n5-dest and Home has no nav bar (B / C keep the v2 board below).
// 2026-12-18 (package UIUX1-C): Home v2: Fight is the one gold control; the ribbon shows the next stop; each chip opens its place; nothing sits under the bar at 390 and 1366; the More sheet lists the 7.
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
(async()=>{
  const tx = fs.readFileSync(path.join(ROOT, 'bramblewood-texts.js'), 'utf8');
  for(const k of ['next', 'places', 'chip-raid', 'chip-egg', 'chip-egg-ready', 'chip-claim']){
    ok(tx.includes(`"ui.uiux1c-${k}"`), 'key ' + k);
    const bad = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].filter(c=> !JSON.parse(fs.readFileSync(path.join(ROOT, 'lang/' + c + '.json'), 'utf8'))[({next: 'Next stop', places: 'Places', 'chip-raid': 'Raid boss health {n}%', 'chip-egg': 'Egg hatches in {t}', 'chip-egg-ready': 'An egg is ready to hatch', 'chip-claim': '{n} ready to claim'})[k]]);
    ok(!bad.length, k + ' translated in all 12 packs ' + bad); }
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(w)=>{ const pg = await b.newPage({viewport: {width: w, height: 844}}); pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForFunction(()=> typeof bwSheet === 'function' && typeof renderHome === 'function', null, {timeout: 120000});
    await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; window.soonCheckMilestones = ()=>{}; window.checkXpMilestones = ()=>{}; try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){}
      localStorage.setItem('bramblewood_nest_v1', JSON.stringify({eggs: [{id: 'e1', kind: 'woodland', laidAt: Date.now(), hatchAt: Date.now() + 7200e3, placed: true}]})); nav3Sync(); switchTab('home'); renderHome(); }); await pg.waitForTimeout(600); return pg; };
  try{
    for(const w of [390, 1366]){
      const pg = await open(w);
      const g = await pg.evaluate(()=>{ const nf = homeNextFight(), v = document.getElementById('view-home'), prim = [...v.querySelectorAll('.btn.primary, button.primary')].filter(e=> e.getClientRects().length);
        const nxt = document.querySelector('.hv2-stop.is-next b'), bar = document.getElementById('nav3Tabs');
        return {prim: prim.map(e=> e.id), next: nxt && nxt.textContent, want: nf && nf.node.name, cards: document.querySelectorAll('.hv2-card').length, nav: !!bar.getClientRects().length, iw: innerWidth, sw: document.documentElement.scrollWidth, tiles: document.querySelectorAll('.home-grid, .home-notes').length}; });
      // 2026-12-24 (NAV6): the boxes are the buttons: no gold button, ribbon or cards; Exploration names the next stop (B / C keep the board, below)
      ok(!g.prim.length && !g.cards, `${w}: no button or enemy card inside the menu (${g.prim})`);
      ok(await pg.evaluate(()=> document.getElementById('homeExploreBtn').textContent.includes(homeNextFight().node.name)), `${w}: Exploration names the next stop`);
      ok(g.tiles === 0, `${w}: the old tiles and notes are gone`);
      ok(g.sw <= g.iw, `${w}: no sideways scroll`);
      ok(!g.nav, `${w}: no nav bar on the main menu`);
      ok(await pg.evaluate(()=> document.querySelectorAll('.n5-go').length === 5 /* 2026-12-25 (BATCHFIX2): UISWARM1-HOME-1, five places (Map, Profile, Settings were duplicates) */ && [...document.querySelectorAll('.n5-go')].every(e=> e.textContent.trim().length > 2)), `${w}: the 5 places, each named`);
      if(w === 390){
        // 2026-12-24 (NAV6): Exploration opens the road at the next stop's map
        await pg.evaluate(()=> document.getElementById('homeExploreBtn').click()); await pg.waitForTimeout(700);
        const at = await pg.evaluate(()=> [currentTab, playSubTab, conquestSelectedMap, homeNextFight().map.id]);
        ok(at[0] === 'play' && at[1] === 'conquest' && (at[2] === at[3] || (at[3] === 'm1' && at[2] === 'mtut') /* before Tutorial II the Outskirts is the Tutorial map */), 'Exploration opens the next stop\'s map ' + at);
        await pg.evaluate(()=>{ switchTab('home'); renderHome(); }); await pg.waitForTimeout(300);
        // each chip opens its place
        ok(await pg.evaluate(()=> !!document.getElementById('homeChipEgg') && !!document.getElementById('homeChipRaid')), 'chips: raid and egg show');
        await pg.evaluate(()=>{ document.getElementById('homeChipRaid').click(); }); await pg.waitForTimeout(400);
        ok(await pg.evaluate(()=> currentTab === 'play' && playSubTab === 'raid'), 'the raid chip opens the raid');
        await pg.evaluate(()=>{ switchTab('home'); renderHome(); }); await pg.waitForTimeout(300);
        await pg.evaluate(()=>{ document.getElementById('homeChipEgg').click(); }); await pg.waitForTimeout(400);
        ok(await pg.evaluate(()=> currentTab === 'nest'), 'the egg chip opens the Nest');
        await pg.evaluate(()=>{ window.homeReadyCount = ()=>({q: 1, a: 0}); switchTab('home'); renderHome(); }); await pg.waitForTimeout(300);
        ok(await pg.evaluate(()=> !!document.getElementById('homeChipClaim') && document.getElementById('homeChipClaim').getAttribute('aria-label') === TX('ui.uiux1c-chip-claim', {n: 1})), 'the claim chip is labelled');
        await pg.evaluate(()=>{ document.getElementById('homeChipClaim').click(); }); await pg.waitForTimeout(500);
        ok(await pg.evaluate(()=> { const o = document.getElementById('authGateOverlay'); return !!o && !o.hidden && !!o.querySelector('.quests-modal'); }), 'the claim chip opens the Notices');
        // the More sheet lists the 7 (and Notices that can be cleared are green)
        await pg.evaluate(()=>{ document.getElementById('authGateOverlay').hidden = true; switchTab('home'); renderHome(); nav3MoreSheet(); }); await pg.waitForTimeout(400);
        const ks = await pg.evaluate(()=> [...document.querySelectorAll('.bw-sheet [data-n3p]')].map(e=> e.dataset.n3p));
        for(const k of ['exp', 'quests', 'achv', 'tavern', 'comm', 'trek', 'market']) ok(ks.includes(k), 'More lists ' + k);
        ok(await pg.evaluate(()=> !!document.querySelector('.bw-sheet [data-n3p="quests"].is-clearable')), 'a Notice that can be cleared is green in More');
        await pg.evaluate(()=> document.querySelector('.bw-sheet [data-n3p="market"]').click()); await pg.waitForTimeout(500);
        ok(await pg.evaluate(()=> currentTab === 'market' && !document.querySelector('.bw-sheet-ov')), 'a More row opens its page and closes the sheet');
      } else {
        await pg.evaluate(()=>{ document.getElementById('homeMoreBtn').click(); }); await pg.waitForTimeout(400);
        ok(await pg.evaluate(()=> !!document.querySelector('.bw-sheet [data-n3p="achv"]')), 'PC: the tray\'s ... opens More with the list');
      }
      await pg.close();
    }
    // a fresh profile with the tutorial not done keeps the lock line
    { const pg = await b.newPage({viewport: {width: 390, height: 844}}); pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript("sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low');"); await pg.goto(`http://127.0.0.1:${port}/`);
      await pg.waitForFunction(()=> typeof renderHome === 'function', null, {timeout: 120000}); await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; switchTab('home'); renderHome(); });
      ok(await pg.evaluate(()=> !!document.querySelector('.home-tutorial-lock') && !document.querySelector('.hv2-cards')), 'tutorial not done: the lock line shows and the board does not'); await pg.close(); }
    // a late-road save (Map 23 cleared through its 4th fight): the next stop is the road's next main fight, not a side map or a dungeon
    { const pg = await open(390);
      const r = await pg.evaluate(()=>{ const main = mainConquestMaps(), m23 = main[23], done = [];
        main.slice(0, 23).forEach(m=> m.nodes.forEach(n=> done.push(conquestNodeId(m.id, n.key)))); m23.nodes.filter(n=> n.kind !== 'tutorial').slice(0, 4).forEach(n=> done.push(conquestNodeId(m23.id, n.key)));
        const p = loadConquestProgress(); p.completed = [...new Set((p.completed || []).concat(done))]; saveConquestProgress(p); renderHome();
        const nf = homeNextFight(), want = m23.nodes.filter(n=> n.kind !== 'tutorial')[4]; return {map: nf && nf.map.id, want: m23.id, main: !!nf && main.includes(nf.map), node: nf && nf.node.key, wantNode: want && want.key, lit: document.getElementById('homeExploreBtn').textContent, name: want && want.name}; });
      ok(r.map === r.want && r.main && r.node === r.wantNode, 'late road: the next stop is Map 23\'s 5th fight, a main-road map ' + JSON.stringify(r));
      ok(r.lit.includes(r.name), 'late road: Exploration names it (' + r.lit + ')');
      await pg.close(); }
    // hidden enemy cards: three face-down backs, never a padlock while Fight is open
    { const pg = await open(390); const r = await pg.evaluate(()=>{ window.conquestDeckRevealed = ()=> false; nav3SetLayout('C'); renderHome(); /* NAV6: the board is B / C's */ return {backs: document.querySelectorAll('.hv2-back').length, lock: /🔒/.test(document.querySelector('.hv2-sheet').textContent), fight: !!document.getElementById('homeFightBtn')}; });
      ok(r.backs === 3 && !r.lock && r.fight, 'hidden enemies: three card backs, no padlock, Fight shown ' + JSON.stringify(r)); await pg.close(); }
    // layouts B and C on a phone: the tray's ... is the way into More; a paused fight keeps a plain Continue, no sheet over it
    for(const lay of ['B', 'C']){ const pg = await open(390);
      await pg.evaluate(l=>{ nav3SetLayout(l); switchTab('home'); renderHome(); }, lay); await pg.waitForTimeout(300);
      ok(await pg.evaluate(()=> { const m = document.getElementById('homeMoreBtn'); return !!m && m.getClientRects().length > 0; }), 'layout ' + lay + ': the tray shows the ... place on a phone');
      await pg.evaluate(()=> document.getElementById('homeMoreBtn').click()); await pg.waitForTimeout(400);
      ok(await pg.evaluate(()=> !!document.querySelector('.bw-sheet [data-n3p="achv"]')), 'layout ' + lay + ': ... opens More with the list');
      await pg.evaluate(()=>{ bwSheetClose(); window.loadResumeSnapshot = ()=> ({mode: 'conquest', round: 3, conquestNode: {name: 'Test fight'}}); renderHome(); });
      ok(await pg.evaluate(()=> !!document.getElementById('homeRejoinBtn') && !document.getElementById('homeFightBtn') && !document.querySelector('.hv2-cards')), 'layout ' + lay + ': a paused fight draws a plain Continue and no sheet');
      await pg.close(); }
    ok(!errs.length, 'no page errors ' + errs.slice(0, 2));
  } finally{ await b.close(); srv.close(); }
  console.log(`uiux1c: ${n - fail}/${n} ok`); process.exit(fail ? 1 : 0);
})();
