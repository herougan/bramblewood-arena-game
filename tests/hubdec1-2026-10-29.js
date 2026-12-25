#!/usr/bin/env node
// 2026-10-29 (package HUBDEC1, owner: decisions split into game / architecture / finance): docs/decisions.json items each carry a valid
// `group`, ids stay unique, the hub's Decisions tab has the three sub-tabs (group-aware counts, remembered in localStorage, a missing
// group counts as game), and the decisions writers in tools/ set `group` on the items they add.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let fail = 0, checks = 0; const ok = (c, m)=>{ checks++; if(!c){ fail++; console.log('  ✗', m); } };
const GROUPS = ['game', 'architecture', 'finance'];
const raw = fs.readFileSync(path.join(ROOT, 'docs', 'decisions.json'), 'utf8');
const d = JSON.parse(raw);
const ids = new Set();
for(const it of d.items){
  ok(GROUPS.includes(it.group), `${it.id}: group "${it.group}" is not one of ${GROUPS.join(' / ')}`);
  ok(!ids.has(it.id), `${it.id}: duplicate id`); ids.add(it.id);
  // 2026-12-25 (RELEASE1225 hub): CRITC1-1's {key,label} options crashed build_hub.py, which joins options and default into decisions.md as text
  ok(it.options == null || (Array.isArray(it.options) && it.options.every(o=> typeof o === 'string')), `${it.id}: options must be a list of strings`);
  ok(it.default == null || typeof it.default === 'string', `${it.id}: default must be a string`);
}
for(const g of GROUPS) ok(d.items.some(i=> i.group === g), `no item in group ${g}`);
ok(raw.split('\n').filter(l=> l.trim().startsWith('{"id"')).length === d.items.length, 'decisions.json: one item per line');
const hub = fs.readFileSync(path.join(ROOT, 'tools', 'hub', 'build_hub.py'), 'utf8');
// 2026-12-14 (HUBACT1, owner 22:14): the Game / Other sub-tabs went; open decisions are rows of the one Actions list (kind Decision), see tests/hubact1-2026-12-14.js
const rb = fs.readFileSync(path.join(ROOT, 'tools', 'hub', 'review_block.py'), 'utf8');
ok(/kind='Decision'/.test(rb) && /i\['status'\] != 'YET'/.test(rb), 'hub: every open decision is a Decision row of the Actions list');
const writers = fs.readdirSync(path.join(ROOT, 'tools')).filter(f=> /decisions.*\.py$/.test(f));
for(const f of writers){ const s = fs.readFileSync(path.join(ROOT, 'tools', f), 'utf8'); if(/json\.dumps\(/.test(s)) ok(/'group'/.test(s), `tools/${f}: sets group on the items it writes`); }
console.log(`hubdec1: ${checks - fail}/${checks} checks passed`);
process.exit(fail ? 1 : 0);
