#!/usr/bin/env node
// 2026-12-23 (package ARMOR1): the shields a face shows are the Armor the engine applies. engine.armorNow (CARDSTAT2's display) and the damage
// path (a swing, computeHitDamage; an arrow or spit, damageCardFlat) read one sum, nominalArmorOf. Checks, each on a real board: the Armor shown
// equals what a physical swing and a physical shot lose to Armor, for printed Armor, Corroded (armorLoss), Shell, Shieldwall, Tempered, a field
// kind's Armor aura and all of them together; Magic Armor shown equals what a magic hit loses; the bramble's Fortify (pl.hqArmor, what the face
// reads through castleArmorNow) is what a hit on the bramble loses; a replay snapshot reads its own tokens, the live unit's auras. Item 2:
// Corrode that strips a Tempered token says so (event `tempered`), and the replay's armorShred handler (cut from arena_app.js) takes it off the
// token, so the snapshot's shields equal the live unit's.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const E = require(path.join(ROOT, 'bramblewood-engine.js'));
const H = require(path.join(ROOT, 'tests', 'lib', 'harness.js'));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const sideOf = id=> id === 1 ? 'A' : 'B';
const D0 = H.loadCardDefs();
const ARMORED = 'tiny-cave-dweller', PLAIN = 'farm-dog', SNAIL = 'moonshell-snail', FORT = 'great-gate';
[ARMORED, PLAIN, SNAIL, FORT].forEach(id=> ok(D0[id], 'card exists: ' + id));
ok((D0[ARMORED].effects || {}).armor === 2 && (D0[SNAIL].effects || {}).magicArmor === 1 && JSON.stringify((D0[FORT].effects || {}).fortify) === '{"armor":1}', 'the cards still carry Armor 2, Magic Armor 1, Fortify {Armor 1}');
const WALL = 'armor1-wall', defs = Object.assign({}, D0, {[WALL]: Object.assign({}, D0[PLAIN], {id: WALL, effects: {shieldwall: 2}})});

function scene(o){
  const e = E.makeSimEngine(defs, E.mulberry32(7), {recordEvents: true, rules: o.rules || {}});
  const P = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}, stats = {}, events = [];
  const put = (pid, id, lane)=>{ const had = new Set(H.boardCards(P[pid]).map(x=> x.uid)); e.debugSpawnCard(P, sideOf, pid, id, lane, stats, events);
    const bc = H.boardCards(P[pid]).find(x=> !had.has(x.uid)); bc.wait = 0; return bc; };
  const s = {e, P, stats, events, put}; s.t = put(1, o.id || ARMORED, 'left'); (o.beside || []).forEach(id=> put(1, id, 'left'));
  e.roundStart(P, 1, sideOf, stats, events); s.t.hp = s.t.maxHp = 999; return s;
}
// what the damage path took off for Armor: a 50 swing (armorSoaked) and a 50 arrow (50 less what landed), on a fresh unit each time
function applied(s, dmgType){
  const t = s.t, keep = JSON.stringify(t), back = ()=> Object.assign(t, JSON.parse(keep));
  const swing = s.e.damageCard(t, 50, dmgType || 'physical', null).armorSoaked; back();
  const shot = 50 - s.e.damageCardFlat(t, 50, dmgType || 'physical', null, null, {armor: true}); back();
  return {swing, shot};
}
const shown = s=> s.e.armorNow(s.t, s.P);
function same(label, s, want){
  const a = shown(s).armor, d = applied(s);
  ok(a === d.swing && a === d.shot && (want == null || a === want), `${label}: shown ${a}, a swing loses ${d.swing}, a shot ${d.shot}${want != null ? ', expected ' + want : ''}`);
}

// ---- 1. one sum: shown = applied
same('printed Armor 2', scene({}), 2);
{ const s = scene({}); s.t.armorLoss = 1; same('Corroded (1 of 2 stripped)', s, 1); }
{ const s = scene({}); s.t.shellArmor = 2; s.t.shellUntil = 99; same('Shell +2', s, 4); }
{ const s = scene({beside: [WALL]}); same('Shieldwall 2 beside it', s, 4); }
{ const s = scene({}); s.t.tempered = 2; same('Tempered 2', s, 4); }
{ const s = scene({rules: {fieldKinds: [{side: 'both', on: 'aura', match: {}, armor: 1}]}}); same('a field kind\'s Armor aura +1', s, 3); }
{ const s = scene({beside: [WALL], rules: {fieldKinds: [{side: 'both', on: 'aura', match: {}, armor: 1}]}}); s.t.armorLoss = 1; s.t.shellArmor = 1; s.t.tempered = 1; same('all of them together', s, 6); }
{ const s = scene({id: PLAIN}); same('no Armor', s, 0); }
// Magic Armor: shown magic = what a magic hit loses; the physical sum stays out of it
{ const s = scene({id: SNAIL}), m = shown(s).magic, d = applied(s, 'magic');
  ok(m === 1 && d.swing === 1 && shown(s).armor === 0, `Magic Armor 1: shown ${m}, a magic swing loses ${d.swing}, no physical shields (${shown(s).armor})`); }

// ---- 2. the bramble's Fortify: pl.hqArmor (what castleArmorNow shows) is what a swing at the bramble loses
{ const hit = fortify=>{ const e = E.makeSimEngine(defs, E.mulberry32(3), {recordEvents: true}), P = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}, st = {}, ev = [];
    if(fortify){ e.debugSpawnCard(P, sideOf, 1, FORT, 'left', st, ev); P[1].row = {left: [], center: [], right: []}; } // Fortify stays when the unit is gone
    e.debugSpawnCard(P, sideOf, 2, PLAIN, 'left', st, ev); H.boardCards(P[2]).forEach(c=> c.wait = 0);
    const hp0 = P[1].hq.hp; e.resolveCombat(P, sideOf, st, ev, 2); return {lost: hp0 - P[1].hq.hp, armor: P[1].hqArmor || 0, P}; };
  const off = hit(false), on = hit(true);
  ok(on.armor === 1 && off.armor === 0, `Fortify {Armor 1}: the bramble's Armor is 1 (${on.armor})`);
  ok(off.lost > 0 && off.lost - on.lost === on.armor, `Fortify: a swing at the bramble loses its Armor (${off.lost} -> ${on.lost})`);
  // castleArmorNow, cut from the app's CARDSTAT2 block, outside a replay
  const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), m = /\nfunction castleArmorNow\(side\)\{[^\n]*\n/.exec(app);
  ok(!!m, 'arena_app.js has castleArmorNow');
  if(m){ const f = new Function('matchState', 'eng27FortOf', m[0] + 'return castleArmorNow;')({players: on.P}, side=> on.P[side === 'A' ? 1 : 2].eng27Fort || null);
    ok(f('A') === on.armor, `the bramble's shields show its Armor (${f('A')} = ${on.armor})`); } }

// ---- 3. a replay snapshot: its own Shell / Corroded / Tempered, the live unit's auras (Shieldwall)
{ const s = scene({beside: [WALL]}), snap = Object.assign({}, s.t, {armorLoss: 2, shellArmor: 1, tempered: 0});
  ok(s.e.armorNow(snap, s.P).armor === 0 + 1 + 2, `a snapshot: printed gone, its Shell 1, the live Shieldwall 2 (${s.e.armorNow(snap, s.P).armor})`); }

// ---- 4. Corrode into a Tempered token: the event names the Tempered part; the replay's handler follows the engine
{ const CORR = 'armor1-corroder';
  const d2 = Object.assign({}, defs, {[CORR]: Object.assign({}, D0[PLAIN], {id: CORR, attack: 1, effects: {corrode: 3}})});
  const e = E.makeSimEngine(d2, E.mulberry32(5), {recordEvents: true}), P = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}, st = {}, ev = [];
  e.debugSpawnCard(P, sideOf, 1, ARMORED, 'left', st, ev); e.debugSpawnCard(P, sideOf, 2, CORR, 'left', st, ev);
  const t = H.boardCards(P[1])[0], a = H.boardCards(P[2])[0]; t.wait = 99; a.wait = 0; t.hp = t.maxHp = 999; t.tempered = 2; t.armorLoss = 1;
  e.roundStart(P, 1, sideOf, st, ev); t.wait = 99; a.wait = 0;
  const rc = {defId: t.defId, uid: t.uid, armorLoss: t.armorLoss, tempered: t.tempered}, before = e.armorNow(rc, P).armor; ev.length = 0;
  e.resolveCombat(P, sideOf, st, ev, 2);
  const sh = ev.find(x=> x.type === 'statusFx' && x.kind === 'armorShred' && x.corrode);
  ok(sh && sh.amount === 3 && sh.tempered === 2 && t.armorLoss === 2 && !(t.tempered > 0), `Corrode 3 on Armor 2 (1 left) + Tempered 2: 1 printed, 2 Tempered (${JSON.stringify(sh && {amount: sh.amount, tempered: sh.tempered})}, armorLoss ${t.armorLoss}, tempered ${t.tempered})`);
  const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), k = app.indexOf("else if(ev.kind==='armorShred'){");
  ok(k > 0, 'arena_app.js has the replay\'s armorShred handler');
  if(k > 0 && sh){ let i = app.indexOf('{', k), depth = 0, j = i; for(; j < app.length; j++){ if(app[j] === '{') depth++; else if(app[j] === '}' && --depth === 0) break; }
    const body = app.slice(i, j + 1);
    new Function('ev', 'rc', 'el', 'SoundKit', 'floatText', 'updateCardStatusDisplay', body)(sh, rc, null, {rendTone(){}}, ()=>{}, ()=>{});
    const live = e.armorNow(t, P).armor, rep = e.armorNow(rc, P).armor;
    ok(before === 3 && rep === live && live === 0 && rc.tempered === 0, `the replay's shields follow the engine: ${before} -> ${rep} (live ${live}, tempered ${rc.tempered})`); } }

console.log(`armor1-2026-12-23: ${n - fail}/${n} checks passed`);
process.exit(fail ? 1 : 0);
