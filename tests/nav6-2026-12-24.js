#!/usr/bin/env node
// 2026-12-24 (package NAV6, owner 02:25): the main menu's fights show the match; no page labels; boxes are the buttons; the map's toggle, note and trail.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low');"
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
      await go("switchTab('home')"); await pg.evaluate(()=> (document.getElementById('homeFightBtn') || document.querySelector('.n5-explore')).click()); await pg.waitForTimeout(1500);
      if(await pg.evaluate(()=> !matchState && currentTab === 'play')){ /* 3: the box opens the map; the fight starts from there */ }
      else ok(seen(await shows(pg)), tag + 'a fight started on the menu is what shows ' + JSON.stringify(await shows(pg)));
      await go("if(matchState){ endMatch(); } switchTab('home'); startConquestMatch('m1','0-2', {skipEnergyCost: true, noOpener: true})", 1500);
      ok(seen(await shows(pg)), tag + 'startConquestMatch from Home shows the match ' + JSON.stringify(await shows(pg)));
      ok(await pg.evaluate(()=> playSubTab === 'conquest'), tag + 'and Play is on the road');
      // the paused fight's Continue (the box itself once item 3 is in)
      await go("matchState = null; playSubTab = 'arena'; switchTab('home')", 1200);
      ok(await pg.evaluate(()=> !!document.getElementById('homeRejoinBtn')), tag + 'a paused fight offers Continue on the menu');
      await pg.evaluate(()=> document.getElementById('homeRejoinBtn').click()); await pg.waitForTimeout(1500);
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
      await ctx.close();
    }
  } finally { await b.close(); srv.close(); }
  ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | '));
  console.log(`nav6: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
