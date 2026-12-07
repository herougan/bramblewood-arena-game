#!/usr/bin/env node
// 2026-12-08 (package ENGPREV2): swingTargets reports a swing's extra targets (swingExtras, the loop's own pick): Cleave's sides, Octolash's
// lashes, Bulldoze's path to the centre. A case per kind, no RNG drawn and no state changed, the loop's real extra strikes always among the
// preview's extras (24 seeds), and a page check: an armed card's landing slot joins them with " + ".
//   node tests/engprev2-2026-12-08.js            unit cases + page check
//   node tests/engprev2-2026-12-08.js --no-page  unit cases only
// Reads: bramblewood-engine.js, canonical/cards.json, bramblewood-budget.js, arena_app.js, index.html, docs/CHANGELOG.md, tests/run-all.sh
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const H = require('./lib/harness.js');
const ROOT = H.ROOT, E = H.Engine, defs = H.loadCardDefs();
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

// A slot board (as engprev1's): cards at exact slots, Ready. B's units swing for 0 and have 30 Health.
function board(A, B, seed){
  let draws = 0; const r = E.mulberry32(seed || 7); const rng = ()=>{ draws++; return r(); };
  const eng = E.makeSimEngine(defs, rng, {recordEvents: true, battleMode: 'open'});
  const players = {1: eng.newPlayer(1, {}), 2: eng.newPlayer(2, {})};
  const put = (pid, list, foe)=> list.forEach(o=>{ const c = eng.makeBoardCard(o.id); Object.assign(c, {wait: 0}, foe ? {atk: 0, baseAtk: 0, hp: 30, maxHp: 30} : {}, o, {slot: o.slot}); delete c.id;
    players[pid].row[o.slot < 0 ? 'left' : o.slot > 0 ? 'right' : 'center'].push(c); });
  put(1, A, false); put(2, B, true); eng.syncSlots(players[1]); eng.syncSlots(players[2]);
  return {eng, players, draws: ()=> draws, uidAt: (pid, sl)=> eng.allBoardCards(players[pid]).find(c=> c.slot === sl).uid};
}
const foes = slots=> slots.map(slot=> ({id: 'antler-skirmisher', slot}));
const xkeys = r=> r ? (r.extras || []).map(x=> x.why + ':' + x.uid).sort().join(',') : 'null';
const xspots = r=> r ? (r.extras || []).map(x=> x.why + ':' + x.slot).sort().join(',') : 'null'; // across boards (other uids)
const want = (b, why, slots)=> slots.map(sl=> why + ':' + b.uidAt(2, sl)).sort().join(',');

// ---- 1. each kind: a unit standing there, and a card about to land there (defId) gets the same
const CASES = [ // [name, attacker, foe slots, expected extras {why: [slots]}, the main target's slot or 'hq']
  ['cleave', {id: 'boar-rampager', slot: 0}, [-1, 0, 1], {cleave: [-1, 1]}, 0],
  ['cleave, one side empty', {id: 'boar-rampager', slot: 0}, [0, 1], {cleave: [1]}, 0],
  ['cleave, nothing across (the bramble: no sides)', {id: 'boar-rampager', slot: 0}, [-1, 1], {}, 'hq'],
  ['octolash', {id: 'blue-ringed-octopus', slot: 0}, [-2, -1, 0, 1, 2], {octolash: [-2, -1, 1, 2]}, 0],
  ['octolash, a tie for the 7th lash (both offered)', {id: 'blue-ringed-octopus', slot: 0}, [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], {octolash: [-4, -3, -2, -1, 1, 2, 3, 4]}, 0],
  ['bulldoze from the right', {id: 'victoria-regia', slot: 2}, [-1, 0, 1, 2], {bulldoze: [0, 1]}, 2],
  ['bulldoze from the left, an empty column on the way', {id: 'victoria-regia', slot: -3}, [-3, -1, 0, 1], {bulldoze: [-1, 0]}, -3],
  ['bulldoze in the centre (nothing more)', {id: 'victoria-regia', slot: 0}, [-1, 0, 1], {}, 0],
];
CASES.forEach(([name, att, fs0, exp, main])=>{
  const b = board([att], foes(fs0)), r = b.eng.swingTargets(b.players, 1, att.slot);
  const w = Object.keys(exp).map(k=> want(b, k, exp[k])).filter(Boolean).sort().join(',');
  ok(r && xkeys(r) === w, name + ': extras ' + xkeys(r) + ' (want ' + w + ')');
  ok(r && (main === 'hq' ? r.targets.length === 1 && r.targets[0].kind === 'hq' : r.targets.length === 1 && r.targets[0].uid === b.uidAt(2, main)), name + ': the main target is still the one swing (' + JSON.stringify(r && r.targets) + ')');
  ok(r && (r.extras || []).every(x=> x.kind === 'card' && x.defId === 'antler-skirmisher' && !r.targets.some(t=> t.uid === x.uid)), name + ': each extra a unit, never the main target');
  const land = board([], foes(fs0)), lp = land.eng.swingTargets(land.players, 1, att.slot, att.id);
  ok(lp && xspots(lp) === xspots(r), name + ': a card about to land there gets the same extras (' + xspots(lp) + ' vs ' + xspots(r) + ')');
});

// ---- 2. read-only: no draw from the fight's RNG (Octolash's tie included), no event, the board unchanged
{ const b = board([{id: 'blue-ringed-octopus', slot: 0}, {id: 'acorn-chipmunk', slot: 1}], foes([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]));
  const snap = JSON.stringify(b.players), d0 = b.draws();
  b.eng.swingTargets(b.players, 1, 0); ['boar-rampager', 'blue-ringed-octopus', 'victoria-regia'].forEach(id=> [-1, 2, 3].forEach(sl=> b.eng.swingTargets(b.players, 1, sl, id)));
  ok(b.draws() === d0, 'swingTargets with extras draws nothing from the fight\'s RNG (' + (b.draws() - d0) + ' draws)');
  ok(JSON.stringify(b.players) === snap, 'swingTargets with extras leaves the board as it was'); }

// ---- 3. the loop and the preview never disagree: every extra strike of one round (hit, dodge or miss) is one the preview offers, as that kind
const whyOf = e=> (e.sweep || e.targetKind === 'sweep') ? 'cleave' : (e.prong === 'octolash' || e.prong === 'bulldoze') ? e.prong : null;
CASES.forEach(([name, att, fs0, exp])=>{
  const seen = new Set(); let bad = null, allowAll = null;
  for(let seed = 1; seed <= 24; seed++){
    const b = board([att], foes(fs0), 2000 + seed), me = b.eng.allBoardCards(b.players[1])[0], pre = b.eng.swingTargets(b.players, 1, me.slot);
    const allow = new Set(pre ? (pre.extras || []).map(x=> x.why + ':' + x.uid) : []); allowAll = [...allow].sort().join(',');
    const ev = []; b.eng.resolveCombat(b.players, H.sideOf, {}, ev, 2);
    ev.filter(e=> e.attUid === me.uid && (e.type === 'hit' || e.type === 'evaded' || e.type === 'blindMiss') && whyOf(e)).forEach(e=>{
      const k = whyOf(e) + ':' + (e.guardedUid != null ? e.guardedUid : e.targetUid); seen.add(k); if(!allow.has(k)) bad = bad || ('seed ' + seed + ' ' + e.type + ' ' + k + ', preview ' + allowAll); });
  }
  const s = [...seen].sort().join(',');
  ok(!bad, name + ': the loop\'s extra strikes are always among the preview\'s extras (' + (bad || s || 'none') + ')');
  // with no tie every extra is struck every round; with Octolash's tie each of the two shows up over the seeds: the preview offers no more than happens
  ok(s === allowAll, name + ': over 24 seeds the loop strikes every extra the preview offers (' + s + ' vs ' + allowAll + ')');
});

// ---- 4. wiring: the preview code joins the extras; CHANGELOG and run-all.sh
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
ok(/r\.extras/.test(app) && /ENGPREV2/.test(app), 'arena_app.js: the landing preview reads swingTargets\' extras');
ok(/^## [0-9-]+ Package ENGPREV2 /m.test(fs.readFileSync(path.join(ROOT, 'docs/CHANGELOG.md'), 'utf8')) && /engprev2-2026-12-08\.js/.test(fs.readFileSync(path.join(ROOT, 'tests/run-all.sh'), 'utf8')), 'CHANGELOG entry and run-all.sh line');

// ---- 5. page check: an armed Cleave / Octolash / Bulldoze card's landing slot reads its main target and its extras joined with " + "
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const done = ()=>{ console.log(`engprev2: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0); };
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
    // our unit at slot 1 (landing slots 0 and 2), the foe's units at -1, 0, 1, 2: Cleave and Octolash land at 0, Bulldoze at 2
    const r = await pg.evaluate(async()=>{ const m = matchState, e = m.engine, me = m.players[1], foe = m.players[2], D = getCardDefs();
      const txt = el=> [...el.childNodes].map(x=> x.nodeType === 3 ? x.textContent : x.tagName === 'IMG' ? (x.alt || '') : txt(x)).join(''); // emoji are drawn as <img alt>
      const put = (pl, id, s)=>{ const c = e.makeBoardCard(id); c.wait = 0; c.slot = s; pl.row[s < 0 ? 'left' : s > 0 ? 'right' : 'center'].push(c); e.syncSlots(pl); };
      me.row = {left: [], center: [], right: []}; foe.row = {left: [], center: [], right: []}; m._fog = null;
      put(me, 'acorn-chipmunk', 1); [['acorn-chipmunk', -1], ['antler-skirmisher', 0], ['mist-net-otter', 1], ['acorn-chipmunk', 2]].forEach(([id, s])=> put(foe, id, s));
      const out = [];
      for(const [uid, id, sl] of [[994, 'boar-rampager', 0], [995, 'blue-ringed-octopus', 0], [996, 'victoria-regia', 2]]){
        me.hand.push({uid, defId: id}); m.selectedUid = uid; renderBoard(); await new Promise(z=> setTimeout(z, 300));
        const f = document.querySelector(`#rowMine .slot-target[data-slot="${sl}"] .slot-faces`), w = e.swingTargets(m.players, 1, sl, id);
        out.push({id, sl, text: f ? txt(f) : null, title: f ? f.getAttribute('title') || '' : '', skill: Object.keys((D[id] || {}).effects || {}).join(','),
          names: w ? w.targets.concat(w.extras).map(t=> t.kind === 'hq' ? '\u{1F3F0}' : (D[t.defId] || {}).name) : [], extras: w ? w.extras.length : 0}); }
      return out; });
    r.forEach(o=>{ const line = o.names.join(' + ');
      ok(o.extras >= 2 && o.text && o.text.includes(line), o.id + ' landing at ' + o.sl + ' (' + o.skill + '): the slot reads its main target and ' + o.extras + ' extras joined with " + " (' + o.text + ' vs ' + line + ')');
      ok(o.title.includes(line), o.id + ': the tooltip lists them too (' + o.title + ')'); });
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 2).join(' | '));
  } finally { await b.close(); srv.close(); }
  done();
})().catch(e=>{ console.log('  x page check crashed:', e.message); fail++; done(); });
