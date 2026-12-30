#!/usr/bin/env node
// 2026-12-16 (package CONQ1): the conquest map's moving background (two CSS layers per region, transforms only), its pause rules, and nothing stacked over the map list
// or the map's buttons. Source checks, then a browser pass at 390 and 1366.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), tpl = fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8');
ok(/function conquestParallaxMount\(/.test(app) && /conquestParallaxMount\(layoutEl, map\)/.test(app), 'the layers are mounted on every map draw');
ok(!/cq-par[^;{]*\{[^}]*(?:left|top|width|height|margin)\s*:\s*[^;}]*var\(--p[xy]/.test(tpl), 'no layout property moves with the pointer (translate / transform only)');
ok(/\.cq-par i\{[^}]*translate:calc\(var\(--px/.test(tpl) && /@keyframes cqParB\{from\{transform/.test(tpl) && /@keyframes cqParC/.test(tpl), 'drift and shift are transforms');
ok(!/cq-par[^}]*filter\s*:/.test(tpl) && !/cq-par[^}]*backdrop/.test(tpl), 'no filter on the layers');
ok(/html\[data-fx="low"\] \.cq-par i, html\[data-fx="none"\] \.cq-par i\{animation:none;\}/.test(tpl), 'still at Effects Low');
ok(/prefers-reduced-motion: reduce\)\{ \.cq-par i\{animation:none/.test(tpl), 'still with reduced motion');
ok(/body\.cave-screen \.cq-par i\{animation-play-state:paused/.test(tpl) && !/cq-par-a|var\(--map-art\)[^;]*cq-par/.test(tpl), 'paused in the cave; no copy of the map art is moved');
ok(/!cqParEl\.isConnected/.test(app) && /cqParW/.test(app) && !/fxAtLeast\('med'\)[^\n]*cqParRaf/.test(app), 'the pointer handler bails on a stale element and reads no layout');
ok(!/wc-mini|wc-dot|cmi-dots/.test(app) && !/\.wc-mini|\.wc-dot|\.cmi-dots/.test(tpl), 'no skirmish-positions plot');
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
      await pg.waitForFunction("typeof switchTab === 'function'", null, {timeout: 90000}); await pg.waitForTimeout(1500);
      const t = `${w}px`;
      const open = i=> pg.evaluate(async i=>{
        localStorage.setItem(TUTORIAL2_KEY, '1'); localStorage.setItem('bramblewood_world_open_v1', '1'); localStorage.setItem(MAP_REVEALED_KEY, '["*"]'); window.isMapUnlocked = ()=> true;
        const mn = mainConquestMaps(); switchTab('play'); playSubTab = 'conquest'; conquestSelectedMap = mn[i].id; conquestWorldView = false; renderPlay(); await new Promise(r=> setTimeout(r, 2500));
        const par = document.querySelector('#conquestLayout > .cq-par'), a = par && par.querySelector('.cq-par-c'), bb = par && par.querySelector('.cq-par-b');
        const cs = e=> e ? getComputedStyle(e) : {}, bar = document.querySelector('.topbar-wrap').getBoundingClientRect();
        const chips = [...document.querySelectorAll('#conquestMapList .conquest-map-item')].filter(e=> e.offsetParent).map(e=> e.getBoundingClientRect());
        let chipOverlap = 0; for(let x = 0; x < chips.length; x++) for(let y = x + 1; y < chips.length; y++){ const A = chips[x], B = chips[y]; if(Math.min(A.right, B.right) - Math.max(A.left, B.left) > 2 && Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top) > 2) chipOverlap++; }
        const sbar = (document.querySelector('#n5Ctrls').getClientRects()[0] || document.querySelector('.topbar').getBoundingClientRect()) /* 2026-12-30 (NAVMAP2, owner A4): the row shares the corner controls' line; the bar holds no Road tabs */, btns = ['.conquest-world-btn', '.conquest-fs-btn'].map(s=> document.querySelector(s)).filter(Boolean);
        return {par: !!par, t2: par && par.classList.contains('tier-2'), name: [cs(a).animationName, cs(bb).animationName], z: cs(par).zIndex, pe: cs(par).pointerEvents, chipOverlap,
          list: (()=>{ const f = [...document.querySelectorAll('#conquestMapList .conquest-map-item')].find(e=> e.offsetParent) || document.querySelector('#cqMapPill') /* 2026-12-24 (TESTDEBT5): NAV6 (owner 02:25) folds the list into the map pill under the profile icon; the pill is what starts the column now */; return f ? f.getBoundingClientRect().top : null; })(), barBottom: sbar.bottom, wide: innerWidth >= 900,
          covered: [document.querySelector('#cqMapPill'), ...btns].filter(e=> e && e.offsetParent).filter(e=>{ const r = e.getBoundingClientRect(), h = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); return r.bottom > sbar.bottom + 1 || !(h && e.contains(h)); }).map(e=> e.id || e.className)}; }, i);
      const r1 = await open(3), r2 = await open(25);
      ok(r1.par && !r1.t2 && r2.par && r2.t2, t + ': both layers per region (Maps 0-20 plain, 21+ tier-2 tint)');
      ok(r1.name.every(x=> x && x !== 'none'), t + ': the layers drift (' + r1.name + ')');
      ok(r1.z === '-1' && r1.pe === 'none', t + ': behind everything and never catches a tap');
      ok(r1.chipOverlap === 0 && r2.chipOverlap === 0, t + ': no map chip over another');
      // 2026-12-25 (TESTDEBT8): MAPUI1 (CHANGELOG: "The name, its description, the compass and full screen sit in the top bar") moved them up from under the bar
      if(r1.wide) ok(r1.list >= 0 && r1.list < r1.barBottom && !r1.covered.length, `${t}: the map's name and buttons sit in the top bar with nothing over them (${r1.list} in ${r1.barBottom}, covered ${r1.covered})`);
      const p = await pg.evaluate(()=>{ const a = document.querySelector('.cq-par-b'), g = ()=> getComputedStyle(a).animationPlayState, out = {run: g()};
        document.documentElement.dataset.fx = 'low'; out.low = getComputedStyle(a).animationName; document.documentElement.dataset.fx = 'high';
        document.body.classList.add('cave-screen'); out.cave = g(); document.body.classList.remove('cave-screen'); out.art = !!document.querySelector('.cq-par-a'); out.delay = getComputedStyle(a).animationDelay; return out; });
      ok(p.run === 'running' && p.low === 'none' && p.cave === 'paused' && !p.art && parseFloat(p.delay) < 0, t + ': pause rules ' + JSON.stringify(p));
      await pg.emulateMedia({reducedMotion: 'reduce'}); const rm = await pg.evaluate(()=> getComputedStyle(document.querySelector('.cq-par-b')).animationName);
      ok(rm === 'none', t + ': still with reduced motion');
      await pg.emulateMedia({reducedMotion: 'no-preference'});
      await pg.mouse.move(w * .8, 300); await pg.waitForTimeout(200); const sh = await pg.evaluate(()=> document.querySelector('.cq-par').style.getPropertyValue('--px'));
      ok(/px$/.test(sh), t + ': the pointer shifts the layers (' + sh + ')');
      ok(!errs.length, t + ': no page errors ' + errs.join('|')); await ctx.close();
    }
  } finally { await b.close(); }
}
browser().then(()=>{ console.log(fail ? `conq1: ${fail} failed` : `conq1: ${n} checks passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('  x', e); process.exit(1); });
