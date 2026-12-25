#!/usr/bin/env node
// 2026-12-15 (package PRICE6): writes the `set` rows of a tools/price6/plan_2026_12_15.js plan into canonical/skill-costs.json: a skill's
// value / scale / pow (the line format kept, tools/skill2_apply_2026_10_31.js writeSkills), a trigger pair's or a shorthand's mult (their one
// line each, as tools/pipeline/price.js writes them). Each changed entry keeps what it was (price6Was) and the readings (price6).
//   node tools/price6/apply_plan_2026_12_15.js <plan.json> [--skip id,id] [--conf]   (--conf: only fill a missing confidence, TESTFIX1215B)
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), A = require('../skill2_apply_2026_10_31.js');
const TABLE = path.join(__dirname, '..', '..', 'canonical', 'skill-costs.json'), i = process.argv.indexOf('--skip'), skip = i > 0 ? process.argv[i + 1].split(',') : [];
const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).filter(r => r.verdict === 'set' && !skip.includes(r.id));
let text = fs.readFileSync(TABLE, 'utf8'); const t = JSON.parse(text), SK = {}; t.skills.forEach(e => { SK[e.id] = e; });
const NOTE = r => `2026-12-15 (package PRICE6, the stale-measure pass: pipeline, global context, bramble 15, docs/balance/pipeline/measures.json): ${r.pts.join('; ')}`;
// 2026-12-15 (TESTFIX1215B): a measured price carries its reading's confidence, as tools/skill_worth.js writes it (SE = the N 1 reading's
// 95% width / 3.92; skill_worth's levels); the first pass left five entries with a measuredS and no measuredConf (skill-worth test 3)
const CONF = r => { const p = r.pts.map(s => s.match(/^(\S+) (-?[\d.]+) \[(-?[\d.]+), (-?[\d.]+)\]/)).filter(Boolean), m = p.find(x => !/=/.test(x[1]) || /=1$|"v":1[,}]/.test(x[1])) || p[0];
  const S = +m[2], se = Math.round((m[4] - m[3]) / 3.92 * 100) / 100; return { measuredConf: se <= Math.max(0.6, Math.abs(S) * 0.25) ? 'high' : se <= Math.max(1.5, Math.abs(S) * 0.5) ? 'medium' : 'low', measuredSE: se }; };
const skills = {};
if (process.argv.includes('--conf')) { // fill only the confidence of set entries that have none (the first pass's gap)
  plan.filter(r => r.set.skill && SK[r.id].measuredS != null && !SK[r.id].measuredConf).forEach(r => { const e = Object.assign({}, SK[r.id], CONF(r)); delete e.measuredWhy; if (e.theoretical) e.theoretical = false; skills[r.id] = e; console.log('conf', r.id, e.measuredConf, e.measuredSE); });
  fs.writeFileSync(TABLE, A.writeSkills(text, skills)); process.exit(0); }
plan.filter(r => r.set.skill).forEach(r => { const e0 = SK[r.id], e = Object.assign({}, e0, CONF(r)), n = r.set.new; delete e.measuredWhy; if (e.theoretical) e.theoretical = false;
  if (!e0.price6Was) { e.price6Was = { value: e0.value, scale: e0.scale }; if (e0.pow != null) e.price6Was.pow = e0.pow; } // a second pass keeps the base
  e.value = n.value; e.scale = n.scale; if (n.pow != null) e.pow = n.pow; else delete e.pow; e.measuredS = n.value; e.price6 = NOTE(r) + (r.why ? '; ' + r.why : '') + (e0.price6 ? ' (first read: ' + e0.price6.replace(/^.*?\): /, '') + ')' : '');
  skills[r.id] = e; console.log('skill', r.id, JSON.stringify(e.price6Was), '->', JSON.stringify({ value: e.value, scale: e.scale, pow: e.pow })); });
if (Object.keys(skills).length) text = A.writeSkills(text, skills);
const lines = text.split('\n');
[['pairs', 'pair'], ['shorthands', 'shorthand']].forEach(([sec, key]) => { const li = lines.findIndex(l => new RegExp('^ "' + sec + '": ').test(l)); const obj = JSON.parse(lines[li].replace(/^ "[a-z]+": /, '').replace(/,$/, ''));
  plan.filter(r => r.set[key]).forEach(r => { const o = obj[r.set[key]]; if (!o) throw new Error('no ' + key + ' ' + r.set[key]); console.log(key, r.set[key], o.mult, '->', r.set.mult);
    if (!o.price6Was) o.price6Was = { mult: o.mult }; o.mult = r.set.mult; o.price6 = NOTE(r); });
  lines[li] = ' "' + sec + '": ' + JSON.stringify(obj) + (lines[li].endsWith(',') ? ',' : ''); });
text = lines.join('\n'); JSON.parse(text); fs.writeFileSync(TABLE, text);
