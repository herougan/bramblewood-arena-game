#!/usr/bin/env node
// 2026-12-09 (package PERFCODEX2): opening the Codex on a slow phone. Static: the cuts are in place. Browser (390 px, every card owned): the seen-skill set equals the old
// every-skill-on-every-card scan, the sleeve proportions still get measured (after the frame on a full page, at once when a slot waits), the kind row still opens on the chosen chip.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), log = fs.readFileSync(path.join(ROOT, 'docs/CHANGELOG.md'), 'utf8');
ok(/function skillDefaultGet\(k\)/.test(app) && /get: p\.get \|\| skillDefaultGet\(p\.key\)/.test(app), 'the default skill getter is one shared function per key');
ok(/sp\.getters\.forEach\(p=>\{ if\(met\.has\(p\.key\)\) return;/.test(app), 'skillBookSeen calls only the real getters, and only for skills not yet met');
ok(/const measureAR = \(\)=>/.test(app) && /if\(!codexSleeveAR\[L\.key\] && gridEl\.querySelector\('\.al-slot'\)\) measureAR\(\); else/.test(app), 'the album reads the sleeve proportions after the frame unless a slot waits');
ok(/on !== chips\.firstElementChild/.test(app), 'the kind row reads no layout when the first chip is chosen');
ok(/PERFCODEX2/.test(log) && /PERFCODEX2/.test(fs.readFileSync(path.join(ROOT, 'docs/perf-codex-2026-12-08.md'), 'utf8')), 'changelog and doc have the PERFCODEX2 entry');
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/npm-tools/node_modules/playwright'); } }
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css'};
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r));
  const b = await pw().chromium.launch({executablePath: process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'});
  const pg = await b.newPage({viewport: {width: 390, height: 844}}), errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 100)));
  await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_arena_faction','otters'); localStorage.setItem('bramblewood_map_revealed_v1','[\"*\"]'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek']));");
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`); await pg.waitForFunction(()=> typeof switchTab === 'function' && typeof getCardDefs === 'function', null, {timeout: 120000}); await pg.waitForTimeout(2500);
  const r = await pg.evaluate(async()=>{
    FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); const ids = Object.keys(getCardDefs()); ids.forEach(id=>{ try{ unlockCardForPlayer(id, 'admin'); }catch(e){} }); noteSighted(ids);
    const old = ()=>{ const defs = getCardDefs(), met = new Set(); Object.keys(defs).forEach(id=>{ const d = defs[id]; if(!d || d.test || d.token) return; if(!adminModeEnabled && (isCardHiddenForPlayer(d) || !codexRevealedForPlayer(id, d))) return; { const ra = cardRevealAfter(d); if(!adminModeEnabled && ra && !revealAfterMet(ra)) return; }
      SKILL_DEFS.forEach(p=>{ try{ if(p.get ? p.get(d.effects||{}) !== undefined : (d.effects||{})[p.key] != null) met.add(p.key); }catch(e){} }); });
      try{ coachSeen.forEach(k=>{ if(typeof k === 'string' && k.startsWith('skill-')) met.add(k.slice(6)); }); }catch(e){} return met; };
    const A = [...old()].sort().join(','), B = [...skillBookSeen()].sort().join(',');
    delete codexSleeveAR['1x16']; switchTab('codex'); await new Promise(r=> setTimeout(r, 1500));
    const g = document.querySelector('#codexGrid .al-grid'), slots = document.querySelectorAll('#codexGrid .al-slot').length, ar = codexSleeveAR[albumLayout().key], sar = g && g.style.getPropertyValue('--al-sar');
    const on = document.querySelector('#cxKindRow .ux-kind.on');
    const as = new Set(A.split(',')), bs = new Set(B.split(',')); return {onlyOld: [...as].filter(k=> !bs.has(k)).join(','), onlyNew: [...bs].filter(k=> !as.has(k)).join(','), same: A === B, n: B.split(',').length, slots, ar: ar || 0, sar: sar || '', on: !!on, tiles: document.querySelectorAll('#codexGrid .card-tile').length};
  });
  ok(r.same && r.n > 30, `the seen-skill set equals the old scan (${r.n} skills)` + (r.same ? '' : ` onlyOld[${r.onlyOld}] onlyNew[${r.onlyNew}]`));
  ok(r.tiles > 0 && r.ar > .3 && r.ar < 1.2 && r.sar === String(r.ar) || (r.ar > .3 && r.sar === ''), `the sleeve proportions were measured (${r.ar}, set ${r.sar}, ${r.slots} empty slots)`);
  ok(r.on, 'a kind chip is chosen');
  ok(!errs.length, 'no page errors ' + errs.join(';'));
  await b.close(); srv.close(); console.log(`perfcodex2: ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
})();
