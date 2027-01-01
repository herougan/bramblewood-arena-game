#!/usr/bin/env node
// 2027-01-02 (package MAPLOOK1, owner 02:48): the boss's word by the map's number; it stands in front of the top fade; the winding road, Admin Mode too; labels read on any art.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low');";
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html';
    fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r));
  const b = await pw().chromium.launch({executablePath: EXE}), errs = [];
  try{
    for(const [w, h] of [[390, 844], [1366, 860], [2576, 1369]]){
      const ctx = await b.newContext({viewport: {width: w, height: h}, reducedMotion: 'reduce'}), pg = await ctx.newPage(); pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
      await pg.waitForFunction(()=> typeof bossWordOf === 'function' && typeof switchTab === 'function', null, {timeout: 120000});
      await pg.evaluate(()=>{ window.showCoachTip = window.maybeShowCoachTip = window.releaseHeldPacks = window.freePacksPayOwed = window.mapsk3PayOwed = ()=>{}; saveTutorialDone(); saveTutorial2Done();
        window.showMap = async (num, admin)=>{ const main = mainConquestMaps(), m = main[num], p = loadConquestProgress(); p.completed = [];
          main.slice(0, num + 1).forEach(x=> x.nodes.forEach(k=>{ if(x !== m || !k.ender) p.completed.push(conquestNodeId(x.id, k.key)); })); saveConquestProgress(p);
          adminModeEnabled = admin; conquestSelectedMap = m.id; conquestSelectedNodeKey = null; playSubTab = 'conquest'; switchTab('play'); await new Promise(r=> setTimeout(r, 900)); return m; }; });
      if(w === 390){
        const words = await pg.evaluate(()=> [0, 3, 5, 13, 20, 40, 100].map(i=>{ const m = mainConquestMaps()[i]; if(!m) return null; const e = m.nodes.find(x=> x.ender); return e ? bossWordOf(e, m.id) : '-'; }));
        ok(JSON.stringify(words.slice(0, 6)) === JSON.stringify(['', 'Mini-boss', 'Boss', 'Mini-boss', 'Big boss', 'Big boss']), 'words by the map number ' + JSON.stringify(words));
        ok(await pg.evaluate(()=>{ const m = CONQUEST_MAPS.find(x=> x.nodes.some(k=> k.name === 'The Caldera Wyrm')); return bossWordOf(m.nodes.find(k=> k.name === 'The Caldera Wyrm'), m.id) === 'Big boss'; }), 'the Caldera Wyrm is a Big boss');
        ok(await pg.evaluate(()=> mainConquestMaps().filter(m=> m.endless).every(m=> m.nodes.every(k=> !bossWordOf(k, m.id)))), 'tower floors keep their own words');
      }
      for(const num of [5, 10, 20, 40]) for(const admin of [false, true]){
        const tag = `[${w} Map ${num}${admin ? ' admin' : ''}] `;
        const r = await pg.evaluate(async ([num, admin])=>{ await showMap(num, admin); const k = document.querySelector('#mapBoss .mb-kicker'), nm = document.querySelector('#mapBoss .mb-name'), cv = document.getElementById('conquestCanvas');
          const z = e=>{ const q = e.getBoundingClientRect(); return {top: q.top, right: q.right, bottom: q.bottom, left: q.left}; };
          return {trail: cv.classList.contains('trail-b1'), word: k && k.textContent, k: k && z(k), nm: nm && z(nm), over: +getComputedStyle(document.getElementById('conquestMain')).zIndex,
            paths: [...cv.querySelectorAll('.map-trail-svg path[data-a]')].map(p=> p.getAttribute('d')), tags: [...cv.querySelectorAll('.map-node-tag')].map(e=> e.textContent),
            pos: [...cv.querySelectorAll('.map-node')].map(e=> e.dataset.lkey + ':' + e.style.left + e.style.top).join()}; }, [num, admin]);
        ok(r.trail, tag + 'the winding road');
        ok(r.k && r.k.top >= 0 && r.k.left >= 0 && r.nm.right <= w && r.over > 6, tag + 'the word and name are whole and in front of the fade ' + JSON.stringify([r.word, r.k, r.over]));
        ok(new RegExp(num % 20 ? '^Boss' : '^Big boss').test(r.word || ''), tag + 'the word ' + r.word);
        ok(r.paths.length && r.paths.every(d=> /[QL]/.test(d)), tag + 'links bend');
        if(admin) ok(r.tags.some(t=> /^\d+-/.test(t)), tag + 'admins read the codes ' + r.tags.slice(0, 3));
        const again = await pg.evaluate(async ([num, admin])=>{ switchTab('home'); await showMap(num, admin); return [...document.querySelectorAll('#conquestCanvas .map-node')].map(e=> e.dataset.lkey + ':' + e.style.left + e.style.top).join(); }, [num, admin]);
        ok(again === r.pos, tag + 'the same road every visit');
      }
      // wide screens: the road wanders across the picture; the admin's trophies stand on no stop
      const wd = await pg.evaluate(async ()=>{ await showMap(10, true); await new Promise(r=> setTimeout(r, 2000)); const q = s=> [...document.querySelectorAll('#conquestCanvas ' + s)].filter(e=> e.offsetParent).map(e=> e.getBoundingClientRect());
        const xs = q('.map-node').map(r=> r.left + r.width / 2), on = q('.map-pro').filter(a=> q('.map-node').some(b=> a.left < b.right - 4 && b.left < a.right - 4 && a.top < b.bottom - 4 && b.top < a.bottom - 4)).length;
        return {span: (Math.max(...xs) - Math.min(...xs)) / innerWidth, pro: q('.map-pro').length, on}; });
      ok(wd.pro > 0 && !wd.on, `[${w}] the trophies are on no stop ` + JSON.stringify(wd));
      if(w > 1200) ok(wd.span > .45 && wd.span < .7, `[${w}] a wide road ` + wd.span.toFixed(2));
      const gate = await pg.evaluate(async ()=>{ await showMap(10, true); conquestLayoutEdit = false; const t = document.querySelector('.map-gate .map-node-tag'); document.getElementById('conquestCanvas').classList.remove('trail-b1'); const c = t && getComputedStyle(t).color; return c; });
      ok(gate && !/rgb\(0, 0, 0\)|rgb\(4\d, 5\d, 3\d\)/.test(gate), `[${w}] the next map's name is light with or without the road (${gate})`);
      await ctx.close();
    }
  }catch(e){ fail++; console.log('  x', e.message); }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2));
  await b.close(); srv.close();
  console.log(`maplook1: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
