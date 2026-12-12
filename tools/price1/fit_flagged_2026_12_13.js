#!/usr/bin/env node
// 2026-12-13 (package PRICE1): the refit step's theme-clash / 3-point flags, fitted by hand's rule: the smallest change (|dA| + |dH|) that puts the
// card back inside its budget band (tests/budget2: inside both caps at its start level and Level 1, cap-1 use over 60%) and keeps its body shape
// (tools/pipeline/config.json refit.themeShapes) and its last point of Attack; an over card trims (Attack may go 1 down with Health handed back),
// an under card lifts. Owner cards (refit.ownerCards) are listed, never fitted. Prints the plan; --json for the rows.
//   node tools/price1/fit_flagged_2026_12_13.js docs/balance/pipeline/refit-<stamp>.json [--json]
'use strict';
const path = require('path'), ROOT = path.join(__dirname, '..', '..');
const SC = require(path.join(ROOT, 'tools', 'skill_costs.js')), T = SC.make(require(path.join(ROOT, 'canonical', 'skill-costs.json')));
const cards = require(path.join(ROOT, 'canonical', 'cards.json')), by = Object.fromEntries(cards.map(c => [c.id, c]));
const cfg = require(path.join(ROOT, 'tools', 'pipeline', 'config.json')).refit, R = require(path.resolve(process.argv[2]));
const shape = (a, h) => cfg.themeShapes.findIndex(([lo, hi]) => { const r = a / Math.max(1, h); return r >= lo && r < hi; });
const band = d => { const b = T.budget(d), b1 = T.budget(d, { level: 1 }); return { ok: b.ok && b1.ok && b.x1 > 0.6 * b.N, use: Math.round(100 * b.x1 / b.N) / 100 }; };
const rows = [];
R.flagged.forEach(f => {
  const c = by[f.id]; if (!c || !f.proposal) return;
  if (cfg.ownerCards.includes(f.id)) { rows.push({ id: f.id, owner: true, stats: `${c.attack}/${c.health}`, use: band(c).use }); return; }
  const a0 = c.attack, h0 = c.health, s0 = shape(a0, h0), over = f.proposal.kind === 'trim', cand = [];
  for (let a = Math.max(a0 >= 1 ? 1 : 0, a0 - 1); a <= a0 + (over ? 0 : 1); a++) for (let h = Math.max(1, h0 - 4); h <= h0 + 4; h++) {
    if (a === a0 && h === h0) continue; if (over ? (3 * a + h >= 3 * a0 + h0) : (3 * a + h <= 3 * a0 + h0)) continue; if (shape(a, h) !== s0) continue;
    const b = band(Object.assign({}, c, { attack: a, health: h })); if (b.ok) cand.push({ a, h, pts: Math.abs(a - a0) + Math.abs(h - h0), use: b.use }); }
  cand.sort((x, y) => x.pts - y.pts || (over ? y.use - x.use : x.use - y.use));
  const best = cand[0]; rows.push({ id: f.id, stats: `${a0}/${h0}`, kind: f.proposal.kind, proposed: f.proposal.to, to: best ? `${best.a}/${best.h}` : null, pts: best ? best.pts : null, useBefore: f.proposal.useBefore, useNow: f.proposal.useNow, useAfter: best ? best.use : null });
});
if (process.argv.includes('--json')) console.log(JSON.stringify(rows, null, 1));
else rows.forEach(r => console.log(r.owner ? `${r.id.padEnd(26)} owner card ${r.stats} (use ${r.use}): not fitted` : `${r.id.padEnd(26)} ${r.kind} ${r.stats} -> ${r.to || 'no fit'} (${r.pts} pts; rule proposed ${r.proposed}) use ${r.useNow} -> ${r.useAfter}`));
