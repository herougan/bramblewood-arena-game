#!/usr/bin/env node
// 2026-12-14 (package ARTAUDIT1): tools/art/audit.py runs on a tiny fixture tree and finds a planted missing file (ART19_BF names a floor with no file),
// an orphan (a field picture nothing names), a duplicate (two identical field files) and a card picture shared by five cards; the vision notes merge
// into the report; the real repo's audit report exists and every row has a path, a kind and an action.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'artaudit1-')), w = (f, d)=>{ fs.mkdirSync(path.dirname(path.join(T, f)), {recursive: true}); fs.writeFileSync(path.join(T, f), d); };
const uri = 'data:image/png;base64,' + png.toString('base64');
w('arena_app.js', "const SCENE_OF_MAP = {m1:'meadow'};\nconst ART19_BF = new Set(['m1','mzz']);\nconst MAP_ART_IDS = new Set([\"m1\"]);\nconst FIELD_ART = {\n  rain:{art:'art/fields/rain.png'}, wind:{art:'art/fields/wind.png'}, fog:{art:'art/fields/fog.png'},\n};\n");
w('canonical/cards.json', JSON.stringify(['a', 'b', 'c', 'd', 'e', 'f'].map(i=> ({id: 'card-' + i, art: i === 'f' ? 'data:image/png;base64,AAAA' : i === 'e' ? 'art/cards/card-e.png' : uri}  /* SHRINK4 2026-12-18: card-e is the path form (audit reads both) */))));
['art/battlefields/m1.png', 'art/maps/m1.png', 'art/scenes/meadow-bg.png', 'art/scenes/meadow-floor.png', 'art/fields/rain.png', 'art/fields/wind.png', 'art/fields/stray-leaf.png'].forEach(f=> w(f, f.includes('stray') ? Buffer.concat([png, Buffer.from('x')]) : png));
['a', 'b', 'c', 'd', 'e', 'f'].forEach(i=> w('art/cards/card-' + i + '.png', png));
fs.mkdirSync(path.join(T, 'docs/art-audit'), {recursive: true});
fs.writeFileSync(path.join(T, 'docs/art-audit/vision-2026-12-14.json'), JSON.stringify({'art/fields/rain.png': {kind: 'field', note: 'seen: planted note', action: 'keep'}}));
const r = cp.spawnSync('python3', [path.join(ROOT, 'tools/art/audit.py'), '--root', T, '--no-qa', '--no-sheets', '--date', '2026-12-14'], {encoding: 'utf8'});
ok(r.status === 0, 'audit.py exits 0 on the fixture: ' + (r.stderr || '').slice(-300));
const rep = JSON.parse(fs.readFileSync(path.join(T, 'docs/art-audit/audit-2026-12-14.json'), 'utf8')), row = p=> rep.rows.find(x=> x.path === p), has = (p, re)=> row(p) && row(p).checks.some(c=> re.test(c));
ok(has('art/battlefields/mzz.png', /ART19_BF names it, file missing/), 'planted missing floor is found');
ok(has('art/fields/stray-leaf.png', /orphan/), 'planted orphan field is found');
ok(has('art/fields/rain.png', /duplicate: identical file to art\/fields\/wind.png/) && has('art/fields/wind.png', /duplicate/), 'planted duplicate fields are found (both ways)');
ok(has('art/fields/fog.png', /FIELD_ART names it, file missing/), 'FIELD_ART entry with no file is found');
ok(has('art/cards/card-a.png', /same picture on 5 cards/), 'a card picture shared by five cards is found');
ok(!row('art/battlefields/m1.png') && !row('art/maps/m1.png'), 'clean files are not flagged');
ok(row('art/fields/rain.png') && row('art/fields/rain.png').vision === 'seen: planted note' && row('art/fields/rain.png').action === 'keep', 'the vision note and action merge into the row');
ok(fs.existsSync(path.join(T, 'docs/art-audit/audit-2026-12-14.md')), 'the .md summary is written');
fs.rmSync(T, {recursive: true, force: true});
// the real report (committed): rows are well formed, and the hub lists the flags
const real = path.join(ROOT, 'docs/art-audit'), f = fs.readdirSync(real).filter(x=> /^audit-.*\.json$/.test(x)).sort().pop();
ok(!!f, 'a committed audit report exists');
if(f){ const d = JSON.parse(fs.readFileSync(path.join(real, f), 'utf8')); ok(d.rows.length > 0 && d.rows.every(x=> x.path && x.kind && ['redo', 'review', 'keep'].includes(x.action)), 'every row has a path, a kind and an action'); }
ok(/'audit', 'Audit flags'/.test(fs.readFileSync(path.join(ROOT, 'tools/hub/artgal_data.py'), 'utf8')), 'the hub art view has the Audit flags tab');
console.log(fail ? `artaudit1: ${fail} of ${n} checks failed` : `artaudit1: all ${n} checks passed`); process.exit(fail ? 1 : 0);
