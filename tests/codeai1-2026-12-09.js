#!/usr/bin/env node
// 2026-12-09 (package CODEAI1): tools/codehealth/deps.js (the script-order scanner) on small fixtures, and its page list against assemble_arena.py.
// Runs no scanner (ESLint, jscpd, Semgrep, the load check stay in tools/codehealth/run.sh).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), rd = f=> (fs.readFileSync.real || fs.readFileSync).call(fs, path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };
for(const f of ['run.sh', 'deps.js', 'chunks.js', 'summary.js', 'eslint.config.mjs', 'package.json']) ok(fs.existsSync(path.join(ROOT, 'tools/codehealth', f)), 'tools/codehealth/' + f + ' exists');
ok(/^## 2026-12-09 Package CODEAI1 /m.test(rd('docs/CHANGELOG.md')) && /codeai1-2026-12-09/.test(rd('tests/run-all.sh')), 'CHANGELOG entry and run-all.sh line');
const D = require('../tools/codehealth/deps.js');
const src = {
  'a.js': 'var early = laterVar + 1;\nif(typeof guardedVar !== "undefined") guardedVar();\n(function(){ hoistedFn(); })();\nfunction lateCall(){ return appName(); }\nlet dupLet = 1;\nfunction twice(){}\n[1].forEach(function(){ libThing.go(); });\nvar root = document.body; function paint(){ root.className = "x"; }\n',
  'b.js': 'var laterVar = 2; function hoistedFn(){}\nfunction twice(){}\n(function(root){ root.UmdExport = 1; })(this);\nconst W = window; W.AliasExport = 1;\n',
  'c.js': 'var guardedVar = function(){}; window.appName = function(){ return 1; };\nlet dupLet = 2;\nusesB(UmdExport, AliasExport);\n',
};
const r = D.analyze({page: [{block: 'one', files: ['a.js', 'b.js']}, {block: 'lib', files: [], provides: ['libThing']}, {block: 'two', files: ['c.js']}], read: f=> src[f]});
const lo = Object.fromEntries(r.load_order.map(x=> [x.name, x.verdict]));
ok(lo.laterVar === 'undefined at load', 'a var of a later file in the same <script> reads undefined at load: ' + lo.laterVar);
ok(lo.guardedVar === 'guarded (typeof or try)', 'a typeof guard is reported as guarded: ' + lo.guardedVar);
ok(!('hoistedFn' in lo), 'a function declaration of a later file in the same <script> is hoisted (not reported)');
ok(!('appName' in lo), 'a call inside a function body runs later, not at load (not reported)');
ok(lo.libThing === 'ReferenceError at load', 'a sync forEach callback runs at load; a library loaded later is a ReferenceError: ' + lo.libThing);
const dup = Object.fromEntries(r.duplicate_globals.map(x=> [x.name, x.verdict]));
ok(/^SyntaxError/.test(dup.dupLet || ''), 'let declared in two scripts is a SyntaxError');
ok(/^later wins: b\.js:2/.test(dup.twice || ''), 'a function declared twice: the later wins (' + dup.twice + ')');
ok(r.globals.includes('UmdExport') && r.globals.includes('AliasExport') && r.globals.includes('appName'), 'root.X at load, W.X through `const W = window` and window.X count as globals');
ok(!r.globals.includes('className'), '`root.className =` inside a function (a DOM element) is not a global');
ok(r.edges.some(e=> e.from === 'c.js' && e.to === 'b.js' && e.sample.includes('UmdExport')), 'cross-file edge c.js -> b.js');
ok(r.cycles.length === 0, 'no cycle in the fixture');
// the real page: every PAGE file exists and every script the assembler opens is in PAGE
ok(D.PAGE.flatMap(b=> b.files).every(f=> fs.existsSync(path.join(ROOT, f))), 'every PAGE file exists');
const drift = D.drift(D.PAGE);
ok(drift.length === 0, 'PAGE lists every script assemble_arena.py opens: ' + drift.join('; '));
// chunks.js: parts cut at top-level statements rejoin to the file, and a finding in a part maps back to the real line
{ const C = require('../tools/codehealth/chunks.js'), os = require('os'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'codeai1-'));
  const parts = C.split('bramblewood-guild.js', tmp, 600), whole = rd('bramblewood-guild.js');
  ok(parts.length > 1 && parts.map(p=> fs.readFileSync(p.part, 'utf8')).join('') === whole, `${parts.length} parts rejoin to bramblewood-guild.js`);
  const last = parts[parts.length - 1], first = fs.readFileSync(last.part, 'utf8').split('\n')[0];
  fs.writeFileSync(path.join(tmp, 'sg.json'), JSON.stringify({results: [{path: last.part, start: {line: 1}, end: {line: 1}}], errors: []}));
  C.remap(path.join(tmp, 'sg.json'), tmp); const m = JSON.parse(fs.readFileSync(path.join(tmp, 'sg.json'), 'utf8')).results[0];
  ok(m.path === 'bramblewood-guild.js' && whole.split('\n')[m.start.line - 1] === first, `remap: part line 1 -> bramblewood-guild.js:${m.start.line}`);
  fs.rmSync(tmp, {recursive: true, force: true}); }
console.log(fail ? `codeai1: ${fail} of ${n} checks failed` : `codeai1: ${n} checks passed`); process.exit(fail ? 1 : 0);
