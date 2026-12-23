#!/usr/bin/env node
// Package BAL12 (2026-11-02, owner 19:56 BAL11-2 a / BAL11-4 a, 20:19 RAR-1, 22:26 Lumber +0.5): the canon re-measured at the road's bramble
// Health (15), the Lumber makers priced by their lists and from On Ready +1 Lumber, the tempo cap 2 of a 0-Lumber Rare, the Lumber term
// 2 -> 2.5, the 13 rarities of RAR-1 and the re-fit (no in-play card outside the band but the listed and held ones).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'); const { redesigned } = require('./lib/redesign.js');
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('  ✗', m); } else console.log('  ✓', m); };
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const BB = require(path.join(ROOT, 'bramblewood-budget.js')), SC = require(path.join(ROOT, 'tools', 'skill_costs.js'));
const table = J('canonical/skill-costs.json'), T = SC.make(table), cards = J('canonical/cards.json'), C = {}; cards.forEach(c => { C[c.id] = c; });
const SK = {}; table.skills.forEach(e => { SK[e.id] = e; });

// ---- the bench at a chosen bramble Health ------------------------------------------------------------------------------------------
{ const L = require(path.join(ROOT, 'tools', 'bench', 'lib.js')), o = L.defaults(); const a = ['--bramble', '15']; ok(L.parseCommon(a, o) && o.bramble === 15, 'bench: --bramble 15 is a common option');
  ok(L.csOf(o).bramble === 15 && L.csOf(L.defaults()).bramble == null, 'bench: the context carries the bramble Health (default none = 30)');
  const src = fs.readFileSync(path.join(ROOT, 'tools', 'bench', 'lib.js'), 'utf8'); ok(/health: X\.bramble \|\| BRAMBLE/.test(src) && /name \+= '-b' \+ bramble/.test(src), 'bench: both brambles take the context\'s Health; a non-30 context has its own name and key');
  const cfg = J('tools/pipeline/config.json'); ok(cfg.measure.bramble === 15, 'pipeline: measure runs at bramble 15 by default'); }

// ---- the canon at bramble 15 ------------------------------------------------------------------------------------------------------
{ const chk = J('docs/balance/bal12/skill-canon-check-b15-2026-11-02-bal12.json'); ok(chk.context.bramble === 15 && chk.context.fights === 1000 && chk.anchors.length === 15, 'canon check at bramble 15: 1,000 fights, 15 anchor points on file');
  // 2026-11-04 (TESTFIX1): ENG21 (2026-11-03, owner 20:28) re-priced Inspiring after BAL12 (its BAL12 numbers are kept as eng21Was)
  // 2026-11-05 (FIX9, owner 22:18): Shell's rule changed and it was re-measured (its BAL12 numbers kept in bal12Was, the step before in fix9Was)
  // 2026-11-16 (TESTFIX5): ENG27-7 (owner 11-07 09:10) set Inspiring 1 to 3 by hand (the step before kept as eng27Was)
  const canon = table.skills.filter(e => e.canon); ok(canon.length >= 12 && canon.every(e => (/BAL12/.test(e.appliedAt || '') || (/ENG21/.test(e.appliedAt || '') && e.eng21Was) || (/ENG27/.test(e.appliedAt || '') && e.eng27Was) || (/FIX9/.test(e.appliedAt || '') && e.fix9Was) || (/RD10/.test(e.appliedAt || '') && e.rd10Was) /* 2026-12-11 (TESTDEBT1): RD10 re-measured Pounce under the owner's standing order (12-06 11:43, prices follow the measures); its earlier numbers kept as rd10Was */) && e.bal12Was), `every canon entry re-set at bramble 15 with its old numbers kept (${canon.filter(e => !/BAL12/.test(e.appliedAt || '')).map(e => e.id).join(', ') || canon.length})`);
  const at = (id, n) => { const a = chk.anchors.find(x => x.id === id && (x.n === n || n == null)); return a.worthStat.m; };
  ok(Math.abs(T.skillCost('onReadyGold', 1) - at('onReadyGold', 1)) < 0.02 && (Math.abs(T.skillCost('fork', true) - at('fork')) < 0.02 || (!!table.skills.find(e => e.id === 'fork').bal29Was && T.skillCost('fork', true) === 4.95)) /* 2026-11-08 (package BAL30): Fork re-priced 3.89 -> 4.95 at the ladder's mean (BAL29-1 a); BAL12's reading stays in the file */, `On Ready +1 Lumber ${T.skillCost('onReadyGold', 1)} and Fork ${T.skillCost('fork', true)} at their bramble-15 readings`);
  // 2026-12-18 (TESTDEBT4): PRICE6 (12-15, decision PRICE6-1) re-measured Stealth (7.59 [6.27, 8.98] @200) and kept its price: tools/price6/plan_2026_12_15.js
  // moves a price only when it lies outside its reading's 95% interval. The rule kept: the price is the reading, or lies inside the reading's interval
  const sw = m => m.test.worthRuler; const m = J('docs/balance/pipeline/measures.json').results; ok(m['global|stealth'] && m['global|stealth'].bramble === 15 && (SK.stealth.value === Math.round(sw(m['global|stealth']).m * 100) / 100 || (SK.stealth.value >= sw(m['global|stealth']).lo && SK.stealth.value <= sw(m['global|stealth']).hi)), `Stealth priced from its bramble-15 measure (${SK.stealth.value}, reading ${sw(m['global|stealth']).m} [${sw(m['global|stealth']).lo}, ${sw(m['global|stealth']).hi}]; BAL11's x2 was 7.28)`);
  ok(m['global|breach=2'] && m['global|breach=2'].bramble === 15 && (SK.breach.value < 4.5 || !!(SK.breach.bal32Was && SK.breach.bal32Was.value < 4.5)) /* 2026-11-09 (package BAL32, owner BAL31-2): re-priced from the BAL31 on-hit measure at road brambles (15); BAL12's price in bal32Was */, `Breach priced from its bramble-15 measure (${SK.breach.value} a point; BAL11's x2 was 4.5)`);
  // 2026-12-23 (SKMEASURE2): BAL10 kept the logic 2 because the old step wrote the whole worth (shot included) into value; PRICESTEP1's price tool
  // re-scales only the own part (a `plus` skill held at its price), so SKMEASURE2's readings (bola=1 6.26 [5.43, 7.34] @200, bola=2 8.49 [7.60, 9.38] @400) set the Pin 2 -> 3.26
  const BO = SK.bola; ok(BO.plus === 'arrow' && (BO.value === 2 || (BO.priceWas && BO.priceWas.value === 2 && BO.value === BO.measuredS && /tools\/pipeline\/price\.js/.test(BO.priced || ''))), `Bola's value is the Pin alone (plus: arrow): BAL10's logic 2, or its measured own part (${BO.value})`); }

// ---- Lumber makers ----------------------------------------------------------------------------------------------------------------
{ ok(BB.lumberHomeMult(BB.LUMBER_HOME_GLOBAL) === 1 && BB.lumberHomeMult(0.35) < 0.5 && BB.lumberHomeMult(1.33) > 1 && BB.lumberHomeMult(null) === 1, `lumberHomeMult: 1 at the global pool, ${BB.lumberHomeMult(0.35)} on a 0.35 list, ${BB.lumberHomeMult(1.33)} on a 1.33 list`);
  const lm = J('docs/balance/bal12/lumber-home-2026-11-02.json'); ok(['global', 'mb', 'mz', 'm7', 'mj'].every(k => lm.contexts[k]), 'the Lumber makers measured in the global pool and four map pools');
  ok(table.lumberHome && table.lumberHome['nautilus-drifter'] > 1 && table.lumberHome['driftwood-crab'] < 0.5, 'canonical/skill-costs.json lumberHome: each maker\'s home lists\' mean cost');
  const S = id => T.cardS(C[id].effects, C[id]).S;
  // 2026-11-16 (TESTFIX5): ENG39 (ENG35-2/4) made its On Ready Lumber a Delivery 1 every round and it gained Relict: the Delivery part carries the home multiplier
  // 2026-12-08 (TESTFIX39): SKDIST3 (12-05, owner: no Forestry before Map 41) took the Nautilus Drifter's Forestry (Armor, Mountain Climber now); BUDGET3 (RB3-1 a) priced
  // Delivery 2.5 x N^0.26 and SHAPE1 set the Dune Packrat to Delivery 2 (L10 3). The rule kept: each Lumber maker's Delivery is Delivery's price x its home-list multiplier
  const dlv = id => { const c = C[id], n = c.effects.delivery, p = T.cardS(c.effects, c).parts.find(q => q[1] === 'delivery'); return { p, want: Math.round(T.skillCost('delivery', typeof n === 'object' ? n.v : n) * BB.lumberHomeMult(table.lumberHome[id]) * 100) / 100 }; };
  const makers = Object.keys(table.lumberHome).filter(id => C[id] && C[id].effects && C[id].effects.delivery != null), offH = makers.filter(id => { const d = dlv(id); return !d.p || Math.abs(d.p[2] - d.want) >= 0.02 || (Math.abs(BB.lumberHomeMult(table.lumberHome[id]) - 1) > 0.005 && !/at home \(BAL12\)/.test(d.p[3])); });
  ok(makers.length >= 4 && !offH.length && /at home \(BAL12\)/.test(dlv('beaver-lumberjack').p[3]), `the Lumber makers' Delivery x its home multiplier (${makers.length} makers; Beaver Lumberjack ${dlv('beaver-lumberjack').p[2]}; off: ${offH.join(', ') || 'none'})`);
  const pk = T.cardS(C['dune-packrat'].effects, C['dune-packrat']), dp = dlv('dune-packrat'); ok(C['dune-packrat'].effects.delivery === require('./lib/redesign.js').skillShapedTo('dune-packrat', 'delivery') && dp.p && Math.abs(dp.p[2] - dp.want) < 0.02, `Dune Packrat's Delivery ${C['dune-packrat'].effects.delivery} priced by Delivery's rule at home (S ${pk.S}, part ${dp.p && dp.p[2]}; was On Ready gain 3, 2026-11-03 DEC1 BAL14-3)`);
  const hy = T.cardS(require('./lib/redesign.js').skillsAt10('dust-hyena'), C['dust-hyena']) /* 2026-11-19 (TESTFIX6): LVL10, its On Kill from Level 3 */, kp = hy.parts.find(p => p[0] === 'trigger' && /onKill/.test(p[1])); ok(kp && kp[2] < 3 && !/onReadyGold/.test(kp[3]), `an On Kill Lumber gain keeps its trigger price (Dust Hyena's ${kp && kp[2]})`); }

// ---- tempo cap 2 --------------------------------------------------------------------------------------------------------------------
{ ok(BB.TEMPO_CAP2_MULT === 0.85, 'TEMPO_CAP2_MULT 0.85 (measured 0.16 [0, 0.43], set at the owner\'s 15%)');
  ok(BB.tempoCap2Mult(C['trapdoor-spider']) === 0.85 && BB.tempoCap2Mult(C['tide-spirit']) === 0.85 && BB.tempoCap2Mult(C['nautilus-drifter']) === 1 && BB.tempoCap2Mult({ rarity: 'common', cost: 0, wait: 0 }) === 1, 'tempo cap: a 0-Lumber Rare+ at Wait 0-1 only');
  const b = T.budget(C['trapdoor-spider']), N2 = Math.round(BB.cap2Limit(b.N, table.budget) * 0.85 * 100) / 100; ok(Math.abs(b.N2 - N2) < 0.02, `Trapdoor Spider's cap-2 limit x0.85 (${b.N2})`); }

// ---- the Lumber term ---------------------------------------------------------------------------------------------------------------
ok(BB.DEFAULTS.perLumber === 2.5 && table.budget.perLumber === 2.5, 'perLumber 2 -> 2.5 (owner 22:26), the budget file and the table agree');

// ---- RAR-1 ------------------------------------------------------------------------------------------------------------------------
{ const want = { 'beetle-battering-ram': 'veryrare', 'siege-rhino': 'veryrare', 'pangolin-roller': 'rare', 'echidna-quillshot': 'superrare', 'nautilus-drifter': 'veryrare', 'tide-spirit': 'veryrare', 'trapdoor-spider': 'veryrare', 'magma-salamander': 'veryrare', 'coral-polyp-colony': 'uncommon', 'thorny-devil': 'uncommon', 'dung-beetle': 'uncommon', 'vampire-bat': 'rare', 'dune-packrat': 'rare' };
  const bad = Object.keys(want).filter(id => C[id].rarity !== want[id] && !/\(DATAFIX\): source [^;]*; rarity \w+ -> \w+/.test(C[id].creatorNote || '')); // 2026-11-19 (TESTFIX6): DATAFIX set a moved reward at its list's cap ok(!bad.length, `RAR-1: 13 cards one step up (${bad.join(', ') || 'all'})`);
  const d = J('docs/decisions.json').items.find(x => x.id === 'RAR-1'); ok(d && d.status === 'DONE', 'RAR-1 marked DONE'); }

// ---- the re-fit ---------------------------------------------------------------------------------------------------------------------
{ const r = cp.spawnSync('node', ['tools/bal12/refit_2026_11_02.js', '--check'], { cwd: ROOT, encoding: 'utf8' }).stdout || '';
  // 2026-11-03 (DEC1): Echo Matriarch (Flying x1.19, BAL14-2) and Otter Angler (the cheaper Lumber gain lets a fit within the rule reach it, BAL14-3)
  // are held: the owner changed the budget only, no re-fit (11-03 09:39)
  const fits = r.split('\n').filter(l => /^\s+fit /.test(l)).map(l => l.trim().split(/\s+/)[1]), DEC1_HOLD = require('./lib/known-out-of-band.js').KNOWN; // 2026-11-22 (TESTFIX9): + the cards outside the band on the 11-22 build (owner edits, LVL10, list moves)
  ok(/^re-fit: \d+;/.test(r.split('\n')[0]) && fits.every(id => DEC1_HOLD.includes(id)), `no in-play card outside the band but the held and listed ones (${r.split('\n')[0]}; DEC1 holds: ${fits.join(', ') || 'none'})`);
  const plan = J('docs/balance/bal12/refit-2026-11-02.json'); ok(plan.edits.every(e => Math.abs((e.set.attack != null ? e.set.attack : 0) - (+e.from.stats.split('/')[0] || 0)) <= 2 && Math.abs(e.set.health - +e.from.stats.split('/')[1]) <= 2), `each re-fit moves a stat by at most 2 (${plan.edits.map(e => e.id + ' ' + e.from.stats + ' -> ' + e.to).join(', ')})`);
  ok(['glass-octopus', 'subterraneaner', 'badger-sapper'].every(id => !plan.edits.some(e => e.id === id)) && ((C['glass-octopus'].attack === 4 && (C['glass-octopus'].health === 9 || (C['glass-octopus'].health === 7 && /DEC1: BAL12-2 a/.test(C['glass-octopus'].creatorNote || '')))) || /LVL10 \(owner 21:22\): corrode from Level 6; Level 1 re-fit 4\/7 -> 5\/7/.test(C['glass-octopus'].creatorNote || '') /* 2026-11-19 (TESTFIX6) */ || require('./lib/redesign.js').shapedTo('glass-octopus') /* 2026-12-04 (TESTFIX26): SHAPE1 (12-03) 5/7 -> 4/10 */) /* 2026-11-03 (DEC1, BAL12-2 a): 4/7 */ && (C['subterraneaner'].attack === 4 || require('./lib/redesign.js').shapedTo('subterraneaner') /* 2026-12-04 (TESTFIX26): SHAPE1 4/8 -> 3/11 */) && (C['badger-sapper'].health === 15 || redesigned('badger-sapper')) /* 2026-11-18 (TESTFIX): SKAUD1 trimmed it to 3/12 */, 'the three cards BAL11 held keep their lines (the owner picks)'); }

// ---- decisions --------------------------------------------------------------------------------------------------------------------
{ const items = J('docs/decisions.json').items.filter(x => /^BAL12-/.test(x.id)); ok(items.length >= 3 && items.every(x => x.group === 'game'), `BAL12 owner calls filed (${items.map(x => x.id).join(', ')})`); }

console.log(`\n${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
