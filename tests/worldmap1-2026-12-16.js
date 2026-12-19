#!/usr/bin/env node
// 2026-12-16 (package WORLDMAP1): world map and side nav. No skirmish-positions plot; a map number on every node card, popup and the side nav; Maps 0-20 vs 21+ tier
// cue (class + band label); the 20 -> 21 path longer than the median segment. Static source checks, then a browser pass at 390 and 1366.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
ok(!/wc-mini|wc-dot/.test(app) && !fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8').includes('.wc-mini'), 'no skirmish-positions plot (wc-mini / wc-dot) in the world map code or CSS');
ok(/body\.world-hidden \.world-edge-here/.test(fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8')), 'the here pill hides with the world');
for(const k of ['ui.mapsk-map', 'ui.wm1-tier1', 'ui.wm1-region1', 'ui.wm1-region2']) ok(app.includes("'" + k + "'"), k + ' used');
async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ try{ pw = require('/opt/npm-tools/node_modules/playwright'); }catch(e2){ console.log('  (browser part skipped: no playwright)'); return; } }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const b = await pw.chromium.launch({executablePath: EXE});
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));";
  try{
    for(const w of [390, 1366]){
      const ctx = await b.newContext({viewport: {width: w, height: w < 700 ? 844 : 860}});
      await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
      const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 90000});
      await pg.waitForFunction("typeof switchTab === 'function'", null, {timeout: 90000}); await pg.waitForTimeout(2000);
      const r = await pg.evaluate(async ()=>{
        localStorage.setItem(TUTORIAL2_KEY, '1'); window.isMapUnlocked = ()=> true; const mains = mainConquestMaps();
        switchTab('play'); playSubTab = 'conquest'; conquestSelectedMap = mains[21].id; conquestWorldView = true; renderPlay(); await new Promise(r=> setTimeout(r, 600));
        const m = document.getElementById('conquestMain'); m.querySelector('.world-stop[data-stop="21"]').scrollIntoView({block:'center'});
        await new Promise(r=> setTimeout(r, 800));
        const stops = [...m.querySelectorAll('.world-stop[data-stop]')], ys = stops.map(s=> parseFloat(s.style.top)), gaps = ys.slice(1).map((y, i)=> y - ys[i]);
        const med = gaps.slice().sort((a, b)=> a - b)[gaps.length >> 1];
        const card = m.querySelector('.world-stop[data-stop="21"] .world-card');
        const out = {plot: !!m.querySelector('.wc-mini, .wc-dot'), num: !!m.querySelector('.world-stop[data-stop="3"] .wd-num'), t1: m.querySelector('.world-stop[data-stop="5"]').classList.contains('tier-1'), t2: m.querySelector('.world-stop[data-stop="22"]').classList.contains('tier-2'),
          bands: m.querySelectorAll('.world-band').length, gap2021: gaps[20], med, cardNum: card && /21/.test((card.querySelector('.wc-num') || {}).textContent || ''), paths: m.querySelectorAll('.world-trail path').length};
        m.querySelector('.world-stop[data-stop="21"] [data-world-map]').click(); await new Promise(r=> setTimeout(r, 2500));
        const here = document.querySelector('.world-edge-here'); out.here = here ? here.textContent : null; out.hereTier = here ? here.classList.contains('tier-2') : null;
        out.edges = [...document.querySelectorAll('.world-edge .we-n')].map(e=> e.textContent);
        out.tierDiv = !!document.querySelector('#conquestMapList .cmi-tier'); out.tier2Chip = !!document.querySelector('#conquestMapList .conquest-map-item.tier-2'); const cn = document.querySelector('#conquestMapList .cmi-num'); out.numShown = !!cn && getComputedStyle(cn).display !== 'none';
        return out; });
      const t = `${w}px`;
      ok(!r.plot, t + ': no plot element'); ok(r.num && r.cardNum, t + ': the number on the node and in its card'); ok(r.t1 && r.t2 && r.bands === 1 && r.paths === 2, t + ': tier classes, no band label inside the atlas (UIUX1-D2), two trail paths');
      ok(r.gap2021 >= r.med * 1.8 && r.gap2021 <= r.med * 2.4, // 2026-12-19 (UIUX1-D2, owner: "just separate their nodes physically by 2x & windy path")
         `${t}: 20 -> 21 is ${r.gap2021}px vs median ${r.med}px`);
      ok(r.here && /21/.test(r.here) && r.hereTier, t + ': side nav shows Map 21 with the tier-2 cue (' + r.here + ')'); ok(r.edges.join() === '20,22', t + ': prev / next chips carry 20 and 22 (' + r.edges + ')');
      ok(!r.tierDiv && r.tier2Chip && r.numShown, t + ': map list has no 21+ divider, tier-2 chips and a visible number');
      ok(!errs.length, t + ': no page errors ' + errs.join('|')); await ctx.close();
    }
  } finally { await b.close(); }
}
browser().then(()=>{ console.log(fail ? `worldmap1: ${fail} failed` : `worldmap1: ${n} checks passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('  x', e); process.exit(1); });
