#!/usr/bin/env node
// 2026-12-15 (package RULES2): the three decisions of 12-14.
//   1. QUICK-1 a (Swift reads Quick), reverted by QUICK3 (2026-12-15, QUICK-2): Swift reads Swift again, the name Quick is benched (Speed 2);
//   2. FRAG1-1 a: Vulnerable benched: Rend (and its kinds) gives Fragile tokens; off every card, out of the Codex glossary and the status lists;
//   3. ELEM1-1 a: fire thaws Frozen; a unit's frost hit puts Burn out and leaves it Wet; a unit's lightning hit arcs 1 to a unit beside its
//      target (Wet: +1 and the chain); spread hits do not arc again; a Decaying unit can't heal.
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness.js');
const E = H.Engine;
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8'), J = f=> JSON.parse(rd(f));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const so = id=> id===1 ? 'A' : 'B';
const app = rd('arena_app.js'), eng = rd('bramblewood-engine.js'), TX = require('../bramblewood-texts.js').TEXT;
const cards = J('canonical/cards.json');

// ================= 1. QUICK-1 a, reverted by QUICK3 (2026-12-15, owner 15:03 QUICK-2: "bench Quick. We can just use Swift for now") =================
ok(/\{key:'swift', category:'passive', label:'Swift', kind:'boolean'/.test(app) && !/ui\.skn-quick|ui\.sk-quick/.test(app) && !TX['ui.skn-quick'] && !TX['ui.sk-quick'], '1. the swift skill reads Swift again (no Quick label keys)');
ok(/'💨 Swift!'/.test(app) && /Evasive or Swift units/.test(app) && /Swift and Speed 2 units are Evasive/.test(app) && !/'💨 Quick!'/.test(app), '1. Swift in the app\'s literals (float, Fencing, the undergrowth text)');
ok(Object.keys(TX).filter(k=> /\bQuick\b/.test(TX[k]) && !/Quick (Attack|Battle|battles)\b|Quicksand/.test(TX[k])).length === 0, '1. no text names the benched Quick (the state reads Speed 2)');
{ const mq = J('canonical/map-skills.json').maps.mq; ok(mq.featured.includes('Swift') && !mq.featured.includes('Quick') && mq.ownerPicks.includes('Swift'), '1. Clovermead\'s row in the map skill table reads Swift'); }
ok(/if\(dd\.swift && L\('swift'\) && !webbed && !ad\.swift && !ad\.fencing && rnd\(\) < 0\.5\)/.test(eng) && /return e\.swift \? 0 : 1;/.test(eng), '1. the rules stay: the half dodge and first inside its Speed');
{ const fr = J('lang/fr.json'), de = J('lang/de.json'); ok(fr['Quick'] === undefined && de['Quick'] === undefined && !!TX['ui.wind-pill-back'] && /Speed 2/.test(TX['ui.sk-hasten'] + TX['ui.wind-pill-back']), '1. no Quick row in the packs; Hasten / Tailwind read Speed 2'); }

// ---- board helpers (as tests/skills3b-2026-11-27.js)
const U = (id, effects, o)=> Object.assign({id, name:id, attack:0, health:500, wait:0, cost:0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {
  'r2-dummy': U('r2-dummy'), 'r2-hit1': U('r2-hit1', {}, {attack:1}), 'r2-rend1': U('r2-rend1', {rend:1}, {attack:2}),
  'r2-rendPlay': U('r2-rendPlay', {rend:{v:2, when:'play'}}), 'r2-noFrag': U('r2-noFrag', {immune:['status:brittle']}),
  'r2-fire1': U('r2-fire1', {}, {attack:1, dmgType:'heat'}), 'r2-ice1': U('r2-ice1', {}, {attack:1, dmgType:'cold'}),
  'r2-shock2': U('r2-shock2', {}, {attack:2, dmgType:'shock'}), 'r2-elec': U('r2-elec', {electricity:1}, {attack:1}),
  'r2-shockBolt': U('r2-shockBolt', {shockBolt:2}), 'r2-regen': U('r2-regen', {regen:3})
});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
function mk(seed, o){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 11), Object.assign({recordEvents:true, battleMode:'open'}, o || {}));
  return {e, P:{1:e.newPlayer(1, {}, {health:500}), 2:e.newPlayer(2, {}, {health:500})}}; }
function put(e, P, pid, id, slot, ev){ e.debugSpawnCard(P, so, pid, id, 'left', {}, ev || []);
  const pl = P[pid], c = all(pl).filter(x=> (e.derivedDefs[x.defId] ? e.derivedDefs[x.defId].derivedFrom : x.defId) === id || x.defId === id).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); c.slot = slot;
  const cs = all(pl); pl.row.center = cs.filter(x=> x.slot === 0); pl.row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); pl.row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot);
  e.syncPhaseStats(P, so, []); return c; }
const fight = (e, P, r)=>{ const ev = []; e.resolveCombat(P, so, {}, ev, r || 1); return ev; };
const swing = (e, P, c)=>{ const ev = []; e.debugAttack(P, so, c.uid, {}, ev); return ev; };
const fxOf = (kind, uid)=> x=> x.type === 'statusFx' && x.kind === kind && (uid == null || x.targetUid === uid);

// ================= 2. FRAG1-1: Rend gives Fragile; Vulnerable benched =================
{ const {e, P} = mk(); const a = put(e, P, 1, 'r2-rend1', 0), t = put(e, P, 2, 'r2-dummy', 0);
  const ev = swing(e, P, a); ok(t.brittle === 1 && !(t.vulnerable > 0) && t.hp === 498, `2. Rend 1: the hit lands (2), then 1 Fragile, no Vulnerable (${t.brittle}, ${t.vulnerable})`);
  ok(ev.some(fxOf('rend', t.uid)), '2. one rend statusFx (the board shows Fragile tokens)');
  swing(e, P, a); ok(t.hp === 494 && t.brittle === 2, `2. the next hit deals double (4); tokens add (${500 - t.hp}, ${t.brittle})`);
  swing(e, P, a); swing(e, P, a); ok(t.brittle === 3, `2. up to 3 (${t.brittle})`); }
{ const {e, P} = mk(); const t = put(e, P, 2, 'r2-dummy', 0); t.brittle = 2; t._brittleJustSet = true; t.poison = 2;
  const hp0 = t.hp; fight(e, P, 1); ok(hp0 - t.hp === 4, `2. Fragile doubles a Poison tick too (Vulnerable did not): ${hp0 - t.hp}`); }
{ const {e, P} = mk(); const a = put(e, P, 1, 'r2-rend1', 0), t = put(e, P, 2, 'r2-noFrag', 0); swing(e, P, a); ok(!(t.brittle > 0), '2. Immune Fragile holds Rend\'s tokens off'); }
{ const {e, P} = mk(); const t = put(e, P, 2, 'r2-dummy', 0); put(e, P, 1, 'r2-rendPlay', 0); ok(t.brittle === 2 && !(t.vulnerable > 0), '2. ⬆️ Rend: the enemy facing it is Fragile 2'); }
ok(!Object.keys(E.ENG36_STATUS || {}).includes('vulnerable') && Object.keys(E.ENG36_STATUS || {}).includes('brittle'), '2. Vulnerable left the status list (Resist / Immune pickers)');
{ const SP = require('../bramblewood-skillparams.js'), bad = cards.filter(c=>{ const e = SP.retire(SP.expand(c.effects || {})); return e.vulnerable || (e.triggers || []).some(t=> t.do === 'vulnerable' && false); });
  ok(!bad.length, '2. no card carries Vulnerable: ' + bad.map(c=> c.id).join(', ')); }
{ const crab = cards.find(c=> c.id === 'soft-shell-crab-newmoult'); ok(crab && crab.effects.fragile === true && crab.attack === 4 && crab.health === 9, '2. Newly Moulted Crab: its Vulnerable folded into Frail, re-fit 4/9');
  const SC = require('../tools/skill_costs.js'), SCN = SC.make(J('canonical/skill-costs.json')); ok(SCN.budget(crab, {level: 1}).ok, '2. it fits its budget at Level 1'); }
ok(!/\{k:'vulnerable', re:/.test(app) && /if\(ev\.kind === 'rend'\)\{ tok3\('brittle'/.test(app) && /ev\.kind === 'rend'\) return \{cls:'', text:TX\('ui\.log-brittle'/.test(app), '2. the Codex glossary drops Vulnerable; the board and log show Rend\'s Fragile');
ok(/Fragile/.test(TX['ui.sk-rend']) && !/Vulnerable/.test(TX['ui.sk-rend'] + TX['ui.sk-rend-codex'] + TX['ui.act-rend-desc'] + TX['ui.act-rend-text'] + TX['ui.sk-rend-play'] + TX['ui.sk-rend-death'] + TX['ui.sk-rend-around'] + TX['ui.act-cleanse-desc'] + TX['ui.sk-miasma-codex']), '2. Rend\'s, Cleanse\'s and Miasma\'s texts say Fragile');
{ const T = J('canonical/skill-counters.json'); ok(T.applies.rend === 'brittle' && T.applies.rendAround === 'brittle' && !T.statuses.vulnerable, '2. the counters table: Rend applies Fragile'); }

// ================= 3. ELEM1-1: the element extras =================
// fire thaws Frozen
{ const {e, P} = mk(); const a = put(e, P, 1, 'r2-fire1', 0), t = put(e, P, 2, 'r2-dummy', 0); t.frozen = 1; const ev = swing(e, P, a);
  ok(!(t.frozen > 0) && ev.some(fxOf('en20Thaw', t.uid)) && t.burn === 1, '3. a fire hit thaws a Frozen unit (and lights it as before)'); }
{ const {e, P} = mk(); const a = put(e, P, 1, 'r2-fire1', 0), t = put(e, P, 2, 'r2-dummy', 0); t.frozen = 1; t.water = 1; swing(e, P, a);
  ok(!(t.frozen > 0) && t.water === 0 && !(t.burn > 0), '3. on a Wet Frozen unit: thawed and dried, no Burn'); }
// frost puts Burn out and wets
{ const {e, P} = mk(); const a = put(e, P, 1, 'r2-ice1', 0), t = put(e, P, 2, 'r2-dummy', 0); t.burn = 3; const ev = swing(e, P, a);
  ok(t.burn === 0 && t.water === 1 && t.frozen === 1 && ev.some(fxOf('en20Douse', t.uid)) && ev.some(fxOf('en20Soak', t.uid)), '3. a frost hit puts Burn out, leaves it Wet, and freezes as before'); }
{ const {e, P} = mk(); const t = put(e, P, 2, 'r2-dummy', 0); t.burn = 2; e.damageCardFlat(t, 1, 'cold', null, null); ok(t.burn === 2 && !(t.water > 0), '3. field frost (no attacker) does neither'); }
// lightning arcs
{ const {e, P} = mk(); const a = put(e, P, 1, 'r2-shock2', 0), t = put(e, P, 2, 'r2-dummy', 0), nb = put(e, P, 2, 'r2-dummy', 1); const ev = swing(e, P, a);
  ok(500 - t.hp === 2 && 500 - nb.hp === 1, `3. a lightning swing on a dry unit: 2, and 1 arcs to the unit beside (${500 - t.hp}, ${500 - nb.hp})`);
  const arc = ev.find(x=> x.type === 'statusFx' && x.kind === 'wetChain' && x.arc); ok(arc && arc.fromUid === t.uid && arc.uids.join() === String(nb.uid) && arc.dmgs.join() === '1', '3. one wetChain {arc} event for the board'); }
{ const {e, P} = mk(); const a = put(e, P, 1, 'r2-shock2', 0), t = put(e, P, 2, 'r2-dummy', 0), w1 = put(e, P, 2, 'r2-dummy', 1), w2 = put(e, P, 2, 'r2-dummy', 2); w1.water = 1; w2.water = 1; swing(e, P, a);
  ok(500 - t.hp === 2 && 500 - w1.hp === 2 && 500 - w2.hp === 1, `3. the arc on a Wet unit: +1, then the chain through the Wet units beside it (${500 - t.hp}, ${500 - w1.hp}, ${500 - w2.hp})`); }
{ const {e, P} = mk(); const a = put(e, P, 1, 'r2-shock2', 0), t = put(e, P, 2, 'r2-dummy', 0), w = put(e, P, 2, 'r2-dummy', 1), d = put(e, P, 2, 'r2-dummy', -1); t.water = 1; w.water = 1; swing(e, P, a);
  ok(500 - t.hp === 3 && 500 - w.hp === 1 && 500 - d.hp === 1, `3. a Wet target: +1 and the chain; the arc takes a unit the chain missed (${500 - t.hp}, ${500 - w.hp}, ${500 - d.hp})`); }
{ const {e, P} = mk(); const a = put(e, P, 1, 'r2-shock2', 0), t = put(e, P, 2, 'r2-dummy', 0); swing(e, P, a); ok(500 - t.hp === 2, '3. nobody beside it: no arc'); }
{ const {e, P} = mk(); const t = put(e, P, 2, 'r2-dummy', 0), nb = put(e, P, 2, 'r2-dummy', 1); e.damageCardFlat(t, 2, 'shock', null, null); ok(nb.hp === 500, '3. field lightning (no attacker) does not arc'); }
{ const {e, P} = mk(); const a = put(e, P, 1, 'r2-elec', 0), t = put(e, P, 2, 'r2-dummy', 0), b = put(e, P, 2, 'r2-dummy', 1), c = put(e, P, 2, 'r2-dummy', 2); swing(e, P, a);
  ok(500 - t.hp === 1 && 500 - b.hp === 1 && c.hp === 500, `3. Electricity's arc (lightning) arcs no further (${500 - t.hp}, ${500 - b.hp}, ${500 - c.hp})`); }
{ const {e, P} = mk(); put(e, P, 1, 'r2-shockBolt', 0); const t = put(e, P, 2, 'r2-dummy', 0), nb = put(e, P, 2, 'r2-dummy', -1); fight(e, P, 1);
  ok(500 - t.hp === 2 && 500 - nb.hp === 1, `3. a Shock Bolt arcs too (${500 - t.hp}, ${500 - nb.hp})`); }
// Decay: no heal
{ const {e, P} = mk(); const u = put(e, P, 2, 'r2-regen', 0); u.hp = 400; u.decay = 2; const hp0 = u.hp; fight(e, P, 1); ok(u.hp < hp0, `3. a Decaying unit can't heal: Regeneration does nothing while it has Decay (${hp0} -> ${u.hp})`); }
{ const {e, P} = mk(); const u = put(e, P, 2, 'r2-regen', 0); u.hp = 400; fight(e, P, 1); ok(u.hp > 400, `3. without Decay it heals (${u.hp})`); }
// player texts
ok(/fire hit thaws/.test(TX['ui.st-frozen']) && /can’t heal/.test(TX['ui.st-decay']) && /Water or frost puts it out/.test(TX['ui.eng20-burn-tip']) && /water or frost hit/.test(TX['ui.stx-wet']) && /arcs 1/.test(TX['ui.rules2-st-lightning']) && /Wet/.test(TX['ui.rules2-stx-lightning']), '3. player texts: Frozen, Decay, Burn, Wet, Lightning');
ok(/\{k:'lightning', re:\/\\b\(lightning\(\?= damage\)\)\\b\/gi/.test(app) && /case 'en20Thaw': return/.test(app) && /else if\(k === 'en20Thaw'\)/.test(app) && /ev\.kind === 'wetChain' && ev\.arc\) return/.test(app), '3. the glossary, log and board lines for the new events');

console.log(`rules2-2026-12-15: ${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
