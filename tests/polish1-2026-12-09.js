#!/usr/bin/env node
// 2026-12-09 (package POLISH1): 1. Lingering reads Poison (a TX key, 12 packs); 2. map stop names stay on screen at 360 / 390 / 1366 (Sea Grotto);
// 3. the title ribbon is never blank (the name starts with the wipe); 4. a Rally lifts each unit's drawn Attack during playback
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'), rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const A = rd('arena_app.js'), G = rd('bramblewood-fx-g.js');
const line = A.split('\n').find(l=> l.includes("key:'festering'")) || '';
ok(/TX\('ui\.polish1-lingering'\)/.test(line) && !/Venom/.test(line), '#1: Lingering reads its text through TX, no Venom');
const T = rd('bramblewood-texts.js'); ok(/Bleed and Poison stacks/.test(T), '#1: the English row says Poison');
['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].forEach(c=> ok(!!JSON.parse(rd('lang/' + c + '.json'))["While this is on the field, Bleed and Poison stacks on every unit (both sides) don't wear down."], '#1: pack ' + c));
ok(/\.15 \/\* 2026-12-09 \(POLISH1\)/.test(G), '#3: banner name starts with the ribbon wipe');
ok(/rc\.rallyBonus = \(rc\.rallyBonus \|\| 0\) \+ \(ev\.amount \|\| 0\); try\{ updateCardAtkDisplay\(u\)/.test(A), '#4: the rally event bumps each unit\'s replay bonus and redraws its Attack');
ok(/map-spot-name-wrap/.test(rd('arena_template.html')) && /POLISH1\): a stop's name that runs past/.test(A), '#2: wrap class and fit pass exist');
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/npm-tools/node_modules/playwright'); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1');localStorage.setItem('bramblewood_tutorial2_done_v1','1');localStorage.setItem('bramblewood_pitch_open_v1','1');localStorage.setItem('bramblewood_world_open_v1','1');sessionStorage.setItem('bramblewood_seen_splash','1');localStorage.setItem('bramblewood_fx_level','high');localStorage.setItem('bramblewood_fx_auto','off');";
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}), shots = process.env.POLISH1_SHOTS;
  try{
    for(const [MAP, w] of [['m2', 360], ['m2', 390], ['m2', 1366], ['m4', 360], ['m4', 390]]){
      const pg = await b.newPage({viewport: {width: w, height: 800}}); await pg.addInitScript(SKIP);
      const wait = ()=> pg.waitForFunction(()=> typeof switchTab === 'function' && typeof startConquestMatch === 'function', null, {timeout: 120000});
      await pg.goto(`http://127.0.0.1:${port}/`); await wait();
      await pg.evaluate(MAP=>{ const by = id=> CONQUEST_MAPS.find(x=> x.id === id), pr = loadConquestProgress(), d = new Set(pr.completed || []);
        for(let m = by(by(MAP).unlockAfter), g = 0; m && g < 80; m = by(m.unlockAfter), g++) m.nodes.forEach(nd=> d.add(conquestNodeId(m.id, nd.key)));
        by(MAP).nodes.forEach(nd=> d.add(conquestNodeId(MAP, nd.key))); pr.completed = [...d]; localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(pr));
        ['lesson:leaders', 'lesson:leaderRule', 'world_revealed_toast'].forEach(k=> setDialogueFlag(k, true)); }, MAP);
      await pg.reload(); await wait(); await pg.evaluate(()=>{ try{ FEATURE_SPOTS.forEach(s=> unlockFeature(s.key)); }catch(e){} playSubTab = 'conquest'; switchTab('play'); }); await pg.waitForTimeout(5000);
      await pg.reload(); await wait(); await pg.evaluate(()=>{ try{ FEATURE_SPOTS.forEach(s=> unlockFeature(s.key)); }catch(e){} });
      // #3 the ribbon: never wide and empty
      const rib = await pg.evaluate(async MAP=>{ if(typeof bwFx === 'function') await bwFx(); /* OPT9: the effects come after the start */ sessionStorage.removeItem('bw_fxg_map_titles'); playSubTab = 'conquest'; conquestSelectedMap = MAP; conquestSelectedNodeKey = null; switchTab('play'); let seen = 0, blank = 0;
        for(let i = 0; i < 60; i++){ await new Promise(r=> setTimeout(r, 40)); const e = document.querySelector('.fxg-tb-rib'); if(!e) continue; seen++;
          const ch = [...e.querySelectorAll('.fxg-ch')], vis = ch.filter(c=> +getComputedStyle(c).opacity > .05).length, clip = getComputedStyle(e).clipPath;
          const open = /inset\(0%\s*(\d+(\.\d+)?)%/.exec(clip); if(!vis && ch.length && open && +open[1] < 20) blank++; }
        return {seen, blank}; }, MAP);
      if(w === 390 && MAP === 'm2') ok(rib.seen > 3 && rib.blank === 0, `#3: the open ribbon is never blank (${JSON.stringify(rib)})`);
      await pg.waitForTimeout(6000);
      const st = await pg.evaluate(()=>{ const vw = innerWidth; return [...document.querySelectorAll('#conquestCanvas .map-spot, #conquestCanvas .map-subcave')].map(b=>{ const e = b.querySelector('.map-spot-name, .msc-name'); if(!e) return null; const r = e.getBoundingClientRect(); return {t: e.textContent.trim(), l: Math.round(r.left), r: Math.round(r.right), t0: Math.round(r.top), b0: Math.round(r.bottom), vw}; }).filter(Boolean); });
      ok(st.length >= 1, `#2 ${MAP} ${w}: stop names found (${st.length})`);
      ok(st.every(s=> s.l >= 0 && s.r <= s.vw), `#2 ${MAP} ${w}: names inside the screen ${JSON.stringify(st.filter(s=> s.l < 0 || s.r > s.vw).map(s=> [s.t, s.l, s.r]))}`);
      ok(!st.some((s, i)=> st.some((q, j)=> j > i && s.l < q.r && q.l < s.r && s.t0 < q.b0 && q.t0 < s.b0)), `#2 ${MAP} ${w}: no two names overlap`);
      if(shots){ fs.mkdirSync(shots, {recursive: true}); await pg.screenshot({path: path.join(shots, `after-${MAP}-${w}.png`)}); }
      await pg.close();
    }
  } finally { await b.close(); srv.close(); }
  console.log(`polish1: ${n - fail}/${n} ok`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('  x crashed', e); process.exit(1); });
