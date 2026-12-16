#!/usr/bin/env node
// BUGSWEEP1 (2026-12-16) step 3: every pair of things that can meet on the board, in small scripted boards, with the fuzzer's invariants
// (tools/bugsweep/fuzz.js checkState: no throw, no NaN / negative counter, no dead unit left, uids unique, ...) after every engine call.
// Items: every effect key on a card in play (its most common value on the cards), every custom trigger (on, do) a card carries, and the
// statuses (set on the unit as it arrives). A pair (X, Y) is played three ways, 3 rounds each, on a 3/12 body that waits 0:
//   same   one unit with X and Y, against a 2/20 dummy facing it
//   adj    a unit with X and a unit with Y side by side, against two dummies
//   vs     a unit with X facing a unit with Y
// Order (docs/effects-catalogue.md, project-state section 1): in 'vs', round 1, the faster swing (swingSpeedOf: Blitz 10, Quick 2, plain 0)
// lands first; at one Speed a Slow unit's swing goes after the other's ('order').
// Usage: node tools/bugsweep/pairs.js run [--shard i --of n] [--only RE] [--out file.jsonl] [--limit N]   (same run / sum CLI as fuzz.js)
//        node tools/bugsweep/pairs.js sum file.jsonl ...
//        node tools/bugsweep/pairs.js one X Y mode [--trace]
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const H = require(path.join(ROOT, 'tests', 'lib', 'harness.js')), E = H.Engine;
const F = require('./fuzz.js');
const argv = process.argv.slice(2), arg = (k, d)=>{ const i = argv.indexOf('--' + k); return i >= 0 && i + 1 < argv.length ? argv[i + 1] : d; }, flag = k=> argv.includes('--' + k);

const STATUSES = {poison: 3, bleed: 2, frozen: 1, asleep: 1, paralyzed: 1, brittle: 2, smoke: 2, blind: 2, tipsy: 2, confused: 2, shocked: 2, staggered: 2, corrode: 2,
  stunned: true, exposed: 2, vulnerable: 2, feeble: 2, bound: 2, tangled: 2, burn: 2, wet: true, decay: 2, wither: 2, gpoison: 2, toxin: 2, exploit: 2, scar: 1,
  webbed: 2, pinDown: 1, wound: 2, petrified: 2, silenced: 2, stymied: 2, stench: 2, invisible: 2, invincible: 1, lassoed: 1};
let ITEMS = null, DEFS = null;
function items(){
  if(ITEMS) return ITEMS; DEFS = H.loadCardDefs();
  const vals = {}, trig = {};
  // every card in play (canonical/cards.json, not pool), with the skills it gains at later levels (levelSkills, levelBonus skills); tokens too (they meet as summons)
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'cards.json'), 'utf8')).filter(d=> !d.pool && !d.test && d.cardType !== 'materia');
  const fxs = []; raw.forEach(d=>{ fxs.push(d.effects || {}); Object.values(d.levelSkills || {}).forEach(v=> v && fxs.push(v)); Object.values(d.levelBonus || {}).forEach(v=> v && v.skills && fxs.push(v.skills)); });
  fxs.forEach(fx=>{
    Object.keys(fx).forEach(k=>{ if(k === 'triggers'){ (fx.triggers || []).forEach(t=>{ if(t && t.on && t.do){ const key = 'trig:' + t.on + ':' + t.do; if(!trig[key]) trig[key] = t; } }); return; }
      const v = JSON.stringify(fx[k]); (vals[k] = vals[k] || {})[v] = ((vals[k] || {})[v] || 0) + 1; }); });
  const out = [];
  Object.keys(vals).sort().forEach(k=>{ const best = Object.keys(vals[k]).sort((a, b)=> vals[k][b] - vals[k][a] || (a < b ? -1 : 1))[0]; out.push({id: 'key:' + k, fx: {[k]: JSON.parse(best)}}); });
  Object.keys(trig).sort().forEach(k=> out.push({id: k, fx: {triggers: [trig[k]]}}));
  Object.keys(STATUSES).forEach(k=> out.push({id: 'status:' + k, status: {[k]: STATUSES[k]}}));
  ITEMS = out; return out;
}
function merge(a, b){ const fx = Object.assign({}, a || {}, b || {}); if(a && a.triggers && b && b.triggers) fx.triggers = a.triggers.concat(b.triggers); return fx; }
const body = (id, fx)=> ({id, name: id, attack: 3, health: 12, wait: 0, cost: 0, rarity: 'common', archetypes: [], effects: fx || {}});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right].filter(c=> c && !c.gap);
const so = id=> id === 1 ? 'A' : 'B';
const SWING = e=> e && e.attUid != null && !e.ranged && !e.counter /* a Counterattack's answer is not its turn */ && (e.type === 'hit' || e.type === 'hitHQ' || e.type === 'evaded' || e.type === 'blindMiss');

function playPair(X, Y, mode, o){
  o = o || {}; items();
  const defs = Object.assign({}, DEFS);
  const plan = {A: [], B: []};
  if(mode === 'same'){ defs['bs-u1'] = body('bs-u1', merge(X.fx, Y.fx)); plan.A.push(['bs-u1', Object.assign({}, X.status, Y.status)]); defs['bs-d'] = body('bs-d', {}); defs['bs-d'].attack = 2; defs['bs-d'].health = 20; plan.B.push(['bs-d', null]); }
  else if(mode === 'adj'){ defs['bs-u1'] = body('bs-u1', X.fx); defs['bs-u2'] = body('bs-u2', Y.fx); plan.A.push(['bs-u1', X.status], ['bs-u2', Y.status]); defs['bs-d'] = Object.assign(body('bs-d', {}), {attack: 2, health: 20}); plan.B.push(['bs-d', null], ['bs-d', null]); }
  else { defs['bs-u1'] = body('bs-u1', X.fx); defs['bs-u2'] = body('bs-u2', Y.fx); plan.A.push(['bs-u1', X.status]); plan.B.push(['bs-u2', Y.status]); }
  const engine = E.makeSimEngine(defs, E.mulberry32(H.hashStr(X.id + '|' + Y.id + '|' + mode)), {recordEvents: true, battleMode: 'open'});
  const Pl = {1: engine.newPlayer(1, {}), 2: engine.newPlayer(2, {})}; Pl[1].hq.hp = Pl[1].hq.maxHp = Pl[2].hq.hp = Pl[2].hq.maxHp = 40;
  const viol = [], trace = o.trace ? [] : null; let n = 0;
  const call = (name, fn)=>{ if(viol.length) return; const evs = []; let ret;
    try{ ret = fn(evs); }catch(err){ viol.push({check: 'throw', call: name, detail: String(err && err.message).slice(0, 160), stack: String(err && err.stack || '').split('\n').slice(1, 3).map(s=> s.trim()).join(' | ').slice(0, 240)}); return; }
    F.checkState(Pl, {defs, slotBoard: true}, name, evs).forEach(v=> viol.push(Object.assign({call: name}, v)));
    if(trace) trace.push({call: name, evs}); n++; return {ret, evs}; };
  const sides = ['left', 'right'];
  call('place', evs=>{ ['A', 'B'].forEach((S, si)=> plan[S].forEach(([id, st], i)=>{ const pid = si + 1;
    if(!engine.debugSpawnCard(Pl, so, pid, id, sides[i % 2], {}, evs)) return;
    const u = all(Pl[pid]).filter(x=> x.defId === id).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); if(u && st) Object.assign(u, st); })); });
  let speeds = null;
  if(mode === 'vs'){ const a = all(Pl[1]).find(c=> c.defId === 'bs-u1'), b = all(Pl[2]).find(c=> c.defId === 'bs-u2');
    if(a && b && engine.swingSpeedOf) speeds = {a, b, sa: engine.swingSpeedOf(a), sb: engine.swingSpeedOf(b), slowA: !!(defs['bs-u1'].effects.slow), slowB: !!(defs['bs-u2'].effects.slow)}; }
  for(let r = 1; r <= 3 && !viol.length; r++){
    if(r > 1) call('roundStart', evs=> engine.roundStart(Pl, r, so, {}, evs));
    const res = call('resolveCombat', evs=> engine.resolveCombat(Pl, so, {}, evs, r % 2 === 0 ? 1 : 2));
    if(r === 1 && res && speeds && !viol.length){ const ia = res.evs.findIndex(e=> SWING(e) && e.attUid === speeds.a.uid), ib = res.evs.findIndex(e=> SWING(e) && e.attUid === speeds.b.uid);
      if(ia >= 0 && ib >= 0){ const first = ia < ib ? 'A' : 'B';
        const want = speeds.sa > speeds.sb ? 'A' : speeds.sb > speeds.sa ? 'B' : speeds.slowA && !speeds.slowB ? 'B' : speeds.slowB && !speeds.slowA ? 'A' : null;
        if(want && want !== first) viol.push({check: 'order', call: 'resolveCombat', detail: `speed ${speeds.sa}${speeds.slowA ? ' slow' : ''} vs ${speeds.sb}${speeds.slowB ? ' slow' : ''}: ${first} swung first`}); } }
    if(res && res.ret) break;
  }
  return {viol, trace};
}
function pairsList(){ const it = items(), out = []; for(let i = 0; i < it.length; i++) for(let j = i; j < it.length; j++) out.push([i, j]); return out; }
function cmdRun(){
  const it = items(), shard = +arg('shard', 0), of = +arg('of', 1), only = arg('only', null), limit = +arg('limit', 0), rx = only ? new RegExp(only) : null;
  const rows = []; let boards = 0; const t0 = Date.now(); const P = pairsList();
  for(let k = shard; k < P.length; k += of){ const [i, j] = P[k], X = it[i], Y = it[j];
    if(rx && !rx.test(X.id) && !rx.test(Y.id)) continue;
    for(const mode of (i === j ? ['same', 'vs'] : ['same', 'adj', 'vs'])){
      if(mode === 'same' && (X.status && Y.status)) { /* two statuses on one unit: the 'vs' board covers them */ }
      let r; try{ r = playPair(X, Y, mode); }catch(err){ r = {viol: [{check: 'setup', detail: String(err.message).slice(0, 160)}]}; }
      boards++; if(r.viol.length) rows.push({kind: 'fail', x: X.id, y: Y.id, mode, viol: r.viol}); }
    if(limit && boards >= limit) break; }
  const lines = rows.map(r=> JSON.stringify(r)); lines.push(JSON.stringify({kind: 'stats', shard, of, boards, ms: Date.now() - t0, items: it.length}));
  const out = arg('out', null); if(out) fs.writeFileSync(out, lines.join('\n') + '\n'); else console.log(lines.join('\n'));
  console.error(`pairs: ${boards} boards, ${rows.length} failing, ${((Date.now() - t0) / Math.max(1, boards)).toFixed(1)} ms a board`);
}
function cmdSum(files){
  const rows = []; let boards = 0, items = 0;
  files.forEach(f=> fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).forEach(s=>{ let o; try{ o = JSON.parse(s); }catch(e){ return; } if(o.kind === 'stats'){ boards += o.boards; items = o.items; } else if(o.kind === 'fail') rows.push(o); }));
  console.log(`pairs: ${items} items, ${boards} boards, ${rows.length} failing`);
  const by = {}; rows.forEach(r=>{ const v = r.viol[0], k = v.check + ' | ' + String(v.detail || '').replace(/#\d+/g, '#').replace(/\d+/g, 'N').slice(0, 100) + ' | ' + (v.call || ''); (by[k] = by[k] || []).push(r); });
  Object.keys(by).sort((a, b)=> by[b].length - by[a].length).forEach(k=>{ const g = by[k];
    const cnt = {}; g.forEach(r=>{ cnt[r.x] = (cnt[r.x] || 0) + 1; cnt[r.y] = (cnt[r.y] || 0) + 1; });
    const top = Object.keys(cnt).sort((a, b)=> cnt[b] - cnt[a]).slice(0, 4).map(x=> x + ' x' + cnt[x]).join(', ');
    console.log(`${String(g.length).padStart(6)}  ${k}\n        items: ${top}; e.g. ${g[0].x} + ${g[0].y} (${g[0].mode})${g[0].viol[0].stack ? '\n        at ' + g[0].viol[0].stack : ''}`); });
}
if(require.main === module){
  const cmd = argv[0];
  if(cmd === 'run') cmdRun();
  else if(cmd === 'sum') cmdSum(argv.slice(1).filter(a=> !a.startsWith('--')));
  else if(cmd === 'one'){ const it = items(), X = it.find(x=> x.id === argv[1]), Y = it.find(x=> x.id === argv[2]); const r = playPair(X, Y, argv[3] || 'vs', {trace: flag('trace')});
    console.log(JSON.stringify(r.viol, null, 1)); if(r.trace) r.trace.forEach(t=> console.log(t.call + ':\n    ' + t.evs.map(e=> JSON.stringify(e).slice(0, 240)).join('\n    '))); }
  else console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(0, 16).join('\n'));
}
module.exports = {items, playPair};
