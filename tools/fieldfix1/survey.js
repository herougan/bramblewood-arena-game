#!/usr/bin/env node
// 2026-12-19 (package FIELDFIX1, TESTDEBT4-B11): the road fields against the owner's two rules, read through the game's fightRules as
// tests/biome3 and tests/field4 read them: each Maps 0-40 map's (and side map's) fields, the ones no other map plays, and every field
// that names a skill before its premiere (fight and pool). Usage: node tools/fieldfix1/survey.js [--json]
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const B = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = B.G, MAPS = G.CONQUEST_MAPS;
const J = f=> JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const F3 = J('docs/design/field3-2026-12-01.json'), FL = F3._fields;
// tests/biome3's reading of a fight's fields (a renamed field counts as itself)
const asKey = f=> Object.keys(FL[f].rules).find(k=> k.endsWith('As'));
const nonAlias = {}; Object.entries(FL).forEach(([id, f])=>{ if(asKey(id)) return; Object.keys(f.rules).forEach(k=> (nonAlias[k] = nonAlias[k] || new Set()).add(id)); });
const loose = k=> nonAlias[k] && nonAlias[k].size === 1;
const hit = (r, k, v)=> r[k] === v || (loose(k) && v !== false && r[k] != null && r[k] !== false && !(typeof v === 'string' && /As$/.test(k)));
function fieldsOf(r){
  const m = Object.keys(FL).filter(f=> Object.entries(FL[f].rules).every(([k, v])=> hit(r, k, v)));
  const out = m.filter(b=> !m.some(a=> a !== b && Object.keys(FL[b].rules).every(k=> k in FL[a].rules) && Object.keys(FL[a].rules).length > Object.keys(FL[b].rules).length));
  if(Number(r.eruption) > 0 && !r.volcano && r.lavaTideChance == null && r.petrifyChance == null && r.eruptionChance == null) out.push('scorchedGround');
  return out; }
const fights = m=> (m.nodes || []).filter(nd=> !/tutorial|raidboss/.test(nd.kind || '') && !nd.virtual);
const SIDE = ['mg', 'ms', 'mm', 'mz', 'mif', 'mn', 'mjd', 'mlb', 'mx'];
const sets = {}, label = {}, perFight = {};
for(let i = 0; i <= 40; i++){ const e = F3[String(i)], mid = e.mapId, s = new Set(); label[mid] = `${i} ${mid} ${e.name}`;
  if(e.pending) e.pool.forEach(f=> s.add(f));
  else { const m = MAPS.find(x=> x.id === mid); fights(m).forEach(nd=>{ const f = fieldsOf(G.fightRules(mid, nd)); perFight[mid + ' ' + nd.key] = f; f.forEach(x=> s.add(x)); }); }
  sets[mid] = s; }
fights(MAPS.find(m=> m.id === 'mtut')).forEach(nd=> fieldsOf(G.fightRules('mtut', nd)).forEach(f=> sets.m1.add(f)));
SIDE.forEach(mid=>{ const m = MAPS.find(x=> x.id === mid), s = new Set(); label[mid] = `side ${mid} ${m.name}`;
  fights(m).forEach(nd=>{ const f = fieldsOf(G.fightRules(mid, nd)); perFight[mid + ' ' + nd.key] = f; f.forEach(x=> s.add(x)); }); sets[mid] = s; });
const users = {}; Object.entries(sets).forEach(([mid, s])=> s.forEach(f=> (users[f] = users[f] || []).push(mid)));
const own = mid=> [...sets[mid]].filter(f=> users[f].length === 1);
// tests/field4's premieres and references
const P = JSON.parse(cp.spawnSync('python3', [path.join(ROOT, 'tools', 'skdist2_premieres.py')], {cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26}).stdout);
const at = k=> P.families[k] != null ? P.families[k] : P.kinds[k] != null ? P.kinds[k] : P.forms[k] != null ? P.forms[k] : Infinity;
const REFS = J('docs/design/skdist2-2026-12-03.json').field4.refs;
const early = (f, no)=> (REFS[f] || []).filter(k=> at(k) > no).map(k=> `${k}@${isFinite(at(k)) ? at(k) : '-'}`);
const noOf = mid=> { const n = G.mapUnlockNumberOf ? G.mapUnlockNumberOf(mid) : G.mapNumberOf(mid); return n; };
const rows = Object.keys(sets).map(mid=>{ const no = noOf(mid); return {mid, label: label[mid], no, fields: [...sets[mid]].map(f=> ({f, users: users[f], early: early(f, no)})), own: own(mid)}; });
if(process.argv.includes('--json')){ console.log(JSON.stringify({rows, users, perFight}, null, 1)); process.exit(0); }
let noOwn = 0, earlyN = 0;
rows.forEach(r=>{ if(!r.own.length) noOwn++; const bad = r.fields.filter(x=> x.early.length); earlyN += bad.length;
  console.log(`${r.own.length ? ' ' : '!'} ${r.label} (no ${r.no}): ` + r.fields.map(x=> x.f + (x.users.length > 1 ? `[${x.users.length}]` : '*') + (x.early.length ? `{EARLY ${x.early}}` : '')).join(' ')); });
const shared = Object.keys(users).filter(f=> FL[f] && asKey(f) && users[f].length > 1);
console.log(`maps without an own field: ${noOwn}; renamed fields shared: ${shared.map(f=> f + ' ' + users[f]).join('; ')}; early fields: ${earlyN}; tunnelWind on ${JSON.stringify(users.tunnelWind || [])}`);
