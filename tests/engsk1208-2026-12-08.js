#!/usr/bin/env node
// 2026-12-08 (package ENGSK1208, owner 23:16): four skill rules and their aliases.
//   1. Desperado (DESP1-1): at 25% of its Health or less it strikes twice (Twin Strike's second swing) and takes 2x (Fragile's path, never 4x);
//   2. Hasten (key haste): it and its adjacent allies are Quick (swing at the higher of 2 and their Speed); no Speed +2 / +1 any more;
//      an old haste key no longer retires into Swift;
//   3. Miasma N: from round 2, each round start, every enemy unit with status tokens gets +N on each count it holds (no new status);
//   4. Carrion: plain Carrion N heals N on any death (default 1); Carrion {action} runs the action On Any Death instead; Harbinger (key
//      still plays) retires into Carrion {Empower self +N/+N, 3 a round}; Berserk the same.
// 2026-12-09 (package HASTENUI): 6. the board's Quick boot reads the engine's quickNowOf (a Hastened ally shows it); the budget prices Carrion {action}.
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness.js');
const E = H.Engine;
const SP = require('../bramblewood-skillparams.js');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8'), J = f=> JSON.parse(rd(f));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const so = id=> id===1 ? 'A' : 'B';

const U = (id, effects, o)=> Object.assign({id, name:id, attack:0, health:50, wait:0, cost:0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {
  'k-dummy': U('k-dummy'), 'k-hit1': U('k-hit1', {}, {attack:1}), 'k-hit4': U('k-hit4', {}, {attack:4}),
  'k-desp': U('k-desp', {desperado:true}, {attack:1, health:12}), 'k-despfrag': U('k-despfrag', {desperado:true, fragile:true}, {attack:0, health:12}),
  'k-haste': U('k-haste', {hasteAura:true}, {attack:1}) /* 2026-12-12 (SKNEW1, TOKSK1): this always-on rule is Hasten {when: aura} (hasteAura); a plain Hasten gives Haste tokens every turn */, 'k-fast3': U('k-fast3', {speed:3}, {attack:1}), 'k-wait': U('k-wait', {}, {wait:3}),
  'k-miasma': U('k-miasma', {miasma:true}), 'k-miasma2': U('k-miasma2', {miasma:2}), 'k-miasmaw': U('k-miasmaw', {miasma:1}, {wait:5}),
  'k-carrion': U('k-carrion', {carrion:true}, {health:20}), 'k-carrion3': U('k-carrion3', {carrion:3}, {health:20}),
  'k-carrion-do': U('k-carrion-do', {carrion:{do:{do:'buff', who:'self', amount:1, amount2:1, capPerRound:3}}}, {attack:1, health:20}),
  'k-harb': U('k-harb', {harbinger:1}, {attack:1, health:20}),
});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
function mk(seed, o){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 7), Object.assign({recordEvents:true, battleMode:'open'}, o || {}));
  return {e, P:{1:e.newPlayer(1, {}, {health:500}), 2:e.newPlayer(2, {}, {health:500})}}; }
const spawn = (e, P, pid, id, side, ev)=>{ const before = new Set(all(P[pid])); const okd = e.debugSpawnCard(P, so, pid, id, side, {}, ev || []); return okd ? all(P[pid]).find(c=> !before.has(c) && c.defId === id) || null : null; };
const fx = (ev, k)=> ev.filter(x=> x.type === 'statusFx' && x.kind === k);
const swingsOf = (ev, uid)=> ev.filter(x=> (x.type === 'hit' || x.type === 'hitHQ') && x.attUid === uid).length;

// ================= 1. Desperado =================
for(const [hp, want] of [[3, 2], [2, 2], [4, 1], [12, 1]]){ const {e, P} = mk(); const d = spawn(e, P, 1, 'k-desp', 0); spawn(e, P, 2, 'k-dummy', 0); d.hp = hp;
  const ev = []; e.resolveCombat(P, so, {}, ev, 1);
  ok(swingsOf(ev, d.uid) === want, `1. Desperado at ${hp}/12 Health swings ${want} time(s) (got ${swingsOf(ev, d.uid)})`);
  if(want === 2) ok(ev.some(x=> x.type === 'frenzy' && x.attUid === d.uid && x.twin && x.desperado), '1. its second swing is Twin Strike\'s (a frenzy event, twin, desperado)'); }
{ const {e, P} = mk(); const d = spawn(e, P, 1, 'k-desp', 0); spawn(e, P, 2, 'k-dummy', 0); d.hp = 4; d.maxHp = 16; // exactly 25%
  const ev = []; e.resolveCombat(P, so, {}, ev, 1); ok(swingsOf(ev, d.uid) === 2, '1. exactly a quarter (4/16) counts as "25% or less"'); }
for(const [hp, want] of [[10, 8], [11, 4], [40, 4]]){ const {e, P} = mk(); const d = spawn(e, P, 2, 'k-desp', 0); const a = spawn(e, P, 1, 'k-hit4', 0); d.maxHp = 40; d.hp = hp;
  e.debugAttack(P, so, a.uid, {}, []); ok(hp - d.hp === want, `1. a 4-Attack hit on Desperado at ${hp}/40 Health deals ${want} (took ${hp - d.hp})`); }
{ const {e, P} = mk(); const d = spawn(e, P, 2, 'k-desp', 0); const a = spawn(e, P, 1, 'k-hit1', 0); d.hp = 3; e.debugAttack(P, so, a.uid, {}, []);
  ok(d.hp === 1, `1. at 3/12 a 1-Attack hit deals 2 (Health ${d.hp}, want 1)`); }
{ const {e, P} = mk(); const d = spawn(e, P, 2, 'k-despfrag', 0); const a = spawn(e, P, 1, 'k-hit1', 0); d.hp = 3; e.debugAttack(P, so, a.uid, {}, []);
  ok(d.hp === 1, `1. beside Fragile it is still 2x, not 4x (Health ${d.hp}, want 1)`); }
{ const {e, P} = mk(); const d = spawn(e, P, 2, 'k-desp', 0); const a = spawn(e, P, 1, 'k-hit1', 0); d.hp = 3; d.vulnerable = 2; e.debugAttack(P, so, a.uid, {}, []);
  ok(d.hp === 1, `1. beside Vulnerable tokens it is still 2x (Health ${d.hp}, want 1)`); }
{ const {e, P} = mk(); const d = spawn(e, P, 2, 'k-desp', 0); const a = spawn(e, P, 1, 'k-hit1', 0); d.hp = 3; const ev = []; e.debugAttack(P, so, a.uid, {}, ev);
  const h = ev.find(x=> x.type === 'hit' && x.targetUid === d.uid); ok(h && Array.isArray(h.mods) && h.mods.includes('fragile'), `1. the hit's number shows Fragile's mark (${h && JSON.stringify(h.mods)})`); }

// ================= 2. Hasten =================
{ const {e, P} = mk(); const hs = spawn(e, P, 1, 'k-haste', 0), r = spawn(e, P, 1, 'k-hit1', 1), l = spawn(e, P, 1, 'k-hit1', -1), far = spawn(e, P, 1, 'k-hit1', 2);
  e.roundStart(P, 1, so, {}, []);
  ok(hs._hasteQuick && r._hasteQuick && l._hasteQuick && !far._hasteQuick, '2. Hasten: itself and both neighbours are Quick, the unit two slots off is not');
  ok([hs, r, l, far].every(c=> !(c.speed > 0)), `2. no Speed bonus any more (was +2 / +1): ${[hs, r, l, far].map(c=> c.speed || 0)}`); }
{ const {e, P} = mk(); const hs = spawn(e, P, 1, 'k-haste', 0), r = spawn(e, P, 1, 'k-hit1', 1), far = spawn(e, P, 1, 'k-hit1', 2);
  const foes = [0, 1, 2].map(s=> spawn(e, P, 2, 'k-hit1', s)); e.roundStart(P, 1, so, {}, []);
  const ev = []; e.resolveCombat(P, so, {}, ev, 2); const order = ev.filter(x=> x.type === 'hit' || x.type === 'hitHQ').map(x=> x.attUid);
  ok(order[0] === hs.uid && order[1] === r.uid, `2. with the other side holding the coin, the Quick pair swings first (${order.slice(0, 2)}; want ${hs.uid},${r.uid})`);
  ok(order.indexOf(far.uid) > order.indexOf(foes[0].uid), '2. the unit beyond its reach swings in the normal order (after the coin holder\'s first)'); }
{ const {e, P} = mk(); spawn(e, P, 1, 'k-haste', 0); const f3 = spawn(e, P, 1, 'k-fast3', 1); const foe = spawn(e, P, 2, 'k-fast3', 0); e.roundStart(P, 1, so, {}, []);
  ok(f3.speed === 3 && f3._hasteQuick, '2. a Speed 3 neighbour keeps Speed 3 and is Quick'); }
{ const {e, P} = mk(); const hs = spawn(e, P, 1, 'k-haste', 0), r = spawn(e, P, 1, 'k-hit1', 1); e.roundStart(P, 1, so, {}, []);
  hs.hp = 0; e.removeDeadCards(P, so, {}, {}, []); e.roundStart(P, 2, so, {}, []); ok(!r._hasteQuick, '2. with the Hasten unit gone, its neighbour is no longer Quick'); }
ok(JSON.stringify(SP.retire({haste:true})) === '{"haste":true}' && !SP.RETIRED.includes('haste'), '2. an old haste key reads as Hasten (no longer retired into Swift)');

// ================= 3. Miasma =================
{ const {e, P} = mk(); spawn(e, P, 1, 'k-miasma', 0); const mine = spawn(e, P, 1, 'k-dummy', 1); const t = spawn(e, P, 2, 'k-dummy', 0), clean = spawn(e, P, 2, 'k-dummy', 1);
  t.poison = 2; t.bleed = 1; t.vulnerable = 3; t.frozen = 1; mine.poison = 1;
  const ev1 = []; e.roundStart(P, 1, so, {}, ev1); ok(t.poison === 2 && !fx(ev1, 'miasma').length, '3. round 1: nothing yet');
  const ev = []; e.roundStart(P, 2, so, {}, ev);
  ok(t.poison === 3 && t.bleed === 2 && t.frozen === 2, `3. round 2: each count it holds +1 (Poison ${t.poison}, Bleed ${t.bleed}, Freeze ${t.frozen})`);
  ok(t.vulnerable === 3, `3. Vulnerable keeps its cap of 3 (${t.vulnerable})`);
  ok(!(clean.poison > 0) && !(clean.bleed > 0) && !(t.burn > 0) && !(t.decay > 0), '3. no new statuses: the clean unit stays clean, the target gains none it lacked');
  ok(mine.poison === 1, '3. its own side is untouched (enemies only, as Proliferate)');
  const m = fx(ev, 'miasma'); ok(m.length === 1 && m[0].targetUid === t.uid && m[0].amount === 1 && m[0].totals.poison === 3 && m[0].totals.bleed === 2, `3. one miasma event, with the new totals (${JSON.stringify(m)})`); }
{ const {e, P} = mk(); spawn(e, P, 1, 'k-miasma2', 0); const t = spawn(e, P, 2, 'k-dummy', 0); t.poison = 1; e.roundStart(P, 2, so, {}, []);
  ok(t.poison === 3, `3. Miasma 2 adds 2 (${t.poison})`); }
{ const {e, P} = mk(); const w = spawn(e, P, 1, 'k-miasmaw', 0); const t = spawn(e, P, 2, 'k-dummy', 0); t.bleed = 2; e.roundStart(P, 2, so, {}, []);
  ok(w.wait > 0 && t.bleed === 3, `3. a Waiting Miasma unit works too (Wait ${w.wait}, Bleed ${t.bleed})`); }
{ const {e, P} = mk(); spawn(e, P, 1, 'k-miasma', 0); spawn(e, P, 1, 'k-miasma', 1); const t = spawn(e, P, 2, 'k-dummy', 0); t.poison = 1; e.roundStart(P, 2, so, {}, []);
  ok(t.poison === 3, `3. two Miasma units add up (${t.poison})`); }

// ================= 4. Carrion =================
const killOne = (e, P, pid)=>{ const v = all(P[pid]).find(c=> c.defId === 'k-dummy' && c.hp > 0); v.hp = 0; const ev = []; e.removeDeadCards(P, so, {}, {}, ev); return ev; };
{ const {e, P} = mk(); const c = spawn(e, P, 1, 'k-carrion', 0); spawn(e, P, 2, 'k-dummy', 0); c.hp = 10; const ev = killOne(e, P, 2);
  ok(c.hp === 11 && fx(ev, 'carrion').length === 1, `4. plain Carrion heals 1 now (default; was 2): Health ${c.hp}`); }
{ const {e, P} = mk(); const c = spawn(e, P, 1, 'k-carrion3', 0); spawn(e, P, 1, 'k-dummy', 1); c.hp = 10; killOne(e, P, 1);
  ok(c.hp === 13, `4. Carrion 3 heals 3 on an ally's death too (${c.hp})`); }
{ const {e, P} = mk(); const c = spawn(e, P, 1, 'k-carrion-do', 0); for(const s of [0, 1, 2, -1]) spawn(e, P, 2, 'k-dummy', s); c.hp = 10; const a0 = c.atk, h0 = c.maxHp;
  const ev = []; for(let i = 0; i < 4; i++) ev.push(...killOne(e, P, 2));
  ok(c.atk === a0 + 3 && c.maxHp === h0 + 3, `4. Carrion {Empower self +1/+1, 3 a round}: four deaths, +3/+3 (Attack ${a0} -> ${c.atk}, max Health ${h0} -> ${c.maxHp})`);
  ok(!fx(ev, 'carrion').length && c.hp === 13, `4. its action replaces the heal (Health ${c.hp}: 10 + 3 from the buffs)`); }
{ const run = id=>{ const {e, P} = mk(); const c = spawn(e, P, 1, id, 0); for(const s of [0, 1, 2, -1]) spawn(e, P, 2, 'k-dummy', s); for(let i = 0; i < 4; i++) killOne(e, P, 2); return [c.atk, c.hp, c.maxHp].join('/'); };
  ok(run('k-harb') === run('k-carrion-do'), `4. Harbinger 1 (its key still plays) = Carrion {Empower self +1/+1, 3 a round} (${run('k-harb')} vs ${run('k-carrion-do')})`); }
// 2026-12-12 (SKNEW1, decision SKMAP1-1 a: "Harbinger (Carrion kind {Empower})"): Harbinger is a listed skill again, Carrion's kind {kind: empower} (the same
// rule as Carrion {Empower self +N/+N, 3 a round}, the line above); a saved Harbinger keeps its key, Berserk reads as Harbinger ceil(N / 2)
{ const r = SP.retire({harbinger:2}), b = SP.retire({berserk:3}); const want = {harbinger:2};
  ok(JSON.stringify(r) === JSON.stringify(want) && JSON.stringify(b) === JSON.stringify(want), `4. a saved Harbinger 2 / Berserk 3 reads as Harbinger 2 (SKNEW1) (${JSON.stringify(r)} / ${JSON.stringify(b)})`);
  ok(!SP.RETIRED.includes('harbinger') && JSON.stringify(SP.expand({carrion:{v:2, kind:'empower'}})) === '{"harbinger":2}', '4. Harbinger is listed again, Carrion {kind: empower} (SKNEW1)');
  const x = SP.expand({carrion:{do:{do:'buff', who:'self', amount:1}}}); ok(x.carrion === true && x.carrionDo && x.carrionDo.do === 'buff', '4. "carrion": {"do": {...}} expands to carrion + carrionDo');
  ok(JSON.stringify(SP.fuse({carrion:2})) === '{"carrion":2}', '4. a plain Carrion N stays as it is'); }
{ const cards = J('canonical/cards.json'); const harb = cards.filter(c=> JSON.stringify(c.effects || {}).includes('"harbinger"') || JSON.stringify(c.levelSkills || {}).includes('"harbinger"'));
  // 2026-12-12 (SKMAP1-CARDS): Harbinger is a listed skill again (SKNEW1, decision SKMAP1-1 a) and the Old Bramble (Map 31) features it (canonical/map-skills.json):
  // its carriers are exactly the Old Bramble's two (Ent, Night Watchman), each a plain number (was: no card holds it, while it was retired into Carrion)
  // (the card file holds Harbinger as Carrion's kind {v, kind: empower}, the fused form tools/fold_skill_params writes)
  const harbK = cards.filter(c=> c.effects && c.effects.carrion && typeof c.effects.carrion === 'object' && c.effects.carrion.kind === 'empower');
  ok(!harb.length && harbK.map(c=> c.id).sort().join(',') === 'ent,night-watchman' && harbK.every(c=> typeof c.effects.carrion.v === 'number'), `4. Harbinger (Carrion {kind: empower}) is held only by the Old Bramble's carriers, plain numbers (${harbK.map(c=> c.id)})`);
  const tb = cards.find(c=> c.id === 'test-skill-berserk'); ok(tb && tb.effects.carrion && tb.effects.carrion.do && tb.effects.carrion.do.do === 'buff' && tb.effects.carrion.do.amount === 1 && tb.effects.carrion.do.capPerRound === 3, '4. its one card (test-skill-berserk) moved to Carrion {Empower self +1/+1, 3 a round}');
  const car = cards.filter(c=> c.effects && c.effects.carrion && c.id !== 'test-skill-berserk' && !(typeof c.effects.carrion === 'object' && c.effects.carrion.kind === 'empower')); // 2026-12-12 (SKMAP1-CARDS): Harbinger's kind counted above
  // 2026-12-10 (RDTEST): the redesign (RD1) moved the Leopard Slug and the Banana Slug to Regenerate (Carrion premieres on Map 11, after their maps); RD2 gave the Dune Jackal Carrion 1 for its Expose: 10 cards
  // 2026-12-12 (SKMAP1-CARDS): Carrion premieres on Eyrie Heights (Map 25, canonical/map-skills.json): the earlier maps' Carrion cards left it (Dune Jackal, Corpse Flower
  // and Guano Beetles, Greenland Shark, Ice Crawler, Fire-chaser and Carrion Beetles: the Carrion Fly had already moved to Bloom, owner 12-11), Eyrie's Flagellant Vulture came in: 3 cards, named
  ok(car.map(c=> c.id).sort().join(',') === 'ossuary-lammergeier,tasmanian-devil' /* 2026-12-14 (SKPREM1): the Flagellant Vulture is the Tar Pits' (Map 30) Scavenger now, Carrion premieres on Map 31 */ && car.every(c=> typeof c.effects.carrion === 'number' && !c.effects.carrionDo), `4. the 2 Carrion cards keep their plain numbers (heal self N): ${car.map(c=> c.id + ' ' + c.effects.carrion).join(', ')}`); }

// ================= 5. Registry, texts, prices =================
{ const app = rd('arena_app.js'), tx = rd('bramblewood-texts.js'), costs = J('canonical/skill-costs.json'), dl = J('canonical/skill-delivery.json');
  ok(/key:'desperado', category:'passive', label:TX\('ui\.skn-desperado'\)/.test(app) && /key:'miasma', category:'passive', label:TX\('ui\.skn-miasma'\)/.test(app), '5. Desperado and Miasma are in PASSIVE_DEFS');
  ok(/label: k === 'haste' \? TX\('ui\.skn-hasten'\)/.test(app) && /sk1Patch\(list, 'carrion', /.test(app), '5. Haste reads Hasten (SKNEW1\'s TOKSK1 rows since 2026-12-12), Carrion its new line (sk1Patch)');
  ok(/ev\.kind === 'miasma'\) return \{cls:'poison', text:TX\('ui\.engsk1208-log-miasma'/.test(app) && /if\(ev\.kind === 'miasma'\)\{ if\(rc && ev\.totals\)/.test(app), '5. the miasma event has a log line and a look (sk1LogText / sk1Vfx)');
  ['ui.skn-desperado', 'ui.sk-desperado', 'ui.sk-desperado-codex', 'ui.skn-hasten', 'ui.sk-hasten', 'ui.sk-hasten-codex', 'ui.skn-miasma', 'ui.sk-miasma', 'ui.sk-miasma-codex', 'ui.sk-carrion', 'ui.sk-carrion-do', 'ui.sk-carrion-codex', 'ui.engsk1208-log-miasma']
    .forEach(k=> ok(tx.includes(`"${k}":`), `5. text ${k} exists`));
  const fr = J('lang/fr.json'); ok(fr['At a quarter of its Health or less: strikes twice and takes double damage.'] && fr['Each round: every enemy with status tokens gets {n} more of each.'], '5. the packs carry the new lines (fr)');
  const row = id=> (costs.skills || []).find(x=> x.id === id);
  ok(row('desperado') && row('desperado').theoretical && row('miasma') && row('miasma').theoretical, '5. Desperado and Miasma have provisional (theoretical) prices');
  ok(dl.delivery.desperado === 'none' && dl.delivery.miasma === 'none', '5. delivery: none for both');
  ok(/engsk1208-2026-12-08\.js/.test(rd('tests/run-all.sh')), '5. this test is in run-all.sh'); }

// ================= 6. HASTENUI (2026-12-09): the board's Quick boot reads the engine's rule; Carrion {action} has its price =================
{ const q = E.quickNowOf; ok(typeof q === 'function', '6. the engine exports quickNowOf (the one "is Quick now" rule)');
  ok(q({}, {quick:true}) && q({_hasteQuick:true}, {}) && !q({}, {}) && !q(null, {}), '6. quickNowOf: printed Quick or Hasten\'s Quick, else not');
  ok(!q({_hasteQuick:true, diveAloft:1}, {}) && !q({diveAloft:0}, {quick:true}), '6. no Quick while aloft / under (Dive)');
  ok(q({_windQuick:3}, {}, 3) && !q({_windQuick:3}, {}, 4) && !q({_windQuick:0}, {}, 0), '6. a Tailwind turn is Quick in its own combat only');
  const eng = rd('bramblewood-engine.js'), i = eng.indexOf('function swingSpeedOf('), sw = eng.slice(i, eng.indexOf('\n', i));
  ok(/const quickNow = quickNowOf\(c, e, combatNo\);/.test(sw) && !/_hasteQuick|diveAloft|_windQuick/.test(sw), '6. swingSpeedOf reads quickNowOf (no second copy of the rule)'); }
const appSrc = rd('arena_app.js');
const fnSrc = name=>{ const i = appSrc.indexOf('\nfunction ' + name + '('); if(i < 0) return null; let d = 0;
  for(let k = appSrc.indexOf('{', i); k < appSrc.length; k++){ const ch = appSrc[k]; if(ch === '{') d++; else if(ch === '}'){ d--; if(!d) return appSrc.slice(i + 1, k + 1); } } return null; };
const vctx = {TX: k=> k, escapeAttr: s=> s, iconHTML: (k, em)=> em, quickNowOf: E.quickNowOf}; require('vm').createContext(vctx);
require('vm').runInContext(fnSrc('quickLiveFx') + '\n' + fnSrc('flyerWindPips'), vctx);
const pips = (fxE, card, lw)=> vctx.flyerWindPips(vctx.quickLiveFx(fxE, card), lw || null), boots = (fxE, card, lw)=> /class="ab-quick"/.test(pips(fxE, card, lw).join(''));
{ const {e, P} = mk(); const hs = spawn(e, P, 1, 'k-haste', 0), r = spawn(e, P, 1, 'k-hit1', 1), far = spawn(e, P, 1, 'k-hit1', 2); e.roundStart(P, 1, so, {}, []);
  const fxOf = c=> defs[c.defId].effects;
  ok(boots(fxOf(r), r) && boots(fxOf(hs), hs) && !boots(fxOf(far), far), '6. board: the Hasten unit and its ally show the boots, the unit two slots off does not');
  ok(!boots(fxOf(r), {wait:0}) && !boots(fxOf(r), null) && boots({quick:true}, null) && boots({quick:true}, {wait:0}), '6. off the board (hand, Codex) only a printed Quick shows them, as before');
  ok(!boots({quick:true}, {diveAloft:1}), '6. a printed Quick unit aloft (Dive) shows none: the engine gives it no Quick then');
  const R = P[1].row.right, a = R[0], b = R[1]; [a.slot, b.slot] = [b.slot, a.slot]; R[0] = b; R[1] = a; e.syncPhaseStats(P, so, []);
  ok(!boots(fxOf(r), r) && boots(fxOf(far), far), '6. the ally moves away (slots swapped, the board re-synced): its boots go, the unit now beside Hasten gets them');
  hs.hp = 0; e.removeDeadCards(P, so, {}, {}, []); e.roundStart(P, 2, so, {}, []);
  ok(!boots(fxOf(far), far) && !far._hasteQuick, '6. the Hasten unit dies (next round start): no boots on its old neighbour'); }
{ const calm = pips({flying:true}, {_hasteQuick:true}), tail = pips({flying:true}, {_hasteQuick:true}, {k:'tail'});
  ok(calm.length === 2 && /class="ab-quick"/.test(calm[1]) && tail.length === 1 && /wind-tail/.test(tail[0]), `6. a Hastened Flyer: wing + boot; under a Tailwind the one wind pair (no second boot): ${calm.length} / ${tail.length}`); }
ok(/const e = quickLiveFx\(d\.effects\|\|\{\}, bopts && bopts\.live\);/.test(fnSrc('abilityBadges')) && /quickLiveFx\(e0, currentCardByUidSafe\(/.test(fnSrc('syncWindBadges')), '6. the card strip and the wind\'s mid-replay redraw both read quickLiveFx');
ok(/_hasteQuick: !!c\._hasteQuick, diveAloft: c\.diveAloft != null \? c\.diveAloft : null/.test(fnSrc('boardCardHTML')) && /_hasteQuick: live\._hasteQuick, diveAloft: live\.diveAloft/.test(fnSrc('cardTileHTML')), '6. the board tile hands the live card\'s Hasten / Dive state to the strip');
ok(/_hasteQuick:!!c\._hasteQuick/.test(appSrc) && /_hasteQuick:!!rc\._hasteQuick/.test(appSrc) && /\$\{c\._hasteQuick \? 1 : 0\}/.test(appSrc), '6. the replay snapshot carries it (no blink on a mid-round redraw) and the row signature redraws on a change');
{ const built = require('./lib/built-page.js').readBuilt(); ok(/function quickNowOf\(/.test(built) && /function quickLiveFx\(/.test(built), '6. the built page carries quickNowOf and quickLiveFx'); }
{ const SC = require('../tools/skill_costs.js'), tab = J('canonical/skill-costs.json'), T = SC.make(tab), card = {id:'k-carrion-do', attack:1, health:20};
  const empDo = {do:'buff', who:'self', amount:1, amount2:1, capPerRound:3}, plain = T.cardS({carrion:1}, card).S, emp = T.cardS({carrion:{do:empDo}}, card), harb = T.cardS({harbinger:1}, card).S;
  const w = T.triggerWeight({on:'onAnyDeath'}).w, av = T.actionValue(empDo, card).value, mult = tab.shorthands.harbinger.mult;
  ok(emp.S === Math.round(w * av * mult * 100) / 100 && !emp.missing.length, `6. Carrion {Empower self +1/+1}: On Any Death ${w} x the action ${av} x the measured factor ${mult} = ${emp.S}`);
  ok(emp.S === harb && emp.S > 2 * plain, `6. it costs what Harbinger 1 did (the same play: ${harb}), well above plain Carrion 1 (${plain})`);
  ok(emp.parts.some(p=> p[1] === 'carrion' && p[2] === 0) && emp.parts.some(p=> p[1] === 'carrionDo' && p[2] === emp.S), '6. the braces carry the price, the plain flag beside them nothing');
  const emp2 = T.cardS({carrion:{do:Object.assign({}, empDo, {amount:2, amount2:2})}}, card).S; ok(emp2 > emp.S && emp2 === T.cardS({harbinger:2}, card).S, `6. it follows the action: +2/+2 ${emp2} = Harbinger 2`);
  ok(T.cardS({carrion:2}, card).S === T.skillCost('carrion', 2) && T.cardS({carrion:true}, card).S === T.skillCost('carrion', true), '6. plain Carrion N keeps its measured price');
  const tb = J('canonical/cards.json').find(c=> c.id === 'test-skill-berserk'); ok(T.budget(tb).S === emp.S, `6. the test card is priced so (${T.budget(tb).S})`); }

console.log(`engsk1208: ${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
