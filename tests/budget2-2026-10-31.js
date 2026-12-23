#!/usr/bin/env node
// 2026-10-31 (package BUDGET2). Owner on RECOST1-6 (10-30 23:25): "If Attack = 3 Health, we have to edit the first N formula to 3*attack
// instead."; X14 (the canon skill set), X15 (War Elephant's Arrow Count), the sims' biome tables (Anadromous, ANAD-1), the held DECK1-1 /
// DECK1-5 / SKL0-3. No games: the budget, the re-fit on record, the canon entries and the tool's static parts.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const rd = rel=> fs.readFileSync(path.join(ROOT, rel), 'utf8'), js = rel=> JSON.parse(rd(rel));
const BB = require(path.join(ROOT, 'bramblewood-budget.js')), SC = require(path.join(ROOT, 'tools', 'skill_costs.js'));
const table = js('canonical/skill-costs.json'), T = SC.make(table), cards = js('canonical/cards.json'), byId = Object.fromEntries(cards.map(c=> [c.id, c]));
const near = (a, b, e)=> Math.abs(a - b) <= (e == null ? 0.011 : e);

// ---- 1. the formula
ok(BB.DEFAULTS.attackWeight === 3 && table.budget.attackWeight === 3, '1. attackWeight 3 in bramblewood-budget.js and the skill-costs budget line');
ok(BB.DEFAULTS.scale === 1.13 && table.budget.scale === 1.13 && BB.DEFAULTS.cap2Mult === 1.57 && table.budget.cap2Mult === 1.57, '1. N x 1.13, cap2Mult 1.57 (2 / 1.13²) in both');
ok(near(1.57 * 1.13 * 1.13, 2, 0.01), '1. the cap-2 limit is unchanged in absolute terms (1.57 x 1.13² = 2.00)');
// 2026-10-31 (SPEED1, owner SKILL2-1): cap 2 reads S at CAP2_S_SCALE 0.5, (S/2)·|S/2|: 15.25 for S 1; cfg.cap2SScale 1 is the BUDGET2 rule, A·H + S·|S| = 16
ok(BB.capScores(3, 5, 1, {}, null).x1 === 15 && BB.capScores(3, 5, 1, {}, null).x2 === 15.25 && BB.capScores(3, 5, 1, {}, { cap2SScale: 1 }).x2 === 16, '1. cap 1 is 3A + H + S (3/5 with S 1: 15), cap 2 A·H + (S/2)·|S/2| (15.25; 16 at cap2SScale 1)');
ok(near(BB.nAt(10, 1), 1.13 * (10 + 1 / 15) * (31 / 30)) && near(BB.nAt(10, 0), 1.13 * 9), '1. N(1) = 1.13 x (Base + 1/15)(1 + 1/30); N(0) = 1.13 x (Base - 1)');
ok(BB.formulaParts().cap1 === '(3A + H)×m + S ≤ N', '1. the formula text says 3A + H');
ok(BB.contextS('diurnalGrant', {attack: 1, health: 1}, ()=> 0).inner === 4 && BB.zeitS('nocturnal', {nocturnal: 2}).S === 3.18, '1. braces and the time of day count 3A + H (+1/+1 = 4; Nocturnal 2 = 0.53 x 6)');
ok(BB.thrS('requiem', true, {requiem: true}).inner === 8, '1. a threshold skill\'s plain {+2/+2} is 8 points');
{ const c = byId['otter-centurion'], cv = BB.forgeCurve(c, 1, 11), w = r=> 3 * r.attack + r.health;
  ok(w(cv.rows[11]) - w(cv.rows[1]) <= (cv.rows[11].N - cv.rows[1].N) / cv.m + 1 + 1e-9, `1. the Forge curve spends 3 points a point of Attack (otter-centurion: 3A + H ${w(cv.rows[1])} -> ${w(cv.rows[11])}, N ${cv.rows[1].N} -> ${cv.rows[11].N})`); }
ok(rd('bramblewood-budget.js').includes('BUDGET2 (2026-10-31, owner on RECOST1-6'), '1. the formula block quotes the owner and explains the fit');

// ---- 2. the re-fit on record and applied
const plan = js('docs/balance/budget2-refit-2026-10-31.json'), lmp = require(path.join(ROOT, 'tools', 'lib_map_pools.js'));
ok(plan.changes.length >= 140 && plan.changes.filter(r=> r.inPlay).length >= 70, `2. the re-fit is on record (${plan.changes.length} changes, ${plan.changes.filter(r=> r.inPlay).length} in play)`);
const TUT12 = new Set((js('canonical/map-pools.json').maps.m1.submaps || {}).mtut12 || []), LB = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = LB.G;
// 2026-10-31 SKILL2: a card SKILL2's re-fit moved, held or lifted (docs/balance/skill2-refit-2026-10-31.json) is SKILL2's now (tests/skill2-2026-10-31.js)
const SK2R = js('docs/balance/skill2-refit-2026-10-31.json'), SK2 = new Set(SK2R.changes.map(r=> r.id) /* in play applied; out of play on record */.concat(SK2R.held.map(h=> h.id)));
const SPD = new Set(['gold-throated-acolyte', 'mangrove-kingfisher', 'mirror-moth', 'candle-moth']); // 2026-10-31 coordinator (SPEED1-2): +1 Health after the Flying / Evasive re-price
SPD.add('net-thrower'); // 2026-10-31 (package ENG15, decision ENG14-3): Bola 1 in place of Boomerang, re-fit 3/10 -> 2/9 (tests/eng15-2026-10-31.js)
// 2026-11-03 (package BAL14): a card BAL14 re-fit after the full bramble-15 re-measure is BAL14's now (docs/balance/bal14/refit-2026-11-03.json, tests/bal14-2026-11-03.js)
JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'balance', 'bal14', 'refit-2026-11-03.json'), 'utf8')).edits.forEach(e=> SPD.add(e.id));
// 2026-11-16 (TESTFIX5): a card changed again after BUDGET2 (owner live edits folded by CONTENT12, CONTENT11-1 thematic lines, BAL30 ...) carries the later line; its note records it after the BUDGET2 entry. The band still applies.
const laterLine = c=> { const n = c.creatorNote || '', i = n.indexOf('BUDGET2 re-fit'); return (i >= 0 && /->|folded in/.test(n.slice(n.indexOf('now ', i) + 4))) || redesigned(c.id) /* 2026-11-18 (TESTFIX): FOLD6 / SKAUD1 re-set it (OWN-1117-3) */; };
const { redesigned } = require('./lib/redesign.js');
const KO = require('./lib/known-out-of-band.js'); // 2026-11-22 (TESTFIX9)
const bad = plan.changes.filter(r=> !require('./lib/maprm2.js').parked(byId[r.id]) && !SK2.has(r.id) && !SPD.has(r.id) && !KO.isKnown(r.id)).filter(r=>{ const c = byId[r.id]; if(!c || (`${c.attack == null ? '-' : c.attack}/${c.health}` !== r.to && !laterLine(c))) return true;
  const b = T.budget(c), b1 = T.budget(c, {level: 1}); if(!(b.ok && b1.ok && b.x1 > 0.6 * b.N)) return true;
  if(TUT12.has(r.id)){ const st = G.statsAtLevel(c, 0); if(!T.budget(Object.assign({}, c, {attack: st.attack, health: st.health, effects: {}}), {level: 0}).ok) return true; }
  return !/BUDGET2 re-fit/.test(c.creatorNote || ''); }).map(r=> r.id);
ok(!bad.length, `2. every re-fit card carries its new stats and its note, inside its band at its start level and Level 1 (T-1 / T-2 cards at Level 0 too): ${bad.slice(0, 6).join(', ') || 'all'}`);
ok(!plan.changes.some(r=> ['red-dragon', 'white-dragon', 'blue-dragon', 'green-dragon', 'black-dragon', 'caldera-wyrm'].includes(r.id)), '2. the Dragons and the Caldera Wyrm stay owner calls (not trimmed)');
ok(byId['war-elephant'].effects.arrowCount == null && byId['war-elephant'].effects.arrow === 2 && T.budget(byId['war-elephant']).ok, '2. War Elephant: Arrow Count 2 -> 1 (X15), inside its budget');
ok(byId['owl-nightwatch'].effects.nocturnal === 3 && (T.budget(byId['owl-nightwatch']).ok || SK2.has('owl-nightwatch')), '2. Owl Nightwatch: Nocturnal 4 -> 3, inside its budget (2026-10-31 SKILL2: or held by SKILL2, Stealth re-priced: SKILL2-1)');
ok(['bee-drone', 'worker-ant'].every(id=> !plan.changes.some(r=> r.id === id)), '2. bee-drone and worker-ant stay held (RECOST1-5)');
// no in-play card left outside its band that was inside under 2A + H
{ const before = new Set((plan.counts.outsideBeforeIds || []).map(s=> s.replace(/ \(out of play\)$/, ''))), held = new Set(plan.held.map(h=> h.id));
  const BAL12H = new Set((js('docs/balance/bal12/refit-2026-11-02.json').held || []).map(h=> h.id));
  // 2026-12-06 (FOLD9b, owner 11:30 on FOLD9-1: "Skill budget is only a guide, not a real gate"): a FOLD9b card (tools/fold9b_2026_12_06.js)
  // that card tests put outside its band is on the owner-card list (tools/pipeline/config.json refit.ownerCards) and may sit there; other cards still fail
  const OWNC = new Set(js('tools/pipeline/config.json').refit.ownerCards), FOLD9B = new Set(['camouflage-frog', 'dormouse', 'mountain-hare', 'lamprey', 'grass-viper', 'cypress-root-lurker', 'rot-swollen-carcass', 'water-shrew', 'booming-bittern'].filter(id=> OWNC.has(id)));
  // 2026-12-13 (package PRICE1, SKMAP1-3 c): owner cards Flying's home-map price (x1.19 -> 1.38) put over; owner cards are never re-fit, held for his call (decision PRICE1-1)
  const PRICE1 = new Set(['owl-sentinel', 'bee-forager', 'eagle-owl-quartermaster', 'ford-kingfisher', 'gull-thief', 'hawk-arrowkeeper', 'red-billed-chough', 'bee-knight'].filter(id=> OWNC.has(id)));
  // 2026-12-18 (BUDGET11, owner 12-13 17:11: fossils 'deliberately weak ... list them on the owner-card list as intended-weak, not as test skips'): an owner card tagged Fossil (the cards Excavate draws) may sit under the band
  const isFossilOwner = c=> OWNC.has(c.id) && (c.tags || []).includes('Fossil');
  // 2026-12-18 (BUDGET11 review): the whole excuse chain in one helper, so the probes below test the same rule the check uses
  const excused = c=> before.has(c.id) || held.has(c.id) || KO.isKnown(c.id) || SK2.has(c.id) || BAL12H.has(c.id) || FOLD9B.has(c.id) || PRICE1.has(c.id) || isFossilOwner(c); // 2026-10-31 SKILL2: its own held / named cards; 2026-11-02 BAL12: the cards its re-fit held (BAL12-1)
  const underOrOut = c=>{ const b = T.budget(c), b1 = T.budget(c, {level: 1}); return !(b.ok && b1.ok && b.x1 > 0.6 * b.N); };
  const out = cards.filter(c=> LB.CARD_DEFS_BASELINE[c.id] && !c.pool && !c.token && !c.test && !c.easterEgg && SC.measured(c) && c.health != null && !lmp.isOutOfPlay(G, LB.CARD_DEFS_BASELINE[c.id]))
    .filter(underOrOut).filter(c=> !excused(c)).map(c=> c.id);
  ok(!out.length, `2. no in-play card outside its band but those outside before BUDGET2 or held: ${out.slice(0, 6).join(', ') || 'none'}`);
  // 2026-12-18 (BUDGET11 review, RETRO1 rule): both new exemptions are under-only: every held-under card and every Fossil owner card still reads at or under 60% of N, and no held-under card is an owner card; a card re-fit over N goes red
  const HU = (js('tools/pipeline/config.json').refit.heldUnder || []).map(h=> h.card), fossils = cards.filter(isFossilOwner);
  { const bad = HU.concat(fossils.map(c=> c.id)).filter(id=>{ const c = cards.find(x=> x.id === id), b = c && T.budget(c), b1 = c && T.budget(c, {level: 1}); return !(c && b.ok && b1.ok && b.x1 <= 0.6 * b.N); });
    ok(!bad.length && HU.length && fossils.length && !HU.some(id=> OWNC.has(id)), `2. held-under and Fossil owner cards are under-only (at most 60% of N), no held-under card is an owner card: ${bad.join(', ') || HU.length + ' + ' + fossils.length + ' cards'}`); }
  // the probes, as tut2 / en5: copies with an unrecorded id are not excused; a copy of a recorded card is; a Fossil copy that is not an owner card is not
  { const gf = cards.find(c=> c.id === 'glass-frog'), gh = (js('tools/pipeline/config.json').refit.heldUnder || []).find(h=> h.card === 'glass-frog'), cp = Object.assign({}, gf, {id: 'budget2-unrecorded-probe', obtainMap: gh && gh.map}), bc = T.budget(cp), fo = fossils[0], fcp = Object.assign({}, fo, {id: 'budget2-fossil-probe'});

    ok(bc.ok && gh && bc.x1 <= 0.6 * bc.N && !excused(cp) && excused(gf) && !isFossilOwner(fcp) && !excused(fcp), '2. an unrecorded card under the floor is not excused, glass-frog is, a Fossil copy that is not an owner card is not'); }
}
ok(js('docs/balance/listfix1-pending-budget-2026-10-29.json').count === 0, '2. LISTFIX1\'s pending list is empty (War Elephant fits)');

// ---- 3. the sims' biome tables (tools/lib_bramble.js)
{ let salt = 0, hot = 0, cold = 0, all = 0; LB.MAPS.forEach(m=> (m.nodes || []).forEach(nd=>{ const r = G.fightRules(m.id, nd); all++; if(r.saltMap) salt++; if(r.hotMap) hot++; if(r.coldMap) cold++; }));
  ok(salt > 0 && hot > 0 && cold > 0, `3. sim fights get saltMap / hotMap / coldMap from the map's biome (${salt} / ${hot} / ${cold} of ${all})`);
  // 2026-10-31 (package ENG15, owner Y2): Anadromous reworked and re-priced 1.4 (its BUDGET2 price 2.1 is kept on the row as anadEng14Was)
  const anr = table.skills.find(s=> s.id === 'anadromous');
  ok(near((anr.anadEng14Was || {}).value, 2.1, 1e-9) && near(3 * salt / all + 2 * (1 - salt / all), 2.06, 0.05), `3. Anadromous 2.1 (BUDGET2, now anadEng14Was) = 3 x ${(salt / all).toFixed(3)} + 2 x the rest, up to the next tenth`); }

// ---- 4. the logic prices at 3A + H
const sk = id=> table.skills.find(s=> s.id === id) || {};
// 2026-11-22 (package SKMPRICE, SKM4-1 b): Assault re-priced from its 1,000-fight reading (Assault 2 reads 6.78): 3.39 a point, BUDGET2's 2.7 kept in skmpriceWas
ok(sk('assault').value === 3.39 && sk('assault').skmpriceWas.value === 2.7 && sk('assault').prevValue === 1.8 && sk('liege').value === 2.03 /* 2026-11-28 CARDFIX1 (TESTFIX11-2 a): Liege keeps 0.3 x Assault 2 = 0.3 x 2 x 3.39 */, '4. Assault 3.39 a point (SKMPRICE; BUDGET2 2.7 = 0.9 x 3), Liege 2.03 (0.3 x Assault 2)');
ok(['requiem', 'dirge', 'carnage', 'muster', 'beset', 'throng'].every(k=> near(sk(k).value, BB.thrS(k, true, {[k]: true}).S, 0.02)), '4. the threshold skills\' table values are thrS\'s default prices');

// ---- 5. the canon skill set (X14)
const canon = table.skills.filter(s=> s.canon);
ok(canon.length >= 10 && canon.length <= 15 && canon.every(s=> Array.isArray(s.canonAt) && s.canonAt.length && (s.canonReason || '').length > 10 && typeof s.value === 'number'), `5. ${canon.length} canon anchors, each with canonAt and a reason`);
ok(!(table.actions || []).some(a=> a.canon), '5. only keyword skills are canon (the actions list has its own poison / bleed)');
{ const K = require(path.join(ROOT, 'tools', 'skill_canon_2026_10_31.js')), A = K.anchorsOf(table, T);
  ok(A.length >= 12 && A.every(a=> a.price > 0) && Math.max(...A.map(a=> a.price)) / Math.min(...A.map(a=> a.price)) > 2 /* 2026-10-31 SKILL2: re-set from one measure, 2.02 - 5.21 (was > 3 over RECOST1's separate measures) */, `5. the anchors span prices (${Math.min(...A.map(a=> a.price))} - ${Math.max(...A.map(a=> a.price))})`); }
ok(/## 5\. Measuring a skill against the canon/.test(rd('docs/evaluation-protocol.md')), '5. the procedure is in docs/evaluation-protocol.md section 5');
{ const f = 'docs/balance/skill-canon-check-2026-10-31.json'; const r = fs.existsSync(path.join(ROOT, f)) ? js(f) : null;
  ok(r && r.anchors.length >= 12 && r.kappa && r.canonRate.m > 0, '5. the first canon check is on record'); }

// ---- 6. docs and decisions
const dec = js('docs/decisions.json').items, D = id=> dec.find(x=> x.id === id) || {};
ok(['BUDGET2-1', 'BUDGET2-2', 'BUDGET2-3', 'BUDGET2-4', 'BUDGET2-5', 'BUDGET2-6', 'BUDGET2-7'].every(id=> (D(id).status === 'YET' || D(id).outcome) && D(id).default), '6. owner calls BUDGET2-1..7 (with a default; 2026-10-31: decided by the coordinator, outcome recorded)');
ok(['DECK1-1', 'DECK1-5', 'SKL0-3'].every(id=> (D(id).status === 'YET' || D(id).outcome) && /BUDGET2 \(2026-10-31/.test(D(id).body)), '6. DECK1-1, DECK1-5 and SKL0-3 carry BUDGET2\'s recommendation (2026-10-31: decided, outcome recorded)');
ok(/BUDGET2/.test(rd('docs/project-state.md')) && /RECOST1-6/.test(rd('docs/project-state.md')), '6. docs/project-state.md\'s budget entry names BUDGET2 and RECOST1-6');
ok(rd('docs/CHANGELOG.md').split('\n## ').slice(1).some(s=> s.includes('package BUDGET2')), '6. a CHANGELOG entry'); // 2026-11-02 (QA1): the whole CHANGELOG; the "near the top" window kept going stale as later packages and releases sat above the entry
ok(fs.existsSync(path.join(ROOT, 'docs/balance/budget2-2026-10-31.md')), '6. the report docs/balance/budget2-2026-10-31.md');
ok(/tests\/budget2-2026-10-31\.js/.test(rd('tests/run-all.sh')), '6. registered in tests/run-all.sh');

console.log(`budget2-2026-10-31: ${n - fail}/${n} checks passed`);
process.exit(fail ? 1 : 0);
