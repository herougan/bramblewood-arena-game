#!/usr/bin/env node
// 2026-12-30 (package NAVMAP2, owner messages A3-A5 and 28, docs/owner/messages-2026-12-27-to-30.md): the win that opens a map leads back to it with "Next"; the next map's lock opens before
// every reward; a tap travels there and the ribbon says what was really paid; no arrows before Map 21, every open map in the list with its number; road and Trek share one stage; resources only where needed.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
{ const src = /function mapGatePos\([^]*?\n\}/.exec(app), at = src && vm.runInNewContext(src[0] + '; mapGatePos')([{x: 20, y: 50}, {x: 50, y: 50}, {x: 80, y: 50}], {x: 80, y: 50});
  ok(at && Math.min(...[20, 50, 80].map(x=> Math.hypot(at.x - x, (at.y - 50) * .8))) >= 18 && Math.hypot(at.x - 80, at.y - 50) < 40, 'the next map stands near the fight that opens it, on no stop ' + JSON.stringify(at)); }
ok(!/data-pbsc|key: 'road'/.test(/const NAV4_T2 = \{[^]*?\n\};/.exec(app)[0]), 'no Road / Expedition / Trek row');

const SEED = (k)=>{ // Maps 0..k-1 cleared and seen, Map k all but the fight that opens the next one; the packs those clears owe stay away
  const mains = mainConquestMaps(), p = loadConquestProgress(), done = (m, x)=>{ const id = conquestNodeId(m.id, x.key); if(!p.completed.includes(id)) p.completed.push(id); };
  mains.slice(0, k).forEach(m=> m.nodes.forEach(x=> done(m, x))); const m = mains[k], e = mapEnderNodeOf(m.id); m.nodes.forEach(x=>{ if(x !== e) done(m, x); }); saveConquestProgress(p);
  FEATURE_SPOTS.forEach(sp=>{ try{ unlockFeature(sp.key); }catch(err){} }); const ids = JSON.stringify(mains.slice(0, k + 1).map(x=> x.id));
  localStorage.setItem(MAP_REVEALED_KEY, '["*"]'); localStorage.setItem('bramblewood_maps_opened', ids); sessionStorage.setItem('bw_fxg_map_titles', ids); mapVeilShownThisSession = true; mapResumeTried = true;
  setDialogueFlag('world_revealed_toast', true); setDialogueFlag('s2:on', true); for(let i = 0; i < k; i++) setDialogueFlag('s2:' + i, 'old');
  window.freePacksPayOwed = window.mapsk3PayOwed = ()=>{}; window._ready = packRevealReady; window.packRevealReady = ()=> false; window.deckSizeOkOrWarn = ()=> true; // this save skipped the tutorial's cards
  window.T = {map: m.id, end: e.key, next: mains[k + 1].id}; playSubTab = 'conquest'; conquestSelectedMap = m.id; conquestWorldView = false; switchTab('play'); };
async function winEnder(pg){
  await pg.evaluate(()=>{ packRevealQueue.length = 0; window.packRevealReady = _ready; window.F = {xp: loadXp().xp, gold: myCurrencies.gold || 0}; startConquestMatch(T.map, T.end, {skipEnergyCost: true, noAmbush: true}); });
  await pg.waitForFunction("!!(matchState && matchState.players)", null, {timeout: 40000}); await pg.waitForTimeout(1800);
  for(let i = 0; i < 80; i++){ if(await pg.evaluate(()=>{ const m = matchState, v = document.querySelector('.vs-screen'); if(v) v.click(); if(m.over) return true;
    if(!m.over && !m.resolving && !m.resultDecided && !m._t){ m._t = 1; m.players[2].hq.shield = 0; m.players[2].hq.hp = 0; m.forcedWinner = 1; resolveRound({manual: true, run: ()=> true}); } return false; })) break; await pg.waitForTimeout(400); }
  for(let i = 0; i < 120; i++){ if(await pg.evaluate(()=>{ const rr = document.querySelector('.rr-stage'); if(rr){ rr.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true})); return false; } const q = document.getElementById('wlQuitBtn'); return !!(q && !q.disabled); })) break; await pg.waitForTimeout(300); } // the cards' reveal is tapped away
  await pg.waitForTimeout(1200); // the clear's own XP lands 0.7 s after it
}
async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ try{ pw = require('/opt/npm-tools/node_modules/playwright'); }catch(e2){ console.log('  (browser part skipped: no playwright)'); return; } }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE)){ console.log('  (browser part skipped: no Chromium)'); return; }
  const b = await pw.chromium.launch({executablePath: EXE});
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));";
  const open = async (w, h, calm)=>{ const ctx = await b.newContext({viewport: {width: w, height: h}, reducedMotion: calm ? 'reduce' : 'no-preference'}); await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
    const pg = await ctx.newPage(); pg.errs = []; pg.on('pageerror', e=> pg.errs.push(String(e))); await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 90000});
    await pg.waitForFunction("typeof switchTab === 'function' && !!document.getElementById('nav3Tabs')", null, {timeout: 90000}); await pg.waitForTimeout(1200); await pg.evaluate(SEED, 4); await pg.waitForTimeout(2500); return pg; };
  try{
    for(const [w, h] of [[390, 844], [1366, 860]]){
      const t = w + 'px: ', pg = await open(w, h);
      // ---- one stage (A4)
      const box = ()=> pg.evaluate(()=>{ const R = q=>{ const e = document.querySelector(q), r = e && e.getClientRects()[0]; return r ? [r.left, r.top, r.width, r.height].map(Math.round).join() : null; };
        return {tab: currentTab, stage: R(currentTab === 'trail' ? '.tr-stage' : '#conquestLayout'), avatar: R('#nav3Avatar'), trek: R('#nav3Trek'), nav: R('#nav3Tabs'), art: getComputedStyle(document.querySelector(currentTab === 'trail' ? '.tr-stage' : '#conquestLayout')).backgroundImage, row: !!document.querySelector('.topbar .pb-shortcuts'), side: document.documentElement.scrollWidth <= innerWidth}; });
      const road = await box(); ok(!road.row && road.side && !!road.trek, t + 'the road has no tab row; the Trek is an icon ' + JSON.stringify(road));
      const jump = async click=> pg.evaluate(async click=>{ const seen = new Set(), t0 = performance.now(); document.querySelector(click).click();
        while(performance.now() - t0 < 500){ await new Promise(requestAnimationFrame); const e = document.querySelector(currentTab === 'trail' ? '.tr-stage' : '#conquestLayout'), r = e && e.getBoundingClientRect(); let o = 1; for(let x = e; x && x.nodeType === 1; x = x.parentElement) o *= +getComputedStyle(x).opacity; seen.add(r ? [r.left, r.top, r.width, r.height].map(Math.round).join() + (o < 1 ? ' faded' : '') : 'none'); } return [...seen]; }, click);
      const there = await jump('#nav3Trek'), trek = await box();
      ok(trek.tab === 'trail' && there.join() === road.stage, t + 'road to Trek: the stage never moves or fades (' + there.join(' | ') + ')'); ok(trek.art === road.art, t + 'the same ground behind both');
      ok(trek.avatar === road.avatar && trek.trek.split(',')[1] === road.trek.split(',')[1] && trek.nav === road.nav, t + 'the controls stay put ' + JSON.stringify([road, trek]));
      const back = await jump('#nav3Trek'); ok((await box()).tab === 'play' && back.join() === road.stage, t + 'Trek to road: the same (' + back.join(' | ') + ')');
      if(w < 768){ await pg.click('#nav3Trek'); await pg.waitForTimeout(400); await pg.mouse.click(195, 300); await pg.goBack().catch(()=>{}); await pg.waitForTimeout(900); ok(await pg.evaluate(()=> currentTab === 'play' && playSubTab === 'conquest'), t + 'the phone\'s Back leaves the Trek for the road'); }
      // ---- the list and the arrows (A3, 28)
      ok(await pg.evaluate(()=> !document.querySelector('.world-edge')), t + 'no arrows before Map 21 is open');
      await pg.click('#cqMapPill'); await pg.waitForTimeout(200);
      ok(await pg.evaluate(()=>{ const p = loadConquestProgress(), want = mainConquestMaps().filter(m=> isMapUnlocked(m, p)), rows = [...document.querySelectorAll('.cq-map-menu .cq-row[data-mapid]')]; return want.length === rows.length && want.every((m, i)=>{ const num = rows[i].querySelector('.cq-n'); return rows[i].dataset.mapid === m.id && num && num.textContent === String(mapNumberOf(m.id)) && num.getClientRects().length > 0; }); }), t + 'every open map is in the list, its number beside its symbol');
      await pg.keyboard.press('Escape');
      const shut = await pg.evaluate(()=>{ const g = document.getElementById('mapGate'), f = document.querySelector('#conquestCanvas .map-node[data-nodekey]'); g.click(); return {shut: g.classList.contains('is-shut'), size: [g.offsetWidth, f.offsetWidth], here: conquestSelectedMap === T.map}; });
      ok(shut.shut && shut.here && Math.abs(shut.size[0] - shut.size[1]) <= 1, t + 'the next map is a locked stop, the size of a fight ' + JSON.stringify(shut));
      // ---- resources (A5)
      const res = async js=>{ await pg.evaluate(js); await pg.waitForTimeout(900); return pg.evaluate(()=> ['nav3Coins', 'energyPill'].map(i=> document.getElementById(i).getClientRects().length > 0).join()); };
      const got = {road: await res("switchTab('play')"), trek: await res("switchTab('trail')"), codex: await res("codexSubTab = 'browse'; switchTab('codex')"), deck: await res("switchTab('deck')"), shop: await res("switchTab('shop')"), forge: await res("codexSubTab = 'forge'; switchTab('codex')")};
      ok(JSON.stringify(got) === JSON.stringify({road: 'false,true', trek: 'false,false', codex: 'false,false', deck: 'false,false', shop: 'true,false', forge: 'true,false'}), t + 'Leaves where they are spent, Energy where a fight costs some ' + JSON.stringify(got));
      await pg.evaluate(()=>{ window._e = currentEnergy; window.currentEnergy = ()=> 1; switchTab('deck'); }); await pg.waitForTimeout(500); ok(await pg.evaluate(()=> document.getElementById('energyPill').getClientRects().length > 0), t + 'low Energy shows anywhere'); await pg.evaluate(()=>{ window.currentEnergy = _e; });
      await pg.click('#nav3Avatar'); await pg.click('#nav3Menu button:has-text("/")'); await pg.waitForTimeout(300); ok(await pg.evaluate(()=>{ const r = document.getElementById('energyPanel').getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth; }), t + 'the Energy panel opens from the avatar\'s menu'); await pg.keyboard.press('Escape');
      ok(await pg.evaluate(()=>{ homeGo('play', 'expedition'); const a = nav4Of(currentTab); homeGo('play', 'conquest'); return a; }) === 'expedition', t + 'the Expedition is no page of the map');
      // ---- the win that opens the next map (A3)
      await pg.evaluate(()=>{ playSubTab = 'conquest'; conquestSelectedMap = T.map; switchTab('play'); }); await winEnder(pg);
      ok(await pg.evaluate(()=>{ const b = document.getElementById('wlNextMapBtn'); return !!b && !document.getElementById('wlNextBattleBtn') && b.textContent.includes(CONQUEST_MAPS.find(m=> m.id === T.next).name); }), t + 'Next is among the results\' options and names the next map');
      const paidReal = await pg.evaluate(()=> ({xp: loadXp().xp - F.xp, gold: (matchState.conquestRewardEarned || {}).gold || 0}));
      const run = await pg.evaluate(async ()=>{ const log = []; document.getElementById('wlNextMapBtn').click(); const t0 = performance.now(); let dark = false;
        while(performance.now() - t0 < 20000){ await new Promise(requestAnimationFrame); const g = document.querySelector('.map-gate'); if(!g) continue; dark = dark || !!document.querySelector('.mg-dark');
          if(!g.classList.contains('is-opening')) break; const o = document.getElementById('packOpenOverlay'); if(document.querySelector('.pl1-xp-float, .res3-rank-fly, .sty-stage, #deckSwapOverlay, .fxf-lvlh, .reveal-mist') || (o && !o.hidden)) log.push(document.querySelector('.pl1-xp-float') ? 'xp' : 'other'); }
        const g = document.querySelector('.map-gate'); return {dark, early: [...new Set(log)], here: conquestSelectedMap === T.map, open: !g.classList.contains('is-shut') && !g.classList.contains('is-opening') && !g.querySelector('.mg-lock'), flag: !!loadDialogueFlags()['gate:' + T.next], left: !!document.querySelector('.mg-dark')}; });
      ok(run.dark && run.here && run.open && run.flag && !run.left && !run.early.length, t + 'back on the map it darkens and the lock opens, before every other reward ' + JSON.stringify(run));
      const emb = await pg.evaluate(async ()=>{ window.packRevealReady = ()=> false; for(let i = 0; i < 300; i++){ await new Promise(requestAnimationFrame); const e = document.querySelector('.res3-rank-fly'); if(!e || +getComputedStyle(e).opacity < .5) continue;
        const a = e.getBoundingClientRect(), n = document.querySelector(`#conquestCanvas .map-node[data-lkey="${T.end}"]`).getBoundingClientRect(); return [Math.round(a.left + a.width / 2 - n.left - n.width / 2), Math.round(a.top + a.height / 2 - n.top - n.height / 2)]; } return null; });
      ok(emb && Math.abs(emb[0]) < 60 && Math.abs(emb[1]) < 110, t + 'then the rank emblem pops out of the fight just won, not in a corner ' + JSON.stringify(emb));
      await pg.evaluate(()=>{ const o = document.getElementById('packOpenOverlay'); if(o) o.hidden = true; document.getElementById('mapGate').focus(); }); await pg.keyboard.press('Enter');
      await pg.waitForSelector('.fxg-paid', {state: 'attached', timeout: 15000}).catch(()=>{});
      const arr = await pg.evaluate(()=> ({map: conquestSelectedMap === T.next && !document.querySelector('.fxe-banner, .res3-rank-fly') /* the old map's moments stay there */, paid: [...document.querySelectorAll('.fxg-paid span')].map(x=> x.textContent.trim()), left: localStorage.getItem('bramblewood_map_paid_v1')}));
      ok(arr.map && !arr.left && arr.paid.length === 2 && arr.paid[0].includes(String(paidReal.xp)) && arr.paid[1] === '+' + paidReal.gold, t + 'Enter on the stop travels there; the ribbon has the XP and Leaves really paid ' + JSON.stringify([arr, paidReal]));
      ok(!pg.errs.length, t + 'no page errors ' + pg.errs.slice(0, 2).join(' | ')); await pg.context().close();
    }
    { // a tap on the stop while its lock still opens: the old map's moments stay on the old map; full storage never holds the results' buttons
      const pg = await open(1366, 860); await winEnder(pg);
      await pg.evaluate(()=>{ window.packRevealReady = ()=> false; const s = Storage.prototype.setItem; Storage.prototype.setItem = function(k, v){ if(k === 'bramblewood_map_paid_v1') throw new Error('full'); return s.call(this, k, v); }; document.getElementById('wlNextMapBtn').click(); });
      const back = await pg.waitForSelector('.mg-dark', {state: 'attached', timeout: 15000}).then(()=> true, ()=> false); ok(back, 'full storage: Next still leaves the results');
      if(back){ await pg.waitForTimeout(300); await pg.click('#mapGate');
        const late = await pg.evaluate(async ()=>{ const seen = new Set(), t0 = performance.now(); while(performance.now() - t0 < 7000){ await new Promise(requestAnimationFrame); if(conquestSelectedMap === T.next) ['.fxe-banner', '.res3-rank-fly', '.mg-dark'].forEach(q=>{ if(document.querySelector(q)) seen.add(q); }); } return {map: conquestSelectedMap === T.next, seen: [...seen], kept: pl2HasMapMoments(T.map)}; });
        ok(late.map && !late.seen.length && late.kept, 'a tap while the lock opens travels at once; no banner or emblem of the old map over the new one, its emblem waits there ' + JSON.stringify(late)); }
      ok(!pg.errs.length, 'early tap: no page errors ' + pg.errs.slice(0, 2).join(' | ')); await pg.context().close(); }
    { // reduced motion: no animation, the same information
      const pg = await open(390, 844, true); await winEnder(pg); await pg.evaluate(()=> document.getElementById('wlNextMapBtn').click()); await pg.waitForTimeout(700);
      ok(await pg.evaluate(()=>{ const g = document.getElementById('mapGate'); return !g.matches('.is-opening, .is-shut') && !document.querySelector('.mg-dark') && conquestSelectedMap === T.map; }), 'reduced motion: the stop is simply open');
      await pg.evaluate(()=>{ window.packRevealReady = ()=> false; window._say = []; const s = showToast; window.showToast = (m, k)=>{ _say.push(m); s(m, k); }; document.getElementById('mapGate').click(); }); await pg.waitForTimeout(900);
      const s = await pg.evaluate(()=> ({map: conquestSelectedMap === T.next, say: _say.find(x=> x.includes(CONQUEST_MAPS.find(m=> m.id === T.next).name)) || ''})); ok(s.map && /\d+ XP/.test(s.say) && /Maple Leaves/.test(s.say), 'reduced motion: a toast says the map and what was paid ' + JSON.stringify(s));
      // Map 21 open: the arrows are back
      ok(await pg.evaluate(()=>{ const u = isMapUnlocked; window.isMapUnlocked = (m, p)=> u(m, p) || m === mainConquestMaps()[21]; renderPlay(); return document.querySelectorAll('.world-edge').length; }) === 2, 'once Map 21 is open the arrows are back');
      ok(!pg.errs.length, 'reduced motion: no page errors ' + pg.errs.slice(0, 2).join(' | ')); await pg.context().close(); }
  } finally { await b.close(); }
}
browser().then(()=>{ console.log(fail ? `navmap2: ${fail} of ${n} failed` : `navmap2: ${n} checks passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('  x', e); process.exit(1); });
