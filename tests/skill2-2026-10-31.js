#!/usr/bin/env node
// 2026-10-31 (package SKILL2, decisions BUDGET2-1 / -2 / -5 / -6 / -7, DECK1-1 / -2 / -5): the canon re-set in 3A + H stat points from one
// shared measure (the placebo taken out), every in-play skill re-measured and written by the apply rules, the trigger pairs and shorthand
// mults read by tools/skill_costs.js, the card re-fit on record and applied (in-play only), the named edits, FORGE_MEAN_GAIN and the
// editor's 3A+H header, the PRO re-bake and the BPRO rebuild under the 6/4 rule, the SKILL2 decisions. No games.
'use strict';
const { redesigned } = require('./lib/redesign.js');
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('  ✗', m); } };
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), js = f => JSON.parse(rd(f));
const table = js('canonical/skill-costs.json'), SC = require(path.join(ROOT, 'tools', 'skill_costs.js')), T = SC.make(table);
const SK = {}; table.skills.forEach(e => { SK[e.id] = e; });
const near = (a, b, e) => Math.abs(a - b) <= (e || 0.011);
// 2026-11-04 (TESTFIX1): an entry re-priced after SKILL2 by a marked package (BAL12 / BAL14 / BAL15 appliedAt, ENG21) or in place by the pipeline (value = measuredS)
const relaid = e => !!e && (/BAL1[0-9]|ENG2\d/.test(e.appliedAt || '') || !!e.skmpriceWas /* 2026-12-11 (TESTDEBT1): + SKMPRICE's re-price of the 60 flagged skills (SKM4-1 b, owner 11-22 21:28 "b"), history in skmpriceWas */ || !!e.bal12Was || !!e.eng21Was || !!e.eng27Was || e.prevValueENG32 != null || !!e.eng36Was || !!e.bal29Was || !!e.bal30Was || !!e.bal32Was || !!e.dec20Was); // 2026-11-19 (DEC20-SKILLS): + Illuminate and Embrittle re-priced by reasoning for their new rules (dec20Was) // 2026-11-09 (package BAL32): + the BAL31-2/3 on-hit rider and enabler prices (bal32Was) // 2026-11-08 (package BAL30): + the BAL29 A+B re-price at the ladder's mean (bal29Was) and Reach 1 (bal30Was) // 2026-11-08 (ENG36): + Hoard re-priced by reasoning for its new rule (+N/+N a Lumber); 2026-11-07 (ENG32): + Dive and Brood re-priced by reasoning after their rework; + ENG27 (2026-11-06): Tide 0.5 (ENG25-8 c), Inspiring 3.8

// 1. the canon: 15 points, re-set in 3A + H points, kappa 1 after, the placebo
{ const before = js('docs/balance/skill-canon-check-2026-10-31-skill2-before.json'), after = js('docs/balance/skill-canon-check-2026-10-31-skill2.json');
  const pts = []; table.skills.filter(e => e.canon).forEach(e => (e.canonAt || [true]).forEach(k => pts.push([e.id, k])));
  ok(pts.length === 15, `1. 15 canon points (${pts.length})`);
  ok(before.context.fights === 1000 && after.context.fights === 1000, '1. the shared measure is 1,000 paired fights a variant');
  ok(before.kappa.m < 0.6 && near(after.kappa.m, 1, 0.05), `1. kappa ${before.kappa.m} before -> ${after.kappa.m} after`);
  ok(after.outside.length === 0, '1. every anchor inside the range the others give it: ' + after.outside.join(', '));
  ok(after.placebo && near(after.placebo.worthStat.m, 0.41, 0.05), '1. the placebo is taken out (0.41 stat points)');
  const g0 = after.placebo.gain, sr = before.statRate.m;
  // 2026-11-04 (TESTFIX1): the bramble-15 pipeline re-measured the canon in place after SKILL2 (BAL10 / BAL12 2026-11-02, call BAL11-2 a; BAL14 2026-11-03,
  // BAL14-4) and ENG21 re-priced Inspiring (owner 20:28), so today's price of an anchor is no longer SKILL2's (gain - placebo) / stat point; what
  // SKILL2 measured stays in its files, and the entry keeps its history (skill2Was, below)
  before.anchors.forEach(a => { const p = T.skillCost(a.id, a.n); const e0 = SK[a.id]; if(e0 && (relaid(e0) || near(e0.value, e0.measuredS, 0.011)) && !near(p, (a.gain - g0) / sr, 0.02)) return void ok(!!e0.skill2Was, `1. ${a.key}: re-measured since (${e0.value}), SKILL2's history kept`); ok(near(p, (a.gain - g0) / sr, 0.02), `1. ${a.key}: price ${p} = (gain - placebo) / stat point (${((a.gain - g0) / sr).toFixed(2)})`); });
  table.skills.filter(e => e.canon).forEach(e => ok(e.skill2Was && (/SKILL2/.test(e.appliedAt) || relaid(e)) && /SKILL2/.test(e.canonReason), `1. ${e.id}: history kept (skill2Was), SKILL2 in appliedAt and canonReason`));
  const tool = rd('tools/skill_canon_2026_10_31.js'); ok(/skill2Placebo/.test(tool) && /--no-placebo/.test(tool) && /worthStat/.test(tool), '1. the canon tool plays the placebo and reads by the stat yardstick'); }

// 2. the in-play skills: measured, written by the rules
{ const M = js('docs/balance/skill2-measures-2026-10-31.json').results, plan = js('docs/balance/skill2-prices-2026-10-31.json');
  ok(Object.keys(M).length >= 230 && M.placebo, `2. ${Object.keys(M).length} measured items, the placebo among them`);
  const sets = plan.rows.filter(r => r.kind === 'set'); ok(sets.length >= 100, `2. ${sets.length} skill prices set`);
  // 2026-11-04 (TESTFIX1): the price itself may have moved since (BAL10 / BAL12 / BAL14 re-measured in place at bramble 15; ENG21); the history must stay
  // 2026-12-16 (TESTDEBT2): SKNEW1 (12-12, owner TOKSK1) gave the haste key a new meaning (N tokens a turn) and moved SKILL2's row to hasteAura, with its history
  const RENAMED = {haste: 'hasteAura'};
  sets.forEach(r => { const e = SK[RENAMED[r.id] || r.id]; ok(e && e.skill2Was && ((e.value === r.value && (r.pow == null || e.pow === r.pow) && e.scale === r.scale) || ((relaid(e) || near(e.value, e.measuredS, 0.011)) /* the pipeline writes value = measuredS */ && ['n', 'half', 'fixed'].includes(e.scale))), `2. ${r.id}: ${r.value}${r.pow != null ? ' x N^' + r.pow : ''} (${r.scale}) written with its history`); });
  plan.rows.filter(r => r.kind === 'kept').forEach(r => ok(SK[r.id] && (SK[r.id].value === r.old || relaid(SK[r.id]) || near(SK[r.id].value, SK[r.id].measuredS, 0.011) /* TESTFIX1: re-measured since */), `2. ${r.id}: kept at ${r.old} (${r.note})`));
  // 2026-10-31 (package ENG15): ENG15 reworked and re-priced it (1.4; SKILL2 left it at 2.1, kept as anadEng14Was)
  ok(SK.anadromous && SK.anadromous.value === 1.4 && (SK.anadromous.anadEng14Was || {}).value === 2.1 && !SK.anadromous.skill2Was, '2. Anadromous left to ENG15 (2.1 then; ENG15 re-priced it 1.4)');
  // 2026-11-04 (TESTFIX1): re-measured in place since by the bramble-15 pipeline (BAL10 / BAL14, value = measuredS); DECK1-1's numbers are SKILL2's
  ok(['fletcher', 'brood', 'remember'].every(id => SK[id].skill2Was && (near(SK[id].value, SK[id].measuredS, 0.011) || relaid(SK[id]) /* 2026-11-07 (ENG32): Brood re-priced */)) && T.skillCost('fletcher', 1) > 0 && T.skillCost('brood', 2) > T.skillCost('brood', 1) && T.skillCost('remember', 1) > 0, `2. DECK1-1: Fletcher 1, Brood 2, Remember 1 / 2 priced (${T.skillCost('fletcher', 1)}, ${T.skillCost('brood', 2)}, ${T.skillCost('remember', 1)} / ${T.skillCost('remember', 2)}; SKILL2 3.18, 7.2, 5.0 / 2.0)`);
  // pairs and shorthand mults
  // 2026-11-04 (TESTFIX1): BAL14 (2026-11-03) added On Spawn > Grant Shield (ENG19's action), so SKILL2's 13 plus later ones
  // 2026-12-11 (TESTDEBT1): SKMPRICE (SKM4-1 b, owner 11-22) and BUDGET3 (RES1-1 a / RES1-2 a, owner 12-03) added pairs, each with its dated record (skmprice / budget3): SKILL2's are the ones with a skill2 record
  const laterPair = k => !table.pairs[k].skill2 && (/^2026-1[12]-\d\d \(package (SKMPRICE|BUDGET3)/.test(table.pairs[k].skmprice || table.pairs[k].budget3 || '') || /tools\/pipeline\/price\.js/.test(table.pairs[k].priced || '') || /^2027-01-01 \(package NOTES1\)/.test(table.pairs[k].notes1 || '')); // 2026-12-23 (SKMEASURE1): pairs the price tool adds carry its dated `priced` record
  ok(Object.keys(table.pairs || {}).filter(k => k !== 'onSpawn>grantShield' && !laterPair(k)).length === 13 && Object.keys(table.pairs).every(k => table.pairs[k].skill2 || laterPair(k)), `2. 13 trigger pairs from SKILL2 (${Object.keys(table.pairs || {}).length} in all, the rest SKMPRICE / BUDGET3 with their records)`);
  const tc = T.triggerCost({ on: 'onReady', do: 'gain', amount: 1, resource: 'lumber' }); ok(near(tc.cost, 0.9 * 1 * table.pairs['onReady>gain'].mult, 0.02), '2. tools/skill_costs.js: a trigger costs weight x action x its pair mult');
  // 2026-12-11 (TESTDEBT1): SKMPRICE (SKM4-1 b, owner 11-22: "Re-price all 60") priced On Attack > Draw from its 1,000-fight measure; a held pair is priced only by such a record
  ok(['onAttacked>spawnCard', 'onAttack>drawCard'].every(k => !table.pairs[k] || laterPair(k)), '2. the Bee Drone\'s and Worker Ant\'s pairs are held (RECOST1-5), or priced since by SKMPRICE (SKM4-1 b)');
  // 2026-11-04 (TESTFIX1): BAL14's bramble-15 re-measure moved Bounty's factor 0.88 -> 0.72
  ok(table.shorthands.bounty.mult > 0 && near(T.cardS({ bounty: 1 }).S, 2.5 * table.shorthands.bounty.mult, 0.02), `2. a shorthand costs trigger x action x its mult (Bounty ${table.shorthands.bounty.mult}; SKILL2 0.88)`); }

// 3. the re-fit: on record and applied (in play only), the named edits
{ const R = js('docs/balance/skill2-refit-2026-10-31.json'), cards = js('canonical/cards.json'), by = {}; cards.forEach(c => { by[c.id] = c; });
  const ip = R.changes.filter(r => r.inPlay); ok(ip.length === 47, `3. 47 in-play changes on record (${ip.length})`);
  // 2026-11-02 (BAL9): a card BAL9 re-fit later (JJ5 / JJ21 / JJ12, its note says so) is held to the note only
  // 2026-11-02 (CARD5, decision BAL9-6 a): Conch Herald back to 1/13, its note says CARD5; held to the note too
  // 2026-11-03 (DEC1): Glass Octopus 4/7 (BAL12-2 a) and Royal Guard 3/6 (ENG19-2) were re-fit later; held to the note too
  // 2026-11-06 TESTFIX2: + CONTENT12's fold of the owner's live edits (CONTENT11-2 a), whose note says so; those cards are held to the note too
  const bal9 = r => /2026-11-02 (BAL9|CARD5)|2026-11-03 DEC1: (BAL12-2 a|ENG19-2)|2026-11-06 \(CONTENT12, CONTENT11-2 a\)|CONTENT12|SKAUD1/.test((by[r.id] || {}).creatorNote || '');
  ip.forEach(r => ok(by[r.id] && (bal9(r) || redesigned(r.id) || by[r.id].attack === r.attack) && (bal9(r) || redesigned(r.id) || by[r.id].health === r.health) /* 2026-11-18 (TESTFIX): FOLD5 / the redesign re-set it */ && /SKILL2 re-fit/.test(by[r.id].creatorNote || ''), `3. ${r.id}: ${r.stats} -> ${r.to} applied with its note`));
  R.changes.filter(r => !r.inPlay).forEach(r => ok(by[r.id] && (bal9(r) || redesigned(r.id) /* 2026-11-19 (TESTFIX6): LVL10 / CARDPOW2 re-fit it (dated note) */ || `${by[r.id].attack == null ? '-' : by[r.id].attack}/${by[r.id].health}` === r.stats), `3. ${r.id}: out of play, on record only (coordinator: cards.json limited to this package's items)`));
  const st = id => by[id].attack + '/' + by[id].health;
  ok(st('marshal-of-rivergate') === '4/9' || (st('marshal-of-rivergate') === '5/9' && /LVL10 \(owner 21:22\): armor from Level 4; Level 1 re-fit 4\/9 -> 5\/9/.test(by['marshal-of-rivergate'].creatorNote || ''))
    || (st('marshal-of-rivergate') === '5/17' && /FACTION2-build.*Level 1 5\/9 -> 5\/17/.test(by['marshal-of-rivergate'].creatorNote || '')), '3. BUDGET2-5: Marshal of Rivergate 4/9 (5/9 since LVL10 moved its Armor to Level 4; 5/17 at its Map 32 track map since FACTION2)'); // 2026-11-19 (TESTFIX6); 2026-12-01 (FACTION2-3 a)
  ok(['eagle-owl-quartermaster 1/6', 'ashbone-ghoul 1/5', 'wolf-spider-mother 2/7', 'grave-grin-hyena 2/10'].every(s => { const [id, v] = s.split(' '); return st(id) === v || redesigned(id) /* 2026-11-18 (TESTFIX): FOLD5 / the redesign re-set it */; }), '3. DECK1-1: Quartermaster 1/6, Ghoul 1/5, Spider Mother 2/7, Hyena 2/10');
  ok(['peak-condor 4/10', 'hawk-arrowkeeper 2/8', 'red-billed-chough 3/2', 'peregrine-stooper 2/8', 'conch-herald 1/11' /* 2026-11-06 TESTFIX2: CONTENT12 folded the owner's live Conch Herald edit, 1/11 (was 2/13) */ /* 2026-11-02 CARD5 (BAL9-6 a): was 2/13; 2026-11-04 (TESTFIX1): the owner's 11-02 14:10 decisions (BAL-ROLES) put it back to 2/13 */].every(s => { const [id, v] = s.split(' '); return st(id) === v || redesigned(id) /* 2026-11-18 (TESTFIX) */; }), '3. DECK1-5: Condor 4/10, Arrowkeeper 2/8, Chough 3/2, Stooper 2/8, Herald 1/13 (CARD5)');
  ok(R.held.some(h => h.id === 'ant-warrior') && R.held.filter(h => h.inPlay && /cap|fits/.test(h.why)).length >= 7, '3. the cap-2 cards are held for SKILL2-1');
  const C = js('docs/balance/bench-contrib-global-2026-10-31-skill2-final.json'); ['ashbone-ghoul', 'grave-grin-hyena', 'peak-condor', 'hawk-arrowkeeper', 'red-billed-chough', 'peregrine-stooper', 'conch-herald']
    .forEach(id => { const c = C.cards.find(x => x.id === id); ok(c && Math.abs(c.vsFair) <= 0.015, `3. ${id}: within 1.5 points a copy of the fair line after the re-fit (${c && (c.vsFair * 100).toFixed(1)})`); }); }

// 4. arena_app.js (BUDGET2-6)
{ const src = rd('arena_app.js'); ok(/<th>f×\(\(3A\+H\)×m\+S\) ≤ N<\/th>/.test(src) && !/<th>f×\(\(2A\+H\)/.test(src), '4. the card editor\'s header reads 3A+H');
  ok(/const FORGE_MEAN_GAIN = \[\[0, 1\], \[0\.0\d+, 2\]/.test(src), '4. FORGE_MEAN_GAIN refreshed (tests/forge-curve check 3 compares it with the cards; FACTION2 refreshed it again)'); }

// 5. PRO and BPRO (BUDGET2-7, DECK1-2)
{ const P = js('canonical/pro-skirmishes.json'), maps = Object.values(P.maps);
  // 2026-11-04 (TESTFIX1): BAL10's BPRO rebuild (2026-11-02, call BAL10-1) re-baked 7 more maps' fields the same way (22 since): SKILL2's 15 at least
  ok(maps.filter(e => (e.history || []).some(h => h.package === 'SKILL2' && h.field)).length >= 15, `5. 15 stored fields re-baked, the old ones under history (${maps.filter(e => (e.history || []).some(h => h.package === 'SKILL2' && h.field)).length} since BAL10)`);
  ok(maps.some(e => (e.history || []).some(h => h.package === 'SKILL2' && h.leaders)), '5. showcase leaders re-baked, the old ones under history');
  const B = require(path.join(ROOT, 'tools', 'opt', 'bpro2_2026_10_31.js')), O = require(path.join(ROOT, 'tools', 'opt', 'deckopt.js')), gm = O.loadGame(ROOT);
  const probs = B.checkAll(gm); probs.forEach(p => ok(false, '5. ' + p)); ok(!probs.length, '5. every BPRO deck: 6 different cards, 4 copies, the map\'s list only, a focus');
  const withB = maps.filter(e => (e.bpro || []).length && (e.bpro || []).every(x => x.source && x.source.mode === 'bpro2'));
  ok(withB.length >= 30, `5. ${withB.length} maps with SKILL2 BPRO decks`);
  ok(maps.filter(e => (e.history || []).some(h => h.package === 'SKILL2' && (h.bpro || []).length)).length >= 30, '5. the previous BPRO decks are under history');
  // 2026-11-11 (SKIR1): the Old Bramble's 2026-11-11 list (THEME8's suggestions) holds cards inside its Common cap, so SKIR1 searched it a BPRO
  ok(P.maps.mo && (!(P.maps.mo.bpro || []).length || ((P.maps.mo.bpro[0] || {}).source || {}).package === 'SKIR1' || (P.maps.mo.bpro[0].source || {}).mode === 'bpro2' /* 2026-12-31 (BALROAD18b): rebuilt by the BPRO tool from its list (Map 49) */), '5. the Old Bramble has no BPRO (its list was over its Common cap) or SKIR1\'s from its new list'); }

// 6. decisions, report, CHANGELOG, protocol
{ const D = rd('docs/decisions.json'); ['SKILL2-1', 'SKILL2-2', 'SKILL2-3', 'SKILL2-4'].forEach(id => ok(new RegExp('"id": "' + id + '", "status": "(YET|DONE)"').test(D), `6. ${id} asked`)); // 2026-10-31 coordinator: answered (DONE) counts too
  ok(fs.existsSync(path.join(ROOT, 'docs', 'balance', 'skill2-2026-10-31.md')), '6. the report');
  ok(/SKILL2/.test(rd('docs/CHANGELOG.md')), '6. the CHANGELOG\'s top entry'); // 2026-11-04 (TESTFIX1): the whole CHANGELOG, as QA1 did for the others; later packages' entries sit above this one
  ok(/### 5a\. The currency/.test(rd('docs/evaluation-protocol.md')), '6. the protocol\'s section 5a'); }
console.log(`skill2-2026-10-31: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
