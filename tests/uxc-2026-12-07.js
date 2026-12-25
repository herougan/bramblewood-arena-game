#!/usr/bin/env node
// 2026-12-07 (package UXC): the fight screen on a phone: HUD buttons 40 px, stat numbers on board cards >= 11 px, playable hand cards ringed, no overflow at 390.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const tpl = rd('arena_template.html');
ok(/\/\* UXC:BEGIN[\s\S]*settingsBtnHud[\s\S]*40px[\s\S]*\/\* UXC:END \*\//.test(tpl), 'the UXC block sets the HUD buttons to 40 px');
ok(/\.hand-strip \.card-tile\.playable:not\(\.armed\)\{box-shadow/.test(tpl), 'playable hand cards carry a ring');
ok(/^## [0-9-]+ Package UXC /m.test(rd('docs/CHANGELOG.md')) && /uxc-2026-12-07\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG entry and run-all.sh line');
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  try{
    const pg = await b.newPage({viewport: {width: 390, height: 844}}); pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof switchTab === 'function', null, {timeout: 120000});
    await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} });
    await pg.evaluate(()=>{ switchTab('play'); startConquestMatch('m3', '19-1', {skipEnergyCost: true, noAmbush: true, refSet: 'ladder-1'}); });
    await pg.waitForTimeout(6000);
    await pg.evaluate(()=>{ matchState.speedMult = 3; matchState.autoplay = true; }); await pg.waitForTimeout(7000);
    for(let i = 0; i < 12; i++){ if(await pg.evaluate(()=> !matchState || matchState.over)){ await pg.evaluate(()=>{ switchTab('play'); startConquestMatch('m3', '19-1', {skipEnergyCost: true, noAmbush: true, refSet: 'ladder-1'}); }); await pg.waitForTimeout(6000); await pg.evaluate(()=>{ matchState.speedMult = 3; matchState.autoplay = true; }); await pg.waitForTimeout(5000); } // a fight that ended early starts again
      await pg.evaluate(()=>{ if(matchState) matchState.autoplay = false; }); await pg.waitForTimeout(2500);
      if(await pg.evaluate(()=> !!document.querySelector('#handStrip .card-tile.playable:not(.armed)') && !!document.querySelector('#handStrip .card-tile.unplayable'))) break;
      await pg.evaluate(()=>{ matchState.autoplay = true; }); await pg.waitForTimeout(3000); }
    const r = await pg.evaluate(()=>{ const o = {small: [], badge: [], over: document.documentElement.scrollWidth - innerWidth, nBadge: 0, ring: null, dim: null};
      for(const id of ['ffBtn', 'battleLogHudBtn', 'fsBtn', 'settingsBtnHud', 'forfeitMatchBtn', 'quitMatchBtn']){ const e = document.getElementById(id); if(!e) continue; const x = e.getBoundingClientRect(); if(x.width > 2 && (x.height < 39.5 || x.width < 39.5)) o.small.push(id + ' ' + Math.round(x.width) + 'x' + Math.round(x.height)); }
      document.querySelectorAll('.board-card .card-tile .atk, .board-card .card-tile .hp').forEach(e=>{ if(e.getBoundingClientRect().width < 2) return; o.nBadge++; const f = parseFloat(getComputedStyle(e).fontSize); if(f < 11) o.badge.push(f); });
      const pl = document.querySelector('#handStrip .card-tile.playable:not(.armed)'), un = document.querySelector('#handStrip .card-tile.unplayable');
      if(pl) o.ring = getComputedStyle(pl).boxShadow; if(un) o.dim = parseFloat(getComputedStyle(un).opacity);
      return o; });
    // step 2: marks, previews, badges
    const r2 = await pg.evaluate(()=>{ const o = {acts: document.querySelectorAll('.board-card.acts-now').length, waitActs: document.querySelectorAll('.board-card.acts-now .waitbadge').length, badge: [], chips: [], hp: []};
      document.querySelectorAll('#handStrip .card-tile .costbadge, #handStrip .card-tile .waitbadge').forEach(e=>{ const x = e.getBoundingClientRect(); if(x.width > 2) o.badge.push(Math.round(parseFloat(getComputedStyle(e).fontSize)) + '/' + Math.round(x.height)); });
      document.querySelectorAll('.board-card .status-chips > .abadge').forEach(e=>{ if(e.getBoundingClientRect().width > 2) o.chips.push(parseFloat(getComputedStyle(e).fontSize)); });
      document.querySelectorAll('.card-tile.is-castle .stats .hp').forEach(e=>{ if(e.getBoundingClientRect().width > 2) o.hp.push(parseFloat(getComputedStyle(e).fontSize)); });
      const c = document.querySelector('#handStrip .card-tile.playable:not(.armed)'); if(c) c.click(); return o; });
    // 2026-12-08 (owner 08:51 "What is the arrow (brown background) above each card. Remove that"): the acts-now mark is gone and stays gone
    ok(r2.acts === 0, 'no acts-now ▶ mark on board cards (' + r2.acts + ')');
    ok(r2.badge.length > 0 && r2.badge.every(x=> +x.split('/')[0] >= 11 && +x.split('/')[1] >= 18), 'hand cost / Wait marks are >= 11 px text and >= 18 px tall (' + r2.badge.join(' ') + ')');
    ok(r2.chips.every(f=> f >= 11), 'status chips are >= 11 px (' + r2.chips.join(',') + ')');
    ok(r2.hp.length > 0 && r2.hp.every(f=> f >= 14), 'bramble health numbers are >= 14 px (' + r2.hp.join(',') + ')');
    await pg.waitForTimeout(800);
    const faces = await pg.evaluate(()=> [...document.querySelectorAll('.board-card.slot-target .slot-faces')].map(e=> e.textContent.trim() + '+' + e.querySelectorAll('img').length));
    ok(faces.length > 0 && faces.every(t=> /\+[1-9]/.test(t) || t.replace(/\+\d+$/, '').length > 2), 'an armed card shows what stands across from each landing slot (' + faces.join(' | ') + ')');
    ok(!r.small.length, 'HUD buttons are at least 40 px (' + r.small.join(', ') + ')');
    ok(r.nBadge > 0 && !r.badge.length, 'board stat numbers are at least 11 px at 390 (' + r.nBadge + ' seen, small: ' + r.badge.join(',') + ')');
    ok(r.over <= 0, 'no sideways overflow at 390 (' + r.over + ')');
    ok(r.ring && r.ring !== 'none', 'a playable hand card has a ring');
    ok(r.dim === null || r.dim === 1, 'no hand card is faded (BATTLE1, owner 12-25: playable ones carry the ring) (' + r.dim + ')');
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 2).join(' | '));
    // the first-fight coach tip never sits over the HUD row on a phone
    { const pc = await b.newPage({viewport: {width: 390, height: 844}}); await pc.addInitScript(SKIP.replace(/localStorage\.setItem\('bramblewood_coach_seen'[^;]*;/, '')); await pc.goto(`http://127.0.0.1:${port}/`);
      await pc.waitForFunction(()=> typeof switchTab === 'function', null, {timeout: 120000});
      await pc.evaluate(()=>{ try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} switchTab('play'); startConquestMatch('m3', '19-1', {skipEnergyCost: true, noAmbush: true, refSet: 'ladder-1'}); });
      await pc.waitForTimeout(6500);
      const t = await pc.evaluate(()=>{ const tip = document.querySelector('.coach-tip:not(.is-blocking)'), hud = document.querySelector('#view-play .top-row-controls'); if(!tip || !hud) return null; const a = tip.getBoundingClientRect(), h = hud.getBoundingClientRect(); return {tipTop: a.top, tipBottom: a.bottom, hudTop: h.top, hudBottom: h.bottom}; });
      ok(!t || t.tipTop >= t.hudBottom - 1 || t.tipBottom <= t.hudTop + 1, 'a passive coach tip does not cover the fight HUD row (' + JSON.stringify(t) + ')');
      await pc.close(); }
  } finally { await b.close(); srv.close(); }
  console.log(fail ? `uxc: ${fail} of ${n} checks FAILED` : `uxc: all ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
