#!/usr/bin/env node
// 2026-12-04 (package PRICE3): the price tool's dry plan from today's measures only. tools/pipeline/price.js lays every global measure on file
// over the SKILL2 ones, most of them taken on older games (PRICE2's warning), so this feeds tools/skill2_apply_2026_10_31.js prices --dry only the
// global, bramble-15 measures of this game (the fingerprint) for the skills named, plus the SKILL2 placebo it asks for. Writes nothing else.
//   node tools/price3/plan_2026_12_04.js --ids a,b,c [--skip <regex on the plan key>] [--out docs/balance/price3/price-plan.json]
// --skip: a measure of the same effect key that another table entry prices (Rend {when: play} is rendPlay, not Rend's N curve)
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), args = process.argv.slice(2), opt = k => args.includes(k) ? args[args.indexOf(k) + 1] : null;
const skip = opt('--skip') ? new RegExp(opt('--skip')) : null, ids = new Set(String(opt('--ids') || '').split(',').filter(Boolean)), out = opt('--out') || path.join(ROOT, 'docs/balance/price3/price-plan.json');
const fp = require(path.join(ROOT, 'tools/bench/lib.js')).fingerprint(), J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const mine = J('docs/balance/pipeline/measures.json').results, R = { placebo: J('docs/balance/skill2-measures-2026-10-31.json').results.placebo };
Object.entries(mine).forEach(([k, r]) => { if (k.startsWith('global|') && r.fingerprint === fp && r.bramble === 15 && ids.has(r.id) && !(skip && skip.test(r.key))) R[r.key] = r; });
const merged = path.join(path.dirname(out), 'measures-' + fp + '.json');
fs.writeFileSync(merged, JSON.stringify({ _about: 'PRICE3 (2026-12-04): global measures, brambles 15, game ' + fp + ' (tools/price3/plan_2026_12_04.js)', results: R }, null, 1) + '\n');
process.stdout.write(execFileSync('node', [path.join(ROOT, 'tools/skill2_apply_2026_10_31.js'), 'prices', '--dry'], { env: Object.assign({}, process.env, { SKILL2_MEAS: merged, SKILL2_PRICES_OUT: out }), encoding: 'utf8' }));
console.log(`${Object.keys(R).length - 1} measures (game ${fp}) -> ${path.relative(ROOT, merged)}; plan -> ${path.relative(ROOT, out)}`);
