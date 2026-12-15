#!/usr/bin/env node
// 2026-12-16 (package AGENT2-S2, HOOKS1's open parts): every .claude/skills/*/SKILL.md and .claude/agents/*.md has frontmatter with a
// name and a description (a skill's name is its folder, an agent's its file name); every repo file path a skill or agent names in
// backticks exists; every agent file points to docs/guides/agent-report.md; the ten code agents have a Find code line; checkin.py
// prints under 26 lines. Test output (tests/out, .last-failures), hub output (lazy/) and art_staging/crop.py (named as not in the repo) are skipped. A path with a placeholder (<, *, {, $) or a date pattern is a pattern, not a file, and is skipped.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const files = [];
for (const d of fs.readdirSync(path.join(ROOT, '.claude/skills'))) { const f = path.join('.claude/skills', d, 'SKILL.md'); if (fs.existsSync(path.join(ROOT, f))) files.push([f, d, 'skill']); }
for (const f of fs.readdirSync(path.join(ROOT, '.claude/agents'))) if (f.endsWith('.md')) files.push([path.join('.claude/agents', f), f.slice(0, -3), 'agent']);
ok(files.length >= 30, 'found the skills and agents (' + files.length + ')');
const PATH_RE = /^(?:\.?[\w-]+\/)+[\w.-]+\.(?:md|js|py|sh|json|html|yml|txt|css)$|^(?:tests|docs|tools|canonical|art|lang|\.claude|supabase)\/[\w./-]+$/;
for (const [f, name, kind] of files) {
  const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const m = src.match(/^---\n([\s\S]*?)\n---\n/);
  ok(!!m, f + ': starts with --- frontmatter ---');
  if (!m) continue;
  const fm = {}; for (const l of m[1].split('\n')) { const k = l.match(/^([\w-]+):\s*(.*)$/); if (k) fm[k[1]] = k[2].trim(); }
  ok(fm.name === name, `${f}: name "${fm.name}" equals "${name}"`);
  ok((fm.description || '').length >= 20, f + ': has a description (20+ characters)');
  const bad = new Set();
  for (const t of src.slice(m[0].length).matchAll(/`([^`\s]+)`/g)) {
    let p = t[1].replace(/[.,;:)]+$/, '');
    if (/[<*{$|>\[]/.test(p) || /\d{4}-\d{2}/.test(p) || p.startsWith('http') || p.startsWith('/') || p.startsWith('~') || p.includes('...')) continue;
    if (/^(tests\/out\/|tests\/\.last-|lazy\/|art_staging\/crop\.py)/.test(p)) continue;   // generated output, or named as not in the repo
    if (!PATH_RE.test(p) || !p.includes('/')) continue;
    p = p.split(':')[0].split('#')[0];
    if (!fs.existsSync(path.join(ROOT, p))) bad.add(p);
  }
  ok(!bad.size, `${f}: every named file exists` + (bad.size ? ' (missing: ' + [...bad].join(', ') + ')' : ''));
  if (kind === 'agent') ok(src.includes('docs/guides/agent-report.md'), f + ': points to agent-report.md');
}
for (const a of 'engine-architect ui-ux perf card-data-editor backend-supabase balance-analyst creative-director release-engineer package-reviewer qa-explorer'.split(' '))
  ok(/Find code \(functions, callers, tests\)/.test(fs.readFileSync(path.join(ROOT, '.claude/agents', a + '.md'), 'utf8')), a + ': has the Find code line');
ok(fs.existsSync(path.join(ROOT, 'docs/guides/agent-report.md')), 'agent-report.md exists');
const r = cp.spawnSync('python3', [path.join(ROOT, 'tools/agent/checkin.py')], {encoding: 'utf8', timeout: 180000});
ok(r.status === 0 && r.stdout.trim().split('\n').length <= 25 && /^live main:/.test(r.stdout) && /owner decisions open/.test(r.stdout) && /disk:/.test(r.stdout), 'checkin.py prints the state in 25 lines or fewer');
console.log(`agent2s2: ${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
