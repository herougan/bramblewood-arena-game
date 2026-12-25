#!/usr/bin/env node
// RAIDPOLISH1 (2026-12-25): the browser flows on GitHub's runners, through gauntlet.yml's run / sum CLI (shard i plays the i-th group and width).
'use strict';
const cp = require('child_process'), fs = require('fs'), a = process.argv.slice(2), opt = (k, d)=>{ const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const JOBS = [1366, 390].flatMap(w=> ['raid', 'coop', 'climb', 'waves'].map(g=> [g, String(w)]));
if(a[0] === 'run'){ const j = JOBS[+opt('shard', 0)], out = opt('out'); fs.writeFileSync(out, ''); if(!j) process.exit(0);
  cp.spawnSync('npm', ['install', '-g', '--no-fund', '--no-audit', 'playwright@1.56.0'], {stdio: 'inherit', env: Object.assign({}, process.env, {PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD: '1'})}); // the runner's own Chrome (gauntlet.yml's Ubuntu has no Playwright browser)
  const r = cp.spawnSync('node', ['tests/e2e/raidpolish1_2026_12_25.js', ...j], {encoding: 'utf8', timeout: 900000, env: Object.assign({}, process.env, {BW_CHROMIUM: '/usr/bin/google-chrome'})}); console.log(r.stdout, r.stderr);
  fs.writeFileSync(out, JSON.stringify({job: j.join(' '), code: r.status, lines: String(r.stdout).split('\n').filter(l=> /✗|checks passed/.test(l)).map(l=> l.slice(0, 400))}) + '\n');
  process.exit(r.status == null ? 1 : r.status); // a failed or timed-out flow fails the job
} else if(a[0] === 'sum') fs.readFileSync(a[1], 'utf8').split('\n').filter(Boolean).map(JSON.parse).forEach(r=> console.log(`RESULT ${r.job}: exit ${r.code}\n` + r.lines.map(l=> 'RESULT   ' + l).join('\n')));
