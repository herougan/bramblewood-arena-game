#!/usr/bin/env node
// 2026-12-04 (package PRICE2): what a proposed skill-costs table would do to the in-play Maps 0-50 creatures, without writing anything.
//   node tools/price2/impact_2026_12_04.js --costs <table.json> | --patch <patch.json> [--label L] [--out <file.json>] [--write-table <file.json>]
// A patch is canonical/skill-costs.json with a few numbers changed: {"budget": {"perWait": 1.5, "missMultBy": {...}}, "skills": {"stealth": 9.25}}
// (the budget section's terms and per-skill half-miss multipliers, skill values); --write-table writes the patched table (for
// tools/budget3/fit_2026_12_03.js --dry --costs).
// Two bands, both read with tools/budget3/lib (the budget tests' and fit tools' numbers): the test band (inside both caps at every level, cap 1
// above 60% of N at Levels 1 / 3 / 10, the band tools/budget3/fit_2026_12_03.js --dry re-fits), and the editor's fill band at Level 1
// (cap 1 use 85-100%, CARDPOW1 / CARDPOW3's "in band"). Each card that leaves a band is listed with its use before and after.
'use strict';
const fs = require('fs'), path = require('path'), L = require('../budget3/lib_2026_12_03.js');
const args = process.argv.slice(2), opt = k=> args.includes(k) ? args[args.indexOf(k) + 1] : null;
const file = opt('--costs') || opt('--patch'); if(!file) { console.error('usage: --costs <table.json> | --patch <patch.json> [--label L] [--out F] [--write-table F]'); process.exit(2); }
let table = JSON.parse(fs.readFileSync(file, 'utf8'));
if(opt('--patch')){ const p = table; table = L.J('canonical/skill-costs.json'); Object.assign(table.budget, p.budget || {});
  // 2026-12-04 (PRICE3): a skill's patch may be {value, pow} (a fitted N curve) as well as a plain value
  Object.entries(p.skills || {}).forEach(([id, v])=>{ const e = table.skills.find(s=> s.id === id); if(!e) throw new Error('no skill ' + id); if(v && typeof v === 'object') Object.assign(e, v); else e.value = v; }); }
if(opt('--write-table')) fs.writeFileSync(opt('--write-table'), JSON.stringify(table));
const A = L.load(), B = L.load(table), cards = L.J('canonical/cards.json');
const rowsOf = ctx=> Object.fromEntries(L.measure(ctx, cards).filter(r=> r.scope === 'm0-50').map(r=> [r.id, r]));
const ra = rowsOf(A), rb = rowsOf(B), fill = r=> (r.rows.find(x=> x.L === 1) || r.rows[0]).u1, inFill = u=> u >= 0.85 && u <= 1.0001;
const out = {testBand: {leave: [], enter: []}, fillBand: {leave: [], enter: []}, moved: 0};
Object.keys(ra).forEach(id=>{ const a = ra[id], b = rb[id]; if(!b) return; const fa = fill(a), fb = fill(b), o = L.owned(A, cards.find(c=> c.id === id));
  if(Math.abs(fa - fb) > 0.0005) out.moved++;
  const row = {id, map: a.map, owner: o, fillBefore: Math.round(fa * 1000) / 10, fillAfter: Math.round(fb * 1000) / 10, statusBefore: a.status, statusAfter: b.status, over: b.over, under: b.under};
  if(a.status === 'band' && b.status !== 'band') out.testBand.leave.push(row); else if(a.status !== 'band' && b.status === 'band') out.testBand.enter.push(row);
  if(inFill(fa) && !inFill(fb)) out.fillBand.leave.push(row); else if(!inFill(fa) && inFill(fb)) out.fillBand.enter.push(row); });
const cnt = xs=> ({n: xs.length, over: xs.filter(x=> x.statusAfter === 'over' || x.fillAfter > 100).length, owner: xs.filter(x=> x.owner).length});
const sum = {label: opt('--label') || path.basename(file), costs: file, cards: Object.keys(ra).length, moved: out.moved,
  testBand: {leave: cnt(out.testBand.leave), enter: out.testBand.enter.length, outAfter: Object.values(rb).filter(r=> r.status !== 'band').length, outBefore: Object.values(ra).filter(r=> r.status !== 'band').length},
  fillBand: {leave: cnt(out.fillBand.leave), enter: out.fillBand.enter.length, outAfter: Object.values(rb).filter(r=> !inFill(fill(r))).length, outBefore: Object.values(ra).filter(r=> !inFill(fill(r))).length,
    overAfter: Object.values(rb).filter(r=> fill(r) > 1.0001).length, under85After: Object.values(rb).filter(r=> fill(r) < 0.85).length}};
console.log(JSON.stringify(sum));
const show = (k, xs)=> xs.slice(0, 12).forEach(x=> console.log(`  ${k} ${x.id} (map ${x.map}${x.owner ? ', owner' : ''}): fill ${x.fillBefore}% -> ${x.fillAfter}%, ${x.statusBefore} -> ${x.statusAfter}${x.over.length ? ' over at L' + x.over.join('/') : ''}${x.under.length ? ' under at L' + x.under.join('/') : ''}`));
show('test-band leave', out.testBand.leave); show('fill-band leave', out.fillBand.leave);
if(opt('--out')) fs.writeFileSync(opt('--out'), JSON.stringify(Object.assign({_about: 'PRICE2 (2026-12-04): tools/price2/impact_2026_12_04.js ' + args.join(' ')}, sum, {lists: out}), null, 1) + '\n');
