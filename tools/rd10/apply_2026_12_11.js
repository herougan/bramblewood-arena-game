#!/usr/bin/env node
// 2026-12-11 (package RD10): RD9's six cards past cap 1 back inside both caps at every level under RD10's measured skill prices
// (tools/rd10/prices_2026_12_11.json), and the level steps the new prices pushed past N(L) moved (tests/lvl10 check 2). Applies
// tools/rd10/retunes_2026_12_11.json to canonical/cards.json with a dated history line per card (use of N at Levels 1 / 3 / 10 before -> after).
// As tools/rd9/apply_2026_12_11.js without its `over` way out: a change that leaves a card over a cap, or under 60% of N, at any level from its
// base level to 10 is refused, and nothing is added to the owner-card list.
//   node tools/rd10/apply_2026_12_11.js [--dry] [--only a,b]
'use strict';
const fs = require('fs'), path = require('path');
const L = require(path.join(__dirname, '..', 'budget3', 'lib_2026_12_03.js'));
const DRY = process.argv.includes('--dry');
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null;
const R = L.J('tools/rd10/retunes_2026_12_11.json'), F = path.join(L.ROOT, 'canonical', 'cards.json');
const ctx = L.load(), cards = JSON.parse(fs.readFileSync(F, 'utf8')), by = Object.fromEntries(cards.map(c => [c.id, c]));
const STAMP = '2026-12-11 (RD10, RD9\'s cards past cap 1 fitted under the measured skill prices, tools/rd10/prices_2026_12_11.json)';
const use = c => L.reading(ctx, c).rows.map(r => (r.L === 'start' ? 'L0 ' : 'L' + r.L + ' ') + Math.round(r.u1 * 100) + '%').join(' ');
const miss = c => { const from = ctx.G.cardBaseLevel(ctx.LB.CARD_DEFS_BASELINE[c.id] || c), over = [], under = [];
  for (let lv = Math.max(1, from); lv <= 10; lv++) { const r = L.at(ctx, c, lv, from); if (!r.ok) over.push(lv); else if (!r.band) under.push(lv); } return {over, under}; };
let n = 0;
for (const [id, d] of Object.entries(R.cards).filter(([id]) => !ONLY || ONLY.includes(id))) {
  const c = by[id]; if (!c) throw new Error('no card ' + id);
  if (L.owned(ctx, c)) throw new Error(id + ' is an owner card: a refit flag, never applied');
  const next = Object.assign(JSON.parse(JSON.stringify(c)), d.patch), m = miss(next);
  if (m.over.length) throw new Error(id + ' over a cap at Level ' + m.over.join(', '));
  if (m.under.length) throw new Error(id + ' under 60% of N at Level ' + m.under.join(', '));
  const line = `${STAMP}: ${d.why}; use ${use(c)} -> ${use(next)}.`;
  console.log(id + ': ' + line.slice(STAMP.length + 2));
  if (!DRY) { Object.assign(c, d.patch); c.creatorNote = ((c.creatorNote || '') + ' ' + line).trim(); n++; }
}
const asciiJson = o => JSON.stringify(o, null, 2).replace(/[\u0080-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n'; // as tools/rd9/apply_2026_12_11.js
if (!DRY) { fs.writeFileSync(F, asciiJson(cards)); console.log(n + ' cards written'); }
