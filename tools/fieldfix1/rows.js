#!/usr/bin/env node
// 2026-12-19 (package FIELDFIX1): a road measure's rows for some maps, beside their FIELD3 fields (docs/design/field3-2026-12-01.json).
// Usage: node tools/fieldfix1/rows.js <tag>[,<tag2>...] [mapId,...]   (tags: docs/balance/skirmish-pass-<tag>.jsonl; with two or more tags the
// win columns sit side by side, the first tag's target and band)
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..', '..');
const tags = (process.argv[2] || '').split(',').filter(Boolean), only = (process.argv[3] || '').split(',').filter(Boolean);
const load = t=>{ const f = path.join(ROOT, 'docs/balance', `skirmish-pass-${t}.jsonl`); const txt = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : zlib.gunzipSync(fs.readFileSync(f + '.gz')).toString();
  const m = {}; txt.split('\n').filter(Boolean).forEach(l=>{ const r = JSON.parse(l); m[r.map + ' ' + r.key] = r; }); return m; };
const runs = tags.map(load), F3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/design/field3-2026-12-01.json'), 'utf8'));
const fieldsOf = {}; Object.values(F3).forEach(e=>{ if(!e || !e.mapId) return; Object.entries(e.fights || {}).forEach(([k, v])=> fieldsOf[e.mapId + ' ' + k] = v.join('+')); if(e.boss && e.boss.node) fieldsOf[e.mapId + ' ' + e.boss.node] = e.boss.picks.join('+') + '*'; });
const keys = Object.keys(runs[0]).filter(k=> !only.length || only.includes(k.split(' ')[0]));
const band = r=> r.lo != null ? (r.win >= r.lo && r.win <= r.hi ? 'in' : Math.abs(r.win - r.target) <= 10 ? '10' : Math.abs(r.win - r.target) <= 20 ? '20' : 'OUT') : '-';
keys.forEach(k=>{ const r0 = runs[0][k]; console.log([k.padEnd(12), (r0.code || '').padEnd(7), (fieldsOf[k] || '').padEnd(36), runs.map(m=> m[k] ? String(m[k].win).padStart(5) : '    -').join(' '), ' t ' + r0.target, '(' + r0.lo + '-' + r0.hi + ')', runs.map(m=> m[k] ? band(m[k]) : '-').join('/')].join(' ')); });
