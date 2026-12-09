#!/usr/bin/env node
'use strict';
// 2026-12-09 (package CODEAI1): counts per tool from the JSON tools/codehealth/run.sh wrote; prints a markdown table and writes summary.json beside it.
const fs = require('fs'), path = require('path');
const out = process.argv[2] || '/tmp/codehealth', rd = f=>{ try{ return JSON.parse(fs.readFileSync(path.join(out, f), 'utf8')); }catch(e){ return null; } };
const isPage = f=> !/^(tools|tests)\//.test(f) || f === 'tools/skill_costs.js';
const rows = [], S = {};

const deps = rd('deps.json');
if(deps){ const bad = deps.load_order.filter(x=> !/^guarded/.test(x.verdict));
  S.deps = {files: deps.files.length, edges: deps.edges.length, cycles: deps.cycles.length, load_order_risks: bad.length, duplicate_globals: deps.duplicate_globals.length, browser_clashes: (deps.browser_clashes || []).length, drift: deps.drift.length};
  rows.push(['deps.js (script order)', `${S.deps.files} scripts, ${S.deps.edges} cross-file edges, ${S.deps.cycles} cycle (${deps.cycles.map(c=> c.length).join(', ')} files); ${bad.length} load-order risks; ${S.deps.duplicate_globals} duplicate globals; ${S.deps.browser_clashes} browser-name clashes`]); }

const un = rd('unused.json');
if(un){ S.unused = {unreferenced: un.unreferenced.length, bytes: un.unreferenced.reduce((s, d)=> s + d.bytes, 0), test_only: un.test_only.length};
  rows.push(['unused functions (AUDIT1 static pass)', `${S.unused.unreferenced} never referenced (${Math.round(S.unused.bytes / 1024)} KB), ${S.unused.test_only} referenced only by tests`]); }

const es = rd('eslint.json');
if(es){ const by = {}; let fatal = 0;
  for(const f of es){ const file = path.relative(path.resolve(__dirname, '../..'), f.filePath), g = isPage(file) ? 'page' : 'tools_tests';
    for(const m of f.messages){ if(m.fatal) fatal++; const r = m.ruleId || (m.fatal ? 'parse error' : 'directive'); (by[g] = by[g] || {})[r] = (by[g][r] || 0) + 1; } }
  S.eslint = {files: es.length, fatal, by_rule: by};
  for(const g of Object.keys(by).sort()) rows.push([`ESLint, ${g === 'page' ? 'page scripts' : 'tools + tests'}`, Object.entries(by[g]).sort((a, b)=> b[1] - a[1]).map(([r, n])=> `${r} ${n}`).join(', ')]); }

const cpd = rd('jscpd/jscpd-report.json');
if(cpd){ const t = (cpd.statistics || {}).total || {}, dups = cpd.duplicates || [];
  S.jscpd = {clones: t.clones != null ? t.clones : dups.length, duplicated_lines: t.duplicatedLines, percentage: +(+t.percentage).toFixed(2), lines: t.lines};
  rows.push(['jscpd (copy-paste, 12+ lines)', `${S.jscpd.clones} clones, ${S.jscpd.duplicated_lines} duplicated lines (${S.jscpd.percentage}% of ${S.jscpd.lines})`]); }

const sg = rd('semgrep.json');
if(sg){ const by = {}; for(const r of sg.results || []){ const id = r.check_id.split('.').pop(), sev = (r.extra || {}).severity || '?'; by[`${sev} ${id}`] = (by[`${sev} ${id}`] || 0) + 1; }
  S.semgrep = {findings: (sg.results || []).length, errors: (sg.errors || []).length, by_rule: by};
  rows.push(['Semgrep (community JS rules)', `${S.semgrep.findings} findings` + (S.semgrep.findings ? ': ' + Object.entries(by).sort((a, b)=> b[1] - a[1]).map(([r, n])=> `${r} ${n}`).join(', ') : '') + (S.semgrep.errors ? `; ${S.semgrep.errors} scan errors` : '')]); }

const ld = rd('load.json');
if(ld){ const scripts = Object.entries(ld.groups).filter(([k])=> /^script /.test(k)).reduce((s, [, g])=> s + g.files, 0) + 1; // + index.html's inline blocks counted as one
  S.load = {cpu: ld.cpu_throttle, transfer_mb: +(ld.cold_transfer_bytes / 1048576).toFixed(2), requests: ld.requests_cold, script_files: scripts, fcp_ms: Math.round(ld.cold.fcp_ms), dcl_ms: Math.round(ld.cold.dcl_ms), task_ms: Math.round(ld.cold.task_ms), script_ms: Math.round(ld.cold.script_ms), warm_dcl_ms: Math.round(ld.warm.dcl_ms), load_average: (ld.load_average || []).map(x=> +x.toFixed(1))};
  rows.push([`load (headless Chromium, ${ld.cpu_throttle}x CPU, cold)`, `${S.load.transfer_mb} MB in ${S.load.requests} requests; FCP ${S.load.fcp_ms} ms, DOMContentLoaded ${S.load.dcl_ms} ms (warm ${S.load.warm_dcl_ms} ms), main-thread task ${S.load.task_ms} ms (script ${S.load.script_ms} ms); load average ${S.load.load_average.join(' / ')}`]); }

fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify(S, null, 1));
console.log('| Tool | Counts |\n|---|---|\n' + rows.map(r=> `| ${r[0]} | ${r[1]} |`).join('\n'));
