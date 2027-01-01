#!/usr/bin/env node
// 2026-12-24 (package NAV6, owner 02:25): the main menu's fights show the match; no page labels; boxes are the buttons; the map's toggle, note and trail.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css'};
// 2026-12-31 (VILLAGE2): the menu this test reads is Settings > Main menu > List now; the village has tests/village2-2026-12-31.js
const SKIP = "localStorage.setItem('bramblewood_main_menu','list'); localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html';
    fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  async function open(w, h){
    const ctx = await b.newContext({viewport: {width: w, height: h}, reducedMotion: 'reduce'}), pg = await ctx.newPage(); pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof nav3Sync === 'function' && typeof switchTab === 'function', null, {timeout: 120000});
    await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; window.deckSizeOkOrWarn = ()=> true; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); });
    const go = async (js, ms)=>{ await pg.evaluate(js); await pg.waitForTimeout(ms || 900); };
    return {ctx, pg, go};
  }
  const shows = pg=> pg.evaluate(()=>{ const v = document.getElementById('view-play'), m = document.querySelector('#view-play .battlefield');
    return {match: !!matchState, tab: currentTab, home: document.getElementById('view-home').hidden, field: !!(m && !v.hidden && m.getBoundingClientRect().height > 100)}; });
  const seen = r=> r.match && r.tab === 'play' && r.home && r.field;
  try{
    for(const [w, h] of [[390, 844], [1366, 860]]){
      const tag = `[${w}] `, {ctx, pg, go} = await open(w, h);
      // ---- 1: every way a fight starts from the main menu shows the match
      // ---- 3: the boxes are the buttons
      await go("switchTab('home')");
      const box = await pg.evaluate(()=> ['#homeExploreBtn', '#homeAscendBtn'].map(q=>{ const e = document.querySelector(q), r = e && e.getBoundingClientRect(); return e && {tag: e.tagName, h: r.height, w: r.width, inner: e.querySelectorAll('button, a, [role=button]').length}; }));
      ok(box.every(x=> x && x.tag === 'BUTTON' && x.h >= 44 && x.w >= 44 && !x.inner), tag + 'Exploration and Ascend are each one button ' + JSON.stringify(box));
      ok(!(await pg.$('#view-home .n5-menu .hv2-fight')), tag + 'no Fight / Play button inside the menu boxes');
      await pg.focus('#homeExploreBtn'); await pg.evaluate(()=> renderHome()); ok(await pg.evaluate(()=> document.activeElement.id) === 'homeExploreBtn', tag + 'a redraw of Home keeps the button you stand on'); // 2027-01-01 (PLATFILES1): on a slow runner the redraw fell between the two, and the key was lost
      await pg.keyboard.press('Enter'); await pg.waitForTimeout(1200);
      ok(await pg.evaluate(()=> currentTab === 'play' && playSubTab === 'conquest' && !matchState), tag + 'Enter on Exploration opens the road');
      await go("switchTab('home')"); await pg.focus('#homeAscendBtn'); await pg.keyboard.press('Space'); await pg.waitForTimeout(1200);
      ok(await pg.evaluate(()=> currentTab === 'play' && playSubTab === 'expedition'), tag + 'Space on Ascend opens the Expedition');
      await go("switchTab('home'); window._x = expeditionOpen; expeditionOpen = ()=> false; renderHome()");
      await pg.evaluate(()=> document.getElementById('homeAscendBtn').click()); await pg.waitForTimeout(100);
      ok(await pg.evaluate(()=> currentTab === 'home' && document.getElementById('homeAscendBtn').classList.contains('deny-shake') && !!document.querySelector('.toast')), tag + 'a locked Ascend shakes and says so');
      await pg.evaluate(()=>{ expeditionOpen = window._x; });
      await go("if(matchState){ endMatch(); } switchTab('home'); startConquestMatch('m1','0-2', {skipEnergyCost: true, noOpener: true})", 1500);
      ok(seen(await shows(pg)), tag + 'startConquestMatch from Home shows the match ' + JSON.stringify(await shows(pg)));
      ok(await pg.evaluate(()=> playSubTab === 'conquest'), tag + 'and Play is on the road');
      // the paused fight's Continue (the box itself once item 3 is in)
      await go("matchState = null; playSubTab = 'arena'; switchTab('home')", 1200);
      ok(await pg.evaluate(()=> /Continue/.test(document.getElementById('homeExploreBtn').textContent)), tag + 'a paused fight is named on Exploration');
      await pg.evaluate(()=> document.getElementById('homeExploreBtn').click()); await pg.waitForTimeout(1500);
      ok(seen(await shows(pg)), tag + 'Continue shows the match ' + JSON.stringify(await shows(pg)));
      // ---- 2: no page chip where the nav names the page; the pills stay clear of the floating controls
      await pg.evaluate(()=>{ if(matchState) endMatch(); });
      const PAGES = {map: "playSubTab='conquest'; switchTab('play')", camp: "homeGo('deck')", shop: "homeGo('shop')", codex: "homeGo('codex')", profile: "switchTab('profile')", arena: "homeGo('play','arena')"};
      for(const [k, js] of Object.entries(PAGES)){
        await go(js, 1200);
        const r = await pg.evaluate(()=>{ const t = document.getElementById('pbTitle'), R = e=> e.getBoundingClientRect(), seenEl = e=> !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
          const pills = [...document.querySelectorAll('.topbar .pb-shortcuts, #view-play .play-subtabs')].filter(seenEl), ctl = [...document.querySelectorAll('#n5Ctrls > *')].filter(seenEl).map(R);
          const hit = []; pills.forEach(p=>{ const a = R(p); ctl.forEach(c=>{ if(a.left < c.right - 1 && a.right > c.left + 1 && a.top < c.bottom - 4 /* the Energy pill has a clear 4 px tap border */ && a.bottom > c.top + 1) hit.push([p.className, a, c].map(x=> x.width !== undefined ? [x.left, x.top, x.right, x.bottom].map(Math.round) : x)); }); });
          return {chip: seenEl(t), hit}; });
        const want = w < 768 && !['map', 'camp', 'shop'].includes(k);
        ok(r.chip === want, tag + k + ': page chip ' + (want ? 'kept (no nav names it)' : 'gone'));
        ok(!r.hit.length, tag + k + ': the pills stay clear of the floating controls ' + JSON.stringify(r.hit[0]));
      }
      await pg.evaluate(()=>{ if(matchState) endMatch(); adminModeEnabled = false; devModeEnabled = false; localStorage.removeItem('bramblewood_arena_tutorial_done'); switchTab('home'); });
      await pg.waitForTimeout(900); await pg.evaluate(()=> document.getElementById('homeExploreBtn').click()); await pg.waitForTimeout(1500);
      ok(await pg.evaluate(()=> !document.getElementById('factionScreen').hidden || !!(matchState && matchState.mode === 'tutorial' && !document.getElementById('view-play').hidden)), tag + 'before the tutorial, Exploration starts it');
      await ctx.close();
    }
    // ---- 4, 5, 6: the conquest map
    for(const [w, h] of [[390, 844], [1366, 860]]){
      const tag = `[${w}] `, {ctx, pg, go} = await open(w, h);
      await pg.evaluate(()=>{ adminModeEnabled = false; devModeEnabled = false; localStorage.setItem(TUTORIAL2_KEY, '1'); claimTutorialWin('otters'); window.isMapUnlocked = ()=> true; window.releaseHeldPacks = ()=>{}; window.showMapVeil = ()=>{}; window.maybeOfferDeckSwap = ()=>{}; window.storyGuideArrive = ()=>{};
        localStorage.setItem(MAP_REVEALED_KEY, JSON.stringify(['*'])); window.showMap = async (id, clear)=>{ const m = CONQUEST_MAPS.find(x=> x.id === id), p = loadConquestProgress(), boss = mapBossNode(m); p.completed = p.completed.filter(x=> !x.startsWith(id + ':'));
          m.nodes.filter(n=> n !== boss && !n.secret && !(n.chance > 0) && !n.ambush).slice(0, clear).forEach(n=> p.completed.push(conquestNodeId(id, n.key))); saveConquestProgress(p);
          switchTab('play'); playSubTab = 'conquest'; conquestSelectedMap = id; conquestSelectedNodeKey = null; conquestWorldView = false; renderPlay(); await new Promise(r=> setTimeout(r, 1300)); }; });
      await pg.evaluate(()=> showMap('mtg', 1));
      // MAPBTN1 (2026-12-24): once the world is open, World and Full screen can be tapped (they sat under the Leaves pill and the avatar), in and out of full screen
      await pg.evaluate(()=>{ window._wr = worldRevealed; worldRevealed = ()=> true; setDialogueFlag('world_revealed_toast', true); });
      await pg.evaluate(()=> showMap('mtg', 1)); await pg.evaluate(()=> document.querySelectorAll('.ds2-overlay, .toast, .ach-toast, .fxv-dp').forEach(e=> e.remove()));
      const covered = ()=> pg.evaluate(()=> ['conquestWorldBtn', 'conquestFsBtn', 'cqMapPill'].map(id=>{ document.querySelectorAll('.toast-host, .ach-toast, .fxv-dp').forEach(x=> x.remove()); const e = document.getElementById(id), r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h && e.contains(h) ? '' : id + ' under ' + (h && (h.id || h.className)); }).filter(Boolean));
      let c = await covered(); ok(!c.length, tag + 'World and Full screen can be tapped ' + c.join(', '));
      await pg.click('#conquestFsBtn'); await pg.waitForTimeout(1500);
      c = await covered(); ok(!c.length, tag + 'and in full screen ' + c.join(', '));
      await pg.click('#conquestFsBtn'); await pg.waitForTimeout(900);
      await pg.evaluate(()=>{ worldRevealed = window._wr; });
      await pg.evaluate(()=> showMap('mtg', 1));
      // 4: the pill under the profile icon, the list over it with the current map first
      const at = ()=> pg.evaluate(()=>{ const R = q=>{ const r = document.querySelector(q).getBoundingClientRect(); return {l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height}; }; return {av: R('#nav3Avatar'), pill: R('#cqMapPill'), note: R('#cqMapNote')}; });
      const A = await at();
      ok(A.pill.h >= 40 && (w < 900 ? A.pill.t >= A.av.b - 1 && A.pill.l <= 12 : Math.abs(A.pill.t + A.pill.h / 2 - A.av.t - A.av.h / 2) <= 8 && A.pill.r < A.av.l), tag + 'the map pill is in the top bar (MAPUI1) ' + JSON.stringify([A.av, A.pill]));
      ok(w < 900 ? !A.note.w : A.note.l >= A.pill.r && A.note.r < A.av.l && A.note.b <= 68, tag + 'the description: beside the pill on PC, not on the phone screen ' + JSON.stringify(A.note));
      await pg.click('#cqMapPill'); await pg.waitForTimeout(300);
      const L = await pg.evaluate(()=>{ const m = document.querySelector('.cq-map-menu'), pl = document.getElementById('cqMapPill').getBoundingClientRect(), mr = m.getBoundingClientRect(), rows = [...m.querySelectorAll('.cq-row')];
        const first = rows.find(x=> x.getBoundingClientRect().bottom > mr.top + 4), f = first.getBoundingClientRect();
        return {n: rows.length, first: first.textContent, here: first.classList.contains('is-here'), dx: Math.abs(f.left - pl.left), dy: Math.abs(f.top - pl.top), dw: Math.abs(f.width - pl.width), h: f.height - pl.height, w: mr.width, inView: mr.right <= innerWidth && mr.bottom <= innerHeight}; });
      ok(L.n > 5 && L.here && /Windfall Orchard/.test(L.first), tag + 'the list opens with the current map as its first row ' + JSON.stringify(L));
      ok(L.dx <= 2 && L.dy <= 2 && L.dw <= 2 && Math.abs(L.h) <= 1, tag + 'that row lies exactly where the pill is ' + JSON.stringify(L));
      ok(L.w <= 302 && L.inView, tag + 'a slim list, on screen (' + L.w + ')');
      const k0 = await pg.evaluate(()=> [conquestSelectedMap, [...document.querySelectorAll('.cq-map-menu .cq-row')].indexOf(document.activeElement)]);
      await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('ArrowUp'); await pg.keyboard.press('ArrowUp'); await pg.waitForTimeout(400);
      const k1 = await pg.evaluate(()=> [conquestSelectedMap, [...document.querySelectorAll('.cq-map-menu .cq-row')].indexOf(document.activeElement), document.querySelectorAll('.cq-map-menu .cq-row').length]);
      ok(k1[0] === k0[0] && k1[2] > 1 && k1[1] === (k0[1] - 1 + k1[2]) % k1[2], tag + 'arrows move between the rows, the map stays ' + JSON.stringify([k0, k1]));
      await pg.keyboard.press('Escape'); await pg.waitForTimeout(150);
      ok(await pg.evaluate(()=> !document.querySelector('.cq-map-menu') && document.activeElement.id === 'cqMapPill'), tag + 'Escape closes the list, focus back on the pill');
      await pg.click('#cqMapPill'); await pg.click('.cq-map-menu .cq-row.is-here'); await pg.waitForTimeout(150);
      ok(await pg.evaluate(()=> !document.querySelector('.cq-map-menu')), tag + 'a second tap on the pill row closes it');
      // 5: a tap folds the description; it stays folded on this map and returns on the next
      if(await pg.isVisible('#cqMapNote')){ await pg.click('#cqMapNote'); await pg.waitForTimeout(600);
      ok(!(await pg.$('#cqMapNote')), tag + 'a tap folds the description away');
      await go('renderPlay()'); ok(!(await pg.$('#cqMapNote')), tag + 'and it stays folded on this map'); }
      await pg.click('#cqMapPill'); await pg.waitForTimeout(200); await pg.click('.cq-map-menu .cq-row[data-mapid="mc"]'); await pg.waitForTimeout(1500);
      ok(await pg.evaluate(()=> conquestSelectedMap === 'mc' && !!document.getElementById('cqMapNote')), tag + 'a row opens its map, which shows its own description');
      if(w < 900){ await pg.click('#cqMapPill'); await pg.waitForTimeout(300); ok(await pg.evaluate(()=> (document.querySelector('.cq-map-menu .cq-row-note') || {}).textContent === CONQUEST_MAPS.find(m=> m.id === 'mc').blurb), tag + 'on a phone the description is in the list'); await pg.keyboard.press('Escape'); }
      // a first visit (the description open): the canvas starts under it, not under the pill
      await pg.evaluate(()=>{ localStorage.removeItem(MAP_HEAD_SEEN_KEY); cqNoteFolded = null; }); await go("switchTab('home')"); await go("showMap('mtg', 1)", 2000);
      ok(await pg.evaluate(()=> document.getElementById('conquestCanvas').getBoundingClientRect().top >= document.getElementById(innerWidth < 900 ? 'cqMapPill' : 'cqMapNote').getBoundingClientRect().bottom - 1), tag + 'the trail starts under the top bar');
      // 6: every trail map, all stops on show: one screen, no two stops on each other, the authored links
      const ids = await pg.evaluate(()=> mainConquestMaps().filter(m=> mapTrailOn(m) && m.nodes.length).map(m=> m.id));
      const bad = [], links = [], scroll = [];
      for(const id of ids){
        const r = await pg.evaluate(async (id)=>{ await showMap(id, 99); document.querySelectorAll('.ds2-overlay').forEach(e=> e.remove()); const m = CONQUEST_MAPS.find(x=> x.id === id), main = document.getElementById('conquestMain'), note = document.getElementById('cqMapNote'); if(note){ note.click(); await new Promise(r=> setTimeout(r, 500)); }
          const stops = [...main.querySelectorAll('#conquestCanvas .map-node')].filter(e=> e.getClientRects().length).map(e=> [e.dataset.lkey, e.getBoundingClientRect()]), boss = document.querySelector('#mapBoss .mb-face'), dk = document.getElementById('mapDock'), d = dk && dk.getBoundingClientRect();
          if(boss) stops.push(['boss', boss.getBoundingClientRect()]);
          main.querySelectorAll('.map-subcave, .map-spot:not(.ui6-map-hidden)').forEach(e=>{ if(e.getClientRects().length) stops.push([e.dataset.lkey || e.className.split(' ')[1], e.getBoundingClientRect()]); });
          const over = []; stops.forEach(([k, a], i)=>{ stops.slice(i + 1).forEach(([k2, c])=>{ if(a.left < c.right - 6 && a.right > c.left + 6 && a.top < c.bottom - 6 && a.bottom > c.top + 6) over.push(k + '/' + k2); });
            if(d && a.left < d.right && a.right > d.left && a.bottom > d.top + 4) over.push(k + ' under the sheet'); });
          const shown = new Set([...main.querySelectorAll('.map-trail-svg [data-a]')].map(e=> e.dataset.a + '>' + e.dataset.b)), prog = loadConquestProgress(), want = [];
          m.nodes.forEach((n, i)=>{ if(n.ambush || !isNodeVisible(m, n, i, prog) && n !== mapBossNode(m)) return; (Array.isArray(n.requires) ? n.requires : i > 0 ? [m.nodes[i-1].key] : []).forEach(k=>{ const j = m.nodes.findIndex(x=> x.key === k); if(j >= 0 && !m.nodes[j].ambush && isNodeVisible(m, m.nodes[j], j, prog)) want.push(k + '>' + n.key); }); });
          return {over, missing: want.filter(x=> !shown.has(x)), hint: /Scroll for the trail/.test(main.textContent), scroll: main.scrollHeight - main.clientHeight, side: main.scrollWidth - main.clientWidth, seam: getComputedStyle(document.getElementById('conquestLayout')).backgroundImage.split('url(').length - 1,
            boss: boss ? (()=>{ const f = boss.getBoundingClientRect(), c = document.getElementById('conquestCanvas').getBoundingClientRect(), top = Math.min(...[...main.querySelectorAll('#conquestCanvas .map-node')].filter(e=> e.getClientRects().length).map(e=> e.getBoundingClientRect().top)); return {dx: Math.abs((f.left + f.width / 2) - (c.left + c.width / 2)), above: top >= f.bottom - 6, y: f.top}; })() : null}; }, id);
        if(r.over.length) bad.push(id + ': ' + r.over.join(' '));
        if(r.missing.length) links.push(id + ': ' + r.missing.join(' '));
        if(r.scroll > 2) scroll.push(id + ' ' + r.scroll);
        if(r.hint) bad.push(id + ' still has the scroll hint');
        if(r.seam > 1) bad.push(id + ' stitches ' + r.seam + ' pictures');
        if(r.boss && !(r.boss.dx <= 4 && r.boss.above && r.boss.y < h / 2)) bad.push(id + ' boss ' + JSON.stringify(r.boss));
      }
      // part-way through a map the landmarks show: they stay off the fights once the label fit has run
      const onFight = [];
      for(const id of ['mtg', ...ids.slice(0, 6)]){
        await pg.evaluate((id)=> showMap(id, 1), id); await pg.waitForTimeout(3200);
        const o = await pg.evaluate(()=>{ const box = e=> e.getBoundingClientRect(), stops = [...document.querySelectorAll('#conquestCanvas :is(.map-node, .map-fog-tag)')].filter(e=> e.getClientRects().length).map(box);
          return [...document.querySelectorAll('#conquestCanvas :is(.map-subcave, .map-spot:not(.ui6-map-hidden))')].filter(e=> e.getClientRects().length && stops.some(c=>{ const a = box(e); return a.left < c.right - 6 && a.right > c.left + 6 && a.top < c.bottom - 6 && a.bottom > c.top + 6; })).map(e=> e.dataset.lkey || e.className); });
        if(o.length) onFight.push(id + ': ' + o.join(' '));
      }
      ok(!onFight.length, tag + 'no landmark sits on a fight or the fog note part-way through (' + onFight.join(' | ') + ')');
      // 900 px+: a map that is not a trail (spire, tower, side map) keeps clear of the pill and its description
      if(w >= 900){
        const others = await pg.evaluate(()=> CONQUEST_MAPS.filter(m=> !mapTrailOn(m) && !isDailyDungeonMap(m) && m.nodes.length && m.id !== 'mtut' && m.id !== 'm1').map(m=> m.id)), under = []; let seen = 0;
        for(const id of others.slice(0, 8)){
          await pg.evaluate((id)=>{ cqNoteFolded = null; return showMap(id, 1); }, id); await pg.waitForTimeout(1500);
          const u = await pg.evaluate(()=>{ const n = document.querySelector('.cq-pill-row .cq-note'), c = document.getElementById('conquestCanvas'); if(!n || !n.getClientRects().length || !c || !c.getClientRects().length) return null; return Math.round(n.getBoundingClientRect().bottom - c.getBoundingClientRect().top - document.getElementById('conquestMain').scrollTop); }); // 2026-12-25 (TESTDEBT8): from where the map starts: the note stays in the top bar (CHANGELOG MAPUI1) while the Endless tower opens scrolled to your floor
          if(u !== null){ seen++; if(u > 0) under.push(id + ' ' + u + 'px'); }
        }
        ok(seen >= 2 && !under.length, tag + 'the description is above the map, not over it, on ' + seen + ' other maps (' + under.join(', ') + ')');
      }
      ok(ids.length > 40, tag + 'trail maps checked: ' + ids.length);
      if(w >= 900){ // layout B has no corner controls (#n5Ctrls has no box): the row goes under the top bar, the pill keeps its width
        await pg.evaluate(()=>{ nav3SetLayout('B'); return showMap('mtg', 1); }); await pg.waitForTimeout(1500);
        const B = await pg.evaluate(()=>{ const p = document.getElementById('cqMapPill').getBoundingClientRect(), t = document.querySelector('.topbar-wrap').getBoundingClientRect(); return {w: Math.round(p.width), t: Math.round(p.top), bar: Math.round(t.bottom)}; });
        ok(B.w >= 170 && B.t >= B.bar - 1, tag + 'layout B: the map pill sits under the top bar at full width ' + JSON.stringify(B));
        await pg.evaluate(()=> nav3SetLayout('A'));
      }
      ok(!bad.length, tag + 'stops and boss clear of each other and the sheet, boss centred on top, one ground picture (' + bad.slice(0, 8).join(' | ') + ')');
      ok(!links.length, tag + 'every authored link is drawn (' + links.slice(0, 5).join(' | ') + ')');
      ok(!scroll.length, tag + 'no map scrolls (' + scroll.slice(0, 8).join(', ') + ')');
      await ctx.close();
    }
  } finally { await b.close(); srv.close(); }
  ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | '));
  console.log(`nav6: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
