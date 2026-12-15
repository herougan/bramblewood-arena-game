#!/usr/bin/env node
// 2026-12-05 (package FX1206; plan docs/design/fx45-2026-12-04.md, F4-F6): looks for the Maps 21-35 skills that had none (arena_app.js FX1206 block):
// Forge Weapon (equipLaid forged), Excavate (spawn revive fossil), the Skyfall family's rock (a Missile trigger's / Skyfall's ranged blow), Kin Rally /
// Armourer / Grant (the ally-played spark), Inherent Darkness (devilry each Ready), Core Evil (devilry pitch). Renewal keeps Cleanse's look (hub row sk-cleanse).
//   1. files: the block and its hooks, no filter / blend mode / loop, transform / opacity keyframes only, the Lab entries, the hub rows and its list
//   2. the built page at 390 px, through the game's gate (renderVfxForEvent): each look draws at Effects High with its cue once; the same event object
//      again draws nothing; Effects Low draws no more (its reused looks, FX.V's hammer and the sparks, are not counted); None nothing. Skyfall's rock replaces FX.A's missile, the thrown glyph
//      and its launch sound (a plain ranged blow keeps them); a Fossil gets no summon portal; a buff with no ally-played trigger before it draws no spark; your pitch flares as it lands
//   3. reduced motion: no node, a 250 ms static flash (FX1205's .fxv-f12-flash) and the cue; fx1206Look called directly draws nothing
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };

// ---- 1. files
const A = rd('arena_app.js'), T = rd('arena_template.html'), man = rd('tools/effects-lab/manifest/fx1206.js');
const blk = A.slice(A.indexOf('// FX1206:BEGIN'), A.indexOf('// FX1206:END'));
ok(blk.length > 4000, 'the FX1206 block is in arena_app.js');
ok(['FX1206', 'FX1206_CUES', 'fx1206Look', 'fx1206Vfx', 'fx1206Flash', 'fx1206Squash', 'fx1206Draws'].every(k=> new RegExp('(function |const )' + k + '\\b').test(blk)), 'every FX1206 piece is declared');
ok(!/filter\s*:|mix-blend-mode|infinite|iterations/.test(blk), 'the block: no filter, no blend mode, no loop');
ok(!/\.animate\(\[[^\]]*\b(width|height|left|top|margin)\s*:/.test(blk), 'the block: keyframes move transform / scale / opacity only');
{ const css = T.slice(T.indexOf('/* 2026-12-05 (package FX1206)'), T.indexOf('/* 2026-11-13 (package FX9, owner 23:47 #6)'));
  ok(css.length > 500 && !/filter\s*:|mix-blend-mode|animation\s*:/.test(css), 'the FX1206 CSS: no filter, blend mode or CSS animation'); }
{ const i = A.indexOf('function renderVfxForEvent('), f = A.slice(i, A.indexOf('\nfunction ', i + 30)), c = f.indexOf('try{ fx1206Vfx(ev); }catch(e){}');
  ok(c > 0 && c < f.indexOf('try{ fxBatchVfx(ev); }catch(e){}'), 'renderVfxForEvent calls fx1206Vfx before the effect batches (FX.A draws a missile there)');
  ok(/m\.pendingBolt = \{uid:ev\.attUid, element:'skyfall'\}/.test(blk) && /if\(fx1206Draws\(\)\)\{ const tag = m\.pendingBolt/.test(blk), 'the rock takes the game\'s Bolt hand-off (pendingBolt) only when it draws: FX.A\'s missile and the thrown glyph step aside'); }
ok(/!\(ev\.fossil && fx1206Draws\(\)\) \/\* FX1206/.test(A), 'the summon portal steps aside for a Fossil');
ok(/pitch:true\} : null; \/\/ 2026-12-05 \(package FX1206\)/.test(A) && /m\._fx1206Pitch = darkEv;/.test(A) && /const d = m\._fx1206Pitch; if\(d && d\.defId === ev\.defId\)\{ m\._fx1206Pitch = null; fx1206Vfx\(d\); \}/.test(A)
  && /ui16PitchToGrave\(m, pitchTile, \{defId: dc\.defId, gains: gainChips, at\}\);/.test(A), 'your pitch: the Dark Points event says pitch, Core Evil plays as the card lands (ui16PitchToGrave\'s call as fx9 pins it)');
ok(/ui\.sk-|TX\(/.test(blk) === false, 'no new player text in the block');
ok((()=>{ try{ new Function(man); return true; }catch(e){ console.log('   ', e.message); return false; } })(), 'the Lab manifest parses (a syntax error drops its entries without a page error)');
const IDS = {forgeWeapon:'fun-fx1206-forge', excavate:'fun-fx1206-excavate', skyfall:'fun-fx1206-skyfall', kinRally:'fun-fx1206-kinrally', armourer:'fun-fx1206-armourer', grant:'fun-fx1206-grant', inherentDarkness:'fun-fx1206-darkness', coreEvil:'fun-fx1206-coreevil', renewal:'sk-cleanse'};
{ const ids = [...man.matchAll(/'(fun-fx1206-[a-z]+)'/g)].map(m=> m[1]), hub = JSON.parse(rd('tools/hub/skill_anims.json')).anims;
  const mine = Object.values(IDS).filter(i=> i.startsWith('fun-'));
  ok(mine.every(i=> ids.includes(i)), 'one Lab entry a look (manifest/fx1206.js): ' + mine.filter(i=> !ids.includes(i)).join(', '));
  ok(Object.entries(IDS).every(([k, id])=> hub.some(a=> a.id === id && a.skills.includes(k))), 'every FX1206 skill has its hub-table row: ' + Object.entries(IDS).filter(([k, id])=> !hub.some(a=> a.id === id && a.skills.includes(k))).map(x=> x[0]).join(', '));
  const extra = rd('tools/effects-lab/fx-src-extra.txt'); ok(['FX1206', 'FX1206_CUES', 'fx1206Look', 'fx1206Node', 'fx1206Ring', 'fx1206Pip', 'fx1206At', 'fx1206Flash'].every(k=> new RegExp('^' + k + '$', 'm').test(extra)), 'the Lab copies the looks from the game (fx-src-extra.txt)'); }
ok(/Package FX1206/.test(rd('docs/CHANGELOG.md')) && /package FX1206/.test(rd('docs/effects-catalogue.md')) && /tests\/fx1206-2026-12-05\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG, catalogue, run-all.sh');
{ const none = JSON.parse(require('child_process').execSync(`python3 -c "import sys, json; sys.path.insert(0, 'tools/hub'); import skill_anims as s; print(json.dumps([x['k'] for x in s.build('.')['none']]))"`, {cwd: ROOT}).toString());
  ok(!Object.keys(IDS).some(k=> none.includes(k)), 'the hub lists none of the FX1206 skills as without a look (' + none.length + ' left: ' + none.join(', ') + ')'); }

// ---- 2. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');});"
  + "saveEnergyState({current:60, lastRegenAt:Date.now()}); try{ refreshEnergyHud(); }catch(e){} window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
// Map 17's 17-8 (as FX1205), then our own units: window.__board(mine, theirs) lays them out (new uids each time) and renders
const OPEN = `(async()=>{ adminModeEnabled = true; switchTab('play'); startConquestMatch('m6', '17-8'); await new Promise(r=> setTimeout(r, 2600));
  const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 500));
  window.__board = async(mine, theirs)=>{ const m = matchState, e = m.engine; m.resolving = true; const uids = {};
    [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; });
    const put = (pid, list)=> list.forEach(([id, slot])=>{ const c = e.makeBoardCard(id); c.wait = 0; c.hp = c.maxHp = 9; c.slot = slot;
      const pl = m.players[pid]; (slot === 0 ? pl.row.center : slot < 0 ? pl.row.left : pl.row.right).push(c); uids[pid + ':' + slot] = c.uid; });
    put(1, mine); put(2, theirs); m.replayCards = null; renderMatchUI(); const t0 = performance.now(); await new Promise(r=> setTimeout(r, 1000));
    // 2026-12-16 (TESTDEBT2): and until the new cards are down, as fx1207 (TESTFIX1215B): their drop-in ends in a landing that draws .fx1206 dust (vfx7Land,
    // 3 nodes at High). A harmless wait, not a proven fix: the plain blow's "3 nodes" failed once on CI (run 49557919249) and passed the next two; a
    // root-cause run could not reproduce a late landing (0/30 at 6x and 20x CPU): intermittent, cause open (suspect: a delayed draw carried over from the check before)
    while((enteringTimelines.size || boardAnimationsBusy()) && performance.now() - t0 < 15000) await new Promise(r=> setTimeout(r, 50));
    const free =document.querySelector('.board-card.empty-slot[data-w2cell^="1:s"]'); uids.free = free ? Number(free.getAttribute('data-w2cell').split(':s')[1]) : 2;
    window.__u = uids; return uids; };
  window.__cnt = 0; window.__fl = 0; window.__snd = []; window.__proj = 0; window.__launch = 0; window.__portal = 0; window.__fxa = 0;
  new MutationObserver(ms=> ms.forEach(x=>{
    if(x.type === 'childList') x.addedNodes.forEach(a=>{ if(a.classList && a.classList.contains('fx1206')) window.__cnt++; });
    else if(x.target.classList && x.target.classList.contains('fxv-f12-flash') && !/fxv-f12-flash/.test(x.oldValue || '')) window.__fl++; }))
    .observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true});
  Object.keys(FX1206_CUES).forEach(k=>{ const f = SoundKit[k]; if(typeof f === 'function') SoundKit[k] = (...a)=>{ window.__snd.push(k); return f(...a); }; });
  { const p = window.spawnProjectile; window.spawnProjectile = (...a)=>{ window.__proj++; return p(...a); }; const l = SoundKit.launch; SoundKit.launch = (...a)=>{ window.__launch++; return l(...a); };
    const q = window.fix3PortalOver; window.fix3PortalOver = (...a)=>{ window.__portal++; return q(...a); };
    const ms = FX.A.missile; FX.A.missile = (...a)=>{ window.__fxa++; return ms(...a); }; }
  return true; })()`;
const U = k=> `window.__u['${k}']`;
const R = ev=> `renderVfxForEvent(${ev})`;
// board A: Anvilwhisker Otter (Forge Weapon), Wolf Pack Runner (Kin Rally), Caddisfly Casemaker (Armourer) yours; Fruit-bat Familiar (Inherent Darkness),
// Echo Matriarch (a Missile trigger: the Skyfall family), Naked Mole-rat Digger (Excavate) theirs. Board B: Cape Buffalo Bulwark (Grant), Hellbender (Core Evil)
const BOARD_A = [[['anvilwhisker-otter', -1], ['wolf-pack-runner', 0], ['caddisfly-casemaker', 1]], [['fruit-bat-familiar', -1], ['echo-matriarch', 0], ['naked-mole-rat-digger', 1]]];
const BOARD_B = [[['cape-buffalo-bulwark', -1], ['hellbender', 0], ['wolf-pack-runner', 1]], [['hellbender', 0]]];
const ALLY = uid=> R(`{type:'triggerFired', side:'A', defId:'x', uid:${uid}, hook:'onAllyPlayed', action:'buff'}`);
const MISSILE = R(`{type:'triggerFired', side:'B', defId:'echo-matriarch', uid:${U('2:0')}, hook:'onReady', action:'missile'}`);
// [name, board, pre (setup events), the event (an object literal), ms, cue]
const EVENTS = [
  ['Forge Weapon: its blade is laid (equipLaid forged)', 'A', '', `{type:'equipLaid', side:'A', pid:1, slot:${U('free')}, equipDefId:'forged-blade', forged:true, byUid:${U('1:-1')}, byDefId:'anvilwhisker-otter'}`, 1300, 'forgeRing'],
  ['Excavate: a Fossil comes back (spawn revive fossil)', 'A', '', `{type:'spawn', side:'B', defId:'fruit-bat-familiar', count:1, cause:'triggerSpawn', kind:'revive', uids:[${U('2:-1')}], nearUid:${U('2:1')}, fossil:true}`, 1200, 'fossilDig'],
  ['Skyfall family: a Missile trigger\'s blow falls from the sky', 'A', MISSILE, `{type:'hit', side:'B', attUid:${U('2:0')}, attDefId:'echo-matriarch', targetSide:'A', targetUid:${U('1:0')}, targetDefId:'wolf-pack-runner', dmg:3, dmgType:'physical', ranged:true}`, 1800, 'skyWhistle'],
  ['Kin Rally: an ally of its kind is played (namedBuff +1/+1)', 'A', ALLY(U('1:0')), `{type:'namedBuff', side:'A', attDefId:'wolf-pack-runner', attUid:${U('1:0')}, targetDefId:'caddisfly-casemaker', targetUid:${U('1:1')}, amount:1, amount2:1}`, 1000, 'kinHorn'],
  ['Armourer: an ally is played (namedBuff +0/+2)', 'A', ALLY(U('1:1')), `{type:'namedBuff', side:'A', attDefId:'caddisfly-casemaker', attUid:${U('1:1')}, targetDefId:'wolf-pack-runner', targetUid:${U('1:0')}, amount:0, amount2:2}`, 1100, 'armourTing'],
  ['Grant: an ally is played (statusFx grant)', 'B', ALLY(U('1:-1')), `{type:'statusFx', kind:'grant', side:'A', attDefId:'cape-buffalo-bulwark', attUid:${U('1:-1')}, targetSide:'A', targetDefId:'wolf-pack-runner', targetUid:${U('1:1')}, skills:['sturdy'], amount:1}`, 1000, 'grantChime'],
  ['Inherent Darkness: its Dark Point each Ready (devilry)', 'A', '', `{type:'devilry', side:'B', defId:'fruit-bat-familiar', uid:${U('2:-1')}, amount:1}`, 1200, 'darkTick'],
  ['Core Evil: pitched (devilry pitch)', 'B', '', `{type:'devilry', side:'A', defId:'hellbender', amount:2, pitch:true}`, 1000, 'darkTick'],
];
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(reduce)=>{ const pg = await b.newPage({viewport: {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && typeof fx1206Vfx === 'function' && window.FX && FX.V, null, {timeout: 120000}); await pg.evaluate(OWNJS); await pg.evaluate(OPEN); return pg; };
  const board = (pg, k)=> pg.evaluate(([mine, theirs])=> window.__board(mine, theirs), k === 'A' ? BOARD_A : BOARD_B);
  const level = (pg, l)=> pg.evaluate(l=>{ localStorage.setItem('bramblewood_fx_level', l); applyFxLevel(); }, l);
  // run js, wait, then wait for the count to settle; returns {n: nodes, fl: flashes, snd: cues, proj, launch, portal}
  const count = async(pg, js, ms)=>{ await pg.evaluate(()=>{ document.querySelectorAll('.fx1206').forEach(e=> e.remove()); Object.assign(window, {__cnt:0, __fl:0, __snd:[], __proj:0, __launch:0, __portal:0, __fxa:0}); matchState.round = (matchState.round || 1) + 1; });
    await pg.evaluate(js); await pg.waitForTimeout(ms);
    return pg.evaluate(async()=>{ const nap = ()=> new Promise(r=> setTimeout(r, 50)); let last = window.__cnt + window.__fl, since = performance.now();
      while(performance.now() - since < 400){ await nap(); const v = window.__cnt + window.__fl; if(v !== last){ last = v; since = performance.now(); } }
      return {n: window.__cnt, fl: window.__fl, snd: window.__snd.slice(), proj: window.__proj, launch: window.__launch, portal: window.__portal, fxa: window.__fxa}; }); };
  const once = (pre, ev)=> `(()=>{ ${pre ? pre + ';' : ''} ${R(ev)}; })()`;
  try{
    const pg = await open(false);
    for(const [name, bd, pre, ev, ms, cue] of EVENTS){
      await board(pg, bd); await level(pg, 'high');
      const h = await count(pg, once(pre, ev), ms);
      ok(h.n > 0, `${name}: draws at Effects High (${h.n} nodes)`);
      ok(h.snd.filter(s=> s === cue).length === 1, `${name}: its cue ${cue} plays once (${h.snd.join(',') || 'none'})`);
      if(/Skyfall/.test(name)) ok(h.proj === 0 && h.launch === 0 && h.fxa === 0, `${name}: FX.A's missile, the thrown glyph and its launch sound step aside (${h.fxa} missiles, ${h.proj} glyphs, ${h.launch} launches)`);
      if(/Excavate/.test(name)) ok(h.portal === 0, `${name}: no summon portal on the Fossil (${h.portal})`);
      // the same event object dispatched twice: one look
      const twice = await count(pg, `(()=>{ ${pre ? pre + ';' : ''} const ev = ${ev}; renderVfxForEvent(ev); renderVfxForEvent(ev); })()`, ms);
      ok(twice.n === h.n && twice.snd.filter(s=> s === cue).length === 1, `${name}: one look an event object (${h.n} then ${twice.n} for two dispatches)`);
      await board(pg, bd); await level(pg, 'low'); const l = await count(pg, once(pre, ev), ms);
      ok(l.n > 0 && l.n <= h.n, `${name}: Effects Low draws no more (${l.n} of ${h.n})`);
      await board(pg, bd); await level(pg, 'none'); const z = await count(pg, once(pre, ev), ms);
      ok(z.n === 0 && z.fl === 0 && !z.snd.length, `${name}: nothing at Effects None (${z.n} nodes, ${z.fl} flashes, ${z.snd.join(',') || 'no cue'})`); }
    await level(pg, 'high');
    // a plain ranged blow from the same unit (no Missile trigger before it): the thrown glyph, no rock
    await board(pg, 'A'); const plain = await count(pg, R(EVENTS[2][3]), 1500);
    ok(plain.n === 0 && plain.fxa === 1 && plain.launch === 1, `a plain ranged blow keeps FX.A's missile and the launch sound, no rock (${plain.n} nodes, ${plain.fxa} missiles, ${plain.launch} launches)`);
    // a Missile trigger at the bramble (EN6 brambleShot has its own look): no rock
    await board(pg, 'A'); const brm = await count(pg, `(()=>{ const d = getCardDefs()['echo-matriarch'], was = d.effects.triggers; d.effects.triggers = was.map(t=> Object.assign({}, t, {bramble:true}));
      try{ ${MISSILE}; ${R(EVENTS[2][3])}; } finally { d.effects.triggers = was; } })()`, 1500);
    ok(brm.n === 0, `a Missile trigger aimed at the bramble draws no rock (${brm.n})`);
    // a buff with no ally-played trigger before it (a Warcry, an On Ready buff): no spark
    await board(pg, 'A'); const lone = await count(pg, R(`{type:'triggerFired', side:'A', defId:'x', uid:${U('1:0')}, hook:'onReady', action:'buff'}`) + ';' + R(EVENTS[3][3]), 900);
    ok(lone.n === 0, `Kin Rally: a buff not set off by a play draws no spark (${lone.n})`);
    // Inherent Darkness: a Dark Point gain of another size (an On Ready Devilry trigger) draws nothing
    await board(pg, 'A'); const other = await count(pg, R(`{type:'devilry', side:'B', defId:'fruit-bat-familiar', uid:${U('2:-1')}, amount:3}`), 900);
    ok(other.n === 0, `Inherent Darkness: a gain of another amount draws nothing (${other.n})`);
    // a Grant on another hook: the spark runs from the granter to the ally (still one look)
    await board(pg, 'B'); const ready = await count(pg, R(`{type:'triggerFired', side:'A', defId:'x', uid:${U('1:-1')}, hook:'onReady', action:'grant'}`) + ';' + R(EVENTS[5][3]), 900);
    ok(ready.n > 0, `Grant on Ready: a spark from the granter to the ally (${ready.n})`);
    // the enemy's Core Evil pitch: at their pills
    await board(pg, 'B'); const foe = await count(pg, R(`{type:'devilry', side:'B', defId:'hellbender', amount:2, pitch:true}`), 900);
    ok(foe.n > 0, `Core Evil: the enemy's pitch flares at their resources (${foe.n})`);
    // your pitch: ui16PitchToGrave lands the card, then Core Evil's flare plays once (and the hand-off is cleared)
    await board(pg, 'B'); const land = await count(pg, `(()=>{ matchState._fx1206Pitch = {type:'devilry', side:'A', defId:'hellbender', amount:2, pitch:true}; ui16PitchToGrave(matchState, null, {defId:'hellbender', gains:[]}); })()`, 2200);
    ok(land.n > 0 && land.snd.filter(s=> s === 'darkTick').length === 1 && await pg.evaluate(()=> matchState._fx1206Pitch === null), `your pitch: as the card lands in the pile Core Evil flares once (${land.n} nodes, ${land.snd.join(',') || 'no cue'})`);
    await pg.close();
    // ---- 3. reduced motion: no node, a 250 ms flash, the cue
    const rm = await open(true);
    for(const [name, bd, pre, ev, ms, cue] of EVENTS){
      await board(rm, bd); await rm.evaluate(()=>{ localStorage.setItem('bramblewood_fx_level', 'high'); applyFxLevel(); });
      const r = await count(rm, once(pre, ev), ms);
      ok(r.n === 0 && r.fl >= 1, `${name}: reduced motion: no node, a static flash (${r.n} nodes, ${r.fl} flashes)`);
      ok(r.snd.includes(cue), `${name}: reduced motion keeps the cue (${r.snd.join(',') || 'none'})`);
      if(/Skyfall/.test(name)) ok(r.launch === 1, `${name}: reduced motion keeps the game's own ranged blow (no rock, no Bolt hand-off; ${r.launch} launch sound)`); }
    await board(rm, 'A');
    ok(await rm.evaluate(async uid=>{ const el = boardCardEl(uid); fx1206Flash(el, 'kinRally'); const p = el.querySelector('.fxv-f12-flash'); const on = !!p && p.matches('[data-sk="kinRally"], [data-sk="kinRally"] *, .abadge');
      await new Promise(r=> setTimeout(r, 450)); return on && !el.querySelector('.fxv-f12-flash'); }, await rm.evaluate(()=> window.__u['1:0'])), 'the flash sits on the Kin Rally pip, then is gone after 250 ms');
    ok(await count(rm, `(()=>{ const a = boardCardEl(${U('1:0')}), t = boardCardEl(${U('1:1')}); ['forge', 'excavate', 'skyfall', 'kinRally', 'armourer', 'grant', 'darkness', 'coreEvil'].forEach(k=> fx1206Look(k, a, t, {impact:400})); })()`, 300).then(r=> r.n === 0), 'the looks called directly draw nothing with reduced motion');
    await rm.close();
  }catch(e){ ok(false, 'page run: ' + (e && e.stack || e)); }
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close();
  console.log(`fx1206-2026-12-05: ${n - fail}/${n} ok`); process.exit(fail ? 1 : 0);
})();
