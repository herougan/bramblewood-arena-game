#!/usr/bin/env node
// 2026-12-11 (package RD10, owner 2026-12-06 11:43: "SKILL repricing can always happen as we go ... When there's update- just update."): writes the
// skill prices RD10 measured (tools/pipeline/run.sh measure, global context, bramble 15, this game's fingerprint; docs/balance/pipeline/measures.json)
// into canonical/skill-costs.json, one entry each, the old fields kept under rd10Was. The value is the price tool's own fit over the pipeline's merged
// measures (tools/skill2_apply_2026_10_31.js prices, its rules: canon points fixed, CONDITIONAL skills never lowered, NOTHING kept), read from the
// plan the dry price step writes (docs/balance/pipeline/state/price-plan.json); only the skills named in tools/rd10/prices_2026_12_11.json move, since
// a full price step would also rewrite 100+ entries later packages priced by other measures.
//   node tools/rd10/prices_2026_12_11.js [--dry]
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), FILE = path.join(ROOT, 'canonical', 'skill-costs.json');
const A = require(path.join(ROOT, 'tools', 'skill2_apply_2026_10_31.js'));
const SET = JSON.parse(fs.readFileSync(path.join(__dirname, 'prices_2026_12_11.json'), 'utf8')).set;
const text = fs.readFileSync(FILE, 'utf8'), T = JSON.parse(text), changed = {};
for (const [id, d] of Object.entries(SET)) {
  const e0 = T.skills.find(e => e.id === id); if (!e0) throw new Error('no entry ' + id);
  const was = {}; ['scale', 'value', 'pow', 'appliedAt', 'measuredS', 'measuredConf', 'measuredSE', 'measuredHow'].forEach(k => { if (e0[k] != null) was[k] = e0[k]; });
  const e = Object.assign(JSON.parse(JSON.stringify(e0)), { value: d.value, measuredS: d.value, measuredConf: d.conf, measuredSE: d.se, rd10Was: e0.rd10Was || was /* a re-run keeps the entry as it was before RD10 */,
    appliedAt: '2026-12-11 (package RD10, owner 2026-12-06 11:43: measured skill prices apply without asking)', measuredHow: d.how });
  if (d.scale) e.scale = d.scale; if (d.pow === null) delete e.pow; else if (d.pow != null) e.pow = d.pow;
  changed[id] = e; console.log(`${id}: ${e0.value}${e0.pow != null ? '^' + e0.pow : ''} (${e0.scale}) -> ${e.value}${e.pow != null ? '^' + e.pow : ''} (${e.scale})`);
}
if (!process.argv.includes('--dry')) { fs.writeFileSync(FILE, A.writeSkills(text, changed)); console.log(Object.keys(changed).length + ' entries written'); }
