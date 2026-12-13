#!/usr/bin/env node
// 2026-12-10 (package RD5, the balance pass after the 12-10 redesign; owner 12-10 00:23 "redesign, rebalance, reassign ALL the cards"):
// applies the card-power retunes of tools/rd5/retunes_2026_12_10.json to canonical/cards.json (stats, and level steps where a cap needs it)
// with a dated history line per card (power before, use of N at Levels 1 / 3 / 10 before -> after). Refuses a change that breaks a cap
// at any level (tools/budget3/lib_2026_12_03.js, bramblewood-budget.js through tools/skill_costs.js) or touches an owner card without `owner`.
//   node tools/rd5/apply_2026_12_10.js [--dry] [--round 2] [--only a,b]   (round 2: the cards re-measured after round 1 and moved again, R.round2)
'use strict';
const fs = require('fs'), path = require('path');
const L = require(path.join(__dirname, '..', 'budget3', 'lib_2026_12_03.js'));
const DRY = process.argv.includes('--dry'), ROUND = process.argv.includes('--round') ? +process.argv[process.argv.indexOf('--round') + 1] : 1;
const R = L.J('tools/rd5/retunes_2026_12_10.json'), F = path.join(L.ROOT, 'canonical', 'cards.json');
const ctx = L.load(), cards = JSON.parse(fs.readFileSync(F, 'utf8')), by = Object.fromEntries(cards.map(c => [c.id, c]));
const STAMP = '2026-12-10 (RD5' + (process.argv.includes('--round') && process.argv[process.argv.indexOf('--round') + 1] === '2' ? ' round 2' : '') + ', card power v3 400 games against the rarity band; owner 12-10 00:23: "redesign, rebalance, reassign ALL the cards")';
const use = c => L.reading(ctx, c).rows.map(r => (r.L === 'start' ? 'L0 ' : 'L' + r.L + ' ') + Math.round(r.u1 * 100) + '%').join(' ');
const fit = c => { const from = ctx.G.cardBaseLevel(ctx.LB.CARD_DEFS_BASELINE[c.id] || c), bad = [];
  for (let lv = from; lv <= 10; lv++) if (!(lv === 0 ? L.at(ctx, c, 'start', from) : L.at(ctx, c, lv, from)).ok) bad.push(lv); return bad; };
let n = 0;
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null;
for (const [id, d] of Object.entries(ROUND === 2 ? R.round2 : R.cards).filter(([id]) => !ONLY || ONLY.includes(id))) {
  const c = by[id]; if (!c) throw new Error('no card ' + id);
  if (L.owned(ctx, c) && !d.owner) throw new Error(id + ' is an owner card: set "owner" with the reason');
  const next = Object.assign(JSON.parse(JSON.stringify(c)), d.patch), bad = fit(next);
  if (bad.length) throw new Error(id + ' over a cap at Level ' + bad.join(', '));
  const st = x => x.attack + '/' + x.health, line = `${STAMP}: ${d.why}; ${st(c)} -> ${st(next)}; use ${use(c)} -> ${use(next)}.`;
  console.log(id + ': ' + line.slice(STAMP.length + 2));
  if (!DRY) { Object.assign(c, d.patch); c.creatorNote = ((c.creatorNote || '') + ' ' + line).trim(); n++; }
}
const asciiJson = o => JSON.stringify(o, null, 2).replace(/[\u0080-\uffff]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n'; // Python's json.dumps(indent 2, ASCII), as tools/budget3/apply_2026_12_03.js
if (!DRY) { fs.writeFileSync(F, asciiJson(cards)); console.log(n + ' cards written'); }
