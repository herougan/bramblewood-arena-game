#!/usr/bin/env node
// 2026-12-15 (package PERFSCAN1): the slowdown scanner runs on one screen (the Codex at 1366 px) and the report builder reads a shard. Needs Playwright + the built index.html.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
for(const f of ['tools/perf/scan.js', 'tools/perf/scan_report.js', 'tools/perf/scan-fixes.json']) ok(fs.existsSync(path.join(ROOT, f)), f + ' exists');
const parts = path.join(ROOT, 'docs/perf/.scan-parts'), keep = fs.existsSync(path.join(parts, 'screens-1366.json')) ? fs.readFileSync(path.join(parts, 'screens-1366.json')) : null;
const r = cp.spawnSync('node', ['tools/perf/scan.js', '--shard', 'screens-1366', '--only', 'codex cards'], {cwd: ROOT, encoding: 'utf8', timeout: 240000});
ok(r.status === 0 && /shard screens-1366 done/.test(r.stdout), 'scan.js runs one screen: ' + (r.stderr || '').slice(0, 200));
try{ const j = JSON.parse(fs.readFileSync(path.join(parts, 'screens-1366.json'), 'utf8')), row = j.rows.find(x=> x.name === 'codex cards');
  ok(row && row.landed && row.cpu_ms > 0 && row.dom_nodes > 100 && 'tbt_ms' in row && 'frame_p95' in row && row.profile && row.profile.self.length, 'the Codex window has CPU, TBT, frames, nodes and a profile'); }catch(e){ ok(false, 'shard file: ' + e.message); }
if(keep) fs.writeFileSync(path.join(parts, 'screens-1366.json'), keep);
console.log(fail ? `perfscan1: ${fail} of ${n} checks failed` : `perfscan1: ${n} checks passed`); process.exit(fail ? 1 : 0);
