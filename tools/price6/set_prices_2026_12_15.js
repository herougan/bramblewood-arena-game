#!/usr/bin/env node
// 2026-12-15 (package PRICE6): writes hand-applied measured prices into canonical/skill-costs.json (one skill a line, the line format kept):
//   node tools/price6/set_prices_2026_12_15.js <changes.json>   changes: {id: {field: value, ...}} merged into the entry; null deletes a field.
// For entries the pipeline's price step cannot set (logic prices: Shock Bolt's arc; the ARROW1 keys arrow={type, form} it does not map to iceBolt).
'use strict';
const fs = require('fs'), path = require('path'), A = require('../skill2_apply_2026_10_31.js');
const TABLE = path.join(__dirname, '..', '..', 'canonical', 'skill-costs.json'), text = fs.readFileSync(TABLE, 'utf8'), t = JSON.parse(text);
const want = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), out = {};
Object.keys(want).forEach(id => { const e = t.skills.find(x => x.id === id); if (!e) throw new Error('no skill ' + id);
  const n = Object.assign({}, e); Object.keys(want[id]).forEach(k => { if (want[id][k] === null) delete n[k]; else n[k] = want[id][k]; }); out[id] = n;
  console.log(id, JSON.stringify(Object.fromEntries(Object.keys(want[id]).filter(k => typeof want[id][k] !== 'string' || want[id][k].length < 40).map(k => [k, [e[k], n[k]]])))); });
fs.writeFileSync(TABLE, A.writeSkills(text, out));
