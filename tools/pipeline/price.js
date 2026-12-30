'use strict';
// SPEED1 (2026-10-31): the `price` step. Writes measured prices into canonical/skill-costs.json and, when told to, the budget constants
// (tools/pipeline/constants.js).
// 2026-12-23 (PRICESTEP1, REPRICE1219): prices only the table entries a new reading names, from the table as it is now (PRICE6's interval rule,
// tools/price6/plan_2026_12_15.js). It no longer re-derives every entry from its SKILL2-era base (skill2Was) through every reading back to 10-31,
// so a run with no new reading changes nothing.
//   run.sh price [--dry] [--since ISO] [--keys-file F] [--include-map] [--pkg NAME] [--set-const cap2SScale=0.5,flying=1.13,evasive=1.13]
// New readings (docs/balance/pipeline/measures.json, at config.json measure.bramble): the global ones measured at or after --since (default: the
// start of the last price step that wrote and judged every new reading, i.e. not --dry and not --keys-file, from its summary here); --keys-file F names them instead, a JSON list of store keys ('global|daunt=2',
// 'map5|flying'; a bare key is global; --map-keys-file is the same flag, PRICE1); home-map readings by --since only with --include-map.
// Each reading names the entry tools/skill_costs.js prices it with (a typed arrow's own kind such as waterBolt, Daunt (lasting)'s weaken, a
// parameter such as espritHp, a shorthand, a trigger's pair on>do) and is read against its price on the canon's carriers on today's table.
// An entry is kept when every reading holds that price inside its 95% interval; else its own part is re-scaled along its curve (k = Σ w W p / Σ w p²,
// a `plus` skill held at its price), or set to v x N^pow when its readings span 2+ N and that halves the squared error. The price tool's rules
// hold: canon anchors kept, a conditional skill never lowered, a price keeps its sign, a positive skill whose readings all sit at or under 0.3
// (NOTHING) kept. Listed (flagged), not set: half-miss qualities (--set-const), context-priced resource makers, logic prices, readings priced by
// two parts, a saturated ruler, own-field triggers. A written entry keeps its line, its numbers before (priceWas) and the readings (priced,
// labelled with the date and --pkg). The table before is kept in docs/balance/pipeline/state/skill-costs.before-price.json for `refit`.
// 2026-12-24 (SKMEASURE2 review): the new readings choose the entries; each is fitted on all its readings in the store (same context, bramble), and a
// move is written only when every one of them sits inside its interval at the new price (else listed). Wide readings (converged false), config.json
// price.skipReadings and price.holdEntries are used for nothing / listed.
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const P = require('./lib.js'), K = require('./constants.js');
const TABLE = process.env.PRICE_TABLE || path.join(P.ROOT, 'canonical', 'skill-costs.json'); // 2026-12-23 (PRICESTEP1): PRICE_TABLE, a test's own copy
const BEFORE = path.join(P.STATE, 'skill-costs.before-price.json'), PLAN = path.join(P.STATE, 'price-plan.json');
const SKA = path.join(P.ROOT, 'tools', 'skill2_apply_2026_10_31.js'), NOTHING = 0.3;
const CONTEXT = ['delivery', 'deliveryRes', 'deliveryEvery', 'stockpile', 'pearl', 'plunderRes', 'tribeDelivery', 'forestry' /* RESBENCH3 (REPRICE1219) */];
const r3 = v => Math.round(v * 1000) / 1000, rv = v => Math.abs(v) < 0.1 ? Math.round(v * 10000) / 10000 : P.r2(v); // BAL15: a small power-curve value keeps 4 decimals
const numN = n => typeof n === 'number' ? n : n && typeof n === 'object' && typeof n.v === 'number' ? n.v : 1;

function diffTables(a, b) {
  const out = [], by = t => { const o = {}; t.skills.forEach(e => { o[e.id] = e; }); return o; }, A = by(a), B = by(b);
  Object.keys(B).forEach(id => { const x = A[id], y = B[id]; if (!x) { out.push({ id, field: 'skill', old: '-', new: `${y.value}${y.pow != null ? '^' + y.pow : ''} (new)` }); return; }
    if (x.value !== y.value || x.pow !== y.pow || x.scale !== y.scale) out.push({ id, field: 'value', old: `${x.value}${x.pow != null ? '^' + x.pow : ''}`, new: `${y.value}${y.pow != null ? '^' + y.pow : ''}` }); });
  (b.actions || []).forEach(y => { const x = (a.actions || []).find(e => e.id === y.id); if (x && x.value !== y.value) out.push({ id: 'action ' + y.id, field: 'value', old: x.value, new: y.value }); }); // 2026-11-03 (BAL15): an own-field trigger price (grantShield.allies)
  Object.keys(b.shorthands || {}).forEach(id => { const x = (a.shorthands || {})[id], y = b.shorthands[id]; if (!x || x.mult !== y.mult) out.push({ id: 'shorthand ' + id, field: 'mult', old: x ? x.mult : '-', new: y.mult }); });
  Object.keys(b.pairs || {}).forEach(k => { const x = (a.pairs || {})[k], y = b.pairs[k]; if (!x || x.mult !== y.mult) out.push({ id: 'pair ' + k, field: 'mult', old: x ? x.mult : '-', new: y.mult }); });
  return out;
}
// the multiplier a half-miss measure implies: 1 + worth / (the stat terms), the stat terms = the price on the carriers / (the multiplier then - 1)
// (a SKILL2 reading taken before the canon tool subtracted the placebo itself, `placebo` unset, is less the placebo's worth once, as the price tool does)
function halfMissReadings(R, table, now) {
  const out = {}, Z = R.placebo && R.placebo.test ? R.placebo.test.worthRuler.m : 0;
  (table.halfMiss || []).forEach(id => { const r = R[id]; if (!r || !r.test) return; const mNow = now[id] != null ? now[id] : (table.budget || {}).missMult || 1.5, price = r.test.price, z = r.placebo ? 0 : Z, W = r.test.worthRuler.m - z;
    // the stat terms the multiplier acts on: the carriers' mean 3A + H when the measure recorded it (pipeline measures); else the price on the carriers over
    // (the multiplier tools/skill_costs.js priced it at - 1), and that tool takes a flat table.budget.missMult (1.5) per half-miss skill, not MISS_MULT_BY
    const mTool = (table.budget || {}).missMult || 1.5, stat = r.statBase || (price > 0 && mTool > 1 ? price / (mTool - 1) : 0);
    if (!(stat > 0)) return;
    out[id] = { measured: P.r2(1 + W / stat), lo: P.r2(1 + (r.test.worthRuler.lo - z) / stat), hi: P.r2(1 + (r.test.worthRuler.hi - z) / stat), now: mNow, statBase: P.r2(stat), worth: W, from: r.ctx ? 'pipeline measures' : 'SKILL2 measures', fingerprint: r.fingerprint }; });
  return out;
}
// the start of the last price step that wrote (its summary in the pipeline folder): readings since then are new. A --keys-file run judged only
// its own keys, so it does not count (a later default run still sees the readings it did not name)
function lastWrite() { let t = null;
  fs.readdirSync(P.OUTDIR).filter(f => /^price-\d{4}-\d\d-\d\d-\d{4}\.json$/.test(f)).forEach(f => { const s = P.readJson(path.join(P.OUTDIR, f), null);
    if (s && s.status === 'ok' && !(s.args || []).some(a => a === '--dry' || /^--(map-)?keys-file\b/.test(a)) && (!t || s.started > t)) t = s.started; });
  return t;
}
// a reading's price on the canon's carriers on today's table, as the measure took it (tools/skill_canon_2026_10_31.js run: the carriers' mean
// budget x1 with the skill less without; Esprit's Kin part reads 0 on a carrier with no Type)
let GM = null; const CTX = {};
function carrierPrice(r) {
  const L = require('../bench/lib.js'), C = require('../skill_canon_2026_10_31.js'); GM = GM || L.O.loadGame(L.ROOT);
  const ck = r.ctx + '|' + r.bramble; if (!CTX[ck]) { const X = L.contextOf(GM, L.csOf(Object.assign(L.defaults(), { bramble: r.bramble, map: r.ctx === 'global' ? null : r.ctx.slice(3) }))); CTX[ck] = { X, cs: C.carriersOf(GM, X) }; }
  const { X, cs } = CTX[ck], add = Object.assign({}, r.test.effects), trig = add.triggers, v = { }; delete add.triggers; // the canon tool's variantFor
  if (add.dmgType) { v.dmg = add.dmgType; delete add.dmgType; } if (Object.keys(add).length) v.add = add; if (Array.isArray(trig) && trig.length) v.addTrig = trig;
  const x1 = c => L.budgetOf(L.printedDef(GM, Object.assign({ base: c }, v)), X.level).x1 - L.budgetOf(L.printedDef(GM, { base: c }), X.level).x1;
  return cs.length ? cs.reduce((t, c) => t + x1(c), 0) / cs.length : 0;
}
// the plan: one row per table entry the readings name
// 2026-12-24 (SKMEASURE2 review): opts.named (a Set of store keys): only the entries a named reading prices are looked at, but each is fitted on every
// reading given for it (step passes the store's other bramble readings of the same context too), so an older reading is never left outside the new price;
// opts.hold {entry id: why}: listed, never set. A set row is checked on the table it would write: every reading's price inside its interval, or refused.
function planOf(table, readings, priceOf, opts = {}) {
  const SC = require('../skill_costs.js'), T = SC.make(table), BB = require('../../bramblewood-budget.js'), A = require(SKA);
  const CONDITIONAL = new Function('return ' + /const CONDITIONAL = (\{[\s\S]*?\});/.exec(fs.readFileSync(SKA, 'utf8'))[1])(); // the price tool's list, not exported
  const SK = {}, groups = {}, HALF = table.halfMiss || [], hold = opts.hold || {}; table.skills.forEach(e => { SK[e.id] = e; });
  readings.forEach(r => { const eff = r.test.effects || {}, w = r.test.worthRuler, c = T.cardS(eff, { attack: 3, health: 8 });
    const pt = { key: r.ctx + '|' + r.key, n: numN(r.n), W: w.m, lo: w.lo, hi: w.hi, r, eff, S: c.S, w: r.nCards || 1, fights: r.fights }; let id, kind = 'skill';
    if (eff.triggers) { const t = SC.groupPriced(eff.triggers[0]); id = t.on + '>' + ((table.aliases || {})[t.do] || t.do); pt.own = c.S;
      kind = A.ownFieldOf(r) ? 'ownField' : BB.lumberGainS && BB.lumberGainS(1, t) != null ? 'lumberGain' : 'pair'; }
    else { const parts = c.parts.filter(x => ['skill', 'shorthand', 'context'].includes(x[0])), main = parts.slice().sort((a, b) => Math.abs(b[2]) - Math.abs(a[2]))[0], e = main && SK[main[1]];
      id = main ? main[1] : Object.keys(eff)[0]; if (main && main[0] === 'shorthand') kind = 'shorthand';
      if (parts.filter(x => x[2]).length > 1) pt.mixed = parts.map(x => x[1] + ' ' + x[2]).join(' + ');
      pt.own = main ? main[2] - (e && e.plus && r.n !== true && pt.n > 0 ? T.skillCost(e.plus, pt.n) || 0 : 0) : 0; } // its own part: a `plus` skill (Water Bolt's Arrow) keeps its price
    (groups[kind + ':' + id] = groups[kind + ':' + id] || { id, kind, pts: [] }).pts.push(pt); });
  const look = Object.values(groups).filter(g => !opts.named || g.pts.some(p => opts.named.has(p.key)));
  look.forEach(g => g.pts.forEach(pt => { pt.p = priceOf(pt.r); delete pt.r; // the carriers' price only for the entries looked at
    pt.cf = pt.S ? pt.p / pt.S : 0; pt.target = pt.cf ? pt.W / pt.cf - (pt.S - pt.own) : null; })); // the reading in table points, less what the entry does not price
  return look.sort((a, b) => a.id < b.id ? -1 : 1).map(g => fitsAll(table, g.pts, plan1(g))); function plan1(g) {
    const pts = g.pts, e0 = SK[g.id], use = pts.filter(p => p.own && p.target != null), num = use.reduce((t, p) => t + p.w * p.target * p.own, 0), den = use.reduce((t, p) => t + p.w * p.own * p.own, 0), k = den ? num / den : 1;
    const row = { id: g.id, kind: g.kind, k: r3(k), pts: pts.map(p => `${p.key.replace(/^global\|/, '')} ${P.r2(p.W)} [${P.r2(p.lo)}, ${P.r2(p.hi)}] @${p.fights} vs ${P.r2(p.p)}${p.mixed ? ' (' + p.mixed + ')' : ''}`) }, is = v => { row.verdict = v; return row; };
    const cond = CONDITIONAL[g.id] || CONDITIONAL[g.id.split('>')[0]];
    if (!pts.some(p => p.p < p.lo || p.p > p.hi)) return is('kept: every price inside its interval');
    if (hold[g.id]) return is(`listed: held (${hold[g.id]})`);
    if (HALF.includes(g.id)) return is('listed: a half-miss quality (a budget constant: --set-const)');
    if (g.kind === 'lumberGain' || CONTEXT.includes(g.id)) return is('listed: context-priced (a resource maker; RESBENCH / lumberGainS)');
    if (g.kind === 'ownField') return is('listed: an own-field trigger reading (BAL15): its action entry by hand');
    if (e0 && e0.logic) return is(`listed: a logic price (${e0.logic}), measured for the record`);
    if (pts.some(p => p.mixed)) return is('listed: priced by more than one part');
    if (pts.some(p => !(p.hi > p.lo))) return is('listed: no interval (the ruler saturates)');
    if (!den || use.length < pts.length) return is('kept: priced 0 on the carriers (not a multiple of a reading)');
    if (e0 && e0.canon) return is('kept: a canon anchor (sets the ruler)');
    if (cond && k < 1) return is(`kept: conditional (${cond}), a low reading is not applied`);
    if (pts.every(p => p.W <= NOTHING) && k < 1 && !(e0 && e0.value < 0)) return is('kept: reads nothing on the vanilla carriers (every reading <= 0.3)');
    if (g.kind === 'pair' || g.kind === 'shorthand') { const sec = g.kind === 'pair' ? table.pairs || {} : table.shorthands, old = +((sec[g.id] || {}).mult || 1);
      row.set = { [g.kind]: g.id, old, mult: P.r2(old * k) }; return is(row.set.mult === old ? 'kept: the same after rounding' : 'set'); }
    if (!e0) return is('listed: no table entry');
    const e = { value: rv(e0.value * k), scale: e0.scale, pow: e0.pow }, q = use.filter(p => p.target > 0 && p.n > 0);
    if (new Set(q.map(p => p.n)).size >= 2 && e0.scale !== 'fixed') { // two or more N: a power curve when it halves the squared error of the re-scaled one
      const X = q.map(p => Math.log(p.n)), Y = q.map(p => Math.log(p.target)), Wt = q.map(p => p.w), sw = Wt.reduce((a, b) => a + b, 0), mx = X.reduce((t, x, i) => t + Wt[i] * x, 0) / sw, my = Y.reduce((t, y, i) => t + Wt[i] * y, 0) / sw;
      const sxx = X.reduce((t, x, i) => t + Wt[i] * (x - mx) ** 2, 0), sxy = X.reduce((t, x, i) => t + Wt[i] * (x - mx) * (Y[i] - my), 0), pw = sxx ? sxy / sxx : 1, v = Math.exp(my - pw * mx), sse = f => use.reduce((t, p) => t + p.w * (p.target - f(p)) ** 2, 0);
      // 2026-12-24 (SKMEASURE2 review): not a curve that falls with N (pow < 0: a higher N cheaper; old readings of another form drive it), by hand
      if (pw >= 0 && sse(p => v * Math.pow(Math.max(1, p.n), pw)) < 0.5 * sse(p => k * p.own)) { e.scale = 'n'; e.value = rv(v); e.pow = r3(pw); row.why = 'v x N^pow through ' + q.length + ' N'; } }
    if (e0.value * e.value < 0) return is('kept: a price keeps its sign (a drawback stays <= 0)');
    if (e.value === e0.value && e.pow === e0.pow && e.scale === e0.scale) return is('kept: the same after rounding');
    const m = use.find(p => p.n === 1) || use[0], se = P.r2((m.hi - m.lo) / 3.92); // PRICE6 (TESTFIX1215B): the confidence of the N 1 reading, tools/skill_worth.js's levels
    row.conf = { measuredConf: se <= Math.max(0.6, Math.abs(m.W) * 0.25) ? 'high' : se <= Math.max(1.5, Math.abs(m.W) * 0.5) ? 'medium' : 'low', measuredSE: se };
    row.set = { skill: g.id, old: { value: e0.value, scale: e0.scale, pow: e0.pow }, new: e }; return is('set'); }
}
// 2026-12-24 (SKMEASURE2 review): a set row on the table it would write: each reading's price there (its carriers' price scaled by S'/S) must sit inside
// its interval, or the move is refused (listed); a write that changes no reading's price (an entry another rule prices, Meld {quick}) is refused too
function fitsAll(table, pts, row) {
  if (row.verdict !== 'set') return row;
  const t = JSON.parse(JSON.stringify(table)), s = row.set;
  if (s.skill) { const e = t.skills.find(x => x.id === s.skill); e.value = s.new.value; e.scale = s.new.scale; if (s.new.pow != null) e.pow = s.new.pow; else delete e.pow; }
  else { const sec = s.pair ? (t.pairs = t.pairs || {}) : (t.shorthands = t.shorthands || {}), id = s.pair || s.shorthand; sec[id] = Object.assign({}, sec[id] || {}, { mult: s.mult }); }
  const T2 = require('../skill_costs.js').make(t), at = pts.map(p => ({ p, now: p.S ? p.p * T2.cardS(p.eff, { attack: 3, health: 8 }).S / p.S : p.p }));
  if (at.every(x => Math.abs(x.now - x.p.p) < 0.005)) { delete row.set; row.verdict = 'listed: the write changes no reading\'s price (another rule prices it)'; return row; }
  const out = at.filter(x => x.now < x.p.lo - 0.005 || x.now > x.p.hi + 0.005);
  if (out.length) { row.refused = row.set; delete row.set; row.verdict = 'listed: no price on its curve holds every reading (' + out.map(x => `${x.p.key.replace(/^global\|/, '')} would be ${P.r2(x.now)}`).join('; ') + ')'; }
  return row;
}
// the set rows into the table text: a skill's line (tools/skill2_apply_2026_10_31.js writeSkills), the one-line pairs and shorthands
function write(text, rows, label) {
  const t = JSON.parse(text), SK = {}, out = {}; t.skills.forEach(e => { SK[e.id] = e; });
  rows.filter(r => r.set.skill).forEach(r => { const e0 = SK[r.id], e = Object.assign({}, e0, r.conf), n = r.set.new;
    e.priceWas = { value: e0.value, scale: e0.scale }; if (e0.pow != null) e.priceWas.pow = e0.pow;
    e.value = n.value; e.scale = n.scale; if (n.pow != null) e.pow = n.pow; else delete e.pow; e.measuredS = n.value; delete e.measuredWhy; if (e.theoretical) e.theoretical = false;
    e.priced = `${label}: ${r.pts.join('; ')}${r.why ? '; ' + r.why : ''}`; e.appliedAt = label; out[r.id] = e; }); // appliedAt names this write, not the last SKILL2 one
  if (Object.keys(out).length) text = require(SKA).writeSkills(text, out);
  const lines = text.split('\n');
  [['pairs', 'pair'], ['shorthands', 'shorthand']].forEach(([sec, key]) => { const rs = rows.filter(r => r.set[key]); if (!rs.length) return;
    const li = lines.findIndex(l => l.startsWith(` "${sec}": `)); if (li < 0) throw new Error(`no "${sec}" line in the table`);
    const obj = JSON.parse(lines[li].slice(sec.length + 5).replace(/,$/, ''));
    rs.forEach(r => { const o = obj[r.id] = obj[r.id] || {}; o.priceWas = { mult: r.set.old }; o.mult = r.set.mult; o.priced = `${label}: ${r.pts.join('; ')}`; });
    lines[li] = ` "${sec}": ${JSON.stringify(obj)}${lines[li].endsWith(',') ? ',' : ''}`; });
  text = lines.join('\n'); JSON.parse(text); return text;
}

async function step(args, S) {
  const text = fs.readFileSync(TABLE, 'utf8'), t = JSON.parse(text), store = P.readJson(path.join(P.OUTDIR, 'measures.json'), { results: {} }).results;
  ['since', 'keys-file', 'map-keys-file', 'pkg'].forEach(f => { if (args[f] === true) throw new Error(`--${f} needs a value`); });
  const bramble = P.CONFIG.measure.bramble || 30, named = args['keys-file'] || args['map-keys-file'], day = P.stamp().slice(0, 10), pkg = args.pkg ? String(args.pkg) : 'pipeline price step';
  const keys = named ? JSON.parse(fs.readFileSync(String(named), 'utf8')).map(k => /^(global|map\d+)\|/.test(k) ? k : 'global|' + k) : null;
  const since = args.since ? String(args.since) : keys ? null : lastWrite(), ok = r => r && r.test && r.test.worthRuler && r.test.worthRuler.m != null && (r.bramble || 30) === bramble;
  const fresh = keys ? keys.filter(k => ok(store[k])).map(k => store[k])
    : since ? Object.values(store).filter(r => ok(r) && (r.ctx === 'global' || (args['include-map'] && /^map\d+$/.test(r.ctx))) && (r.measuredAt || '') >= since) : [];
  if (keys) keys.filter(k => !ok(store[k])).forEach(k => S.flagged.push({ id: k, why: `no reading at bramble ${bramble} in the store` }));
  if (!keys && !since) S.notes.push('no earlier price step wrote: name the readings (--since ISO or --keys-file F)');
  // 2026-12-24 (SKMEASURE2 review): a reading the measure left wide (converged false: "interval still wide") or one config.json price.skipReadings names
  // is used for nothing; each entry the rest name is fitted on all its readings of the same context in the store (the named keys choose the entries only)
  const PC = P.CONFIG.price || {}, skip = PC.skipReadings || {}, keyOf = r => r.ctx + '|' + r.key, usable = r => r.converged !== false && !skip[keyOf(r)];
  fresh.filter(r => !usable(r)).forEach(r => S.flagged.push({ id: keyOf(r), why: skip[keyOf(r)] ? `skipped: ${skip[keyOf(r)]}` : `held: interval still wide at ${r.fights} fights; re-measure (--fights ${r.fights},${r.fights * 2}) before it moves a price` }));
  const picked = fresh.filter(usable), ctxs = new Set(picked.map(r => r.ctx)), all = Object.values(store).filter(r => ok(r) && ctxs.has(r.ctx) && usable(r));
  const rows = picked.length ? planOf(t, all, carrierPrice, { named: new Set(picked.map(keyOf)), hold: PC.holdEntries || {} }) : [], set = rows.filter(r => r.verdict === 'set');
  P.writeJson(PLAN, { _about: 'PRICESTEP1 price step: one row per table entry the new readings name (tools/pipeline/price.js)', since, keys, rows });
  const out = set.length ? write(text, set, `${day} (${pkg}, tools/pipeline/price.js: docs/balance/pipeline/measures.json, bramble ${bramble})`) : text;
  const consts = K.read(), want = K.parse(args['set-const']), before = () => P.writeJson(BEFORE, { savedAt: new Date().toISOString(), constants: { cap2SScale: consts.cap2SScale, missMultBy: { flying: consts.flying, evasive: consts.evasive, shadow: consts.shadow } }, table: t });
  if (!args.dry && out !== text) { before(); fs.writeFileSync(TABLE, out); }
  const changed = diffTables(t, JSON.parse(out)); S.changed.push(...changed);
  if (args.dry && changed.length) S.notes.push('dry: the changes above are not written');
  S.inputs = { table: path.relative(P.ROOT, TABLE), since, keys, newReadings: fresh.map(r => r.ctx + '|' + r.key), fittedWith: rows.reduce((t, r) => t + r.pts.length, 0), bramble, pkg, constantsBefore: consts, setConst: want, dry: !!args.dry };
  const n = v => rows.filter(r => r.verdict.startsWith(v)).length;
  S.counts = { 'new readings': fresh.length, 'held or skipped': fresh.length - picked.length, 'entries named': rows.length, set: set.length, kept: n('kept'), listed: n('listed'), 'table entries changed': changed.length };
  rows.filter(r => r.verdict.startsWith('listed')).forEach(r => S.flagged.push({ id: `${r.kind} ${r.id}`, why: `${r.verdict.slice(8)}: ${r.pts.join('; ')}` }));
  rows.filter(r => r.verdict.startsWith('kept') && !/inside/.test(r.verdict)).forEach(r => S.notes.push(`${r.id} ${r.verdict}: ${r.pts.join('; ')}`));
  S.files.push(path.relative(P.ROOT, PLAN));
  // the half-miss readings among the new ones: the multiplier they imply (an owner call: --set-const)
  const R = {}; fresh.filter(r => r.ctx === 'global').forEach(r => { R[r.key] = r; });
  const hm = halfMissReadings(R, t, { flying: consts.flying, evasive: consts.evasive, shadow: consts.shadow }); S.inputs.halfMiss = hm;
  Object.keys(hm).forEach(id => { const h = hm[id]; if (Math.abs(h.measured - h.now) > 0.02 && !want[id]) S.flagged.push({ id: id + ' multiplier', why: `measures imply x${h.measured} [${h.lo}, ${h.hi}] on stat terms of ${h.statBase}, the budget has x${h.now} (an owner call: --set-const ${id}=${h.measured})` }); });
  // the constants: only those named, by value, with the measure that backs them
  if (Object.keys(want).length) {
    if (args.dry) S.notes.push('dry: constants not written (' + Object.keys(want).join(', ') + ')');
    else {
      Object.keys(want).forEach(k => { if (hm[k] && Math.abs(hm[k].measured - want[k]) > 0.03) S.flagged.push({ id: k + ' multiplier', why: `set to x${want[k]} but the measure reads x${hm[k].measured} [${hm[k].lo}, ${hm[k].hi}]` }); });
      if (out === text) before();
      const done = K.apply(want, { cap2SScale: pkg, miss: pkg + ', the measured value (docs/balance/pipeline/measures.json)' }, day); S.changed.push(...done); S.counts['constants set'] = done.length;
      S.inputs.constantsAfter = K.read();
    }
  }
  S.files.push(path.relative(P.ROOT, TABLE));
}
module.exports = { step, BEFORE, diffTables, halfMissReadings, planOf };
