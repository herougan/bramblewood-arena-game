#!/usr/bin/env node
// 2026-12-23 (package OWNER1223-ACHV2): Achievements as a grid (squares narrow, two columns of rows wide) with tier / reward / state filters;
// slightly smaller bars with 44 px targets; PLAYRAIL1 (the full-window play pages start right of the left rail). Needs a built index.html.
'use strict';
const fs = require('fs'), path = require('path');
const http = require('http');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = [process.env.BW_CHROMIUM, '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell', '/opt/pw-browsers/chromium'].find(f=> f && fs.existsSync(f));
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
(async()=>{
  const tx = fs.readFileSync(path.join(ROOT, 'bramblewood-texts.js'), 'utf8');
  for(const k of ['bronze', 'silver', 'gold', 'dragon', 'any-tier', 'any-reward', 'cards', 'cosmetics', 'none']){
    const m = tx.match(new RegExp('"ui\\.achv2-' + k + '": "([^"]*)"')) || tx.match(new RegExp('"achv2-' + k + '": "([^"]*)"')); ok(!!m, 'key ' + k);
    const bad = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].filter(c=> !(m && JSON.parse(fs.readFileSync(path.join(ROOT, 'lang/' + c + '.json'), 'utf8'))[m[1]]));
    ok(!bad.length, k + ' translated in all 12 packs ' + bad); }
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  try{
    for(const w of [390, 1366]){
      const ctx = await b.newContext({viewport: {width: w, height: 844}, hasTouch: w < 768}), pg = await ctx.newPage(); pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForFunction(()=> typeof achievementsPanelHTML === 'function' && typeof nav3Sync === 'function', null, {timeout: 120000});
      await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} switchTab('achievements'); }); await pg.waitForTimeout(700);
      const g = await pg.evaluate(()=>{ const t = [...document.querySelectorAll('.achv-tile')], r = t.map(e=> e.getBoundingClientRect());
        return {n: t.length, total: ACHIEVEMENT_DEFS.length, cols: new Set(r.map(x=> Math.round(x.left))).size, w: r[1].width, h: r[1].height, row: getComputedStyle(t[0]).display === 'grid',
          desc: t.every(e=> e.querySelector('.achv-desc').textContent && e.querySelector('.achv-tier').textContent && e.querySelector('.achv-reward-preview').children.length),
          small: [...document.querySelectorAll('.achv-f, .achv-sel, .achv-claim-btn')].filter(e=> e.getBoundingClientRect().height < (e.classList.contains('achv-f') ? 39.5 : 43.5)).length, sw: document.documentElement.scrollWidth - innerWidth,
          clip: [...document.querySelectorAll('.achv-f')].some(e=> e.getBoundingClientRect().right > document.querySelector('.achievements-panel').getBoundingClientRect().right)}; });
      ok(g.n === g.total && g.desc, `${w}: every achievement with description, tier and reward (${g.n}/${g.total})`);
      ok(g.cols === 2 && g.row === (w >= 900), `${w}: two columns, ${w >= 900 ? 'rows' : 'squares'} (${g.cols}, ${g.w}x${g.h})`);
      if(w === 390) ok(g.w >= 150 && g.h >= g.w - 1, `390: squares (${g.w}x${g.h})`);
      ok(!g.small && !g.clip && g.sw <= 0, `${w}: filters are tall enough and inside the panel (${g.small}, ${g.clip}, ${g.sw})`);
      const pick = async(id, v)=>{ await pg.selectOption(id, v); return pg.evaluate(()=> [...document.querySelectorAll('.achv-tile')].map(e=> [...e.classList].find(c=> c.startsWith('tier-')))); };
      const gold = await pick('#achvTierSel', '3'); ok(gold.length && gold.every(c=> c === 'tier-3'), `${w}: tier filter (${gold.length})`);
      await pick('#achvTierSel', '');
      const metal = await pick('#achvRewardSel', 'metal'); ok(metal.length === await pg.evaluate(()=> ACHIEVEMENT_DEFS.filter(d=> d.reward.metal).length), `${w}: reward filter (${metal.length})`);
      await pick('#achvTierSel', '1'); ok(await pg.evaluate(()=> !document.querySelector('.achv-tile') === !ACHIEVEMENT_DEFS.some(d=> d.reward.metal && d.tier === 1)), `${w}: the two filters combine`);
      await pg.evaluate(()=> switchTab('achievements')); await pg.waitForTimeout(300);
      await pg.click('[data-achv-filter="done"]'); ok(await pg.evaluate(()=> document.querySelectorAll('.achv-tile').length === 0 && !!document.querySelector('.achv-empty')), `${w}: claimed filter, empty message`);
      // smaller bars, same targets
      await pg.evaluate(()=> document.body.classList.add('res-energy')); /* 2026-12-30: NAVMAP2 shows Energy only where it is spent; this checks the pill's size */ const bar = await pg.evaluate(()=>({nav: document.getElementById('nav3Tabs').getBoundingClientRect(), btn: Math.min(...[...document.querySelectorAll('#nav3Tabs button')].filter(e=> e.getClientRects().length).map(e=> e.getBoundingClientRect().height)),
        top: document.querySelector('.topbar .energy-pill').getBoundingClientRect().height}));
      if(w === 390) ok(bar.nav.height <= 51 && bar.btn >= 44 && bar.top >= 43.5, `390: bottom bar ${bar.nav.height}, targets ${bar.btn} / ${bar.top}`);
      // PLAYRAIL1
      for(const lay of ['A', 'B', 'C']){
        for(const t of ['arena', 'practice', 'raid', 'dungeons', 'sandbox']){
          await pg.evaluate(([lay, t])=>{ nav3SetLayout(lay); adminModeEnabled = true; playSubTab = t; switchTab('play'); }, [lay, t]); await pg.waitForTimeout(700);
          const p = await pg.evaluate(([lay])=>{ const el = document.getElementById('playSubBody'), rail = document.getElementById('nav3Tabs');
            return {full: document.body.classList.contains('play-full'), left: el.getBoundingClientRect().left, right: el.getBoundingClientRect().right, rail: lay === 'A' && innerWidth >= 768 ? rail.getBoundingClientRect().right : 0, iw: innerWidth}; }, [lay]);
          if(p.full) ok(Math.abs(p.left - p.rail) < 2 && p.right <= p.iw + 1, `${w} ${lay} ${t}: starts at ${p.left} (rail ${p.rail})`);
        }
      }
      await ctx.close();
    }
    ok(!errs.length, 'no page errors ' + errs.slice(0, 3));
  } finally { await b.close(); srv.close(); }
  console.log(fail ? 'FAIL ' + fail : 'ok', (n - fail) + '/' + n); process.exit(fail ? 1 : 0);
})();
