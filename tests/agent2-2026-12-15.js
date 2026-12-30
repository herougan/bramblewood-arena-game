#!/usr/bin/env node
// 2026-12-15 (package AGENT2): the agent tools, each in a temp sandbox (the real queue, manifest, lock and remote are never touched):
// tools/agent/queue.py and resume.py (stale rows and the resume text, a running row without a log), disk.py (--need, --register,
// --clean only on registered entries unchanged for 24 h and unused, worktrees only when merged), guard.py without Claude hooks
// (--install, --pre-push, --branch, --bash), tools/pipeline/locked.sh (--class, the disk floor, the guard, pass-through when held)
// and tests/run.js taking the lock for a browser test only, with the time limit counted from the lock.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'agent2-'));
const kids = [];
const cleanup = ()=>{ kids.forEach(k=>{ try{ k.kill('SIGKILL'); }catch(e){} }); fs.rmSync(T, {recursive: true, force: true}); };
const gcfg = ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'init.defaultBranch=main'];
const git = (cwd, ...a)=> cp.execFileSync('git', [...gcfg, ...a], {cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim();
const env0 = Object.assign({}, process.env); delete env0.BW_RELEASE; delete env0.PIPELINE_LOCK_HELD; delete env0.CI; delete env0.BW_NO_LOCK;
const run = (cmd, args, o = {})=> cp.spawnSync(cmd, args, Object.assign({encoding: 'utf8', timeout: 120000}, o, {env: Object.assign({}, env0, o.env || {})}));
const old = (p, mins)=>{ const t = (Date.now() - mins * 60000) / 1000; fs.utimesSync(p, t, t); };
const holder = cwd=>{ const k = cp.spawn('sleep', ['60'], {cwd, stdio: 'ignore'}); kids.push(k); return k; };
const copy = (rel, dest)=>{ fs.mkdirSync(path.dirname(path.join(dest, rel)), {recursive: true}); fs.copyFileSync(path.join(ROOT, rel), path.join(dest, rel)); };
try {
  // ---- 1. queue.py ----
  const Q = path.join(T, 'queue.json'), MAINR = path.join(T, 'main'), WT = path.join(T, 'wt-a'), WT2 = path.join(T, 'wt-b');
  [MAINR, WT, WT2].forEach(d=> fs.mkdirSync(d, {recursive: true}));
  const qenv = {BW_QUEUE: Q, BW_MAIN_ROOT: MAINR};
  const q = (...a)=> run('python3', [path.join(ROOT, 'tools/agent/queue.py'), ...a], {env: qenv});
  fs.writeFileSync(path.join(WT, 'log.md'), '# log\n- step 1 done\n- Next: step 2\n');
  ok(q('add', 'PKGA', '--branch', 'pkg-a', '--worktree', WT, '--brief', '/briefs/a.md', '--log', 'log.md').status === 0, 'queue add');
  ok(q('add', 'PKGA', '--branch', 'pkg-a').status !== 0, 'a second add of the same id is refused');
  ok(q('start', 'PKGA', '--agent', 'agent-123').status === 0, 'queue start');
  const qa = JSON.parse(fs.readFileSync(Q, 'utf8')).items[0];
  ok(qa.status === 'running' && qa.agent === 'agent-123' && qa.started && qa.last_log_line === '- Next: step 2' && qa.brief === '/briefs/a.md', 'the row: running, agent, started, last log line, brief path');
  ok(/PKGA\s+running\s+pkg-a.*Next: step 2/.test(q('status').stdout), 'status shows the row and its last log line');
  ok(q('review', 'PKGA', 'fix_first').status === 0 && q('check-merge', 'pkg-a').status === 8, 'check-merge exits 8 on FIX_FIRST');
  ok(q('review', 'PKGA', 'SHIP').status === 0 && q('check-merge', 'pkg-a').status === 0, 'check-merge passes after SHIP');
  ok(/no review verdict/.test(q('check-merge', 'other').stdout) && q('check-merge', 'other').status === 0, 'no verdict: a note, not a stop');
  ok(q('review', 'PKGA', 'MAYBE').status !== 0, 'an unknown verdict is refused');

  // ---- 2. resume.py ----
  const r = (...a)=> run('python3', [path.join(ROOT, 'tools/agent/resume.py'), ...(a.includes('--grace') ? [] : ['--grace', '0']), ...a], {env: qenv});
  let o = r();
  ok(o.status === 0 && /running\s+PKGA/.test(o.stdout) && /nothing to resume/.test(o.stdout), 'a fresh log is running, nothing to resume');
  old(path.join(WT, 'log.md'), 20);
  o = r();
  ok(/STALE\s+PKGA \(log 20 min old/.test(o.stdout) && /SendMessage to: agent-123/.test(o.stdout), 'a log unchanged for 20 min and no process: stale, with the agent id');
  ok(/Resume package PKGA in .*wt-a on branch pkg-a: read your log log\.md first \(last line: "- Next: step 2"\), then your brief \/briefs\/a\.md/.test(o.stdout), 'the resume text names the log, its last line and the brief');
  const h = holder(WT);
  const qo = r().stdout;
  ok(/QUIET\s+PKGA \(log 20 min old, 1 process\(es\) alive: resume only if the harness said the agent stopped\)/.test(qo) && !/STALE/.test(qo) && /still running in your worktree \(do not restart/i.test(qo), 'AGENT2-S2: log old + a process alive in the worktree = QUIET (not STALE), the processes listed in the resume text');
  ok(/pid \d+ \S+ \S+\./.test(qo.split('Still running')[1] || '') && !/--secret/.test(qo), 'AGENT2-S2: a live process is named by program and script only, no arguments');
  ok(/running\s+PKGA.*\(grace period\)/.test(r('--grace', '20').stdout) && !/STALE|QUIET/.test(r('--grace', '20').stdout), 'AGENT2-S2: started just now = inside the 20-minute grace, labelled grace, not STALE');
  h.kill('SIGKILL');
  ok(/STALE/.test(r('--minutes', '30').stdout) === false, '--minutes 30: a 20-minute-old log is not stale');
  q('add', 'PKGB', '--branch', 'pkg-b', '--worktree', WT2, '--log', 'nolog.md'); q('start', 'PKGB');
  o = r();
  ok(r('--grace', '20').status === 0 && !/NO LOG/.test(r('--grace', '20').stdout), 'AGENT2-S2: no log yet inside the grace is not NO LOG');
  ok(o.status === 1 && /NO LOG\s+PKGB/.test(o.stdout) && /no agent id recorded/.test(o.stdout), 'a running row without a log: exit 1, NO LOG, and no agent id said');
  q('done', 'PKGB', '--status', 'stopped');
  ok(r().status === 0 && !/PKGB/.test(q('status').stdout) && /PKGB\s+stopped/.test(q('status', '--all').stdout), 'done --status stopped leaves the open list');

  // ---- 3. disk.py ----
  const M = path.join(T, 'manifest.json'), SCAN = path.join(T, 'scan'), G = path.join(T, 'repo');
  fs.mkdirSync(SCAN); fs.mkdirSync(G);
  git(G, 'init', '-q'); fs.writeFileSync(path.join(G, 'a.txt'), 'a'); git(G, 'add', '.'); git(G, 'commit', '-qm', 'a');
  const denv = {BW_TMP_MANIFEST: M, BW_SCAN_ROOTS: SCAN, BW_MAIN_ROOT: G};
  const d = (...a)=> run('python3', [path.join(ROOT, 'tools/agent/disk.py'), ...a], {env: denv});
  ok(d('--need', '0').status === 0, '--need 0 passes');
  o = d('--need', '1000000');
  ok(o.status === 75 && /below the 1e\+06 GB|below the 1000000 GB/.test(o.stdout) && /disk\.py --clean/.test(o.stdout), '--need above the free space: exit 75 and what to clean');
  const mk = (name, mins)=>{ const p = path.join(SCAN, name); fs.mkdirSync(p); fs.writeFileSync(path.join(p, 'f'), 'x'.repeat(5000)); old(path.join(p, 'f'), mins); old(p, mins); return p; };
  const A = mk('old-unused', 3000), B = mk('old-in-use', 3000), C = mk('fresh', 1), U = mk('old-unregistered', 3000);
  for (const p of [A, B, C]) ok(d('--register', p, '--by', 'TEST').status === 0, 'register ' + path.basename(p));
  const man = JSON.parse(fs.readFileSync(M, 'utf8')); man.entries.forEach(e=> e.created_ts -= 3 * 86400); fs.writeFileSync(M, JSON.stringify(man));
  const WTD = path.join(T, 'wt-merged'), WTU = path.join(T, 'wt-unmerged');
  git(G, 'worktree', 'add', '-q', '-b', 'wm', WTD); git(G, 'worktree', 'add', '-q', '-b', 'wu', WTU);
  fs.writeFileSync(path.join(WTU, 'b.txt'), 'b'); git(WTU, 'add', '.'); git(WTU, 'commit', '-qm', 'b');
  for (const w of [WTD, WTU]) { d('--register', w, '--by', 'TEST', '--kind', 'worktree'); }
  const man2 = JSON.parse(fs.readFileSync(M, 'utf8')); man2.entries.forEach(e=> e.created_ts = Date.now() / 1000 - 3 * 86400); fs.writeFileSync(M, JSON.stringify(man2));
  for (const w of [WTD, WTU]) { for (const f of fs.readdirSync(w)) old(path.join(w, f), 3000); old(w, 3000); old(git(w, 'rev-parse', '--path-format=absolute', '--git-path', 'index'), 3000); }
  const hb = holder(B);
  o = d();
  ok(/worktrees \(2, besides the main checkout\)/.test(o.stdout) && /merged\s+.*wt-merged \[wm\]\s+remove:/.test(o.stdout) && /unmerged\s+.*wt-unmerged/.test(o.stdout), 'report: worktrees with merged / unmerged and the remove command for the merged one');
  ok(/IN USE\s+registered\s+.*old-in-use/.test(o.stdout) && /unused\s+\S*\s*.*old-unregistered/.test(o.stdout), 'report: scratch dirs with in use / registered');
  o = d('--clean', '--dry-run');
  ok(/would rm .*old-unused/.test(o.stdout) && /would rm .*wt-merged/.test(o.stdout) && fs.existsSync(A) && fs.existsSync(WTD), '--clean --dry-run lists, removes nothing');
  o = d('--clean');
  ok(!fs.existsSync(A) && !fs.existsSync(WTD), '--clean removes the old unused dir and the merged clean worktree');
  ok(fs.existsSync(B) && fs.existsSync(C) && fs.existsSync(U) && fs.existsSync(WTU), 'kept: in use, changed today, unregistered, unmerged worktree');
  ok(/keep\s+.*old-in-use \(in use\)/.test(o.stdout) && /keep\s+.*fresh \(changed/.test(o.stdout) && /keep\s+.*wt-unmerged \(unmerged\)/.test(o.stdout), 'the reasons for keeping are printed');
  ok(!/wt-merged/.test(git(G, 'worktree', 'list')), 'git no longer lists the removed worktree');
  hb.kill('SIGKILL');

  // ---- 4. guard.py without Claude hooks ----
  const S = path.join(T, 'sbx'), REM = path.join(T, 'remote.git');
  git(T, 'init', '-q', '--bare', REM); git(T, 'clone', '-q', REM, S);
  for (const f of ['tools/hooks/guard.py', 'tools/pipeline/locked.sh', 'tools/agent/disk.py', 'tools/agent/agentlib.py', 'tests/run.js', 'tests/lib/built-page.js', 'tools/lib/gzfs.js']) copy(f, S); // 2026-12-16 (TESTFIX1216): run.js preloads tools/lib/gzfs.js since SHRINK2; the sandbox lacked it, so every test exited 1
  fs.mkdirSync(path.join(S, '.claude'));
  fs.writeFileSync(path.join(S, '.gitignore'), '.claude/\ntests/out/\n');
  git(S, 'add', '.'); git(S, 'commit', '-qm', 'a'); git(S, 'push', '-q', 'origin', 'HEAD:main');
  const gd = (args, o2 = {})=> run('python3', [path.join(S, 'tools/hooks/guard.py'), ...args], Object.assign({cwd: S}, o2));
  ok(/written to .*sbx\/\.git\/hooks\/pre-push/.test(gd(['--install']).stdout) && /installed/.test(gd(['--install']).stdout), '--install writes git\'s pre-push hook once');
  const sha = git(S, 'rev-parse', 'HEAD'), Z = '0'.repeat(40);
  ok(gd(['--pre-push', 'origin'], {input: `refs/heads/x ${sha} refs/heads/main ${Z}\n`}).status === 2, 'pre-push: a push to main is refused');
  ok(gd(['--pre-push', 'origin'], {input: `refs/heads/x ${sha} refs/heads/main ${Z}\n`, env: {BW_RELEASE: '1'}}).status === 0, 'pre-push: main passes with the release override');
  ok(gd(['--pre-push', 'origin'], {input: `refs/heads/x ${sha} refs/heads/pkg ${Z}\n`}).status === 0, 'pre-push: a new package branch passes');
  git(S, 'commit', '-q', '--allow-empty', '-m', 'b'); const sha2 = git(S, 'rev-parse', 'HEAD');
  ok(gd(['--pre-push', 'origin'], {input: `refs/heads/x ${sha2} refs/heads/pkg ${sha}\n`}).status === 0, 'pre-push: a fast-forward passes');
  const fp = gd(['--pre-push', 'origin'], {input: `refs/heads/x ${sha} refs/heads/pkg ${sha2}\n`});
  ok(fp.status === 2 && /no force push/.test(fp.stderr), 'pre-push: a push that does not fast-forward is refused as a force push');
  ok(gd(['--pre-push', 'origin'], {input: `refs/heads/x ${sha} refs/heads/pkg ${'1'.repeat(40)}\n`}).status === 2, 'pre-push: an unknown remote tip is refused (it cannot fast-forward)');
  // the real hook through git, against the sandbox remote
  git(S, 'push', '-q', 'origin', 'HEAD:pkg');
  const pm = run('git', ['push', 'origin', 'HEAD:main'], {cwd: S});
  ok(pm.status !== 0 && /BLOCKED by tools\/hooks\/guard\.py/.test(pm.stderr) && git(S, 'rev-parse', 'origin/main') === sha, 'git push to main through the installed hook: refused, the remote main unchanged');
  // --branch: secrets and syntax
  git(S, 'checkout', '-q', '-b', 'bad-secret'); fs.writeFileSync(path.join(S, '.env'), 'X=1'); git(S, 'add', '-f', '.env'); git(S, 'commit', '-qm', 's');
  git(S, 'checkout', '-q', 'main'); git(S, 'checkout', '-q', '-b', 'bad-js'); fs.writeFileSync(path.join(S, 'x.js'), 'function ( {'); git(S, 'add', '.'); git(S, 'commit', '-qm', 'j');
  git(S, 'checkout', '-q', 'main'); git(S, 'checkout', '-q', '-b', 'good'); fs.writeFileSync(path.join(S, 'y.js'), 'const a = 1;\n'); git(S, 'add', '.'); git(S, 'commit', '-qm', 'g');
  git(S, 'checkout', '-q', 'main');
  o = gd(['--branch', 'bad-secret']); ok(o.status === 2 && /never commit secrets.*\.env/s.test(o.stderr), '--branch: a branch adding .env is refused');
  o = gd(['--branch', 'bad-js']); ok(o.status === 2 && /does not parse.*x\.js/s.test(o.stderr), '--branch: a branch with a .js that does not parse is refused');
  ok(gd(['--branch', 'good']).status === 0, '--branch: a clean branch passes');
  ok(gd(['--bash', 'git', 'push', 'origin', 'main']).status === 2 && gd(['--bash', 'node', 'tests/x.js']).status === 0, '--bash: a push to main is refused, a test command passes');

  // ---- 5. locked.sh ----
  const L = path.join(S, 'tools/pipeline/locked.sh'), LOCKF = path.join(S, '.git/bramble-pipeline.lock');
  o = run('bash', [L, '--class', 'ui', 'bash', '-c', 'echo "class=$PIPELINE_LOCK_CLASS held=$PIPELINE_LOCK_HELD"'], {cwd: S});
  ok(o.status === 0 && /class=ui held=1/.test(o.stdout) && /holding the lock \[ui\]/.test(o.stderr) && /locked \[ui\]/.test(fs.readFileSync(LOCKF, 'utf8')), '--class ui: runs the command with the lock, the lock file names the class');
  o = run('bash', [L, 'true'], {cwd: S}); ok(o.status === 0 && /locked \[sim\]/.test(fs.readFileSync(path.join(S, '.git/bramble-sim.lock'), 'utf8')) && /locked \[ui\]/.test(fs.readFileSync(LOCKF, 'utf8')), 'the default class is sim, on its own lock (2026-12-25)');
  o = run('bash', [L, 'echo', 'ran'], {cwd: S, env: {BW_DISK_MIN_GB: '1000000'}});
  ok(o.status === 75 && !/ran/.test(o.stdout) && /disk guard/.test(o.stderr), 'below the disk floor: exit 75, the command does not run');
  o = run('bash', [L, 'git', 'push', 'origin', 'HEAD:main'], {cwd: S});
  ok(o.status === 2 && /BLOCKED/.test(o.stderr) && git(S, 'rev-parse', 'origin/main') === sha, 'a push to main through locked.sh is refused by the guard');
  const hold = cp.spawn('flock', [LOCKF, 'sleep', '30'], {stdio: 'ignore'}); kids.push(hold);
  cp.spawnSync('sleep', ['0.5']);
  o = run('bash', [L, 'echo', 'inner'], {cwd: S, env: {PIPELINE_LOCK_HELD: '1'}, timeout: 10000});
  ok(o.status === 0 && /inner/.test(o.stdout) && /already held/.test(o.stderr), 'with the lock already held (PIPELINE_LOCK_HELD) it runs at once instead of waiting on itself');

  // ---- 6. tests/run.js: browser tests take the lock, unit tests do not; the limit counts from the lock ----
  fs.mkdirSync(path.join(S, 'tests'), {recursive: true});
  fs.writeFileSync(path.join(S, 'tests/fake-browser.js'), "// drives play" + "wright (fake; split so run.js does not lock this file)\nprocess.exit(process.env.PIPELINE_LOCK_CLASS === 'test' ? 0 : 1);\n");
  fs.writeFileSync(path.join(S, 'tests/fake-perf.js'), "// times play" + "wright (fake)\nprocess.exit(process.env.PIPELINE_LOCK_CLASS === 'ui' ? 0 : 1);\n"); // 2026-12-31 (LAG4): two lanes; a timing test takes both
  fs.writeFileSync(path.join(S, 'tests/fake-unit.js'), "process.exit(process.env.PIPELINE_LOCK_CLASS ? 1 : 0);\n");
  fs.writeFileSync(path.join(S, 'tests/run-all.sh'), 'run node tests/fake-browser.js\nrun node tests/fake-perf.js\nrun node tests/fake-unit.js\n');
  const t0 = Date.now();
  o = run('node', [path.join(S, 'tests/run.js'), '--no-cache', '-j', '3'], {cwd: S, env: {BW_TEST_CACHE_DIR: path.join(T, 'cache')}});
  const waited = (Date.now() - t0) / 1000, tm = JSON.parse(fs.readFileSync(path.join(S, 'tests/out/test-timings.json'), 'utf8'));
  ok(o.status === 0 && /3 passed, 0 failed/.test(o.stdout), 'run.js: the browser test ran under the lock with class test, the timing test with class ui, the unit test without it');
  ok(waited > 20 && tm['fake-perf'] < 10 && tm['fake-browser'] < 10, `the timing test waited for the held lane (${waited.toFixed(0)}s) and its time counts from the lock (${(tm['fake-perf'] || 0).toFixed(1)}s); the browser test took the other lane`);
  hold.kill('SIGKILL');
  o = run('node', [path.join(S, 'tests/run.js'), '--no-cache'], {cwd: S, env: {CI: 'true', BW_TEST_CACHE_DIR: path.join(T, 'cache')}});
  ok(/1 passed, 2 failed/.test(o.stdout) && /fake-browser/.test(o.stdout), 'on GitHub (CI=true) no lock is taken');
} finally { cleanup(); }
console.log(`agent2: ${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
