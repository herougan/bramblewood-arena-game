#!/usr/bin/env node
// 2026-12-05 (package FX1205; plan docs/design/fx45-2026-12-04.md, build steps 1-4): looks for the Maps 0-20 skills that had none (bramblewood-fx-v.js
// section 13): Natural Leader's arrival (F1), the pip pulse of Feeble / Sun-shy (F2; Weakness keeps the game's own marks, the hub points it at
// st-resist-weak-hit), the condition bloom of Storm / Full Moon / Meld (F3),
// Sequestration's snatch (F5).
//   1. files: every look and its hooks (leaderThroneVfx after UIFIX3's guard, fxBatchVfx's reduced-motion pass, the sequester cue), the Lab entries,
//      the hub-table rows and the hub's list of skills without a look; no filter, blend mode or loop in section 13
//   2. the built page at 390 px: each look, through the game's gate (renderVfxForEvent), draws at Effects High, once an event (a re-dispatch of the
//      same event object draws nothing), the same again for the next blow (F2, F5) or nothing until the condition turns on again (F1, F3); a smaller
//      one at Low; nothing at None; with reduced motion no node, a 250 ms static flash on the card and the cue
//   3. the leader arrives once: the enemy's leader play plus a second throne call (the phone's double) draw one look; a throne call after UIFIX3's
//      3 s guard draws none (once a fight); a plain play of a Natural Leader draws it with its small crown
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };

// ---- 1. files
const V = rd('bramblewood-fx-v.js'), A = rd('arena_app.js'), man = rd('tools/effects-lab/manifest/fx1205.js');
const LOOKS = ['leaderArrive', 'leaderCrown', 'pipPulse', 'condBloom', 'seqSnatch', 'pipFlash', 'rmEvent'];
ok(LOOKS.every(k=> new RegExp('\\nM\\.' + k + ' = ').test(V)), 'FX.V has every FX1205 look: ' + LOOKS.filter(k=> !new RegExp('\\nM\\.' + k + ' = ').test(V)).join(', '));
ok(/vfx6Event\(ev, env, o\); fx1205Event\(ev, env, o, false\);/.test(V), 'fx1205Event is wired in onEvent');
const sec = V.slice(V.indexOf('// 13. FX1205'), V.indexOf('M.onEvent = function'));
ok(sec.length > 3000 && !/filter\s*:|mix-blend-mode|infinite|iterations/.test(sec), 'section 13: no filter, no blend mode, no loop');
ok(!/\.animate\(\[[^\]]*\b(width|height|left|top|margin)\s*:/.test(sec), 'section 13: keyframes move transform / scale / opacity only');
{ const f = A.slice(A.indexOf('function leaderThroneVfx('), A.indexOf('function maybeDeckShuffle(')), g = f.indexOf('leaderThroneVfx.seen[k] = now'), c = f.indexOf('FX.V.leaderArrive('), r = f.indexOf("if(!fxAtLeast('med') || !hasGsap()");
  ok(g > 0 && c > g && r > c, 'leaderThroneVfx calls FX.V.leaderArrive after UIFIX3\'s once guard and before its reduced-motion / Low return'); }
{ const f = A.slice(A.indexOf('function fxBatchVfx('), A.indexOf('function fxHook(')); ok(f.indexOf('FX.V.rmEvent(') > 0 && f.indexOf('FX.V.rmEvent(') < f.indexOf("if((reducedMotion() && ev.type !== 'raidSmack')"), 'fxBatchVfx runs FX.V.rmEvent before its reduced-motion return'); }
ok(/case 'sequester': \{ snd\('swipeTone'\)/.test(A) && /seq:\s+\{[^}]*cue:'seqSnatch', cueAt:480\}/.test(V), 'the sequester grab keeps FXAUD2\'s swipeTone; seqSnatch is the landing (480 ms in)');
const IDS = ['fun-fx1205-leader', 'fun-fx1205-feeble', 'fun-fx1205-sunshy', 'fun-fx1205-storm', 'fun-fx1205-moon', 'fun-fx1205-meld', 'fun-fx1205-sequester'];
{ const ids = [...man.matchAll(/(?:three\(|id:)'(fun-fx1205-[a-z]+)'/g)].map(m=> m[1]), hub = JSON.parse(rd('tools/hub/skill_anims.json')).anims;
  ok(IDS.every(i=> ids.includes(i)), 'one Lab entry a look (manifest/fx1205.js): ' + IDS.filter(i=> !ids.includes(i)).join(', '));
  const want = {leader:'fun-fx1205-leader', feeble:'fun-fx1205-feeble', weakness:'st-resist-weak-hit' /* the game's own weak-hit marks */, sunshy:'fun-fx1205-sunshy', storm:'fun-fx1205-storm', fullMoon:'fun-fx1205-moon', meld:'fun-fx1205-meld', sequestration:'fun-fx1205-sequester'};
  ok(Object.entries(want).every(([k, id])=> hub.some(a=> a.id === id && a.skills.includes(k))), 'every FX1205 skill has its hub-table row (tools/hub/skill_anims.json)'); }
ok(/Package FX1205/.test(rd('docs/CHANGELOG.md')) && /package FX1205/.test(rd('docs/effects-catalogue.md')) && /tests\/fx1205-2026-12-05\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG, catalogue, run-all.sh');
{ const none = JSON.parse(require('child_process').execSync(`python3 -c "import sys, json; sys.path.insert(0, 'tools/hub'); import skill_anims as s; print(json.dumps([x['k'] for x in s.build('.')['none']]))"`, {cwd: ROOT}).toString());
  const done = ['leader', 'storm', 'sequestration', 'meld', 'feeble', 'sunshy', 'fullMoon', 'weakness'];
  ok(!done.some(k=> none.includes(k)), 'the hub lists none of the FX1205 skills as without a look (' + none.length + ' left: ' + none.join(', ') + ')'); }

// ---- 2. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');});"
  + "saveEnergyState({current:60, lastRegenAt:Date.now()}); try{ refreshEnergyHud(); }catch(e){} window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
// Map 17's 17-8 (as VFX6), then our own units: window.__board(mine, theirs) lays them out and renders; each call makes new units (new uids), so the
// once-a-fight sets (keyed by uid) start empty for them
// 2026-12-10 (RDTEST): no card carries Sun-shy since the redesign (RD34: no SKDIST3 home on Maps 0-40; the Aye-aye Prowler lost it): the scene's Aye-aye gets it
// back page-side as a live edit (its old kit), before the match builds its defs; the look is the skill's, not the card's
const OPEN = `(async()=>{ adminModeEnabled = true; liveCards['aye-aye-prowler'] = Object.assign({}, CARD_DEFS_BASELINE['aye-aye-prowler'], {effects: Object.assign({}, CARD_DEFS_BASELINE['aye-aye-prowler'].effects, {sunshy: true})}); invalidateCardDefs(); switchTab('play'); startConquestMatch('m6', '17-8'); await new Promise(r=> setTimeout(r, 2600));
  const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 500));
  window.__board = async(mine, theirs)=>{ const m = matchState, e = m.engine; m.resolving = true; const uids = {};
    [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; });
    const put = (pid, list)=> list.forEach(([id, slot])=>{ const c = e.makeBoardCard(id); c.wait = 0; c.hp = c.maxHp = 9; c.slot = slot;
      const pl = m.players[pid]; (slot === 0 ? pl.row.center : slot < 0 ? pl.row.left : pl.row.right).push(c); uids[pid + ':' + slot] = c.uid; });
    put(1, mine); put(2, theirs); m.replayCards = null; renderMatchUI(); await new Promise(r=> setTimeout(r, 1000)); window.__u = uids; return uids; };
  window.__cnt = 0; window.__thr = 0; window.__fl = 0; window.__snd = [];
  new MutationObserver(ms=> ms.forEach(x=>{
    if(x.type === 'childList') x.addedNodes.forEach(a=>{ if(a.classList && a.classList.contains('fxv-f12')){ window.__cnt++; if(a.classList.contains('fxv-f12-thread')) window.__thr++; } });
    else if(x.target.classList && x.target.classList.contains('fxv-f12-flash') && !/fxv-f12-flash/.test(x.oldValue || '')) window.__fl++; }))
    .observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true});
  ['crownTaDa', 'featherHalf', 'sunBlink', 'stormHum', 'moonChime', 'meldPlink', 'seqSnatch'].forEach(k=>{ const f = SoundKit[k]; if(typeof f === 'function') SoundKit[k] = (...a)=>{ window.__snd.push(k); return f(...a); }; });
  try{ if(matchState.engine.getPhase() === 'night') matchState.engine.getPhase = ()=> 'day'; }catch(e){}
  return true; })()`;
const U = k=> `window.__u['${k}']`;
const R = ev=> `renderVfxForEvent(${ev})`;
// board A: Natural Leader, Feeble, Sun-shy (yours); Weakness, Storm, Sequestration (theirs). Board B: two Meld units and a Full Moon unit (yours),
// a Natural Leader and a lone Meld unit (theirs)
const BOARD_A = [[['wandering-traveller', -1], ['slow-loris', 0], ['aye-aye-prowler', 1]], [['rabid-jackal', -1], ['static-fennec', 0], ['nudibranch', 1]]];
// 2026-12-18 (TESTDEBT4): LEAD1-1 (12-17) took Natural Leader from the Old Shell; the enemy's leader here is the Yeti Chieftain, one of the four LEAD1 kept
const BOARD_B = [[['leafcutter-gardener', -1], ['leafcutter-gardener', 0], ['lunar-howler', 1]], [['yeti-chieftain', 0], ['leafcutter-gardener', 1]]];
// [name, board, js, ms, again: 'same' (each event its own look) | 'none' (nothing until the condition turns on again), cue]
const STORM_ON = `{type:'statusFx', kind:'stateSkill', name:'storm', on:true, side:'B', attUid:${U('2:0')}, attDefId:'static-fennec', targetUid:${U('2:0')}, targetDefId:'static-fennec'}`;
const EVENTS = [
  ['Feeble: a hit by a Feeble unit (pipPulse half)', 'A', R(`{type:'hit', side:'A', attUid:${U('1:0')}, attDefId:'slow-loris', targetSide:'B', targetUid:${U('2:-1')}, targetDefId:'rabid-jackal', dmg:1}`), 900, 'same', 'featherHalf'],
  ['Sun-shy: its own swing misses by day (pipPulse sun)', 'A', R(`{type:'blindMiss', side:'A', attDefId:'aye-aye-prowler', attUid:${U('1:1')}, targetKind:'card', targetUid:${U('2:1')}}`), 1000, 'same', 'sunBlink'],
  ['Sequestration: its hit steals a skill (seqSnatch)', 'A', R(`{type:'statusFx', kind:'sequester', side:'B', attDefId:'nudibranch', attUid:${U('2:1')}, targetSide:'A', targetDefId:'slow-loris', targetUid:${U('1:0')}, skills:['poison'], until:3}`), 1000, 'same', 'seqSnatch'],
  ['Storm: the storm state turns on (condBloom)', 'A', R(STORM_ON), 800, 'none', 'stormHum'],
  ['Full Moon: the moon rises over it (condBloom)', 'B', R(`{type:'statusFx', kind:'fullMoon', side:'A', attUid:${U('1:1')}, attDefId:'lunar-howler', targetUid:${U('1:1')}, targetDefId:'lunar-howler', amount:3}`), 900, 'none', 'moonChime'],
  ['Meld: a Meld unit lands beside another (condBloom, thread)', 'B', R(`{type:'play', side:'A', defId:'leafcutter-gardener', uid:${U('1:0')}, boardSide:'center', slot:0}`), 900, 'none', 'meldPlink'],
  ['Natural Leader: a plain play of the card (leaderCrown, its crown)', 'A', R(`{type:'play', side:'A', defId:'wandering-traveller', uid:${U('1:-1')}, boardSide:'left', slot:-1}`), 1100, 'none', 'crownTaDa'],
];
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(reduce)=>{ const pg = await b.newPage({viewport: {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && window.FX && FX.V && FX.V.rmEvent, null, {timeout: 120000}); await pg.evaluate(OWNJS); await pg.evaluate(OPEN);
    // 2026-12-14 (SKPREM1): the Slow Loris lost Feeble (on no row of the owner's table); the test gives it back on this page only, so the look still has its Feeble unit
    await pg.evaluate(()=>{ const d = CARD_DEFS_BASELINE['slow-loris']; if(d && !(d.effects || {}).feeble){ d.effects = Object.assign({}, d.effects, {feeble: true}); if(typeof invalidateCardDefs === 'function') invalidateCardDefs(); } }); return pg; };
  const board = (pg, k)=> pg.evaluate(([mine, theirs])=> window.__board(mine, theirs), k === 'A' ? BOARD_A : BOARD_B);
  const level = (pg, l)=> pg.evaluate(l=>{ localStorage.setItem('bramblewood_fx_level', l); applyFxLevel(); }, l);
  // run js, wait, then wait for the count to settle; returns {n: nodes, thr: threads, fl: flashes, snd: cues}
  const count = async(pg, js, ms)=>{ await pg.evaluate(()=>{ document.querySelectorAll('.fxv-f12').forEach(e=> e.remove()); window.__cnt = 0; window.__thr = 0; window.__fl = 0; window.__snd = []; matchState.round = (matchState.round || 1) + 1; });
    await pg.evaluate(js); await pg.waitForTimeout(ms);
    return pg.evaluate(async()=>{ const nap = ()=> new Promise(r=> setTimeout(r, 50)); let last = window.__cnt + window.__fl, since = performance.now();
      while(performance.now() - since < 400){ await nap(); const v = window.__cnt + window.__fl; if(v !== last){ last = v; since = performance.now(); } }
      return {n: window.__cnt, thr: window.__thr, fl: window.__fl, snd: window.__snd.slice()}; }); };
  try{
    const pg = await open(false);
    for(const [name, bd, js, ms, again, cue] of EVENTS){
      // a fresh board (new units, so the once-a-fight sets start empty for them) for every event
      await board(pg, bd); await level(pg, 'high');
      const h = await count(pg, js, ms);
      ok(h.n > 0, `${name}: draws at Effects High (${h.n} nodes)`);
      if(cue) ok(h.snd.filter(s=> s === cue).length === 1, `${name}: its cue ${cue} plays once (${h.snd.join(',') || 'none'})`);
      if(/Meld/.test(name)) ok(h.thr >= 1, `${name}: a thread to the other Meld unit (${h.thr})`);
      // the same event object dispatched twice: one look
      const twice = await count(pg, `(()=>{ const ev = ${js.replace(/^renderVfxForEvent\(/, '(').replace(/\)$/, ')')}; renderVfxForEvent(ev); renderVfxForEvent(ev); })()`, ms);
      if(again === 'same') ok(twice.n === h.n, `${name}: one look an event object, the next blow its own (${h.n} then ${twice.n})`);
      else ok(twice.n === 0, `${name}: once until the condition turns on again (${h.n} then ${twice.n})`);
      await board(pg, bd); await level(pg, 'low'); const l = await count(pg, js, ms);
      ok(l.n > 0 && l.n <= h.n, `${name}: Effects Low draws no more (${l.n} of ${h.n})`);
      await board(pg, bd); await level(pg, 'none'); const z = await count(pg, js, ms);
      ok(z.n === 0 && z.fl === 0, `${name}: nothing at Effects None (${z.n}, ${z.fl} flashes)`); }
    // Storm turns off, then on again: a new bloom
    await board(pg, 'A'); await level(pg, 'high'); await count(pg, R(STORM_ON), 600);
    const again = await count(pg, `(()=>{ renderVfxForEvent(Object.assign(${STORM_ON}, {on:false})); renderVfxForEvent(${STORM_ON}); })()`, 800);
    ok(again.n > 0, `Storm: off then on again blooms again (${again.n})`);
    // Weakness: its doubled hit keeps the game's own marks (DN 💢, FX.B's stamp); no FX1205 node on top
    await board(pg, 'A'); const weak = await count(pg, R(`{type:'hit', side:'A', attUid:${U('1:-1')}, attDefId:'wandering-traveller', targetSide:'B', targetUid:${U('2:-1')}, targetDefId:'rabid-jackal', dmg:4, mods:['weak'], dmgType:'water'}`), 900);
    ok(weak.n === 0 && weak.fl === 0, `Weakness: a doubled hit draws no FX1205 look over the game's own marks (${weak.n})`);
    // a lone Meld unit (no other on its side): nothing
    await board(pg, 'B'); const lone = await count(pg, R(`{type:'play', side:'B', defId:'leafcutter-gardener', uid:${U('2:1')}, boardSide:'right', slot:1}`), 800);
    ok(lone.n === 0, `Meld: a lone Meld unit draws nothing (${lone.n})`);
    // ---- 3. the leader arrives once (the throne path, UIFIX3)
    await board(pg, 'B'); await level(pg, 'high');
    const one = await count(pg, `FX.V.leaderCrown(boardCardEl(${U('2:0')}), {level:'high'})`, 900);
    await board(pg, 'B');
    const thr = await count(pg, `(()=>{ renderVfxForEvent({type:'play', side:'B', defId:'yeti-chieftain', uid:${U('2:0')}, boardSide:'center', slot:0, leader:true});
      setTimeout(()=> leaderThroneVfx(${U('2:0')}, {enemy:true, defId:'yeti-chieftain', landed:true}), 450); })()`, 1800);
    ok(one.n > 0 && thr.n === one.n, `the enemy's leader play plus a second throne call (the phone's double) draw one arrival look (${thr.n}, one look is ${one.n})`);
    ok(thr.snd.filter(s=> s === 'crownTaDa').length === 1, `the leader's cue plays once (${thr.snd.join(',')})`);
    await pg.waitForTimeout(3200);
    const late = await count(pg, `leaderThroneVfx(${U('2:0')}, {enemy:true, defId:'yeti-chieftain', landed:true})`, 1200);
    ok(late.n === 0, `a throne call after UIFIX3's 3 s guard draws no second arrival look (once a fight: ${late.n})`);
    const notLead = await count(pg, `leaderThroneVfx(${U('2:1')}, {enemy:true, defId:'leafcutter-gardener', landed:true})`, 1200);
    ok(notLead.n === 0, `a leader without Natural Leader draws none (${notLead.n})`);
    await pg.close();
    // ---- reduced motion: no node, a 250 ms flash, the cue (the leader through its throne call too)
    const rm = await open(true);
    for(const [name, bd, js, ms, again, cue] of EVENTS){
      await board(rm, bd); await rm.evaluate(()=>{ localStorage.setItem('bramblewood_fx_level', 'high'); applyFxLevel(); });
      const r = await count(rm, js, ms);
      ok(r.n === 0 && r.fl >= 1, `${name}: reduced motion: no node, a static flash (${r.n} nodes, ${r.fl} flashes)`);
      ok(cue ? r.snd.includes(cue) : true, `${name}: reduced motion keeps the cue (${r.snd.join(',') || 'none'})`); }
    await board(rm, 'A');
    ok(await rm.evaluate(async uid=>{ const el = boardCardEl(uid); FX.V.pipFlash(el, 'feeble'); const on = !!el.querySelector('.fxv-f12-flash'); await new Promise(r=> setTimeout(r, 450)); return on && !el.querySelector('.fxv-f12-flash'); }, await rm.evaluate(()=> window.__u['1:0'])),
      'the flash sits on the Feeble pip, then is gone after 250 ms');
    ok(await rm.evaluate(()=> !!boardCardEl(window.__u['1:0']).querySelector('[data-sk="feeble"]')), 'the Feeble card shows its pip (the pulse has a target)');
    await board(rm, 'B');
    const rmLead = await count(rm, `leaderThroneVfx(${U('2:0')}, {enemy:true, defId:'yeti-chieftain', landed:true})`, 900);
    ok(rmLead.n === 0 && rmLead.fl === 1 && rmLead.snd.includes('crownTaDa'), `reduced motion: the throne's Natural Leader flashes once with its cue (${rmLead.n} nodes, ${rmLead.fl} flashes, ${rmLead.snd.join(',')})`);
    ok(await count(rm, `(()=>{ const t = boardCardEl(${U('2:0')}); FX.V.leaderCrown(t); FX.V.pipPulse(t, 'feeble'); FX.V.condBloom(t, 'storm'); FX.V.seqSnatch(t, t); })()`, 200).then(r=> r.n === 0), 'the looks called directly draw nothing with reduced motion');
    await rm.close();
  }catch(e){ ok(false, 'page run: ' + (e && e.stack || e)); }
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close();
  console.log(`fx1205-2026-12-05: ${n - fail}/${n} ok`); process.exit(fail ? 1 : 0);
})();
