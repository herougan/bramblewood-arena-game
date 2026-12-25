#!/usr/bin/env node
// 2026-12-15 (package PRICE6): the price plan for re-measured skills, on the table as it is now (the pipeline's price step refits from the
// SKILL2-era entries and lumps ARROW1's typed arrows into `arrow`, so it cannot be run as is; BALDEC1 / RULES2 set prices by hand too).
//   node tools/price6/plan_2026_12_15.js <keys.json> [--since ISO] [--out plan.json] [--always (set every entry to its readings: a re-read)]
// Per table entry (the part tools/skill_costs.js prices the item with; a trigger's pair on>do): its fresh readings (docs/balance/pipeline/
// measures.json, global, bramble 15) against the price on the carriers. Kept when every price lies inside its reading's 95% interval; else
// re-scaled along its own curve (k = sum w W p / sum w p^2, shape kept; with 2+ N a v x N^pow fit replaces it when it halves the squared error).
// The price tool's rules hold: a conditional skill (CONDITIONAL) is never lowered by a low reading; a drawback stays <= 0; a positive skill
// that reads nothing (every reading <= 0.3) is kept; canon anchors are kept (they set the ruler). Context-priced entries (resource makers:
// Delivery, Plunder's resource, Lumber gains priced by lumberGainS) and half-miss qualities (a budget constant) are listed, not set.
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..');
const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
const keys = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).map(x => typeof x === 'string' ? x : x.key), since = arg('since') || '2026-12-15T06:40:00Z';
const store = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/balance/pipeline/measures.json'), 'utf8')).results;
const table = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/skill-costs.json'), 'utf8')), SC = require('../skill_costs.js'), T = SC.make(table);
const BB = require('../../bramblewood-budget.js'), SKA = fs.readFileSync(path.join(ROOT, 'tools/skill2_apply_2026_10_31.js'), 'utf8');
const CONDITIONAL = eval('(' + /const CONDITIONAL = (\{[\s\S]*?\});/.exec(SKA)[1] + ')'), NOTHING = 0.3;
const CONTEXT = ['delivery', 'deliveryRes', 'deliveryEvery', 'stockpile', 'pearl', 'plunderRes', 'tribeDelivery'], HALF = (BB.HALF_MISS || []).concat(['swift']);
const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000, SK = {}; table.skills.forEach(e => { SK[e.id] = e; });
const numN = n => typeof n === 'number' ? n : n === true ? 1 : n && typeof n === 'object' && !Array.isArray(n) && typeof n.v === 'number' ? n.v : 1;
const groups = {};
keys.forEach(k => { const r = store['global|' + k]; if (!r || (r.measuredAt || '') < since || (r.bramble || 30) !== 15) return;
  const eff = (r.test && r.test.effects) || {}, w = r.test.worthRuler, pt = { key: k, n: numN(r.n), W: w.m, lo: w.lo, hi: w.hi, p: r.test.price, w: r.nCards || 1, fights: r.fights, cards: r.cards };
  let id, kind = 'skill';
  if (eff.triggers) { const t = eff.triggers[0]; id = t.on + '>' + ((table.aliases || {})[t.do] || t.do); kind = 'pair';
    if (BB.lumberGainS && BB.lumberGainS(1, t) != null) kind = 'lumberGain'; }
  else { const parts = T.cardS(eff, { attack: 3, health: 8 }).parts.filter(x => x[0] === 'skill' || x[0] === 'context'); const main = parts.slice().sort((a, b) => Math.abs(b[2]) - Math.abs(a[2]))[0];
    id = main ? main[1] : Object.keys(eff)[0]; if (parts.filter(x => x[2]).length > 1) pt.mixed = parts.map(x => x[1] + ' ' + x[2]).join(' + ');
    if (table.shorthands && table.shorthands[id] && !SK[id]) kind = 'shorthand'; }
  (groups[kind + ':' + id] = groups[kind + ':' + id] || { id, kind, pts: [] }).pts.push(pt); });
const out = [];
Object.values(groups).sort((a, b) => a.id < b.id ? -1 : 1).forEach(g => {
  const pts = g.pts, outside = process.argv.includes('--always') /* the re-read at 1,000 fights: set to it */ || pts.some(p => p.p < p.lo || p.p > p.hi), num = pts.reduce((t, p) => t + p.w * p.W * p.p, 0), den = pts.reduce((t, p) => t + p.w * p.p * p.p, 0), k = den ? num / den : 1;
  const row = { id: g.id, kind: g.kind, pts: pts.map(p => `${p.key} ${r2(p.W)} [${r2(p.lo)}, ${r2(p.hi)}] @${p.fights} vs ${r2(p.p)}${p.mixed ? ' (' + p.mixed + ')' : ''}`), k: r3(k) };
  const base = g.id.split('>')[0], e0 = SK[g.id];
  if (!outside) row.verdict = 'kept: every price inside its interval';
  else if (!den) row.verdict = 'kept: priced 0 on the carriers (its price is not a multiple of a reading)';
  else if (g.kind === 'lumberGain' || CONTEXT.includes(g.id)) row.verdict = 'listed: context-priced (a resource maker; RESBENCH / lumberGainS)';
  else if (HALF.includes(g.id)) row.verdict = 'listed: a half-miss quality (a budget constant, MISS_MULT_BY)';
  else if (e0 && e0.canon) row.verdict = 'kept: a canon anchor (sets the ruler)';
  else if ((CONDITIONAL[g.id] || CONDITIONAL[base]) && k < 1) row.verdict = 'kept: conditional (' + (CONDITIONAL[g.id] || CONDITIONAL[base]) + '), a low reading is not applied';
  else if (pts.every(p => p.W <= NOTHING) && k < 1 && !(e0 && e0.value < 0)) row.verdict = 'kept: reads nothing on the vanilla carriers';
  else if (pts.some(p => p.mixed)) row.verdict = 'listed: priced by more than one part';
  else if (g.kind === 'pair') { const old = +(((table.pairs || {})[g.id] || {}).mult || 1); row.set = { pair: g.id, mult: r2(old * k), old }; row.verdict = 'set'; }
  else if (g.kind === 'shorthand') { const old = +((table.shorthands[g.id] || {}).mult || 1); row.set = { shorthand: g.id, mult: r2(old * k), old }; row.verdict = 'set'; }
  else if (!e0) row.verdict = 'listed: no table entry';
  else { const e = { value: r2(e0.value * k), scale: e0.scale, pow: e0.pow };
    if (e0.value < 0 && e.value > 0) row.verdict = 'kept: a drawback stays <= 0';
    else { const q = pts.filter(p => p.W > 0 && p.n > 0), Ns = new Set(q.map(p => p.n));
      if (Ns.size >= 2 && e0.scale !== 'fixed') { const X = q.map(p => Math.log(p.n)), Y = q.map(p => Math.log(p.W)), Wt = q.map(p => p.w), sw = Wt.reduce((a, b) => a + b, 0);
        const mx = X.reduce((t, x, i) => t + Wt[i] * x, 0) / sw, my = Y.reduce((t, y, i) => t + Wt[i] * y, 0) / sw, sxx = X.reduce((t, x, i) => t + Wt[i] * (x - mx) ** 2, 0), sxy = X.reduce((t, x, i) => t + Wt[i] * (x - mx) * (Y[i] - my), 0);
        const pw = sxx ? sxy / sxx : 1, v = Math.exp(my - pw * mx), sse = f => pts.reduce((t, p) => t + p.w * (p.W - f(p)) ** 2, 0);
        if (sse(p => v * Math.pow(Math.max(1, p.n), pw)) < 0.5 * sse(p => k * p.p)) { e.scale = 'n'; e.value = r2(v); e.pow = r3(pw); row.why = 'v x N^pow through ' + q.length + ' N'; } }
      row.set = { skill: g.id, old: { value: e0.value, scale: e0.scale, pow: e0.pow }, new: e }; row.verdict = 'set'; } }
  out.push(row); });
const P = arg('out'); if (P) fs.writeFileSync(P, JSON.stringify(out, null, 1));
out.forEach(r => console.log(`${r.verdict === 'set' ? 'SET ' : r.verdict.startsWith('kept: every') ? 'ok  ' : 'NOTE'} ${r.kind}:${r.id} k ${r.k} ${r.set ? JSON.stringify(r.set.new || { mult: r.set.mult, old: r.set.old }) + ' was ' + JSON.stringify(r.set.old && r.set.old.value != null ? r.set.old : '') : ''} | ${r.verdict === 'set' ? '' : r.verdict + ' | '}${r.pts.join('; ')}`));
console.log(out.length, 'entries;', out.filter(r => r.verdict === 'set').length, 'to set;', out.filter(r => /^listed/.test(r.verdict)).length, 'listed');
