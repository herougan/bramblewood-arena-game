#!/usr/bin/env node
// 2026-12-24 (package FROSTBITE2, owner 12-24 11:51 item 5): Frost-Bite (key frostbite) turns the holder's physical swings to cold on cold
// ground (en6Cold: Frigid, Hail, Freezing, the map's frost, a tundra / frostfire map, Winter), so each landed swing Freezes (ENG28), puts out
// Burn and leaves the target Wet; elsewhere it stays physical. Permafrost: a Frozen unit with it does not thaw for 1 round; fire thaws it,
// Cleanse removes it, it expires. Ice Blast lays it on the unit its bolt hits head-on. Old Frostbite data (a number) reads as Frost-Bite.
'use strict';
const H = require('./lib/harness.js');
const E = H.Engine;
let fail = 0; const ok = (c, m)=>{ if(!c){ fail++; console.log('  ✗', m); } };
const so = id=> id === 1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name:id, attack:4, health:500, wait:0, cost:0, effects: effects || {}}, o || {});
const base = H.loadCardDefs();
const defs = Object.assign({}, base, {
  'fb-biter': U('fb-biter', {frostbite: true}), 'fb-old': U('fb-old', {frostbite: 2}), 'fb-plain': U('fb-plain', {}),
  'fb-mage': U('fb-mage', {frostbite: true, magic: true}), 'fb-wall': U('fb-wall', {}, {attack:0}), 'fb-hitter': U('fb-hitter', {}, {attack:2}),
  'fb-proof': U('fb-proof', {}, {attack:0, resist:['cold']}), 'fb-blaster': U('fb-blaster', {blast: 1}, {attack:0}),
  'fb-fire': U('fb-fire', {}, {attack:1, dmgType:'heat'}), 'fb-cleanser': U('fb-cleanser', {triggers:[{on:'onAttack', do:'cleanse', who:'ally', sub:'random'}]}, {attack:1}),
});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
function mk(rules, seed){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 7), {recordEvents:true, battleMode:'open', rules: rules || undefined}); return {e, P:{1:e.newPlayer(1, {}), 2:e.newPlayer(2, {})}}; }
function put(e, P, pid, id, slot){ const pl = P[pid]; e.debugSpawnCard(P, so, pid, id, 'left', {}, []);
  const c = all(pl).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); c.slot = slot;
  const cs = all(pl); pl.row.center = cs.filter(x=> x.slot === 0); pl.row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); pl.row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot);
  e.syncSlots(pl); return c; }
const fight = (e, P, ev)=> e.resolveCombat(P, so, {}, ev || [], 1);
const hitOn = (ev, att, t)=> ev.find(x=> x.type === 'hit' && x.attUid === att.uid && x.targetUid === t.uid);
const froze = (ev, t)=> ev.some(x=> x.type === 'statusFx' && x.kind === 'freeze' && x.targetUid === t.uid);
// one round of `att` swinging at a target `tid` under `rules`
function swing(attId, tid, rules){ const {e, P} = mk(rules); const a = put(e, P, 1, attId, 0), t = put(e, P, 2, tid, 0), ev = []; fight(e, P, ev); return {a, t, ev, h: hitOn(ev, a, t)}; }

// ---- 1. Frost-Bite on cold ground: a cold swing, it Freezes and wets; off cold ground it stays physical
{ const r = swing('fb-biter', 'fb-wall', {coldMap: true});
  ok(r.h && r.h.dmgType === 'cold' && r.h.dmg === 4, `cold map: the swing deals cold (${r.h && r.h.dmgType} ${r.h && r.h.dmg})`);
  ok(froze(r.ev, r.t), 'cold map: the cold hit Freezes the target (ENG28)'); ok(r.t.water === 1, `cold map: and leaves it Wet (${r.t.water})`); }
{ const r = swing('fb-biter', 'fb-wall', {});
  ok(r.h && r.h.dmgType === 'physical' && r.h.dmg === 4 && !froze(r.ev, r.t) && !(r.t.water > 0), `no cold ground: a physical swing, no Freeze, no Wet (${r.h && r.h.dmgType})`); }
{ const r = swing('fb-biter', 'fb-wall', {seasons: true, seasonStart: 'winter'}); ok(r.h && r.h.dmgType === 'cold' && froze(r.ev, r.t), 'Winter is cold ground too'); }
{ const r = swing('fb-biter', 'fb-wall', {hail: 1}); ok(r.h && r.h.dmgType === 'cold', 'a Hail fight is cold ground'); }
{ const r = swing('fb-plain', 'fb-wall', {coldMap: true}); ok(r.h && r.h.dmgType === 'physical' && !froze(r.ev, r.t), 'a unit without Frost-Bite swings physical on a cold map'); }
{ const r = swing('fb-mage', 'fb-wall', {coldMap: true}); ok(r.h && r.h.dmgType === 'magic', `a magic swing stays magic (${r.h && r.h.dmgType})`); }
// its weakness: cold Resist halves it and is never Frozen (a physical swing would land in full)
{ const r = swing('fb-biter', 'fb-proof', {coldMap: true}), p = swing('fb-plain', 'fb-proof', {coldMap: true});
  ok(r.h && r.h.dmg === 2 && !froze(r.ev, r.t) && p.h && p.h.dmg === 4, `cold Resist: Frost-Bite 2, no Freeze; a plain swing 4 (${r.h && r.h.dmg} / ${p.h && p.h.dmg})`); }
// the Freeze costs the target its own swing when Frost-Bite strikes first (same column, A first)
{ const {e, P} = mk({coldMap: true}); const a = put(e, P, 1, 'fb-biter', 0), t = put(e, P, 2, 'fb-hitter', 0), ev = []; fight(e, P, ev);
  const plain = mk({coldMap: true}); const a2 = put(plain.e, plain.P, 1, 'fb-plain', 0), t2 = put(plain.e, plain.P, 2, 'fb-hitter', 0), ev2 = []; fight(plain.e, plain.P, ev2);
  ok(!hitOn(ev, t, a) && hitOn(ev2, t2, a2), `the Frozen target loses its swing (Frost-Bite ${a.hp}, plain ${a2.hp})`); }

// ---- 2. old Frostbite data: a stored number reads as Frost-Bite; the old +N/+N growth is gone
{ const r = swing('fb-old', 'fb-wall', {coldMap: true}); ok(r.h && r.h.dmgType === 'cold' && r.a.atk === 4, `frostbite: 2 swings cold, no growth (${r.h && r.h.dmgType}, Attack ${r.a.atk})`); }
{ const {e, P} = mk({frostCount: 3}, 3); e.setField('frozen'); const a = put(e, P, 1, 'fb-old', 0); put(e, P, 2, 'fb-wall', 0); const ev = []; for(let i = 0; i < 3; i++){ e.roundStart(P, i + 2, so, {}, ev); fight(e, P, ev); }
  ok(ev.some(x=> x.type === 'fieldTick' && x.field === 'frozen' && x.uid === a.uid), 'setup: the Frigid frost chilled the old Frostbite card');
  ok(a.atk === 4 && a.maxHp === 500 && !ev.some(x=> x.type === 'statusFx' && x.kind === 'frostbite' && x.targetUid === a.uid), `the frost's chill grows it no more (${a.atk}/${a.maxHp})`); }
{ const hare = base['frost-hare-sprinter']; ok(hare && hare.effects.frostbite, 'the canonical card that still stores frostbite: 1 loads'); const {e, P} = mk({coldMap: true}); const a = put(e, P, 1, 'frost-hare-sprinter', 0), t = put(e, P, 2, 'fb-wall', 0), ev = []; fight(e, P, ev);
  const h = hitOn(ev, a, t); ok(!h || h.dmgType === 'cold', `... and swings cold on a cold map (${h ? h.dmgType : 'no swing'})`); }
{ ['ice-petrel', 'frostbitten-wolverine'].forEach(id=> ok(base[id] && base[id].effects.frostbite === true, `${id} carries Frost-Bite`)); }

// ---- 3. Permafrost from Ice Blast: the head-on target stays Frozen one more round, the side units melt as usual
function blastBoard(){ const {e, P} = mk({}, 11); const b = put(e, P, 1, 'fb-blaster', 0), t = put(e, P, 2, 'fb-hitter', 0), s = put(e, P, 2, 'fb-hitter', 1); return {e, P, b, t, s}; }
{ const {e, P, b, t, s} = blastBoard(); fight(e, P, []); const ev = []; fight(e, P, ev); // round 2: the blast
  const lay = ev.find(x=> x.type === 'statusFx' && x.kind === 'permafrost' && x.targetUid === t.uid && !x.held);
  const held = ev.find(x=> x.type === 'statusFx' && x.kind === 'permafrost' && x.targetUid === t.uid && x.held);
  ok(ev.some(x=> x.type === 'bolt' && x.blast) && lay, 'Ice Blast lays Permafrost on its head-on target');
  ok(held && t.frozen === 1 && !(t.permafrost > 0), `the round ends and the ice holds (frozen ${t.frozen}, permafrost ${t.permafrost})`);
  ok(!ev.some(x=> x.type === 'statusFx' && x.kind === 'permafrost' && x.targetUid === s.uid) && !(s.frozen > 0), `a unit beside it melts as usual (frozen ${s.frozen})`);
  const ev3 = []; fight(e, P, ev3);
  ok(!hitOn(ev3, t, b) && ev3.some(x=> x.type === 'statusFx' && x.kind === 'thaw' && x.targetUid === t.uid && !x.left) && t.frozen === 0, `next round it can't swing, then it thaws (expiry; frozen ${t.frozen})`); }
// review (12-24): only when this blast's hit Froze it; a unit Frozen before the blast (Ice Bolt, Frost-Bite, the frost) gets none
{ const {e, P, t} = blastBoard(); fight(e, P, []); t.frozen = 1; t._frozenJustSet = true; const ev = []; fight(e, P, ev);
  ok(ev.some(x=> x.type === 'bolt' && x.blast) && !ev.some(x=> x.type === 'statusFx' && x.kind === 'permafrost' && x.targetUid === t.uid), 'no Permafrost on a target that was Frozen before the blast'); }
// review (12-24): the chain breaks. Against a lone blaster (a blast every 2nd round) a hold is followed by 2 rounds with no new Permafrost, so the
// unit thaws and swings between holds: rounds 1, 5, 9 of 12 (no Permafrost: every odd round; unbroken, only round 1)
{ const {e, P, b, t} = blastBoard(); const acts = [], lays = [];
  for(let r = 1; r <= 12; r++){ const ev = []; fight(e, P, ev); if(hitOn(ev, t, b)) acts.push(r); if(ev.some(x=> x.type === 'statusFx' && x.kind === 'permafrost' && x.targetUid === t.uid && !x.held)) lays.push(r); }
  const gaps = acts.slice(1).map((r, i)=> r - acts[i]).concat(13 - acts[acts.length - 1]);
  ok(acts.length >= 3 && Math.max(...gaps) <= 4, `a lone blaster's target swings at least once in every 4 rounds (swings ${acts.join(',')}; Permafrost ${lays.join(',')})`);
  ok(lays.length >= 2 && lays.slice(1).every((r, i)=> r - lays[i] >= 4), `Permafrost comes back only after the 2-round rest (${lays.join(',')})`); }
// fire thaws it at once and ends Permafrost (RULES2)
{ const {e, P} = mk({}, 5); put(e, P, 1, 'fb-fire', 0); const t = put(e, P, 2, 'fb-wall', 0); t.frozen = 1; t.permafrost = 1; const ev = []; fight(e, P, ev);
  ok(ev.some(x=> x.kind === 'en20Thaw' && x.targetUid === t.uid) && t.frozen === 0 && !(t.permafrost > 0), `a fire hit thaws a Permafrost unit (frozen ${t.frozen}, permafrost ${t.permafrost})`); }
// Cleanse removes Permafrost; the Freeze then melts as usual
{ const {e, P} = mk({}, 5); put(e, P, 1, 'fb-cleanser', 0); const t = put(e, P, 1, 'fb-wall', 1); put(e, P, 2, 'fb-wall', 0); t.frozen = 1; t.permafrost = 1; const ev = []; fight(e, P, ev);
  ok(ev.some(x=> x.type === 'statusFx' && x.kind === 'cleanse' && x.targetUid === t.uid) && t.frozen === 0 && !(t.permafrost > 0), `Cleanse takes Permafrost off; it thaws at the round's end (frozen ${t.frozen})`); }
// Permafrost without a Freeze does nothing and goes
{ const {e, P} = mk({}, 5); const t = put(e, P, 2, 'fb-wall', 0); put(e, P, 1, 'fb-wall', 0); t.permafrost = 1; fight(e, P, []); ok(!(t.permafrost > 0) && !(t.frozen > 0), 'Permafrost on an unfrozen unit is dropped'); }

console.log(fail ? `frostbite2: ${fail} failed` : 'frostbite2: all passed');
process.exit(fail ? 1 : 0);
