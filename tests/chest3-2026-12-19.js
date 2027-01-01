#!/usr/bin/env node
// 2026-12-19 (package CHEST3, owner 03:06: "do the chest opeing animation for dungeons - then depending on the size (and design) of the chest, it shows,
// 1x3, 2x3, 3x4... etc size of slots"): the dungeon chest kinds (FX.V.chestSlots = chestOpen in slot mode).
//   1. files: CHEST_KINDS (four grids), chestSlots as chestOpen's slot mode, the template block, the four names in TX and 12 packs, the Lab entry,
//      inventory row, catalogue, CHANGELOG, run-all.sh
//   2. the built page at 390 px: each kind's grid size and look; the pick (smallest grid that holds the loot, one size up for a moment); the chest
//      opens before any slot shows (CHEST4, 2026-12-24: into its own grid; the slots pop in there face-down, then show); every dungeon reward path opens a chest (a real daily
//      dungeon floor, a mini-boss floor, a chest node, the group dungeon); reduced motion fades; Effects None skips; Esc / tap skip then close;
//      Collect closes and nothing sticks after a reload; bounded DOM; at 390 x 844, 1366 x 768 and 844 x 390 the grid, chest and Collect fit
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
// ---- 1. files
const V = rd('bramblewood-fx-v.js'), app = rd('arena_app.js'), tpl = rd('arena_template.html'), TXT = rd('bramblewood-texts.js');
ok(/\{id:'wood', rows:1, cols:3,/.test(V) && /\{id:'iron', rows:2, cols:3,/.test(V) && /\{id:'gilded', rows:3, cols:4,/.test(V) && /\{id:'bramble', rows:4, cols:4,/.test(V), 'CHEST_KINDS: wood 1x3, iron 2x3, gilded 3x4, bramble 4x4');
ok(/\nM\.chestSlots = function\(items, o\)\{ return M\.chestOpen\(items, Object\.assign\(\{\}, o, \{slots:true\}\)\); \};/.test(V), 'chestSlots is chestOpen in slot mode (one overlay, one skip / close)');
{ const sec = V.slice(V.indexOf('// 10. CHEST1'), V.indexOf('// Which events FX.V draws')); ok(!/filter\s*:|mix-blend-mode|requestAnimationFrame/.test(sec), 'section 10: no filter, no blend mode, no frame loop'); }
ok(tpl.indexOf('/* CHEST3:BEGIN') > tpl.indexOf('/* CHEST2:END */') && tpl.includes('/* CHEST3:END */') && !/\.c2-grid\{/.test(tpl), 'the template: the CHEST3 block after CHEST2, the old flex row gone');
const KEYS = ['wood', 'iron', 'gilded', 'bramble'].map(k=> 'ui.chest3-' + k);
ok(KEYS.every(k=> new RegExp('"' + k + '": "').test(TXT)) && KEYS.every(k=> new RegExp("TX\\('" + k + "'\\)").test(app)), 'the four chest names are TX keys the game passes');
{ const en = KEYS.map(k=> (TXT.match(new RegExp('"' + k + '": "([^"]+)"')) || [])[1]);
  const packs = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].map(c=> JSON.parse(rd('lang/' + c + '.json')));
  ok(en.every(Boolean) && packs.every(p=> en.every(e=> p[e] && p[e] !== e)), 'the four names in all 12 packs'); }
ok(/out\.moment = !!\(n && \(\/boss\$\/\.test\(n\.kind \|\| ''\) \|\| n\.kind === 'dungeon'\)\)/.test(app) && /\n    loot\.moment = won && !more; \/\/ 2026-12-19 \(package CHEST3\)/.test(app), 'the game marks a moment: a boss / mini-boss / a dungeon\'s last door, the group dungeon run cleared');
{ const man = rd('tools/effects-lab/manifest/chest3.js'), inv = JSON.parse(rd('docs/effects-inventory-2026-10-15.json'));
  let parses = true; try{ new Function(man); }catch(e){ parses = false; } ok(parses, 'the Lab manifest parses (a syntax error drops the whole entry)');
  ok(/id:'chest-kinds'/.test(man) && ['C3W', 'C3I', 'C3G', 'C3B', 'C3L', 'C3R', 'C3S'].every(k=> man.includes(`key:'${k}'`)) && /chestSlots\(/.test(man), 'the Effects Lab registers chest-kinds, one variant a kind, Low, reduced, skip');
  ok(inv.some(e=> e.id === 'chest-kinds' && e.lab === 'chest3.js' && e.status === 'live'), 'its inventory row'); }
ok(/package CHEST3/.test(rd('docs/effects-catalogue.md')) && /(^|\n)## 2026-12-19 Package CHEST3/.test(rd('docs/CHANGELOG.md')) && /tests\/chest3-2026-12-19\.js/.test(rd('tests/run-all.sh')), 'catalogue, CHANGELOG, run-all.sh');

// ---- 2. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); localStorage.setItem('bw_sfxVolume','0');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
// n items as the game builds them: Leaves and Dust plenty, then Rare cards; top: the rarity of one more card (or none)
const LOOT = `window.__loot = (n, top)=>{ const defs = Object.values(getCardDefs()).filter(d=> !d.test), it = chest1Items({gold: 90, dust: 30, gems: 3, blossoms: 5, metal: 2, food: 4});
  const rares = defs.filter(d=> d.rarity === 'rare'); let k = 0; while(it.length < n - (top ? 1 : 0)) it.push(chest1Item('🦊', 'rare', 0, 'Rare ' + (k++)));
  const out = it.slice(0, n - (top ? 1 : 0)); if(top) out.push(chest1Item('🐉', top, 0, 'Top card')); out.slots = true; return out; };
  window.__lab = {skip: 'Tap to skip', collect: 'Collect', kinds: {wood: TX('ui.chest3-wood'), iron: TX('ui.chest3-iron'), gilded: TX('ui.chest3-gilded'), bramble: TX('ui.chest3-bramble')}};`;
const GONE = `(()=> ({open: !!document.querySelector('.fxv-chest'), inert: [...document.body.children].filter(e=> e.inert).length, state: FX.V.chestState().open, timers: FX.V.chestState().timers}))()`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(vp, reduce)=>{ const pg = await b.newPage({viewport: vp || {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof chest1Play === 'function' && window.FX && FX.V && FX.V.chestSlots, null, {timeout: 120000});
    await pg.evaluate(LOOT); await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ switchTab('play'); }catch(e){} }); await pg.waitForTimeout(600); return pg; };
  try{
    const pg = await open();
    // a. each kind: its grid (cells, columns), the loot in the first cells, the rest empty; its own look (the body sprite) and name
    const kinds = await pg.evaluate(()=>{ const out = {}; [['wood', 2], ['iron', 5], ['gilded', 8], ['bramble', 11]].forEach(([k, nn])=>{
        FX.V.chestSlots(__loot(nn), {kind: k, level: 'high', dwell: 0, labels: __lab}); const r = document.querySelector('.fxv-chest'), st = FX.V.chestState();
        const cells = [...r.querySelectorAll('.c3-cell')], g = r.querySelector('.c3-grid');
        out[k] = {kind: r.dataset.kind, rows: st.plan.rows, cols: st.plan.cols, cells: cells.length, cols2: getComputedStyle(g).gridTemplateColumns.split(' ').length,
          full: cells.filter(c=> c.querySelector('.c4-slot')).length, empty: cells.filter(c=> c.classList.contains('is-empty') && !c.children.length).length,
          firstFull: cells.findIndex(c=> c.classList.contains('is-empty')), body: r.querySelector('.fxv-chest-body').style.boxShadow, label: r.getAttribute('aria-label'),
          name: (r.querySelector('.c3-name') || {}).textContent, px: parseFloat(r.style.getPropertyValue('--px')), nodes: r.querySelectorAll('*').length, anims: st.anims.length}; });
      FX.V.chestStop(); return out; });
    const want = {wood: [1, 3, 2], iron: [2, 3, 5], gilded: [3, 4, 8], bramble: [4, 4, 11]};
    Object.entries(want).forEach(([k, [rw, cl, nn]])=>{ const x = kinds[k];
      ok(x.kind === k && x.rows === rw && x.cols === cl && x.cells === rw*cl && x.cols2 === cl && x.full === nn && x.empty === rw*cl - nn && x.firstFull === nn, `${k}: a ${rw}x${cl} grid, ${nn} loot slots first, ${rw*cl - nn} bare cells after (${JSON.stringify(x).slice(0, 220)})`);
      ok(x.label === x.name && x.label && x.label.length > 4, `${k}: the dialog is named for its chest (${x.label})`); });
    ok(new Set(Object.values(kinds).map(x=> x.body)).size === 4, 'each kind its own look (four different body sprites)');
    ok(kinds.wood.px < kinds.iron.px && kinds.iron.px <= kinds.gilded.px && kinds.gilded.px < kinds.bramble.px, `a bigger kind is a bigger chest (px ${['wood', 'iron', 'gilded', 'bramble'].map(k=> kinds[k].px)})`);
    ok(kinds.bramble.nodes <= 400 && kinds.bramble.anims <= 300, `bounded: the 4x4 chest ${kinds.bramble.nodes} nodes, ${kinds.bramble.anims} animations`);
    // b. the pick: the smallest grid that holds the loot, one size up for a moment or a Legendary-tier item; 16 at most
    const pick = await pg.evaluate(()=>{ const k = (nn, top, moment)=>{ FX.V.chestSlots(__loot(nn, top), {level: 'high', dwell: 0, moment}); const p = FX.V.chestState().plan; FX.V.chestStop(); return p.kind + p.items; };
      return [k(1), k(3), k(4), k(6), k(7), k(12), k(2, null, true), k(5, null, true), k(3, 'epic'), k(3, 'legendary'), k(8, 'legendary'), k(13), k(20)]; });
    ok(pick.join(',') === 'wood1,wood3,iron4,iron6,gilded7,gilded12,iron2,gilded5,wood3,iron3,bramble8,bramble13,bramble16', `the pick (${pick})`);
    // c. the sequence (the timeline paused and stepped): the chest lands and bursts before any slot shows; the slots fly out of its mouth face-down into their cells; then they flip
    const seq = await pg.evaluate(()=>{ FX.V.chestSlots(__loot(5, 'epic'), {level: 'high', dwell: 0, labels: __lab}); const st = FX.V.chestState(), p = st.plan, r = document.querySelector('.fxv-chest');
      st.anims.forEach(a=> a.pause()); const go = t=> st.anims.forEach(a=>{ try{ a.currentTime = t; }catch(e){} });
      const toks = [...r.querySelectorAll('.c4-slot')], frame = r.querySelector('.c4-box'), grid = r.querySelector('.c3-grid');
      const op = e=> +getComputedStyle(e).opacity, mid = e=>{ const q = e.getBoundingClientRect(); return {x: q.left + q.width/2, y: q.top + q.height/2}; };
      go(p.burst - 60); const before = {grid: op(frame), toks: Math.max(...toks.map(op)), lid: op(r.querySelector('.fxv-chest-lid')), name: op(r.querySelector('.c3-name'))};
      const inCell = t=>{ const a = mid(t), c = mid(t.parentElement); return Math.abs(a.x - c.x) < 1.5 && Math.abs(a.y - c.y) < 1.5; }; // centres: a pop scales about the centre
      go(p.ins[0] + 60); const popIn = op(toks[0]) === 1 && toks.slice(1).every(t=> op(t) === 0), inside = (()=>{ const f = frame.getBoundingClientRect(), a = mid(toks[0]); return a.x > f.left && a.x < f.right && a.y > f.top && a.y < f.bottom; })();
      const first = Math.min(...p.flips); go(first - 1); const down = toks.every(t=> op(t.querySelector('.c2-back')) === 1 && op(t.querySelector('.c2-front')) === 0) && inCell(toks[0]) && op(toks[0]) === 1, gridIn = op(frame) * op(grid);
      const after = p.flips.every((f, i)=> f >= p.ins[i] + 110); go(Math.max(...p.ins) + 250); const cellOk = toks.every(t=> inCell(t) && op(t) === 1);
      go(p.total); const up = toks.every(t=> op(t.querySelector('.c2-front')) === 1 && inCell(t)); const out = {p: {wobbles: p.wobbles, burst: p.burst, first, settle: p.settle, kind: p.kind}, before, popIn, inside, down, after, cellOk, gridIn, up};
      FX.V.chestStop(); return out; });
    ok(seq.p.kind === 'iron' && seq.p.wobbles === 1 && seq.before.grid === 0 && seq.before.toks === 0 && seq.before.lid === 1, `before the burst: the Iron-Bound chest wobbled, lid shut, no open chest (its name is on its lid) or slot yet (${JSON.stringify(seq.before)})`);
    ok(seq.popIn && seq.inside, 'then the slots pop in one by one inside the open chest (CHEST4)');
    ok(seq.down && seq.after && seq.cellOk && seq.gridIn === 1 && seq.up && seq.p.first > seq.p.burst, `the slots sit in their cells face-down, each shows only after it is in, then all are up (${JSON.stringify(seq)})`);
    // d. Esc / tap: skip to all revealed, then close; Collect closes; nothing left
    for(const how of ['Escape', 'tap', 'collect']){
      await pg.evaluate(()=>{ window.__res = null; chest1Play(__loot(4)).then(v=> window.__res = v); }); await pg.waitForTimeout(300);
      if(how === 'Escape') await pg.keyboard.press('Escape'); else await pg.evaluate(async()=>{ for(let k = 0; k < 3; k++){ const r = document.querySelector('.fxv-chest'); r.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true})); window.dispatchEvent(new PointerEvent('pointerup')); await new Promise(r=> setTimeout(r, 40)); } for(let k = 0; k < 200; k++){ const s = FX.V.chestState(); if(!s || s.anims[0].currentTime > s.plan.burst + 80) break; await new Promise(r=> setTimeout(r, 40)); } document.querySelector('.fxv-chest').dispatchEvent(new PointerEvent('pointerdown', {bubbles: true})); }); // 2027-01-02 (OPEN1): three taps open it, the next one skips
      await pg.waitForTimeout(350);
      const s = await pg.evaluate(()=>{ const r = document.querySelector('.fxv-chest'); return {settled: r.classList.contains('is-settled'), up: [...r.querySelectorAll('.c2-front')].every(e=> +getComputedStyle(e).opacity === 1), grid: +getComputedStyle(r.querySelector('.c3-grid')).opacity, sr: r.querySelector('.c2-sr').textContent}; });
      if(how === 'Escape') await pg.keyboard.press('Escape'); else if(how === 'tap') await pg.evaluate(()=> document.querySelector('.fxv-chest').dispatchEvent(new PointerEvent('pointerdown', {bubbles: true}))); else await pg.evaluate(()=> document.querySelector('.fxv-chest-go').click());
      await pg.waitForTimeout(600); const g = await pg.evaluate(GONE), res = await pg.evaluate(()=> window.__res);
      ok(s.settled && s.up && s.grid === 1 && s.sr.includes('+90') && !g.open && g.inert === 0 && !g.state && g.timers === 0 && res === true, `${how}: skips to all revealed, then closes; nothing left (${JSON.stringify([s, g, res])})`); }
    // e. every dungeon reward path opens a chest: a real daily dungeon floor (Murgle Mayhem floor 1, Admin's win)
    const real = await pg.evaluate(async()=>{ adminModeEnabled = true; const map = CONQUEST_MAPS.find(m=> m.id === 'mm'); if(!map) return {err: 'no mm'};
      FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id, c])=>{ for(let i = 0; i < c; i++) unlockCardForPlayer(id, 'test'); });
      try{ const s = loadDungeonTickets(); s.n = 3; saveDungeonTickets(s); }catch(e){} try{ saveEnergyState({current: 60, lastRegenAt: Date.now()}); }catch(e){}
      startConquestMatch('mm', map.nodes[0].key); await new Promise(r=> setTimeout(r, 2600)); const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 600));
      if(!matchState) return {err: 'no match'}; adminAutoWin(); let chest = null;
      for(let i = 0; i < 100 && !chest; i++){ await new Promise(r=> setTimeout(r, 100)); const r = document.querySelector('.fxv-chest'); if(r) chest = {slots: r.classList.contains('fxv-chest2'), kind: r.dataset.kind, cells: r.querySelectorAll('.c3-cell').length, results: !!document.querySelector('.winloss-overlay')}; }
      if(!chest) return {err: 'no chest'};
      document.querySelector('.fxv-chest').dispatchEvent(new PointerEvent('pointerdown', {bubbles: true})); await new Promise(r=> setTimeout(r, 400)); document.querySelector('.fxv-chest-go').click();
      let wl = false; for(let i = 0; i < 40 && !wl; i++){ await new Promise(r=> setTimeout(r, 100)); wl = !!document.querySelector('.winloss-overlay'); }
      const out = {chest, wl, gone: !document.querySelector('.fxv-chest')}; try{ endMatch(); }catch(e){} adminModeEnabled = false; return out; });
    ok(real.chest && real.chest.slots && ['wood', 'iron'].includes(real.chest.kind) && real.chest.cells >= 3 && !real.chest.results && real.wl && real.gone, `a real daily dungeon floor won: a chest of its kind with its grid, then the results (${JSON.stringify(real)})`);
    // the other paths: a mini-boss floor (a moment), a chest node, the group dungeon's floor and its run cleared
    const paths = await pg.evaluate(async()=>{ const won = {mode: 'conquest', winner: 1, conquestRewardEarned: {gold: 60, dust: 20}, rewardCardIds: []};
      const boss = Object.assign({}, won, {dungeonOutcome: {won: true, floor: 10}, conquestNode: {mapId: 'mm', nodeId: '6-MM-10'}}), floor = Object.assign({}, won, {dungeonOutcome: {won: true, floor: 3}, conquestNode: {mapId: 'mm', nodeId: '6-MM-3'}});
      const node = Object.assign({}, won, {conquestNode: {mapId: 'm11', nodeId: '20-10'}}), ib = chest1ItemsOfMatch(boss), iff = chest1ItemsOfMatch(floor);
      const o = {boss: chest1ForMatch(boss) && ib.slots && ib.moment, floor: chest1ForMatch(floor) && iff.slots && !iff.moment, node: chest1ForMatch(node) && chest1ItemsOfMatch(node).moment};
      const gd = async(idx)=>{ GD.typeId = 'hollow'; GD.s = {isHost: true, nextFloor(){}, leave(){}}; GD.floorEnd = {result: 'won', idx, pay: {gold: 50, dust: 20}}; gdRewardsShow(); await new Promise(r=> setTimeout(r, 120));
        const r = document.querySelector('.fxv-chest'), k = r && r.dataset.kind; GD.s = null; gdRewardsClose(); GD.floorEnd = null; await new Promise(r=> setTimeout(r, 100)); return k; };
      o.gdFloor = await gd(0); o.gdRun = await gd(gdPartCount('hollow') - 1); o.left = !!document.querySelector('.fxv-chest, .gd-rw-overlay'); return o; });
    ok(paths.boss && paths.floor && paths.node && paths.gdFloor === 'wood' && paths.gdRun === 'iron' && !paths.left, `a mini-boss floor and a chest node are moments (one size up), a plain floor is not; the group dungeon: a floor's Wooden Chest, the run cleared one size up (${JSON.stringify(paths)})`);
    // f. Effects None: no chest
    await pg.evaluate(()=>{ localStorage.setItem('bramblewood_fx_level', 'none'); applyFxLevel(); });
    const none = await pg.evaluate(async()=>{ const v = await chest1Play(__loot(5)); return {v, open: !!document.querySelector('.fxv-chest')}; }); ok(none.v === false && !none.open, 'Effects None: no chest, no grid');
    await pg.evaluate(()=>{ localStorage.setItem('bramblewood_fx_level', 'high'); applyFxLevel(); });
    // g. a reload mid-chest: nothing sticks
    await pg.evaluate(()=>{ chest1Play(__loot(6)); }); await pg.waitForTimeout(300); await pg.reload(); await pg.waitForFunction(()=> typeof chest1Play === 'function' && window.FX && FX.V && FX.V.chestSlots, null, {timeout: 120000}); await pg.waitForTimeout(500);
    const rl = await pg.evaluate(GONE); ok(!rl.open && rl.inert === 0 && !rl.state, `after a reload no chest and no inert page (${JSON.stringify(rl)})`);
    await pg.close();
    // h. reduced motion: open from the start, opacity only, the faces fade one by one, settled quickly
    const rg = await open(null, true);
    const red = await rg.evaluate(async()=>{ chest1Play(__loot(8, 'legendary')); await new Promise(r=> setTimeout(r, 60)); const st = FX.V.chestState(), r = document.querySelector('.fxv-chest'), props = new Set();
      st.anims.forEach(a=> a.effect.getKeyframes().forEach(k=> Object.keys(k).forEach(p=>{ if(!['offset', 'easing', 'composite', 'computedOffset'].includes(p)) props.add(p); })));
      const o = {level: st.plan.level, kind: st.plan.kind, props: [...props].sort().join(','), lid: +getComputedStyle(r.querySelector('.c4-box')).opacity, grid: +getComputedStyle(r.querySelector('.c3-grid')).opacity, bits: r.querySelectorAll('.fxv-chest-bit').length, settle: st.plan.settle};
      await new Promise(x=> setTimeout(x, o.settle + 200)); o.up = [...r.querySelectorAll('.c2-front')].every(e=> +getComputedStyle(e).opacity === 1); o.flicker = [...r.querySelectorAll('.c2-reel')].some(e=> e.textContent); FX.V.chestStop(); return o; });
    ok(red.level === 'reduced' && red.kind === 'bramble' && red.props === 'color,opacity' && red.lid === 1 && red.grid === 1 && red.bits === 0 && red.settle <= 1400 && red.up && !red.flicker, `reduced motion: open from the start, the grid there, only opacity fades and colour steps (CHEST4), no sparks or flicker (${JSON.stringify(red)})`);
    await rg.close();
    // i. the layout: every kind's grid, chest and Collect inside the screen, at 390 x 844, 1366 x 768 and a landscape phone (844 x 390: side by side)
    for(const vp of [{width: 390, height: 844}, {width: 1366, height: 768}, {width: 844, height: 390}]){
      const lp = await open(vp);
      const fit = await lp.evaluate(()=> ['wood', 'iron', 'gilded', 'bramble'].map(k=>{ FX.V.chestSlots(__loot({wood: 3, iron: 6, gilded: 12, bramble: 16}[k]), {kind: k, level: 'high', dwell: 0, labels: __lab});
        const st = FX.V.chestState(); st.anims.forEach(a=> a.finish()); const r = document.querySelector('.fxv-chest'), q = s=> r.querySelector(s).getBoundingClientRect();
        const g = q('.c3-grid'), bx = q('.c4-box'), lid = q('.c4-lid'), go = q('.fxv-chest-go'), nm = q('.c3-name'); const ts = parseFloat(r.style.getPropertyValue('--ts'));
        const o = {k, ts, top: Math.round(Math.min(lid.top, bx.top)), bottom: Math.round(Math.max(go.bottom, bx.bottom)), right: Math.round(bx.right), left: Math.round(bx.left), // CHEST4: the grid inside the open chest, its name on the lid, Collect below
          apart: g.left >= bx.left && g.right <= bx.right && g.top >= bx.top && g.bottom <= bx.bottom && nm.top >= lid.top - 1 && nm.bottom <= lid.bottom + 1 && bx.bottom <= go.top + 1};
        FX.V.chestStop(); return o; }));
      ok(fit.every(f=> f.top >= 0 && f.bottom <= vp.height && f.left >= 0 && f.right <= vp.width && f.apart && f.ts >= (vp.height < 560 ? 26 : 36)), `${vp.width} x ${vp.height}: the open chest (its grid inside, its name on the lid) and Collect fit and do not overlap (${JSON.stringify(fit)})`);
      await lp.close(); }
    ok(errs.length === 0, 'no page errors ' + errs.slice(0, 2).join(' | '));
  }catch(e){ ok(false, 'threw ' + (e.stack || e)); }
  await b.close(); srv.close();
  console.log(fail ? `chest3: ${fail} of ${n} checks failed` : `chest3: ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
