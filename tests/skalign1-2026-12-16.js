#!/usr/bin/env node
// 2026-12-16 (package SKALIGN1; playwright through tools/skalign/*.js, so run.js takes the browser lock): Maps 0-20 have no sheet skill without a carrier and no skill carried before its premier map (tools/skalign/check.js, the panel's own functions).
'use strict';
const { execFileSync } = require('child_process'), path = require('path');
const res = JSON.parse(execFileSync('node', [path.join(__dirname, '..', 'tools', 'skalign', 'check.js'), '40', '--json'], { encoding: 'utf8', maxBuffer: 1 << 26 }));
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('  x', m); } };
ok(res.length === 41, 'Maps 0-40 read (' + res.length + ')');
// 2026-12-31 (FOLD11): the owner's own cards and picks for Maps 0-2 may carry a skill before its premier map (Flying on the Honey Bee and the Bee Drone, Nursing on the Song Thrush, Delivery on
// the Sanderling); the skill's own lesson stays where the sheet has it (Flying on Map 5). A card that is not his still fails.
const HIS = new Set(require('./lib/known-out-of-band.js').FOLD11.concat('bee-drone', 'beachcomber-sanderling', 'forager-ant'));
res.forEach(r => { if (r.n <= 2) r.before = r.before.filter(b => { const his = /\[(.*)\]$/.exec(b)[1].split(',').every(id => HIS.has(id)); if (his) console.log('  the owner\'s pick: Map ' + r.n + ' ' + b); return !his; }); });
// 2027-01-01 (decision ZONES3-3): Undermine premieres on Map 20; the Antlion carries it on Map 19 (one copy, 18-3), whose row is full (four premieres). Named, so any other card fails.
const LIGHT = { 19: 'zoneFragile@20 [antlion-pit]' };
res.forEach(r => { const l = LIGHT[r.n]; if (!l) return; ok(r.before.includes(l), `Map ${r.n}: the named light ${l} is still there (else delete its entry)`); r.before = r.before.filter(b => b !== l); console.log('  known exception, not a pass: Map ' + r.n + ' ' + l); });
res.forEach(r => { ok(!r.miss.length, `Map ${r.n} ${r.id}: sheet skills with no carrier: ${r.miss}`); ok(!r.before.length, `Map ${r.n} ${r.id}: carried before premier: ${r.before}`); });
// the panel lists the premier sheet only: Map 20 has no Suggest New / Suggested tile and its legend names only the categories shown
{ const out = execFileSync('node', [path.join(__dirname, '..', 'tools', 'skalign', 'shot_2026_12_16.js')], { encoding: 'utf8' });
  ok(/SugNew tiles 0 /.test(out), 'Map 20 panel: no Suggest New tile'); ok(!/suggest New|Suggested/.test(out), 'legend: no suggest entries'); ok(/to add/.test(out) && /to remove/.test(out), 'legend: add / remove'); }
res.forEach(r => r.waiting.forEach(w => console.log('  known exception, not a pass: Map ' + r.n + ' ' + w)));
console.log(fail ? 'skalign1: ' + fail + ' failed' : 'skalign1: passed (41 maps)'); process.exit(fail ? 1 : 0);
