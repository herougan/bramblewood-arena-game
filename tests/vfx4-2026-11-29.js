#!/usr/bin/env node
// 2026-11-29 (package VFX4, the standing VFX line: boss VFX, owner 11-27 09:55): the boss looks, one a family.
//   1. files: the looks and cues, the family table, the game's three call sites (bossArrive, eliteEntrance, the gimmick through fxBatchVfx),
//      the Lab entries with their inventory rows, the catalogue, the design section, the CHANGELOG, run-all.sh
//   2. the built page, a fight board: the crown, the family's big look by fight key, an elite's Low look, the small looks on a boss gimmick
//      and on a family boss's leader landing, through the game's gates (fxHook / bossGimmickVfx / fxBatchVfx) at Effects High, less at Low,
//      nothing at None or with reduced motion; not for a fight with no family, the bramble's own losses, the player's side or a second landing
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

// ---- 1. files
const V = rd('bramblewood-fx-v.js'), app = rd('arena_app.js');
const FNS = ['bossCrown', 'cageSnap', 'boneRattle', 'mageSigil', 'seaSwell', 'bossAct', 'bossFamily'];
ok(FNS.every(f=> new RegExp('\\nM\\.' + f + ' = function').test(V)), 'FX.V has every VFX4 look: ' + FNS.filter(f=> !new RegExp('\\nM\\.' + f + ' = function').test(V)).join(', '));
ok(/\n  crownClang\(P\)\{/.test(V) && /\n  sigilChime\(P\)\{/.test(V), 'the new cues are built from SoundKit.prim (the others reuse cageSlam / boneClatter / tideLap)');
ok(/if\(kind === 'cage'\) return M\.cageClose\(castle \|\| bf, o\)/.test(V), 'bossLook: the Cage family closes the cage over the bramble');
ok(/try\{ fxHook\('bossArrive', node, lair\); \}catch\(e\)\{\}/.test(app), 'bossEntrance fires bossArrive (every boss)');
ok(/else if\(isElite\) setTimeout\(\(\)=>\{ try\{ fxHook\('eliteEntrance', node\); \}catch\(e\)\{\} \}, 360\)/.test(app), 'the versus opener fires eliteEntrance for an elite');
ok(/envCardsFire\(\[ev\], m\);\n  fxBatchVfx\(ev\); \/\/ 2026-11-29 \(VFX4\)/.test(app), 'bossGimmickVfx passes the gimmick to the FX batches');
{ const man = rd('tools/effects-lab/manifest/vfx4.js'), IDS = ['sum-boss-crown', 'st-boss-cage-snap', 'st-boss-bone-rattle', 'st-boss-mage-sigil', 'st-boss-sea-swell'];
  const reg = id=> man.includes(`id:'${id}'`) || man.includes(`two('${id}',`), inv = JSON.parse(rd('docs/effects-inventory-2026-10-15.json'));
  ok(IDS.every(reg), 'the Effects Lab registers every VFX4 entry: ' + IDS.filter(id=> !reg(id)).join(', '));
  ok(IDS.every(id=> inv.some(e=> e.id === id && e.lab === 'vfx4.js')), 'every VFX4 Lab id has its inventory row: ' + IDS.filter(id=> !inv.some(e=> e.id === id)).join(', ')); }
ok(/package VFX4 \(2026-11-29\)/.test(rd('docs/effects-catalogue.md')) && /## VFX4 boss looks/.test(rd('docs/design/vfx1-2026-11-27.md')) && /Package VFX4/.test(rd('docs/CHANGELOG.md'))
  && /tests\/vfx4-2026-11-29\.js/.test(rd('tests/run-all.sh')), 'catalogue, design section, CHANGELOG, run-all.sh');
ok(!/filter\s*:|mix-blend-mode/.test(V.slice(V.indexOf('// 7. VFX4'), V.indexOf('// Which events FX.V draws'))), 'section 7: no filter, no blend mode');

// ---- 2. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');});"
  + "saveEnergyState({current:60, lastRegenAt:Date.now()}); try{ refreshEnergyHud(); }catch(e){} window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
// three units a side; the fight's node (matchState.conquestNode) is swapped per case
const BOARD = `(async()=>{ adminModeEnabled = true; switchTab('play'); startConquestMatch('m11', '20-7'); await new Promise(r=> setTimeout(r, 2600));
  const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 500));
  const m = matchState, e = m.engine; m.resolving = true; const uids = {};
  [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; });
  const put = (pid, list)=> list.forEach(([id, slot])=>{ const c = e.makeBoardCard(id); c.wait = 0; c.hp = c.maxHp = 9; c.slot = slot;
    const pl = m.players[pid]; (slot === 0 ? pl.row.center : slot < 0 ? pl.row.left : pl.row.right).push(c); uids[pid + ':' + slot] = c.uid; });
  put(1, [['quarry-mole', -1], ['badger-sapper', 0], ['peat-cutter-vole', 1]]); put(2, [['plains-zebra', -1], ['dam-wall', 0], ['lone-grey-wolf', 1]]);
  m.replayCards = null; renderMatchUI(); await new Promise(r=> setTimeout(r, 1000));
  window.__u = uids; window.__cnt = 0; new MutationObserver(ms=> ms.forEach(x=> x.addedNodes.forEach(a=>{ if(a.classList && a.classList.contains('fxv')) window.__cnt++; }))).observe(document.body, {childList: true});
  return uids; })()`;
const U = k=> `window.__u['${k}']`;
// as TESTFIX15's vfx tests: wait up to 8 s for the nodes a look should draw, then until none has come for 400 ms
const SETTLE = async want=>{ const t0 = performance.now(), nap = ()=> new Promise(r=> setTimeout(r, 50));
  while(window.__cnt < want && performance.now() - t0 < 8000) await nap();
  let last = window.__cnt, since = performance.now(); while(performance.now() - since < 400){ await nap(); if(window.__cnt !== last){ last = window.__cnt; since = performance.now(); } }
  return last; };
const NODE = (key, more)=> `matchState.conquestNode = Object.assign({mapId:'vfx4-test', nodeId:'${key}'}, ${more || '{}'})`;
const GIM = (key, ev)=> `(()=>{ ${NODE(key)}; bossGimmickVfx(Object.assign({type:'bossGimmick', side:'B', round:3}, ${ev})); })()`;
// [name, js through the game's gate, ms to wait, nodes at High (at least), nodes at Low (exactly)]
const EVENTS = [
  ['Crown (a boss)', `fxHook('bossArrive', {key:'1-A-5', name:'The Old Hare', kind:'boss'}, false)`, 300, 10, 1],
  ['Crown (the world boss)', `fxHook('bossArrive', {key:'20-B-4', name:'The Caldera Wyrm', kind:'worldboss'}, false)`, 300, 11, 1],
  ['Cage arrival by key (5-A-4)', `fxHook('bossEntrance', {key:'5-A-4', name:'The Grove Warden', icon:'👑', kind:'boss'}, false)`, 900, 9, 2],
  ['Bones arrival by key (17-A-4)', `fxHook('bossEntrance', {key:'17-A-4', name:'The Hollow King', icon:'👑', kind:'boss'}, false)`, 900, 14, 8],
  ['Sea elite (10-6): the Low look', `fxHook('eliteEntrance', {key:'10-6', name:'Reef Shark Pack', kind:'elite'})`, 300, 1, 1],
  ['Cage gimmick (rootGrip)', GIM('5-A-4', `{gimmick:'rootGrip', uid:${U('1:0')}, defId:'badger-sapper', targetSide:'A', tangled:1}`), 200, 5, 3],
  ['Sea gimmick (undertow)', GIM('4-5', `{gimmick:'undertow', uid:${U('1:-1')}, defId:'quarry-mole', targetSide:'A', stun:1}`), 200, 9, 1],
  ['Sea gimmick on the bramble (shellUp)', GIM('2-5', `{hq:true, gimmick:'shellUp', shield:3, hits:2}`), 200, 9, 1],
];
// a family boss's leader lands: [node key, uid key, nodes at the level]
const LEAD = (key, k, side)=> `(()=>{ ${NODE(key, "{leaders:['plains-zebra']}")}; fxBatchVfx({type:'play', side:'${side || 'B'}', uid:${U(k)}, defId:'plains-zebra'}); })()`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(reduce)=>{ const pg = await b.newPage({viewport: {width: 1366, height: 768}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && window.FX && FX.V, null, {timeout: 120000}); await pg.evaluate(OWNJS); await pg.evaluate(BOARD); return pg; };
  const level = (pg, l)=> pg.evaluate(l=>{ localStorage.setItem('bramblewood_fx_level', l); applyFxLevel(); }, l);
  const count = async(pg, js, ms, want)=>{ await pg.evaluate(()=>{ document.querySelectorAll('.fxv:not(style)').forEach(e=> e.remove()); window.__cnt = 0; matchState.round = (matchState.round || 1) + 1; }); await pg.evaluate(js); await pg.waitForTimeout(ms); return pg.evaluate(SETTLE, want || 0); };
  try{
    const pg = await open(false);
    ok(await pg.evaluate(()=> typeof SoundKit.crownClang === 'function' && typeof SoundKit.sigilChime === 'function'), 'the new cues are on SoundKit');
    for(const [name, js, ms, hi, lo] of EVENTS){
      await level(pg, 'high'); const h = await count(pg, js, ms, hi); await pg.waitForTimeout(800);
      await level(pg, 'low'); const l = await count(pg, js, ms, lo); await pg.waitForTimeout(800);
      await level(pg, 'none'); const z = await count(pg, js, ms);
      ok(h >= hi, `${name}: draws at Effects High (${h} nodes, at least ${hi})`); ok(l === lo, `${name}: its smaller version at Effects Low (${l} nodes, ${lo})`); ok(z === 0, `${name}: nothing at Effects None (${z})`); }
    // a family boss's leader landing: once a unit, the boss's side only, not in a gimmick fight
    await level(pg, 'high'); const lh = await count(pg, LEAD('9-7', '2:-1'), 400, 7);
    await level(pg, 'low'); const ll = await count(pg, LEAD('9-7', '2:0'), 400, 1);
    await level(pg, 'high'); const again = await count(pg, LEAD('9-7', '2:-1'), 400), mineSide = await count(pg, LEAD('9-7', '1:0', 'A'), 400);
    const gimFight = await count(pg, `(()=>{ ${NODE('5-A-4', "{leaders:['plains-zebra'], rules:{bossGimmick:'rootGrip'}}")}; fxBatchVfx({type:'play', side:'B', uid:${U('2:1')}, defId:'plains-zebra'}); })()`, 400);
    ok(lh >= 7 && ll === 1, `Mage leader lands (9-7): the sigil and motes at High (${lh}, at least 7), the ring at Low (${ll})`);
    ok(again === 0 && mineSide === 0 && gimFight === 0, `no second landing of the same unit (${again}), not the player's side (${mineSide}), not in a gimmick fight (${gimFight})`);
    // no family, the bramble's own loss, a fight without a node
    ok(await count(pg, GIM('1-A-5', `{gimmick:'hareNap', nap:1, uids:[${U('2:0')}]}`), 300) === 0, 'The Old Hare (no family): her nap plays no family look');
    ok(await count(pg, GIM('0-B-4', `{hq:true, gimmick:'crackingBark', shieldLost:3}`), 300) === 0, 'The Old Bramble\'s bark cracking (its own loss): no look');
    ok(await count(pg, `fxHook('bossEntrance', {key:'1-A-5', name:'The Old Hare', icon:'🐇', kind:'boss'}, false)`, 900) === 0, 'a boss with no family: no big look (the crown only, through bossArrive)');
    ok(await count(pg, `fxHook('eliteEntrance', {key:'3-5', name:'Eagle Stoop', kind:'elite'})`, 300) === 0, 'an elite with no family: nothing');
    // the family table on the game's own nodes, and VFX1's name rule kept for nodes without a key
    const fam = await pg.evaluate(()=>{ const of = key=>{ const map = CONQUEST_MAPS.find(m=> m.nodes.some(n=> n.key === key)); return map ? String(FX.V.bossFamily(findConquestNode(map.id, key).node)) : 'no node'; };
      return ['10-9', '9-7', '5-A-4', '20-A-3', '20-B-4', '1-A-5'].map(of).join() + ' | ' + ['The Hollow King', 'The Kelp Witch'].map(n=> String(FX.V.bossFamily({name:n}))).join(); });
    ok(fam === 'sea,mage,cage,skeleton,null,null | null,mage', `bossFamily: Orca King sea, Kelp Witch mage, Grove Warden cage, Lich's Kiln bones, Caldera Wyrm and Old Hare none; by name without a key as VFX1 (${fam})`);
    await pg.evaluate(()=>{ matchState.conquestNode = null; });
    await pg.close();
    // reduced motion: nothing
    const rm = await open(true);
    for(const [name, js, ms] of EVENTS){ await rm.evaluate(()=>{ localStorage.setItem('bramblewood_fx_level', 'high'); applyFxLevel(); }); ok(await count(rm, js, ms) === 0, `${name}: nothing with reduced motion`); }
    ok(await count(rm, `(()=>{ const t = boardCardEl(${U('2:0')}); FX.V.bossCrown(hqTileEl('B'), {big:true}); FX.V.cageSnap(t); FX.V.boneRattle(t); FX.V.mageSigil(t); FX.V.seaSwell(t); })()`, 100) === 0, 'the looks called directly do nothing with reduced motion');
    await rm.close();
  }catch(e){ ok(false, 'page run: ' + (e && e.stack || e)); }
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close();
  console.log(`vfx4-2026-11-29: ${n - fail}/${n} ok`); process.exit(fail ? 1 : 0);
})();
