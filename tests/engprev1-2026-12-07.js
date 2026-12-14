#!/usr/bin/env node
// 2026-12-07 (package ENGPREV1): one read-only engine function says who a unit would swing at (swingTargets, over swingAim, the combat
// loop's own aim). Unit cases for each reason, no RNG drawn and no state changed, the loop's real swing always among the preview's
// targets, and a page check: each landing slot of an armed card shows what swingTargets gives.
//   node tests/engprev1-2026-12-07.js            unit cases + page check
//   node tests/engprev1-2026-12-07.js --no-page  unit cases only
// Reads: bramblewood-engine.js, canonical/cards.json, bramblewood-budget.js, arena_app.js, index.html, docs/CHANGELOG.md, tests/run-all.sh
'use strict';
// 2026-12-14 (SKPREM1): the Backstab example is the Great Horned Owl and the Fork example the test card Swipe (the Aye-aye Prowler forages now, the Giant Pacific Octopus
// lost Fork: Fork premieres on Map 16, the octopus is a Map 14 card)
const fs = require('fs'), path = require('path'), http = require('http');
const H = require('./lib/harness.js');
const ROOT = H.ROOT, E = H.Engine, defs = H.loadCardDefs();
// two test units for the flying meter (no card has Mach or Anti-air)
defs['test-mach'] = Object.assign({}, defs['acorn-chipmunk'], {id: 'test-mach', effects: {mach: true}});
defs['test-antiair'] = Object.assign({}, defs['acorn-chipmunk'], {id: 'test-antiair', effects: {antiAirOnly: true}});
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

// A slot board: cards at exact slots, Ready (Wait 0). A: [{id, slot, ...fields}], B likewise. B's units swing for 0 unless given atk.
function board(A, B, seed){
  let draws = 0; const r = E.mulberry32(seed || 7); const rng = ()=>{ draws++; return r(); };
  const eng = E.makeSimEngine(defs, rng, {recordEvents: true, battleMode: 'open'});
  const players = {1: eng.newPlayer(1, {}), 2: eng.newPlayer(2, {})};
  const put = (pid, list, atk0)=> list.forEach(o=>{ const c = eng.makeBoardCard(o.id); Object.assign(c, {wait: 0}, atk0 ? {atk: 0, baseAtk: 0} : {}, o, {slot: o.slot}); delete c.id;
    players[pid].row[o.slot < 0 ? 'left' : o.slot > 0 ? 'right' : 'center'].push(c); });
  put(1, A, false); put(2, B, true); eng.syncSlots(players[1]); eng.syncSlots(players[2]);
  return {eng, players, draws: ()=> draws, uidAt: (pid, sl)=> eng.allBoardCards(players[pid]).find(c=> c.slot === sl).uid};
}
const tkey = t=> t.kind === 'card' ? t.uid : t.kind;
const keys = res=> res ? res.targets.map(tkey).sort().join(',') : 'null';
const spots = res=> res ? res.targets.map(t=> t.kind === 'card' ? t.slot + ':' + t.defId : t.kind).sort().join(',') : 'null'; // across boards (other uids)

// ---- 1. each reason, for a card about to land (defId) and for a unit already there
{ const b = board([], [{id: 'acorn-chipmunk', slot: 0}]);
  const r = b.eng.swingTargets(b.players, 1, 0, 'acorn-chipmunk');
  ok(r && r.reason === 'across' && !r.random && keys(r) === String(b.uidAt(2, 0)), 'across: a plain unit lands facing a unit, it swings at it (' + JSON.stringify(r) + ')');
  const c = b.eng.swingTargets(b.players, 1, 1, 'acorn-chipmunk');
  ok(c && c.reason === 'castle' && keys(c) === 'hq', 'castle: nothing across, the bramble (' + JSON.stringify(c) + ')');
  ok(b.eng.swingTargets(b.players, 1, 0, 'no-such-card') === null && b.eng.swingTargets(b.players, 2, 0, 'acorn-chipmunk') === null, 'null for an unknown card or a taken slot'); }
{ const b = board([], [{id: 'acorn-chipmunk', slot: 0}, {id: 'sheep', slot: 1}]);
  const r = b.eng.swingTargets(b.players, 1, 0, 'acorn-chipmunk'), r2 = b.eng.swingTargets(b.players, 1, 2, 'acorn-chipmunk'), r3 = b.eng.swingTargets(b.players, 1, -2, 'acorn-chipmunk');
  ok(r && r.reason === 'taunt' && keys(r) === String(b.uidAt(2, 1)), 'taunt: a Sheep one column over draws the swing from the unit across (' + JSON.stringify(r) + ')');
  ok(r2 && r2.reason === 'taunt' && keys(r2) === String(b.uidAt(2, 1)), 'taunt: it draws a swing that was going to the bramble too');
  ok(r3 && r3.reason === 'castle', 'taunt reaches one column only: two columns away the swing goes to the bramble (' + (r3 && r3.reason) + ')'); }
{ const b = board([], [{id: 'acorn-chipmunk', slot: -1}]);
  const r = b.eng.swingTargets(b.players, 1, 1, 'great-horned-owl');
  ok(r && r.reason === 'backstab' && keys(r) === String(b.uidAt(2, -1)), 'backstab: nothing across, it strikes the nearest unit, never the bramble (' + JSON.stringify(r) + ')');
  const e = board([], []), r2 = e.eng.swingTargets(e.players, 1, 0, 'great-horned-owl');
  ok(r2 && r2.reason === 'backstab' && r2.targets.length === 0, 'backstab with no enemy unit: it holds its swing (no target)'); }
{ const b = board([], [{id: 'acorn-chipmunk', slot: 0}, {id: 'sheep', slot: 1}]);
  const r = b.eng.swingTargets(b.players, 1, 0, 'fawn-scout');
  ok(r && r.reason === 'stealth' && keys(r) === 'hq', 'stealth: past the unit across and the Taunt, to the bramble (' + JSON.stringify(r) + ')'); }
{ const b = board([], [{id: 'acorn-chipmunk', slot: -1}, {id: 'acorn-chipmunk', slot: 0}, {id: 'acorn-chipmunk', slot: 1}]);
  const r = b.eng.swingTargets(b.players, 1, 0, 'swordfish-spearman');
  ok(r && r.reason === 'trident' && !r.random && r.targets.length === 3 && r.targets.filter(t=> t.half).length === 2 && r.targets[0].uid === b.uidAt(2, 0), 'trident: three lines, the middle full, the sides half (' + JSON.stringify(r) + ')');
  const e = board([], [{id: 'acorn-chipmunk', slot: 1}]), r2 = e.eng.swingTargets(e.players, 1, 0, 'swordfish-spearman');
  ok(r2 && r2.reason === 'trident' && keys(r2) === String(e.uidAt(2, 1)), 'trident: middle line empty, the side line holding a unit is the swing (no bramble) (' + JSON.stringify(r2) + ')'); }
{ const b = board([], [{id: 'acorn-chipmunk', slot: 1}]);
  const r = b.eng.swingTargets(b.players, 1, 0, 'mist-net-otter');
  ok(r && r.reason === 'reach' && !r.random && keys(r) === String(b.uidAt(2, 1)), 'reach: nothing across, it strikes the unit beside (' + JSON.stringify(r) + ')');
  const two = board([], [{id: 'acorn-chipmunk', slot: -1}, {id: 'acorn-chipmunk', slot: 1}]), r2 = two.eng.swingTargets(two.players, 1, 0, 'mist-net-otter');
  ok(r2 && r2.reason === 'reach' && r2.random && keys(r2) === [two.uidAt(2, -1), two.uidAt(2, 1)].sort().join(','), 'random: Reach with a unit on both sides is a coin flip, both offered (' + JSON.stringify(r2) + ')'); }
{ const b = board([{id: 'acorn-chipmunk', slot: 0, tipsy: 1}], [{id: 'acorn-chipmunk', slot: -1}, {id: 'acorn-chipmunk', slot: 0}]);
  const r = b.eng.swingTargets(b.players, 1, 0);
  ok(r && r.reason === 'tipsy' && r.random && r.options.length === 3 && r.targets.some(t=> t.kind === 'miss'), 'random: a Tipsy unit drifts left, stays or goes right (a miss on an empty column) (' + JSON.stringify(r) + ')'); }
// Flying is a dodge on the hit, not an aim: the target is the Flyer, marked may-dodge for a ground melee swing only
{ const b = board([], [{id: 'bee-sentry', slot: 0}]), fly = id=> (b.eng.swingTargets(b.players, 1, 0, id).targets[0] || {}).dodge;
  ok(JSON.stringify(fly('acorn-chipmunk')) === '{"why":"flying","sure":false}', 'a ground melee swing at a Flyer: may dodge (a roll)');
  ok(fly('mist-net-otter') === undefined && fly('otter-centurion') === undefined && fly('cobalt-talon-fledgling') === undefined, 'Reach, a ranged swing (Boomerang) and a Flyer\'s swing: no Flying dodge'); }
// the one flying-meter rule (flyDodgeOf, combatHitLands' too): Mach is a sure miss for a ground swing, a roll for Reach; Anti-air always misses a ground unit
{ const b = board([], [{id: 'test-mach', slot: 0}]), g = board([], [{id: 'acorn-chipmunk', slot: 0}]);
  const dz = (bb, id)=> JSON.stringify((bb.eng.swingTargets(bb.players, 1, 0, id).targets[0] || {}).dodge);
  ok(dz(b, 'acorn-chipmunk') === '{"why":"mach","sure":true}' && dz(b, 'mist-net-otter') === '{"why":"mach","sure":false}' && dz(g, 'test-antiair') === '{"why":"antiAir","sure":true}',
    'Mach: sure miss for a ground swing, a roll for Reach; Anti-air at a ground unit: sure miss (' + [dz(b, 'acorn-chipmunk'), dz(b, 'mist-net-otter'), dz(g, 'test-antiair')].join(' ') + ')');
  let always = true; for(let seed = 1; seed <= 12; seed++){ const bb = board([{id: 'acorn-chipmunk', slot: 0}], [{id: 'test-mach', slot: 0}], 300 + seed), ev = [];
    bb.eng.resolveCombat(bb.players, H.sideOf, {}, ev, 2); const me = ev.filter(e=> e.attUid === bb.uidAt(1, 0) && (e.type === 'hit' || e.type === 'evaded'));
    if(!me.length || me.some(e=> e.type !== 'evaded' || e.reason !== 'mach')) always = false; }
  ok(always, 'the loop agrees: a ground swing at a Mach unit misses every time (12 seeds)'); }

// ---- 2. read-only: no draw from the fight's RNG, no event, the board unchanged
{ const b = board([{id: 'acorn-chipmunk', slot: 0, tipsy: 1}], [{id: 'acorn-chipmunk', slot: -1}, {id: 'sheep', slot: 1}, {id: 'acorn-chipmunk', slot: 0}]);
  const snap = JSON.stringify(b.players), d0 = b.draws();
  ['acorn-chipmunk', 'great-horned-owl', 'mist-net-otter', 'swordfish-spearman', 'village-miller', 'tidepool-trapper-crab', 'test-skill-swipe', 'fawn-scout'].forEach(id=> b.eng.swingTargets(b.players, 1, 2, id));
  b.eng.swingTargets(b.players, 1, 0);
  ok(b.draws() === d0, 'swingTargets draws nothing from the fight\'s RNG (' + (b.draws() - d0) + ' draws)');
  ok(JSON.stringify(b.players) === snap, 'swingTargets leaves the board as it was'); }
// a diver about to strike (Dive's branch) and a Fork unit on the board: the preview neither lands the diver nor moves the Fork swing counter
{ const A = [{id: 'acorn-chipmunk', slot: -1, diveAloft: -1, diveMode: 'fly'}, {id: 'test-skill-swipe', slot: 1}], B = [{id: 'antler-skirmisher', slot: -1}, {id: 'antler-skirmisher', slot: 0}, {id: 'antler-skirmisher', slot: 1}];
  const x = board(A, B, 77), y = board(A, B, 77), snap = JSON.stringify(x.players), d0 = x.draws();
  const dv = x.eng.swingTargets(x.players, 1, -1), fk = x.eng.swingTargets(x.players, 1, 1); x.eng.swingTargets(x.players, 1, 2, 'test-skill-swipe');
  ok(dv && dv.reason === 'dive' && fk && fk.reason === 'fork', 'the diver previews as dive, the Fork unit as fork (' + (dv && dv.reason) + ', ' + (fk && fk.reason) + ')');
  ok(JSON.stringify(x.players) === snap && x.draws() === d0, 'the diver is still aloft and nothing was drawn');
  const ids = bb=>{ const ev = []; bb.eng.resolveCombat(bb.players, H.sideOf, {}, ev, 2); return ev.filter(e=> e.type === 'forkSwing').map(e=> e.swing).join(','); };
  const ix = ids(x), iy = ids(y);
  ok(ix !== '' && ix === iy, 'the Fork swing counter stayed put: the next swing numbers match a board never previewed (' + ix + ' vs ' + iy + ')'); }

// ---- 3. the loop and the preview never disagree: the unit's real swing (one round, many seeds) is always among the preview's targets
const CASES = [
  ['across', [{id: 'acorn-chipmunk', slot: 0}], [{id: 'antler-skirmisher', slot: 0}]],
  ['castle', [{id: 'acorn-chipmunk', slot: 1}], [{id: 'antler-skirmisher', slot: 0}]],
  ['taunt', [{id: 'acorn-chipmunk', slot: 0}], [{id: 'antler-skirmisher', slot: 0}, {id: 'sheep', slot: 1, hp: 30, maxHp: 30}]],
  ['backstab', [{id: 'great-horned-owl', slot: 1}], [{id: 'antler-skirmisher', slot: -1}]],
  ['stealth', [{id: 'fawn-scout', slot: 0}], [{id: 'antler-skirmisher', slot: 0}]],
  ['trident', [{id: 'swordfish-spearman', slot: 0}], [{id: 'antler-skirmisher', slot: -1}, {id: 'antler-skirmisher', slot: 0}, {id: 'antler-skirmisher', slot: 1}]],
  ['reach', [{id: 'mist-net-otter', slot: 0}], [{id: 'antler-skirmisher', slot: -1}, {id: 'antler-skirmisher', slot: 1}]],
  ['tipsy', [{id: 'acorn-chipmunk', slot: 0, tipsy: 2}], [{id: 'antler-skirmisher', slot: -1}, {id: 'antler-skirmisher', slot: 0}]],
  ['claws', [{id: 'tidepool-trapper-crab', slot: 0}], [{id: 'antler-skirmisher', slot: -1}, {id: 'antler-skirmisher', slot: 1}]],
  ['pitchfork', [{id: 'village-miller', slot: 0}], [{id: 'antler-skirmisher', slot: -2}, {id: 'antler-skirmisher', slot: 0}, {id: 'antler-skirmisher', slot: 2}]],
  ['fork', [{id: 'test-skill-swipe', slot: 0}], [{id: 'antler-skirmisher', slot: -1}, {id: 'antler-skirmisher', slot: 0}, {id: 'antler-skirmisher', slot: 1}]],
];
CASES.forEach(([name, A, B])=>{
  const seen = new Set(); let bad = null, reason = null, landed = null;
  for(let seed = 1; seed <= 24; seed++){
    const b = board(A, B, 1000 + seed), me = b.eng.allBoardCards(b.players[1])[0];
    const pre = b.eng.swingTargets(b.players, 1, me.slot); reason = pre && pre.reason;
    if(seed === 1){ const land = board([], B, 1), lp = land.eng.swingTargets(land.players, 1, me.slot, me.defId); landed = name === 'tipsy' /* a status, not on a fresh card */ || (!!lp && spots(lp) === spots(pre) && lp.reason === pre.reason); }
    const allow = new Set(pre ? pre.targets.map(tkey) : []), ev = [];
    b.eng.resolveCombat(b.players, H.sideOf, {}, ev, 2);
    const mine = ev.filter(e=> e.attUid === me.uid && (e.type === 'hit' || e.type === 'hitHQ' || e.type === 'evaded' || e.type === 'blindMiss' || (e.type === 'tipsySwing' && e.miss)));
    mine.forEach(e=>{ const k = e.type === 'hitHQ' || (e.type === 'blindMiss' && e.targetUid == null) ? 'hq' : e.type === 'tipsySwing' ? 'miss' : e.targetUid; seen.add(k); if(!allow.has(k)) bad = bad || ('seed ' + seed + ' ' + e.type + ' -> ' + k + ', preview ' + [...allow].join(',')); });
    if(!mine.length) bad = bad || ('seed ' + seed + ': no swing seen');
  }
  ok(!bad, name + ': the loop\'s swing is always one the preview offers (' + (bad || [...seen].join(',')) + ')');
  ok(reason === name, name + ': the preview gives the reason ' + name + ' (' + reason + ')');
  ok(landed, name + ': a card about to land there gets the same preview as the unit standing there');
});

// ---- 4. wiring: the preview code reads the engine function; CHANGELOG and run-all.sh
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
ok(/engine\.swingTargets\(/.test(app) && /ENGPREV1/.test(app), 'arena_app.js: the landing preview reads engine.swingTargets');
ok(/isSlotMatch\(m\) && !m\.resolving\) renderBoard\(\)/.test(app), 'arming a card redraws the board only between rounds (no redraw while a round resolves)');
ok(/^## [0-9-]+ Package ENGPREV1 /m.test(fs.readFileSync(path.join(ROOT, 'docs/CHANGELOG.md'), 'utf8')) && /engprev1-2026-12-07\.js/.test(fs.readFileSync(path.join(ROOT, 'tests/run-all.sh'), 'utf8')), 'CHANGELOG entry and run-all.sh line');

// ---- 5. page check: on each landing slot of an armed card the page shows swingTargets' answer
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const done = ()=>{ console.log(`engprev1: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0); };
if(process.argv.includes('--no-page')) done();
else (async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  try{
    const pg = await b.newPage({viewport: {width: 1280, height: 900}}); pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof switchTab === 'function', null, {timeout: 120000});
    await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} });
    await pg.evaluate(()=>{ switchTab('play'); startConquestMatch('m3', '19-1', {skipEnergyCost: true, noAmbush: true, refSet: 'ladder-1'}); });
    await pg.waitForFunction(()=> typeof matchState !== 'undefined' && matchState && !matchState.resolving && document.querySelector('#handStrip .card-tile'), null, {timeout: 60000});
    await pg.waitForTimeout(1500);
    // a unit of ours at slot 0 (so the slots beside it are landing slots) and a Taunt unit on the foe's row (the page's cards are at their base
    // level, so the first card with Taunt there, not the Sheep, whose Taunt comes at Level 1): a slot beside it reads it, not what is across
    const r = await pg.evaluate(async()=>{ const m = matchState, e = m.engine, foe = m.players[2], vp = 1, me = m.players[vp], D = getCardDefs();
      const tauntId = Object.keys(D).sort().find(k=> (D[k].effects || {}).taunt && !D[k].token && !(D[k].effects || {}).flying);
      const txt = el=> [...el.childNodes].map(x=> x.nodeType === 3 ? x.textContent : x.tagName === 'IMG' ? (x.alt || '') : txt(x)).join(''); // emoji are drawn as <img alt>
      const put = (pl, id)=>{ const c = e.makeBoardCard(id); c.wait = 0; const used = new Set(e.allBoardCards(pl).map(x=> x.slot)); let s = 0; while(used.has(s)) s += 1; c.slot = s; pl.row[s > 0 ? 'right' : 'center'].push(c); e.syncSlots(pl); return s; };
      if(!e.allBoardCards(me).length) put(me, 'acorn-chipmunk');
      const s = put(foe, tauntId);
      try{ renderMatchUI(); }catch(x){} await new Promise(z=> setTimeout(z, 400));
      const tile = [...document.querySelectorAll('#handStrip .card-tile')].find(t=> !t.classList.contains('unplayable')) || document.querySelector('#handStrip .card-tile');
      if(tile) tile.click(); await new Promise(z=> setTimeout(z, 800));
      const defId = ((m.players[vp].hand || []).find(h=> h.uid === m.selectedUid) || {}).defId, out = [];
      document.querySelectorAll('#rowMine .board-card.slot-target[data-slot]').forEach(el=>{ const sl = +el.dataset.slot, f = el.querySelector('.slot-faces'); if(!f) return;
        out.push({sl, text: txt(f).trim(), title: f.getAttribute('title') || '', want: e.swingTargets(m.players, vp, sl, defId)}); });
      return {defId, tauntId, at: s, out, names: Object.fromEntries(Object.entries(D).map(([k, d])=> [k, d.name]))}; });
    ok(r.defId && r.out.length > 0, 'an armed card shows landing slots (' + r.defId + ', ' + r.out.length + ' slots)');
    const nm = t=> t.kind === 'hq' ? '\u{1F3F0}' : t.kind === 'miss' ? '' : r.names[t.defId] || '';
    r.out.forEach(o=>{ const w = o.want; if(!w) return;
      if(w.random) ok(o.text.includes('?') && w.targets.every(t=> t.kind === 'miss' || o.title.includes(nm(t))), 'slot ' + o.sl + ': a random pick reads "?" and lists the picks in its tooltip (' + o.text + ' / ' + o.title + ')');
      else ok(w.targets.every(t=> o.text.includes(nm(t))), 'slot ' + o.sl + ': shows swingTargets\' target(s) (' + o.text + ' vs ' + w.reason + ' ' + w.targets.map(nm).join('+') + ')');
      ok(w.targets.some(t=> t.dodge) === /\u{1F4A8}|\u{1F6AB}/u.test(o.text), 'slot ' + o.sl + ': the dodge mark exactly when a target may dodge or is always missed (' + o.text + ')'); });
    const near = r.out.filter(o=> Math.abs(o.sl - r.at) === 1 && o.want && o.want.reason === 'taunt');
    ok(near.length > 0 && near.every(o=> o.text.includes(r.names[r.tauntId])), 'a slot beside the foe\'s Taunt unit (' + r.tauntId + ') reads it, not what is across (' + near.map(o=> o.sl + ':' + o.text).join(' | ') + ')');
    // Reach landing between two units: "?" with both picks on a second line; a plain card facing a Flyer: 💨; a redraw on the same board reuses the faces
    const r2 = await pg.evaluate(async()=>{ const m = matchState, e = m.engine, me = m.players[1], foe = m.players[2];
      const txt = el=> [...el.childNodes].map(x=> x.nodeType === 3 ? x.textContent : x.tagName === 'IMG' ? (x.alt || '') : txt(x)).join('');
      const put = (pl, id, s)=>{ const c = e.makeBoardCard(id); c.wait = 0; c.slot = s; pl.row[s < 0 ? 'left' : s > 0 ? 'right' : 'center'].push(c); e.syncSlots(pl); };
      me.row = {left: [], center: [], right: []}; foe.row = {left: [], center: [], right: []};
      put(me, 'acorn-chipmunk', 0); put(foe, 'bee-sentry', -2); put(foe, 'acorn-chipmunk', 0); me.hand.push({uid: 991, defId: 'mist-net-otter'}, {uid: 992, defId: 'antler-skirmisher'});
      const face = sl=>{ const f = document.querySelector(`#rowMine .slot-target[data-slot="${sl}"] .slot-faces`); return f ? {text: txt(f), small: f.querySelector('small') ? txt(f.querySelector('small')) : ''} : null; };
      m.selectedUid = 991; renderBoard(); await new Promise(z=> setTimeout(z, 300)); const reach = face(-1);
      let calls = 0; const st = e.swingTargets; e.swingTargets = (...a)=>{ calls++; return st(...a); }; renderBoard(); renderBoard(); e.swingTargets = st;
      foe.row.left[0].slot = -1; e.syncSlots(foe); m.selectedUid = 992; renderBoard(); await new Promise(z=> setTimeout(z, 300)); const plain = face(-1);
      return {reach, calls, plain}; });
    ok(r2.reach && r2.reach.text.includes('?') && /Bee Sentry \/ Acorn Chipmunk|Acorn Chipmunk \/ Bee Sentry/.test(r2.reach.small), 'Reach between two units: "?" with the two picks on a second line, for touch (' + JSON.stringify(r2.reach) + ')');
    ok(r2.calls === 0, 'a redraw on the same board and armed card reuses the cached faces (' + r2.calls + ' engine calls)');
    ok(r2.plain && r2.plain.text.includes('Bee Sentry') && r2.plain.text.includes('\u{1F4A8}'), 'a plain card facing a Flyer: its name and the may-dodge mark (' + JSON.stringify(r2.plain) + ')');
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 2).join(' | '));
  } finally { await b.close(); srv.close(); }
  done();
})().catch(e=>{ console.log('  x page check crashed:', e.message); fail++; done(); });
