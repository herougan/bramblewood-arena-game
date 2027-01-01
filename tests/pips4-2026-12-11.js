#!/usr/bin/env node
// 2026-12-11 (package PIPS4): the engine state the board pips lacked (owner 12-11 13:15: "Pips fade out after play -> not relevant to map at the moment").
//   1. engine getters (read-only): fieldActive (heat / rain / storm / dry ...), fireOnBoard, resourceInFight ({have, use} per side)
//   2. engine counts: Momentum's kills (c.momentumKills) rise as the rule applies them, one per event (FROSTBITE2, 2026-12-24: Frostbite's chill growth is retired)
//   3. the built page: a Dry pip fades on a fight with no dry field and comes back when Scorching arrives (a real engine); a maker whose side cannot
//      spend Stone fades, back once a Stone card is in hand; Momentum carries its count on the pip's corner; Frost-Bite fades off cold ground
// The getters are display only: tests/card-matrix.js stays byte-identical (run it without --update).
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness.js');
const ROOT = H.ROOT, E = H.Engine;
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const defs = H.loadCardDefs(), so = H.sideOf;
// 2026-12-12 (SKMAP1-CARDS): the 0-40 skill plan moved the Chilli Parrot (Poison Blast), the Snow Ermine (Ice Dart) and the Gravel Mole (Prospecting) off the
// skills these checks read; their old forms are fixture cards here, so the rules stay checked on the same cards' numbers
{ const SPx = require('../bramblewood-skillparams.js'), fx = (id, a, h, e)=> SPx.expandDef({id, name: id, attack: a, health: h, wait: 0, cost: 0, effects: e});
  defs['p4-chilli'] = fx('p4-chilli', 3, 8, {chilli: 2}); defs['p4-ermine'] = fx('p4-ermine', 2, 6, {evasive: true, momentum: true, frostbite: 2});
  defs['p4-gravel'] = fx('p4-gravel', 3, 9, {delivery: {v: 1, res: 'stone'}, armor: 2}); }
const mk = (rules, extra)=>{ const d = Object.assign({}, defs, extra || {}); const e = E.makeSimEngine(d, H.seededRng(7), {recordEvents: true, rules: rules || {}});
  return {e, P: {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}}; };
const spawn = (w, pid, id, side)=>{ ok(w.e.debugSpawnCard(w.P, so, pid, id, side || 'left', {}, []), 'spawned ' + id); return H.boardCards(w.P[pid]).find(c=> c.defId === id); };
// 1. fieldActive: off on a plain field, on with the weather that turns the rule on
{ const w = mk({}); const fa = k=> w.e.fieldActive(k);
  ok(!fa('dry') && !fa('heat') && !fa('rain') && !fa('storm'), 'a plain fight: no dry / heat / rain / storm');
  w.e.setField('heatwave'); ok(fa('dry') && fa('heat') && fa('scorching'), 'Scorching: dry, heat and scorching on');
  w.e.setField('rain', 2); ok(fa('rain') && !fa('storm'), 'Spring Rain: rain on, no storm');
  ok(fa('rain') === w.e.en6Rain() && fa('heat') === w.e.en6Hot(), 'the same test the EN6 states use');
  ok(!w.e.fieldActive('nonsense'), 'an unknown kind is off'); }
{ const w = mk({sandstorm: true}); ok(w.e.fieldActive('dry') && w.e.fieldActive('storm') && w.e.fieldActive('sandstorm'), 'a Sandstorm: dry and storm on'); }
{ const w = mk({thunderstorm: true}); ok(w.e.fieldActive('rain') && w.e.fieldActive('storm') && !w.e.fieldActive('dry'), 'a Thunderstorm: rain and storm, not dry'); }
{ const w = mk({sulphurFumes: 1}); ok(w.e.fieldActive('dry') && !w.e.fieldActive('heat'), 'Sulphur Fumes: dry (it spares Dry units), not heat'); }
// fireOnBoard: a Dry unit against plain units: no fire; a Chilli Parrot arrives: fire
{ const w = mk({}); spawn(w, 1, 'dune-jackal'); spawn(w, 2, 'pond-trout');
  ok(!w.e.fireOnBoard(w.P), 'no fire unit on the board');
  spawn(w, 2, 'p4-chilli', 'right'); ok(w.e.fireOnBoard(w.P), 'a Chilli Parrot (its Chilli 2 form) on the board: fire'); }
// resourceInFight: a Stone maker alone (no Stone use), then a Stone-cost card in hand
{ const w = mk({}); w.P[1].deck = []; spawn(w, 1, 'badger-stonemason');
  let r = w.e.resourceInFight(w.P, 1, 'stone'); ok(r.have && !r.use, 'Masonry alone: Stone made, no use for it ' + JSON.stringify(r));
  w.P[1].hand.push({uid: 9001, defId: 'malachite-golem'}); r = w.e.resourceInFight(w.P, 1, 'stone'); ok(r.use, 'a Stone-cost card in hand: Stone has a use');
  ok(!w.e.resourceInFight(w.P, 2, 'stone').have && !w.e.resourceInFight(w.P, 2, 'stone').use, 'the other side: no Stone, no use');
  ok(w.e.resourceInFight(w.P, 1, 'pearl').use, 'Pearls always have a use (they pay Lumber)'); }
{ const w = mk({}, {'pips4-barter': {id: 'pips4-barter', name: 'B', attack: 1, health: 3, cost: 1, effects: {barter: true}}, 'pips4-prospector': {id: 'pips4-prospector', name: 'P', attack: 1, health: 3, cost: 1, effects: {prospecting: 1}}});
  w.P[1].deck = []; spawn(w, 1, 'pips4-barter');
  let r = w.e.resourceInFight(w.P, 1, 'gold'); ok(r.use && !r.have, 'Barter, no Gold anywhere: a use, nothing to spend ' + JSON.stringify(r));
  w.P[1].deck = ['pips4-prospector']; ok(w.e.resourceInFight(w.P, 1, 'gold').have, 'a Prospecting card in the deck: Gold to come');
  w.P[1].deck = []; w.P[1].gold = 2; ok(w.e.resourceInFight(w.P, 1, 'gold').have, 'Gold held: have'); }
{ const w = mk({enemyOre: {stone: 1}}); w.P[1].deck = []; w.P[2].deck = []; ok(w.e.resourceInFight(w.P, 2, 'stone').have && !w.e.resourceInFight(w.P, 1, 'stone').have, 'the map\'s enemy ore: Stone for side 2 only'); }
{ const w = mk({}); w.P[1].deck = []; spawn(w, 1, 'p4-gravel'); ok(w.e.resourceInFight(w.P, 1, 'stone').have, 'Delivery {Stone} (the Gravel Mole\'s form) makes Stone (the engine\'s own trigger)'); }
// 2. counts: Momentum's kills, one per momentum event
{ const res = H.runBoard({defs, seed: 3, rounds: 8, hqHp: {A: 60, B: 60}, A: [{id: 'p4-ermine', side: 'left'}], B: [{id: 'pond-trout', side: 'left', hp: 1}, {id: 'pond-duck', side: 'left', hp: 1}, {id: 'cottontail', side: 'left', hp: 1}]});
  const c = H.boardCards(res.players[1]).find(x=> x.defId === 'p4-ermine'), evs = res.events.filter(e=> e.type === 'statusFx' && e.kind === 'momentum' && c && e.attUid === c.uid);
  ok(c && evs.length >= 2 && c.momentumKills === evs.length, `Momentum: kills count with the rule (${c && c.momentumKills} kills, ${evs.length} momentum events)`); }
// FROSTBITE2 (2026-12-24): the key frostbite is Frost-Bite; the Frigid frost's chills grow the card no more (the field's own Frostbite rule is the enemy side's)
{ const w = mk({frostCount: 1}); w.e.setField('frozen'); const c = spawn(w, 1, 'p4-ermine'); spawn(w, 2, 'pond-trout'); const evs = [], st = {};
  const a0 = c.atk; for(let r = 1; r <= 4; r++){ w.e.roundStart(w.P, r, so, st, evs); }
  const fb = evs.filter(e=> e.type === 'statusFx' && e.kind === 'frostbite' && e.targetUid === c.uid);
  ok(!fb.length && c.atk === a0 && !(c.frostbiteChills > 0), `Frost-Bite: no chill growth (${fb.length} events, +${c.atk - a0} Attack)`);
  ok(w.e.fieldActive('frost'), 'Frigid is cold ground (the Frost-Bite pip reads fieldActive frost)'); }
// 3. the built page
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1');";
(async()=>{
  ok(/PIPS4/.test(fs.readFileSync(path.join(ROOT, 'docs/CHANGELOG.md'), 'utf8')), 'CHANGELOG has the PIPS4 entry');
  if(!fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  no index.html: build first'); process.exit(1); }
  const http = require('http');
  const srv = await new Promise(res=>{ const s = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p); if(!f.startsWith(ROOT)){ r.writeHead(403); r.end(); return; }
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); }); s.listen(0, '127.0.0.1', ()=> res(s)); });
  const b = await pw().chromium.launch({executablePath: fs.existsSync(EXE) ? EXE : undefined});
  const pg = await b.newPage({viewport: {width: 390, height: 844}}); const errs = [];
  pg.on('pageerror', e=> errs.push(String(e)));
  await pg.route(/^https?:\/\/(?!127\.0\.0\.1)/, r=> r.abort());
  await pg.addInitScript(SKIP);
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html', {waitUntil: 'domcontentloaded', timeout: 180000});
  await pg.waitForFunction("typeof abilityBadges === 'function' && typeof makeSimEngine === 'function' && typeof getCardDefs === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(1000);
  // 2027-01-01 (TESTDEBT19): first, as a player meets it: a real board card, nothing waited for. The pip's code sits in the late files (app_late.json,
  // re-measured for this release) and is read on demand.
  const early = await pg.evaluate(()=>{ const eng = makeSimEngine(getCardDefs(), mulberry32(5), {rules: {}}), m = {engine: eng, players: {1: eng.newPlayer(1, {}), 2: eng.newPlayer(2, {})}, speedMult: 1, over: false, _hasTide: false};
    m.players[1].deck = []; m.players[2].deck = []; matchState = m; window.hiddenSkillsOf = ()=> [];
    eng.debugSpawnCard(m.players, id=> id === 1 ? 'A' : 'B', 1, 'pond-trout', 'left', {}, []); const r = m.players[1].row, c = [...r.left, ...(r.center || []), ...r.right].find(x=> x && x.defId === 'pond-trout'); if(!c) return 'not placed'; c.momentumKills = 2;
    const t = document.createElement('div'); t.innerHTML = abilityBadges({id: 'x', name: 'X', attack: 1, health: 5, wait: 0, cost: 1, effects: {momentum: true}}, {live: {uid: c.uid, pid: 1, wait: 0}});
    const p = t.querySelector('[data-p2="momentum"]'); matchState = null; return p && p.getAttribute('data-p2n'); });
  ok(early === '2', `on the board the count shows as soon as it is asked for, late files read on demand (${early})`);
  // the checks below put a stand-in card in the game's place, so the late files are waited for: one read later would put the real finder back over it
  await pg.evaluate(()=> window.bwLateAll && window.bwLateAll());
  const st = await pg.evaluate(()=>{ const o = {};
    const mk = ()=>{ const eng = makeSimEngine(getCardDefs(), mulberry32(5), {rules: {}}); const m = {engine: eng, players: {1: eng.newPlayer(1, {}), 2: eng.newPlayer(2, {})}, speedMult: 1, over: false, _hasTide: false};
      m.players[1].deck = []; m.players[2].deck = []; matchState = m; return m; };
    let cur = {uid: 7, defId: 'pond-trout', hp: 10, maxHp: 10, wait: 0}; const real = currentCardByUidSafe; window.currentCardByUidSafe = ()=> cur;
    let T = 1000, h = null; PIPS3.now = ()=> T;
    // 2026-12-18 (TESTDEBT4): CODEXDISC1 (12-12, owner 01:24: "an undiscovered skill shows as (?) ... anywhere else") hides a skill nobody has met on a fresh profile,
    // so no pip renders; these checks are about pips of known skills: every skill counts as met here
    window.hiddenSkillsOf = ()=> [];
    const html = (eff, id)=>{ const t = document.createElement('div'); t.innerHTML = abilityBadges({id: id || 'x', name: 'X', attack: 1, health: 5, wait: 0, cost: 1, effects: eff}, {live: {uid: 7, pid: 1, wait: 0}}); return t; };
    const pip = (h, k)=> h.querySelector(`[data-p2="${k}"]`);
    // Dry: no dry field -> fades and leaves; Scorching arrives -> back
    let m = mk(); h = html({dry: true}); o.dryAway = !!(pip(h, 'dry') && pip(h, 'dry').classList.contains('p3-away'));
    T += 1500; h = html({dry: true}); o.dryGone = !h.querySelector('[data-ik="dry"]');
    m.engine.setField('heatwave'); h = html({dry: true}); o.dryBack = !!(pip(h, 'dry') && pip(h, 'dry').classList.contains('p3-back'));
    T += 1500; h = html({dry: true}); o.dryShown = !!h.querySelector('[data-ik="dry"]') && !h.querySelector('.p3-away, .p3-back');
    // Heat: same, lit (ENG25) is its own rule; with no heat it fades
    m = mk(); T = 9000; h = html({heat: true}); o.heatAway = !!(pip(h, 'heat') && pip(h, 'heat').classList.contains('p3-away'));
    m.engine.setField('heatwave'); T += 200; h = html({heat: true}); o.heatBack = !!(pip(h, 'heat') && pip(h, 'heat').classList.contains('p3-back'));
    // Masonry: no Stone use for its side -> fades; a Stone-cost card in hand -> back
    m = mk(); T = 20000; let hm = html({masonry: 2}); o.masonAway = !!(pip(hm, 'masonry') && pip(hm, 'masonry').classList.contains('p3-away'));
    m.players[1].hand.push({uid: 501, defId: 'malachite-golem'}); T += 200; hm = html({masonry: 2}); o.masonBack = !!(pip(hm, 'masonry') && pip(hm, 'masonry').classList.contains('p3-back'));
    // counts on the corner
    mk(); T = 30000; cur = {uid: 7, defId: 'snow-ermine', hp: 10, maxHp: 10, wait: 0, momentumKills: 2};
    h = html({momentum: true}, 'snow-ermine'); o.momN = pip(h, 'momentum') && pip(h, 'momentum').getAttribute('data-p2n');
    // FROSTBITE2 (2026-12-24): Frost-Bite fades while the field is not cold, back on Frigid (as Heat)
    m = mk(); T = 40000; h = html({frostbite: true}); o.fbAway = !!(pip(h, 'frostbite') && pip(h, 'frostbite').classList.contains('p3-away'));
    m.engine.setField('frozen'); T += 200; h = html({frostbite: true}); o.fbBack = !!(pip(h, 'frostbite') && pip(h, 'frostbite').classList.contains('p3-back'));
    cur = {uid: 7, defId: 'snow-ermine', hp: 10, maxHp: 10, wait: 0}; h = html({momentum: true}, 'snow-ermine'); o.momNone = !h.querySelector('[data-p2n]');
    window.currentCardByUidSafe = real; return o; });
  ok(st.dryAway && st.dryGone, 'a Dry pip on a fight with no dry field fades out after play and leaves');
  ok(st.dryBack && st.dryShown, 'when Scorching arrives the Dry pip fades back in');
  ok(st.heatAway && st.heatBack, 'Heat fades while the field is not hot, back when it is');
  ok(st.masonAway && st.masonBack, 'Masonry fades while its side has no use for Stone, back with a Stone-cost card in hand');
  ok(st.momN === '2', `Momentum's count on the corner (${st.momN})`);
  ok(st.fbAway && st.fbBack, 'Frost-Bite fades while the field is not cold, back on Frigid');
  ok(st.momNone, 'no count before the first kill');
  ok(!errs.length, 'no page errors ' + JSON.stringify(errs.slice(0, 2)));
  await b.close(); srv.close();
  console.log(fail ? `pips4: ${fail} FAILED of ${n}` : `pips4: all ${n} passed`); process.exit(fail ? 1 : 0);
})();
