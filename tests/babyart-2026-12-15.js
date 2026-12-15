#!/usr/bin/env node
// 2026-12-15 (package BGROLL1, owner 12-15 08:53 "Baby animals - some don't have art"): every baby view shows a picture.
//   views: the Codex-style card tile of every Baby-kind card, egg and hatchling token (a loaded image, not the 1 px placeholder);
//   the Nest's slots (an egg of each of the 7 kinds, a baby of each of the 7 types, a nurtured card) at 390 and 1366 px; the results' baby reward card.
//   The Nest drew only emoji before this package.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } return !!c; };
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/node22/lib/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.css': 'text/css', '.svg': 'image/svg+xml'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));";
const TILES = `(async()=>{ const defs = getCardDefs(), ids = Object.keys(defs).filter(id=> defs[id].kind === 'baby' || /^egg-/.test(id) || (defs[id].token && /hatchling|fry/.test(id)));
  const host = document.createElement('div'); host.style.cssText = 'position:fixed;inset:0;z-index:99999;overflow:auto;display:flex;flex-wrap:wrap'; host.innerHTML = ids.map(id=> '<div data-id="' + id + '" style="width:110px">' + cardTileHTML(defs[id], {}) + '</div>').join('');
  document.body.appendChild(host); for(let y = 0; y < host.scrollHeight; y += 250){ host.scrollTop = y; await new Promise(r=> setTimeout(r, 120)); } await new Promise(r=> setTimeout(r, 2500));
  const bad = ids.filter(id=> ![...host.querySelector('[data-id="' + id + '"]').querySelectorAll('img')].some(i=> i.naturalWidth > 1)); host.remove(); return {n: ids.length, bad}; })()`;
const NEST = `(async()=>{ const now = Date.now(), kinds = ['woodland','bird','otter','scaly','bug','water','beast'], eggs = [];
  kinds.forEach((k, i)=> eggs.push({id: 'e' + i, kind: k, laidAt: now - 3600e3, hatchAt: now + 3600e3}));
  localStorage.setItem(NEST_KEY, JSON.stringify({nurse: null, eggs, built: 6})); switchTab('nest'); await new Promise(r=> setTimeout(r, 1800));
  const slots = () => [...document.querySelectorAll('.hay-nest .nest-thing')].map(s=> { const i = s.querySelector('img.nest-pic'); return !!(i && i.complete && i.naturalWidth > 1); });
  const a = slots();
  localStorage.setItem(NEST_KEY, JSON.stringify({nurse: null, eggs: kinds.map((k, i)=> ({id: 'b' + i, kind: 'baby', type: k, laidAt: now - 3600e3, hatchAt: now + 3600e3})), built: 6})); switchTab('play'); switchTab('nest'); await new Promise(r=> setTimeout(r, 1800));
  const b = slots(); const rc = res3BabyCardDef('bird'), rt = cardTileHTML(rc, {});
  return {eggs: a, babies: b, resultsArt: !!rc.art, resultsTile: /<img[^>]+(?:src|data-src)=/.test(rt)}; })()`;
(async ()=>{
  const srv = http.createServer((q, s)=>{ const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d)=>{ if(e){ s.writeHead(404); s.end(); return; } s.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); s.end(d); }); }).listen(0);
  const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const b = await pw().chromium.launch({executablePath: EXE});
  for(const w of [390, 1366]){
    const pg = await b.newPage({viewport: {width: w, height: 860}}); await pg.addInitScript(SKIP); await pg.goto(url); await pg.waitForTimeout(1300);
    await pg.evaluate("try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){}");
    const t = await pg.evaluate(TILES); ok(t.n >= 21 && t.bad.length === 0, w + ' px: baby tiles all show a picture (' + t.n + ' checked; none: ' + t.bad.join(',') + ')');
    const r = await pg.evaluate(NEST);
    ok(r.eggs.length === 7 && r.eggs.every(Boolean), w + ' px: the Nest shows a picture for every egg kind (' + r.eggs.join(',') + ')');
    ok(r.babies.length === 7 && r.babies.every(Boolean), w + ' px: the Nest shows a picture for every baby type (' + r.babies.join(',') + ')');
    ok(r.resultsArt && r.resultsTile, w + ' px: the results baby card has art');
    await pg.close();
  }
  await b.close(); srv.close();
  console.log(fail ? 'babyart: ' + fail + ' of ' + n + ' failed' : 'babyart: ' + n + ' checks passed'); process.exit(fail ? 1 : 0);
})();
