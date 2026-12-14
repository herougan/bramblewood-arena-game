#!/usr/bin/env node
// 2026-12-07 (package VFX1207, owner 08:26 "beef up the sfx, vfx"; proposals docs/design/vfx-proposals-2026-12-06.json): the field / map accents and the core loop's juice.
//   1. files: every BIOME3 renamed field (FIELD_AS) and Tunnel Wind has a look, every map accent exists, the proposals are `existing` with today's date, no filter / blend mode /
//      loop / layout properties in the block or its CSS, the hooks, the Lab entries (one per look + the six core-loop ones), the catalogue, CHANGELOG, run-all.sh
//   2. the built page at 390 px: each look draws within the sprite cap and leaves nothing behind; Medium draws fewer than High; a real fight's round start draws its field look
//      at High and nothing at Low / None / reduced motion; the hit tiers (light nothing, 4-7 a ring, 8+ ring and rays at High, a crit gold, castle) and the landing / death
//   3. a busy fight's frame budget (generous: this box is shared): every look + a volley of hits at once keeps the sprites capped, long tasks and the p95 frame under the bound
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); return !!c; };

// ---- 1. files
const A = rd('arena_app.js'), T = rd('arena_template.html'), man = rd('tools/effects-lab/manifest/vfx1207.js'), cat = rd('docs/effects-catalogue.md');
const blk = A.slice(A.indexOf('// VFX1207:BEGIN'), A.indexOf('// VFX1207:END'));
ok(blk.length > 5000 && A.indexOf('// VFX1207:END') > A.indexOf('// VFX1207:BEGIN'), 'app: the VFX1207 block exists');
const lookKeys = [...blk.slice(blk.indexOf('const VFX7_LOOKS = {'), blk.indexOf('const VFX7_MAPS')).matchAll(/^  (\w+): *\[\{/gm)].map(m=> m[1]);
const fa = A.slice(A.indexOf('const FIELD_AS = {'), A.indexOf('// the fight\'s renamed field for a rule key'));
const fieldIds = [...fa.matchAll(/(\w+):\{icon:/g)].map(m=> m[1]);
ok(fieldIds.length >= 29, 'FIELD_AS has its ' + fieldIds.length + ' renamed fields'); // 2026-12-14 (TILES1-FIELDS20): 29, Cave-in left Maps 0-40 (owner 12-13; Stalactites took its place and its look)
fieldIds.concat(['tunnelWind']).forEach(id=> ok(lookKeys.includes(id), `look: ${id} (a BIOME3 unique field) has its own look`));
const mapsLit = (blk.match(/const VFX7_MAPS = \{([^}]*)\}/) || [, ''])[1], mapVals = [...mapsLit.matchAll(/(\w+):'(map\d+)'/g)]; // 2026-12-13 (IMPORT1, MAPS2b): keyed by map id
ok(mapVals.length === 14, 'VFX7_MAPS has 14 maps (' + mapVals.length + ')');
mapVals.forEach(([, mid, id])=> ok(lookKeys.includes(id), `look: map ${mid} has its atmosphere ${id}`));
{ const want = {mq:'map2', mc:'map5', mo:'map11', m5:'map17', mpd:'map20', mt:'map21', mi:'map23', r18:'map24', mv:'map26', m22:'map28', m9:'map30', mwg:'map34', mbb:'map35', mjr:'map36'}; ok(mapVals.every(([, mid, id])=> want[mid] === id) && mapVals.length === 14, 'VFX7_MAPS: every atmosphere stays on its own map by id (Old Bramble keeps its moths at Map 31)'); }
['win', 'lose', 'castleDust'].forEach(id=> ok(lookKeys.includes(id), 'look: ' + id));
{ const props = JSON.parse(rd('docs/design/vfx-proposals-2026-12-06.json')).entries; for(const i of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 19]){ const e = props.find(x=> x.id === 'prop-' + String(i).padStart(2, '0')); ok(e && e.status === 'existing' && e.date === '2026-12-07', `proposal prop-${i}: existing, 2026-12-07`); }
  ok(props.find(x=> x.id === 'prop-28').status === 'proposed', 'prop-28 (volumetric light shafts, cost avoid) stays proposed'); }
ok(!/filter\s*:|mix-blend-mode|infinite|iterations|backdrop-filter|\.animate\(\[[^\]]*\b(width|height|left|top|margin)\s*:|getComputedStyle|offsetWidth|offsetHeight/.test(blk.replace(/\/\/[^\n]*/g, '')), 'app: the block has no filter, blend mode, loop or layout read');
const css = T.slice(T.indexOf('/* 2026-12-07 (package VFX1207)'), T.indexOf('/* 2026-11-13 (package FX9, owner 23:47 #6)'));
ok(/\.vfx7-layer\{/.test(css) && /\.vfx7-rays\{/.test(css) && /\.vfx7-dust\{/.test(css) && !/filter\s*:|mix-blend-mode|animation\s*:|:has\(/.test(css), 'CSS: the layer and sprites; no filter, blend mode, CSS loop or :has');
['dot', 'ring', 'wisp', 'leaf', 'glint', 'streak', 'band', 'chip', 'eye'].forEach(s=> ok(new RegExp('\\.vfx7-' + s + '\\{').test(css), 'CSS: shape ' + s));
ok([...blk.matchAll(/\bs:'(\w+)'/g)].every(m=> ['dot', 'ring', 'wisp', 'leaf', 'glint', 'streak', 'band', 'chip', 'eye'].includes(m[1])), 'every look uses a shape the CSS draws');
ok(/layer\.childElementCount < 28/.test(blk) && /function vfx7Draws\(\)\{ return fxAtLeast\('med'\) && !reducedMotion\(\) && !!document\.body\.animate && !document\.hidden; \}/.test(blk), 'app: sprite cap 28; draws only at Medium+, not reduced motion, not hidden');
ok(/try\{ vfx1207Round\(ev\); \}catch/.test(A) && /vfx7Hit\(boardCardEl\(ev\.targetUid\)/.test(A) && /vfx7Hit\(targetEl, ev\.dmg/.test(A) && /vfx7Land\(el,/.test(A) && /vfx7Death\(el\);/.test(A) && /vfx7End\(kind, battlefield/.test(A) && /vfx7Feeble\(boardCardEl\(ev\.attUid\)\)/.test(A), 'app: the hooks (round start, unit hit, castle hit, landing, death, end sign, Feeble)');
{ const ids = [...man.matchAll(/\['(\w+)', ["']/g)].map(m=> m[1]), hits = [...man.matchAll(/^hit\('([\w-]+)'/gm)].map(m=> m[1]);
  ok(lookKeys.every(k=> ids.includes(k)) && ids.length === lookKeys.length, `Lab: one entry for each of the ${lookKeys.length} looks (${ids.length})`);
  ok(hits.length === 7, 'Lab: the seven core-loop entries (' + hits.join(', ') + ')');
  ok(lookKeys.every(k=> cat.includes('`' + k + '`')) && /package VFX1207/.test(cat), 'catalogue: every look id and the package heading'); }
ok((()=>{ try{ new Function(man); return true; }catch(e){ console.log('   ', e.message); return false; } })(), 'the Lab manifest parses');
ok(['VFX7_LOOKS', 'vfx7Burst', 'vfx7Hit', 'vfx7Land', 'vfx7Death', 'vfx7Feeble', 'vfx7End', 'vfx1207Round'].every(f=> new RegExp('^' + f + '$', 'm').test(rd('tools/effects-lab/fx-src-extra.txt'))), 'Lab: the functions are copied in (fx-src-extra.txt)');
ok(/Package VFX1207/.test(rd('docs/CHANGELOG.md')) && /tests\/vfx1207-2026-12-07\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG, run-all.sh');

// ---- 2. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');});"
  + "saveEnergyState({current:60, lastRegenAt:Date.now()}); try{ refreshEnergyHud(); }catch(e){} window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
// the board: three of ours and two of theirs (new uids each time), laid out and rendered
const OPEN = `(async()=>{ adminModeEnabled = true; switchTab('play'); startConquestMatch('mw', '5-3'); await new Promise(r=> setTimeout(r, 2600));
  const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 600));
  const m = matchState, e = m.engine; m.resolving = true; [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; });
  const put = (pid, list)=> list.forEach(([id, slot])=>{ const c = e.makeBoardCard(id); c.wait = 0; c.hp = c.maxHp = 9; c.slot = slot; const pl = m.players[pid]; (slot === 0 ? pl.row.center : slot < 0 ? pl.row.left : pl.row.right).push(c); });
  put(1, [['gravel-mole', -1], ['fumarole-ibex', 0], ['ore-smelter-mole', 1]]); put(2, [['ore-smelter-mole', -1], ['chamois-leaper', 0]]); m.replayCards = null; renderMatchUI(); await new Promise(r=> setTimeout(r, 1000)); return true; })()`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(reduce)=>{ const pg = await b.newPage({viewport: {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && typeof vfx7Burst === 'function' && window.FX && FX.V, null, {timeout: 120000}); await pg.evaluate(OWNJS); await pg.evaluate(OPEN); return pg; };
  const level = (pg, l)=> pg.evaluate(l=>{ localStorage.setItem('bramblewood_fx_level', l); applyFxLevel(); }, l);
  // counts the layer's sprites and the ring / spark nodes added by `js`, sampled over `ms`
  const watch = async(pg, js, ms)=> pg.evaluate(async([js, ms])=>{ let sprites = 0, rings = 0, rays = 0, dust = 0, motes = 0; const seen = new WeakSet(); const scan = ()=>{ sprites = Math.max(sprites, document.querySelectorAll('.vfx7-s').length);
      document.querySelectorAll('.fx1206-ring, .vfx7-rays, .vfx7-dust, .vfx7-mote').forEach(e=>{ if(seen.has(e)) return; seen.add(e); if(e.classList.contains('vfx7-rays')) rays++; else if(e.classList.contains('vfx7-dust')) dust++; else if(e.classList.contains('vfx7-mote')) motes++; else rings++; }); };
    document.querySelectorAll('.vfx7-layer, .fx1206').forEach(e=> e.remove()); const mo = new MutationObserver(scan); mo.observe(document.body, {childList:true, subtree:true}); const r = await eval(js); scan();
    const t0 = performance.now(); while(performance.now() - t0 < ms){ await new Promise(r=> setTimeout(r, 40)); scan(); } mo.disconnect(); return {sprites, rings, rays, dust, motes, r}; }, [js, ms]);
  try{
    const pg = await open(false);
    // each look: drawn within the cap, gone after its passes
    const keys = await pg.evaluate(()=> Object.keys(VFX7_LOOKS));
    ok(keys.length === lookKeys.length, 'page: VFX7_LOOKS has the ' + lookKeys.length + ' looks');
    const odd = [];
    for(const k of keys){ const r = await pg.evaluate(k=>{ document.querySelectorAll('.vfx7-layer').forEach(e=> e.remove()); const bf = document.getElementById('battlefieldEl').getBoundingClientRect(); const hi = vfx7Burst(k, bf, {level:'high', salt:1}); const lo = vfx7Burst(k, bf, {level:'med', salt:1}); return {hi, lo, live: document.querySelectorAll('.vfx7-s').length}; }, k);
      if(!(r.hi > 0 && r.hi <= 28 && r.live <= 28)) odd.push(k + ' high ' + r.hi + ' live ' + r.live);
      await pg.evaluate(()=> document.querySelectorAll('.vfx7-layer').forEach(e=> e.remove())); const m = await pg.evaluate(k=>{ const bf = document.getElementById('battlefieldEl').getBoundingClientRect(); return [vfx7Burst(k, bf, {level:'med', salt:1}), (document.querySelectorAll('.vfx7-layer'), 0)]; }, k);
      await pg.evaluate(()=> document.querySelectorAll('.vfx7-layer').forEach(e=> e.remove())); const h = await pg.evaluate(k=> vfx7Burst(k, document.getElementById('battlefieldEl').getBoundingClientRect(), {level:'high', salt:1}), k);
      if(!(m[0] <= h)) odd.push(k + ' medium ' + m[0] + ' vs high ' + h); }
    ok(!odd.length, 'page: every look draws 1-28 sprites at High and fewer at Medium' + (odd.length ? ' (' + odd.slice(0, 4).join('; ') + ')' : ''));
    // leaves nothing behind
    await pg.evaluate(()=>{ document.querySelectorAll('.vfx7-layer').forEach(e=> e.remove()); const bf = document.getElementById('battlefieldEl').getBoundingClientRect(); ['monsoon', 'owlCalls', 'map24', 'frogChorus'].forEach(k=> vfx7Burst(k, bf, {level:'high', salt:2})); });
    await pg.waitForTimeout(6500); ok(await pg.evaluate(()=> !document.querySelector('.vfx7-layer') && !document.querySelector('.vfx7-s')), 'page: four looks at once leave no layer and no sprite after 6.5 s');
    // a real round start in the Murgle Mayhem fight (Frog Chorus)
    ok(await pg.evaluate(()=> vfx7LooksFor(matchState).includes('cypressKnees')), 'page: the Gatorback Swamp fight (map mw) has the Cypress Knees look: ' + await pg.evaluate(()=> vfx7LooksFor(matchState).join(',')));
    const round = (js)=> `(()=>{ delete matchState._vfx7; matchState.over = false; renderVfxForEvent({type:'roundStart', round:${js}}); return 1; })()`;
    await level(pg, 'high'); let w = await watch(pg, round(2), 1500); ok(w.sprites > 0, `page: a round start at High draws the field's look (${w.sprites} sprites)`);
    await level(pg, 'med'); const wm = await watch(pg, round(2), 1500); ok(wm.sprites > 0 && wm.sprites <= w.sprites, `page: at Medium it draws too, no more than High (${wm.sprites} of ${w.sprites})`);
    for(const l of ['low', 'none']){ await level(pg, l); const z = await watch(pg, round(2), 1200); ok(z.sprites === 0, `page: at Effects ${l} a round start draws no sprite (${z.sprites})`); }
    await level(pg, 'high'); await pg.evaluate(()=>{ window.__hid = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden'); Object.defineProperty(document, 'hidden', {configurable:true, get: ()=> true}); });
    { const z = await watch(pg, round(2), 1000); ok(z.sprites === 0, `page: in a hidden tab nothing starts (${z.sprites})`); } await pg.evaluate(()=>{ delete document.hidden; });
    // the hit tiers, landing, death (High)
    await level(pg, 'high'); const card = `boardCardEl(matchState.players[2].row.center[0] ? matchState.players[2].row.center[0].uid : [...matchState.players[2].row.left, ...matchState.players[2].row.right][0].uid)`;
    ok(await pg.evaluate(`!!${card}`), 'page: a foe unit stands on the board');
    const tier = async(dmg, o)=> watch(pg, `(()=>{ vfx7Hit.__x = 1; return vfx7Hit(${card}, ${dmg}, ${JSON.stringify(o)}); })()`, 700);
    await pg.waitForTimeout(500);
    let t = await tier(2, {type:'physical'}); ok(t.rings === 0 && t.rays === 0, 'page: a light hit (2) adds nothing');
    await pg.waitForTimeout(450); t = await tier(5, {type:'physical'}); ok(t.rings === 1 && t.rays === 0, `page: a 5 hit adds one ring (${t.rings} ring, ${t.rays} rays)`);
    await pg.waitForTimeout(450); t = await tier(10, {type:'fire'}); ok(t.rings === 1 && t.rays === 1, `page: a 10 hit adds a ring and a ray burst at High (${t.rings}, ${t.rays})`);
    await pg.waitForTimeout(450); t = await tier(12, {type:'physical', crit:true}); ok(t.rings === 2 && t.rays === 2, `page: a crit adds the gold double ring and two ray bursts (${t.rings}, ${t.rays})`);
    await pg.waitForTimeout(450); t = await tier(12, {type:'physical', blocked:true}); ok(t.rings === 0, 'page: a fully blocked hit adds nothing');
    await pg.waitForTimeout(450); t = await watch(pg, `vfx7Hit(hqTileEl('B'), 3, {type:'physical', hq:true})`, 700); ok(t.rings === 1 && t.rays === 1, `page: a castle blow (3) is a heavy one (${t.rings}, ${t.rays})`);
    await level(pg, 'med'); await pg.waitForTimeout(450); t = await tier(10, {type:'fire'}); ok(t.rings === 1 && t.rays === 0, `page: at Medium a 10 hit is a ring, no rays (${t.rings}, ${t.rays})`);
    await level(pg, 'low'); await pg.waitForTimeout(450); t = await tier(12, {type:'physical', crit:true}); ok(t.rings === 0 && t.rays === 0, 'page: at Low a crit adds nothing (its number, flash and sound stay)');
    await level(pg, 'high'); await pg.waitForTimeout(450); t = await watch(pg, `vfx7Land(${card}, 20)`, 700); ok(t.rings === 1 && t.dust === 2, `page: a landing: a dust ring and 2 chips (${t.rings}, ${t.dust})`);
    await pg.waitForTimeout(450); t = await watch(pg, `vfx7Death(${card})`, 1300); ok(t.rings === 1 && t.motes === 3, `page: a death: a ground ring and 3 motes (${t.rings}, ${t.motes})`);
    await pg.waitForTimeout(450); t = await watch(pg, `vfx7End('victory', document.querySelector('.battlefield'), [])`, 1500); ok(t.sprites > 0, `page: the win draws its glints (${t.sprites})`);
    t = await watch(pg, `vfx7End('defeat', document.querySelector('.battlefield'), [hqTileEl('A')])`, 1500); ok(t.sprites > 0, `page: a defeat with a fallen castle draws ash and rubble (${t.sprites})`);
    await pg.waitForTimeout(4000);

    // ---- 3. a busy fight's frame budget
    await level(pg, 'high'); const runBusy = on=> pg.evaluate(async on=>{ const keep = vfx7Draws; if(!on) window.vfx7Draws = ()=> false; const frames = [], lt = []; try{ new PerformanceObserver(l=> l.getEntries().forEach(e=> lt.push(e.duration))).observe({entryTypes:['longtask']}); }catch(e){}
      let prev = 0, stop = false, maxLive = 0; const f = t=>{ if(prev) frames.push(t - prev); prev = t; maxLive = Math.max(maxLive, document.querySelectorAll('.vfx7-s').length); if(!stop) requestAnimationFrame(f); }; requestAnimationFrame(f);
      const bf = document.getElementById('battlefieldEl').getBoundingClientRect(), units = [...document.querySelectorAll('#rowMine .board-card[data-uid], #rowEnemy .board-card[data-uid]')];
      const T0 = performance.now(); let i = 0;
      while(performance.now() - T0 < 3000){ Object.keys(VFX7_LOOKS).slice(i % 40, i % 40 + 3).forEach(k=> vfx7Burst(k, bf, {level:'high', salt:i})); units.slice(0, 6).forEach((u, j)=> vfx7Hit(u, 5 + 3*j, {type:'fire', crit: j === 2})); vfx7Land(units[0], 20); i++; await new Promise(r=> setTimeout(r, 250)); }
      stop = true; await new Promise(r=> setTimeout(r, 100)); const s = frames.slice().sort((a, b)=> a - b), p95 = s[Math.floor(s.length*.95)] || 0;
      return {frames: frames.length, p95: Math.round(p95), max: Math.round(Math.max(0, ...frames)), long: Math.round(lt.reduce((a, c)=> a + c, 0)), maxLive, nodes: document.querySelectorAll('.vfx7-s, .fx1206').length, restore: (window.vfx7Draws = keep, 0)}; }, on);
    const off = await runBusy(false); await pg.waitForTimeout(3000); const busy = await runBusy(true);
    console.log(`  busy fight (3 s of every look + a volley of hits every 250 ms), off then on: ${off.frames} / ${busy.frames} frames, p95 ${off.p95} / ${busy.p95} ms, long tasks ${off.long} / ${busy.long} ms, most live sprites ${busy.maxLive}`);
    ok(busy.maxLive <= 28, 'busy: the live sprites never pass the cap of 28 (' + busy.maxLive + ')');
    ok(busy.p95 <= off.p95*4 + 400 && busy.long <= off.long + 6000, `busy: against the same volley with nothing drawn (this box is shared): p95 ${busy.p95} <= 4 x ${off.p95} + 400 ms, long tasks ${busy.long} <= ${off.long} + 6000 ms (the box load was ~10 when this was set; alone the volley shows p95 17 ms and no long task)`);
    await pg.waitForTimeout(6500); ok(await pg.evaluate(()=> document.querySelectorAll('.vfx7-s, .vfx7-layer, .fx1206').length === 0), 'busy: everything is gone 6.5 s after the last pass');
    await pg.close();

    // reduced motion: no accent, no hit look
    const rp = await open(true); await rp.evaluate(OWNJS);
    { const z = await watch(rp, `(()=>{ delete matchState._vfx7; renderVfxForEvent({type:'roundStart', round:2}); return vfx7Hit(boardCardEl(matchState.players[2].row.center.concat(matchState.players[2].row.left, matchState.players[2].row.right)[0].uid), 12, {crit:true}) + vfx7Land(document.querySelector('#rowMine .board-card'), 20) + vfx7End('victory', document.querySelector('.battlefield'), []); })()`, 1500);
      ok(z.sprites === 0 && z.rings === 0 && z.rays === 0 && z.dust === 0 && z.r === 0, `page: reduced motion draws no accent, ring, spark or dust (${JSON.stringify(z)})`); }
    await rp.close();
    ok(errs.length === 0, 'page: no page errors' + (errs.length ? ': ' + errs[0] : ''));
  }catch(e){ ok(false, 'page run: ' + (e && e.stack || e)); }
  await b.close(); srv.close();
  console.log(fail ? `vfx1207: ${fail} of ${n} FAILED` : `vfx1207: ${n} checks OK`); process.exit(fail ? 1 : 0);
})();
