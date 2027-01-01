#!/usr/bin/env node
// 2026-12-03 (package VFX6, owner 15:18 "view every single unique animation for skills used so far from map 0-40"): looks for the skills on Maps 0-40
// that had none (bramblewood-fx-v.js section 12).
//   1. files: every look, its Lab entry, inventory row and hub-table row; no filter / blend mode in section 12; the hub's list of skills without a look
//   2. the built page, Map 17's 17-8: each skill's hook, through the game's gate (renderVfxForEvent), draws its look at Effects High, draws the same
//      look again in the next round (once, not doubled), a smaller one at Low, nothing at None or with reduced motion
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

// ---- 1. files
const V = rd('bramblewood-fx-v.js'), man = rd('tools/effects-lab/manifest/vfx6.js');
const LOOKS = ['slowClock', 'prepareClock', 'drawFlick', 'immunityShimmer', 'detonateBlast', 'parasiteBurrow', 'crackSplit', 'hardenGlow', 'emboldenGlow', 'packHowlWave', 'damageSpark', 'anchorClank',
  'exilePuff', 'rememberEcho', 'bloomSeed', 'proliferateHop', 'heatFlare', 'undeadMend', 'dogfighterClip'];
ok(LOOKS.every(k=> new RegExp('\\nM\\.' + k + ' = ').test(V)), 'FX.V has every VFX6 look: ' + LOOKS.filter(k=> !new RegExp('\\nM\\.' + k + ' = ').test(V)).join(', '));
ok(/vfx5Event\(ev, env, o\); field3Event\(ev, env, o\); vfx6Event\(ev, env, o\);/.test(V), 'vfx6Event is wired in onEvent');
const sec = V.slice(V.indexOf('// 12. VFX6'), V.indexOf('M.onEvent = function'));
ok(sec.length > 1000 && !/filter\s*:|mix-blend-mode/.test(sec), 'section 12: no filter, no blend mode');
{ const ids = [...man.matchAll(/(?:two\(|id:)'(sk-[a-z-]+)'/g)].map(m=> m[1]); const inv = JSON.parse(rd('docs/effects-inventory-2026-10-15.json')), hub = JSON.parse(rd('tools/hub/skill_anims.json')).anims.map(a=> a.id);
  ok(ids.length === LOOKS.length, 'one Lab entry a look (' + ids.length + ')');
  ok(ids.every(i=> inv.some(e=> e.id === i && e.lab === 'vfx6.js')), 'every VFX6 Lab id has its inventory row');
  ok(ids.every(i=> hub.includes(i)), 'every VFX6 Lab id is in the hub table (tools/hub/skill_anims.json): ' + ids.filter(i=> !hub.includes(i)).join(', ')); }
ok(/Package VFX6/.test(rd('docs/CHANGELOG.md')) && /package VFX6/.test(rd('docs/effects-catalogue.md')) && /tests\/vfx6-2026-12-03\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG, catalogue, run-all.sh');
{ const none = JSON.parse(require('child_process').execSync(`python3 -c "import sys, json; sys.path.insert(0, 'tools/hub'); import skill_anims as s; print(json.dumps([x['k'] for x in s.build('.')['none']]))"`, {cwd: ROOT}).toString());
  ok(!['draw', 'slow', 'speed', 'hunter', 'anchor', 'immunity', 'detonate', 'parasite', 'crack', 'harden', 'embolden', 'prepare', 'packHowl', 'damage'].some(k=> none.includes(k)), 'the hub lists none of the animated skills as without one (' + none.length + ' left)'); }

// ---- 2. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');});"
  + "saveEnergyState({current:60, lastRegenAt:Date.now()}); try{ refreshEnergyHud(); }catch(e){} window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
// 2026-12-01 (FIELD3): 17-5 → 17-8 (the one Map 17 fight with Freezing, Frost, Frostbite and the Frigid card together)
// Map 17's 17-8, was 17-5 (Freezing, Frost, Frostbite and the Frigid weather card), three units a side
const BOARD = `(async()=>{ adminModeEnabled = true; switchTab('play'); startConquestMatch('m6', '17-8'); await new Promise(r=> setTimeout(r, 2600));
  const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 500));
  const m = matchState, e = m.engine; m.resolving = true; const uids = {};
  [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; });
  const put = (pid, list)=> list.forEach(([id, slot])=>{ const c = e.makeBoardCard(id); c.wait = 0; c.hp = c.maxHp = 9; c.slot = slot;
    const pl = m.players[pid]; (slot === 0 ? pl.row.center : slot < 0 ? pl.row.left : pl.row.right).push(c); uids[pid + ':' + slot] = c.uid; });
  put(1, [['quarry-mole', -1], ['badger-sapper', 0], ['peat-cutter-vole', 1]]); put(2, [['plains-zebra', -1], ['lone-grey-wolf', 0], ['quarry-mole', 1]]);
  m.replayCards = null; renderMatchUI(); await new Promise(r=> setTimeout(r, 1000));
  window.__u = uids; window.__cnt = 0; new MutationObserver(ms=> ms.forEach(x=> x.addedNodes.forEach(a=>{ if(a.classList && a.classList.contains('fxv')) window.__cnt++; }))).observe(document.body, {childList: true});
  return uids; })()`;
const U = k=> `window.__u['${k}']`;
const SETTLE = async want=>{ const t0 = performance.now(), nap = ()=> new Promise(r=> setTimeout(r, 50));
  while(window.__cnt < want && performance.now() - t0 < 8000) await nap();
  let last = window.__cnt, since = performance.now(); while(performance.now() - since < 400){ await nap(); if(window.__cnt !== last){ last = window.__cnt; since = performance.now(); } }
  return last; };
const R = ev=> `renderVfxForEvent(${ev})`;
const SF = (kind, extra)=> R(`{type:'statusFx', kind:'${kind}', side:'A', targetSide:'A', attUid:${U('1:1')}, attDefId:'badger-sapper', targetUid:${U('1:0')}, targetDefId:'quarry-mole'${extra || ''}}`);
const TF = (hook, action, uid, defId, side)=> `{type:'triggerFired', side:'${side || 'B'}', defId:'${defId}', uid:${uid}, hook:'${hook}', action:'${action}'}`;
// [name, js through the game's gate, ms to wait]
const EVENTS = [
  ['Slow: a hit by a Slow unit (slowClock)', R(`{type:'hit', side:'B', attUid:${U('2:-1')}, attDefId:'ancient-sloth-titan', targetSide:'A', targetUid:${U('1:0')}, targetDefId:'badger-sapper', dmg:2}`), 700],
  // 2026-12-24 (MAPSK3-3): Hawk Arrowkeeper lost Dogfighter (it premieres on Map 38); the Great Skua keeps it
  ['Dogfighter: a hit on a flyer (dogfighterClip)', R(`{type:'hit', side:'B', attUid:${U('2:0')}, attDefId:'great-skua', targetSide:'A', targetUid:${U('1:0')}, targetDefId:'bee-drone', dmg:2}`), 900],
  ['Damage: the hit after a damage action (damageSpark)', `(()=>{ renderVfxForEvent(${TF('perTurn', 'damage', U('2:0'), 'lone-grey-wolf')}); renderVfxForEvent({type:'hit', side:'B', attUid:${U('2:0')}, attDefId:'lone-grey-wolf', targetSide:'A', targetUid:${U('1:0')}, targetDefId:'badger-sapper', dmg:1, ranged:true}); })()`, 900],
  ['Draw: a draw after a drawCard trigger (drawFlick)', `(()=>{ renderVfxForEvent(${TF('perTurn', 'drawCard', U('1:0'), 'badger-sapper', 'A')}); renderVfxForEvent({type:'draw', side:'A', defId:'quarry-mole', uid:98765}); })()`, 700],
  ['Anchor: an Anchor unit holds against a push (anchorClank; ENG1204: the engine\'s anchorHold, was a stand-in on landing)', R(`{type:'anchorHold', side:'A', defId:'pack-mule', uid:${U('1:0')}, how:'push'}`), 800],
  ['Crack: Crack takes Shield (crackSplit)', R(`{type:'shieldSoak', uid:${U('2:0')}, defId:'lone-grey-wolf', soaked:1, left:0, crack:true, attDefId:'quillback-elder'}`), 900],
  ['Parasite: a parasite attaches (parasiteBurrow)', R(`{type:'parasiteAttach', side:'A', uid:77777, defId:'gangrenous-leech', atk:1, hp:1, maxHp:1, wait:0, targetSide:'B', targetUid:${U('2:0')}, targetDefId:'lone-grey-wolf'}`), 900],
  ['Remember: a unit returns (rememberEcho)', R(`{type:'remember', side:'A', defId:'marsh-wisp', spent:2, uid:${U('1:0')}}`), 1000],
  ['Bloom: a copy sprouts (bloomSeed)', R(`{type:'bloom', side:'A', uid:${U('1:0')}, defId:'quarry-mole', copyUid:${U('1:1')}, copyAtk:1, copyHp:1, step:1, lumber:0}`), 900],
  ['Undead: a heal (undeadMend)', R(`{type:'undeadHeal', side:'A', uid:${U('1:0')}, defId:'cinder-skeleton', targetSide:'A', targetUid:${U('1:0')}, targetDefId:'cinder-skeleton', amount:1, dmg:1}`), 900],
  ['Exile Self: a unit dies and is exiled (exilePuff)', R(TF('onDeath', 'exileSelf', U('2:0'), 'lone-grey-wolf')), 900],
  ['Pack Howl: a Wolf lands beside a howler (packHowlWave)', R(TF('onAllyPlayed', 'bleed', U('1:0'), 'frostmoon-howler', 'A')), 900],
  ['Immunity: a status held off (immunityShimmer)', SF('eng36Resist', `, status:'poison', immune:true`).replace("'quarry-mole'", "'venomlord-serpent'"), 800],
  ['Detonate: the Poison goes off (detonateBlast)', SF('detonate', `, amount:3, ticks:[1, 1, 1], left:0`), 800],
  ['Harden: an ally Hardens (hardenGlow)', SF('harden', `, amount:1, total:1`), 800],
  ['Embolden: an ally Emboldens (emboldenGlow)', SF('embolden', `, amount:1, total:1`), 800],
  ['Prepare: an ally\'s Wait goes down (prepareClock)', SF('prepare', `, amount:1, wait:0`), 800],
  ['Proliferate: Poison spreads (proliferateHop)', SF('proliferate', `, fromUid:${U('1:1')}, fromDefId:'badger-sapper'`), 900],
  ['Heat: the state turns on (heatFlare)', SF('stateSkill', `, name:'heat', on:true`).replace(`attUid:${U('1:1')}`, `attUid:${U('1:0')}`), 900],
];
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(reduce)=>{ const pg = await b.newPage({viewport: {width: 1366, height: 768}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && window.FX && FX.V, null, {timeout: 120000}); await pg.evaluate(OWNJS); await pg.evaluate(BOARD);
    // 2027-01-01 (RELFIX7): 17-8 is a boss's fight, and since BOSSIN he comes only when the versus screen is gone (looked for every 0.3 s): his crown landed inside the first count (4 nodes, then the 3 that are the clock, its hand and the z). Wait until he has come and his banner has left
    await pg.waitForFunction("BOSS_MET.size > 0 && !document.querySelector('.vs-opener, .vs-screen, .boss-title')", null, {timeout: 15000}).catch(()=> ok(false, 'the boss of 17-8 came and his banner left within 15 s')); await pg.evaluate(SETTLE, 0); return pg; };
  const level = (pg, l)=> pg.evaluate(l=>{ localStorage.setItem('bramblewood_fx_level', l); applyFxLevel(); }, l);
  const count = async(pg, js, ms, want)=>{ await pg.evaluate(()=>{ document.querySelectorAll('.fxv:not(style)').forEach(e=> e.remove()); window.__cnt = 0; matchState.round = (matchState.round || 1) + 1; }); await pg.evaluate(js); await pg.waitForTimeout(ms); return pg.evaluate(SETTLE, want || 0); };
  try{
    const pg = await open(false);
    for(const [name, js, ms] of EVENTS){
      await level(pg, 'high'); const h = await count(pg, js, ms, 1); await pg.waitForTimeout(600); const h2 = await count(pg, js, ms, 1); await pg.waitForTimeout(500);
      await level(pg, 'low'); const l = await count(pg, js, ms, 1); await pg.waitForTimeout(500);
      await level(pg, 'none'); const z = await count(pg, js, ms);
      ok(h > 0, `${name}: draws at Effects High (${h} nodes)`); ok(h2 === h, `${name}: once an event, not doubled (${h} then ${h2})`);
      ok(l > 0 && l <= h, `${name}: Effects Low draws no more (${l} of ${h})`); ok(z === 0, `${name}: nothing at Effects None (${z})`); }
    await pg.close();
    const rm = await open(true);
    for(const [name, js, ms] of EVENTS){ await rm.evaluate(()=>{ localStorage.setItem('bramblewood_fx_level', 'high'); applyFxLevel(); }); ok(await count(rm, js, ms) === 0, `${name}: nothing with reduced motion`); }
    ok(await count(rm, `(()=>{ const t = boardCardEl(${U('2:0')}); FX.V.detonateBlast(t); FX.V.crackSplit(t); FX.V.slowClock(t); })()`, 100) === 0, 'the looks called directly do nothing with reduced motion');
    await rm.close();
  }catch(e){ ok(false, 'page run: ' + (e && e.stack || e)); }
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close();
  console.log(`vfx6-2026-12-03: ${n - fail}/${n} ok`); process.exit(fail ? 1 : 0);
})();
