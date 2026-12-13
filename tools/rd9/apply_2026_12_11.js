#!/usr/bin/env node
// 2026-12-11 (package RD9, the redesign's out-of-band cards back toward their card power band by numbers only; owner 2026-12-06 11:30:
// "all my redesigns are gameplay-first, you may rebalance based on your card testing. Skill budget is only a guide, not a real gate."):
// applies tools/rd9/retunes_2026_12_11.json to canonical/cards.json (stats, Cost, level steps) with a dated history line per card (power
// before -> after, use of N at Levels 1 / 3 / 10 before -> after). As tools/rd5/apply_2026_12_10.js, plus: a change that leaves a card under
// 60% of N at any level is refused too; a cap break is refused unless the entry carries `over` (testing supports it), and those cards join
// the pipeline's owner-card list (tools/pipeline/config.json refit.ownerCards, FOLD9b's way) so no refit takes them back.
//   node tools/rd9/apply_2026_12_11.js [--dry] [--only a,b]
'use strict';
const fs = require('fs'), path = require('path');
const L = require(path.join(__dirname, '..', 'budget3', 'lib_2026_12_03.js'));
const DRY = process.argv.includes('--dry');
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null;
const R = L.J('tools/rd9/retunes_2026_12_11.json'), F = path.join(L.ROOT, 'canonical', 'cards.json'), CFG = path.join(L.ROOT, 'tools', 'pipeline', 'config.json');
const ctx = L.load(), cards = JSON.parse(fs.readFileSync(F, 'utf8')), by = Object.fromEntries(cards.map(c => [c.id, c]));
const STAMP = '2026-12-11 (RD9, card power 100 games against the rarity band; owner 12-06 11:30: "Skill budget is only a guide, not a real gate")';
const use = c => L.reading(ctx, c).rows.map(r => (r.L === 'start' ? 'L0 ' : 'L' + r.L + ' ') + Math.round(r.u1 * 100) + '%').join(' ');
const miss = c => { const from = ctx.G.cardBaseLevel(ctx.LB.CARD_DEFS_BASELINE[c.id] || c), over = [], under = [];
  for (let lv = Math.max(1, from); lv <= 10; lv++) { const r = L.at(ctx, c, lv, from); if (!r.ok) over.push(lv); else if (!r.band) under.push(lv); } return {over, under}; };
const overIds = [];
let n = 0;
for (const [id, d] of Object.entries(R.cards).filter(([id]) => !ONLY || ONLY.includes(id))) {
  const c = by[id]; if (!c) throw new Error('no card ' + id);
  if (L.owned(ctx, c) && !d.owner) throw new Error(id + ' is an owner card: set "owner" with the reason');
  const next = Object.assign(JSON.parse(JSON.stringify(c)), d.patch), m = miss(next);
  if (m.under.length) throw new Error(id + ' under 60% of N at Level ' + m.under.join(', '));
  if (m.over.length && !d.over) throw new Error(id + ' over a cap at Level ' + m.over.join(', ') + ' (set "over" with the reason)');
  if (m.over.length) overIds.push(id);
  const st = x => x.attack + '/' + x.health + (x.cost ? ' Cost ' + x.cost : ''), line = `${STAMP}: ${d.why}; use ${use(c)} -> ${use(next)}${d.over ? '; ' + d.over + ', on the owner-card list' : ''}.`;
  console.log(id + ': ' + line.slice(STAMP.length + 2));
  if (!DRY) { Object.assign(c, d.patch); c.creatorNote = ((c.creatorNote || '') + ' ' + line).trim(); n++; }
}
const asciiJson = o => JSON.stringify(o, null, 2).replace(/[\u0080-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n'; // Python's json.dumps(indent 2, ASCII), as tools/budget3/apply_2026_12_03.js
if (!DRY) { fs.writeFileSync(F, asciiJson(cards)); console.log(n + ' cards written'); }
// the over-cap cards on the owner-card list (config.json keeps its one-line arrays, so the list is edited in place)
const cfgText = fs.readFileSync(CFG, 'utf8'), cfg = JSON.parse(cfgText), add = overIds.filter(id => !cfg.refit.ownerCards.includes(id));
console.log('owner-card list: + ' + (add.join(', ') || 'none'));
if (!DRY && add.length) {
  const out = cfgText.replace(/("ownerCards": \[[^\]]*)\]/, (_, a) => a + add.map(id => ', "' + id + '"').join('') + ']')
    .replace(/("ownerWhy": "[^"]*)"/, (_, a) => a + ' 2026-12-11 (RD9, the same rule): cards card tests put under their band, raised past cap 1 because testing supports it: ' + add.join(', ') + ' (tools/rd9/retunes_2026_12_11.json)"');
  JSON.parse(out); fs.writeFileSync(CFG, out);
}
