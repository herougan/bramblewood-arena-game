#!/usr/bin/env node
// 2026-12-15 (package PRICE6): writes the `set` rows of a tools/price6/plan_2026_12_15.js plan into canonical/skill-costs.json: a skill's
// value / scale / pow (the line format kept, tools/skill2_apply_2026_10_31.js writeSkills), a trigger pair's or a shorthand's mult (their one
// line each, as tools/pipeline/price.js writes them). Each changed entry keeps what it was (price6Was) and the readings (price6).
//   node tools/price6/apply_plan_2026_12_15.js <plan.json> [--skip id,id]
'use strict';
const fs = require('fs'), path = require('path'), A = require('../skill2_apply_2026_10_31.js');
const TABLE = path.join(__dirname, '..', '..', 'canonical', 'skill-costs.json'), i = process.argv.indexOf('--skip'), skip = i > 0 ? process.argv[i + 1].split(',') : [];
const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).filter(r => r.verdict === 'set' && !skip.includes(r.id));
let text = fs.readFileSync(TABLE, 'utf8'); const t = JSON.parse(text), SK = {}; t.skills.forEach(e => { SK[e.id] = e; });
const NOTE = r => `2026-12-15 (package PRICE6, the stale-measure pass: pipeline, global context, bramble 15, docs/balance/pipeline/measures.json): ${r.pts.join('; ')}`;
const skills = {};
plan.filter(r => r.set.skill).forEach(r => { const e0 = SK[r.id], e = Object.assign({}, e0), n = r.set.new;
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
