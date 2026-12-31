#!/usr/bin/env node
// Tiered, cached, quiet test runner (2026-10-21, workflow audit). The test LIST stays in tests/run-all.sh (one source of truth);
// this runner reads it and adds what run-all.sh lacks:
//   - quiet output: one summary line, plus the tail of each failing test only
//   - a result cache (shared by every worktree of the repo, see cacheDir): a test that passed on byte-identical inputs is skipped and reported as "cached", never as "passed"
//   - tiers: --smoke (about a minute), default (every listed test, cache on), --full (cache off), --e2e (adds the browser tests)
//   - timings: tests/out/test-timings.json, so slow tests are visible
//
//   node tests/run.js --smoke            cheap checks first
//   node tests/run.js                    everything listed in run-all.sh, skipping cached passes
//   node tests/run.js --only 'raid|forge'  tests whose file name matches the regex
//   node tests/run.js --full -j 2        no cache (use before a release), 2 at a time
//   node tests/run.js --e2e              also the Playwright tests listed under --e2e in run-all.sh
//   node tests/run.js --list             print what would run and why, run nothing
//   node tests/run.js --shard 2/8        only every 8th test of the list, starting at the 2nd (CI: .github/workflows/tests.yml)
// Every run writes the failing test names to tests/.last-failures.txt (empty when none failed).
//
// A test's inputs are: its own file, every repo file it names (by file name, or a quoted folder name such as 'lang'),
// and the same for any tests/lib helper it requires. If a test names nothing recognisable, all source inputs count.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn, execFileSync } = require('child_process');
// 2026-11-22 (MAPADD1): the container's Chromium moved (headless shell 1194 -> 1243); 48 tests default to the 1194 path and printed
// "browser part skipped" while still passing. Point BW_CHROMIUM (which they all read) at the installed headless shell when it is unset.
if (!process.env.BW_CHROMIUM) { try { const d = '/opt/pw-browsers', hs = fs.readdirSync(d).filter(x => /^chromium_headless_shell-\d+$/.test(x)).sort().pop(),
  exe = hs && path.join(d, hs, 'chrome-headless-shell-linux64', 'chrome-headless-shell'); if (exe && fs.existsSync(exe)) process.env.BW_CHROMIUM = exe; } catch (e) { } }

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'tests', 'out');
const TIMINGS_FILE = path.join(OUT, 'test-timings.json');
const FAILURES_FILE = path.join(ROOT, 'tests', '.last-failures.txt');

// 2026-11-11 (package TOOLS1): the pass cache sits in the repo's common git dir, so every worktree reads and writes one file (a fresh
// worktree used to start cold, up to 30 min). BW_TEST_CACHE_DIR overrides it; without git it stays in tests/out. `--cache-dir` prints it.
let MAIN_ROOT = null; // the main checkout, whose old tests/out cache seeds the shared file once
function cacheDir() {
  if (process.env.BW_TEST_CACHE_DIR) return path.resolve(process.env.BW_TEST_CACHE_DIR);
  try {
    const common = path.resolve(ROOT, execFileSync('git', ['rev-parse', '--git-common-dir'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim());
    const dir = path.join(common, 'bw-test-cache');
    fs.mkdirSync(dir, { recursive: true });
    if (path.basename(common) === '.git') MAIN_ROOT = path.dirname(common);
    return dir;
  } catch (e) { return OUT; }
}
const CACHE_DIR = cacheDir();
const CACHE_FILE = path.join(CACHE_DIR, 'test-cache.json');
if (process.argv.includes('--cache-dir')) { console.log(CACHE_DIR); process.exit(0); }

// Fast checks that catch most breakage. Keep it near a minute; add a test here only if it is cheap.
const SMOKE = ['syntax', 'integrity', 'card-pass-2026-10-19', 'i18n-ui-2026-10-18', 'd-2026-10-19', 'scenarios', 'two-player'];

const args = process.argv.slice(2);
const flag = n => args.includes(n);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const MODE = flag('--smoke') ? 'smoke' : 'all';
const NO_CACHE = flag('--full') || flag('--no-cache');
const ONLY = opt('--only', null);
const JOBS = Math.max(1, parseInt(opt('-j', '2'), 10) || 2);
const LIST = flag('--list');
const TEST_TIMEOUT = +process.env.BW_TEST_TIMEOUT || 600;
// 2026-11-28 (TESTFIX14): tests known to take longer than the cap get their own (seconds); flows.py walks every page, about 10-11 min
// 2026-12-11 (TESTDEBT1): lookahead plays 200 mirror fights with the look-ahead pilot (about 3 s a fight): 404-512 s alone, killed at 600 s in the 05:34 full run beside another test (-j 2)
const TEST_CAPS = { 'tests/e2e/flows.py': 1500, 'tests/e2e/rpg_flow_2026_12_24.py': 7200 /* 2026-12-24 (E2E-RPG): a new guest's tutorial and road to Map 3, one width a run, about 22 min of play in segments of at most ~9 min under the lock (SELF_LOCK), plus the waits for the lock between them */, 'tests/lookahead-2026-11-22.js': 1200, 'tests/fxlayer1-2026-12-17.js': 1800, 'tests/uiux1e-2026-12-19.js': 1800 }; // 2026-12-23 (BATTLE2): four page sizes of fx checks, six widths of fight checks

// ---- the list, read from run-all.sh ----
const runAll = fs.readFileSync(path.join(ROOT, 'tests', 'run-all.sh'), 'utf8');
function parseRuns(text) {
  const out = [];
  const re = /\brun (node|python3) (tests\/[^\s;]+)((?: [^;\n]*?)?)(?=;|\n|$)/g;
  let m;
  while ((m = re.exec(text))) out.push({ cmd: m[1], file: m[2], extra: (m[3] || '').replace(/\s#.*$/, '').trim() }); // a trailing # comment is not an argument
  return out;
}
const lines = runAll.split('\n');
const e2eLine = lines.find(l => l.includes('--e2e') && l.includes('then')) || '';
const unitRuns = parseRuns(lines.filter(l => l !== e2eLine).join('\n'));
// browser tests (tests/e2e/*) only run with --e2e, wherever run-all.sh lists them
const isE2E = r => r.file.startsWith('tests/e2e/');
const e2eRuns = flag('--e2e') ? parseRuns(e2eLine).concat(unitRuns.filter(isE2E)) : [];
let tests = unitRuns.filter(r => !isE2E(r)).concat(e2eRuns).map(r => Object.assign(r, { name: path.basename(r.file).replace(/\.(js|py)$/, '') + (r.extra ? ' ' + r.extra : '') }));
if (MODE === 'smoke') tests = tests.filter(t => SMOKE.includes(path.basename(t.file).replace(/\.js$/, '')) && !t.extra);
if (ONLY) { const re = new RegExp(ONLY); tests = tests.filter(t => re.test(t.file)); }
// 2026-11-16 (package INFRA1): --shard i/n keeps the list's i-th of every n tests, so CI shards split the list without talking to each other
const SHARD = opt('--shard', null);
if (SHARD) {
  const m = /^(\d+)\/(\d+)$/.exec(SHARD);
  if (!m || +m[1] < 1 || +m[1] > +m[2]) { console.error(`--shard wants i/n with 1 <= i <= n, got ${SHARD}`); process.exit(2); }
  tests = tests.filter((t, k) => k % +m[2] === +m[1] - 1);
}

// ---- inputs and hashes ----
function walk(dir, filter, skip = []) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return [];
  return fs.readdirSync(abs, { withFileTypes: true }).flatMap(e => {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) return skip.includes(e.name) ? [] : walk(rel, filter, skip);
    return filter(rel) ? [rel] : [];
  });
}
const CANDIDATES = [
  ...fs.readdirSync(ROOT).filter(f => /\.(js|html|py|json)$/.test(f)),
  ...walk('canonical', f => f.endsWith('.json')),
  // 2026-12-18 (SHRINK4): card art is a file now, not a string in cards.json; a PNG swap changes only the PNG, so a test that reads art/cards must re-run
  ...walk('art/cards', f => f.endsWith('.png')),
  ...walk('lang', f => f.endsWith('.json')),
  ...walk('assets/lang', f => f.endsWith('.js')),
  ...walk('tests/golden', () => true),
  ...walk('tests/scenarios', () => true),
  ...walk('tools', f => /\.(js|py|json)$/.test(f) && !f.includes('node_modules')),
  ...walk('docs', f => /\.(json|xlsx)$/.test(f)),
  // 2026-11-11 (TOOLS1): the desktop copy and the CI workflows count as inputs of a test that names them (desk2 stayed cached after they changed)
  ...walk('electron', f => /\.(js|json|html|yml)$/.test(f), ['node_modules', 'game', 'dist']),
  ...walk('.github', f => /\.ya?ml$/.test(f)),
].filter(f => !f.startsWith('tests/out'));
const ALL_SOURCES = CANDIDATES.filter(f => !/^(tools|docs|electron|\.github)\//.test(f)); // a test that names nothing keeps the old set
const hashCache = new Map();
function fileHash(rel) {
  if (hashCache.has(rel)) return hashCache.get(rel);
  let h = 'missing';
  try { h = crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex'); } catch (e) { }
  hashCache.set(rel, h);
  return h;
}
// 2026-11-16 (INFRA1): the candidate names a source contains, found from each place an extension occurs (one includes() per candidate
// over arena_app.js-sized sources made every run, --list too, spend about 4 minutes here). Same answer as src.includes(base).
const BASES = new Set(CANDIDATES.map(c => path.basename(c)));
const NO_EXT = [...BASES].filter(b => !b.includes('.'));
const EXTS = [...new Set([...BASES].filter(b => b.includes('.')).map(b => b.slice(b.lastIndexOf('.'))))];
const MAX_BASE = Math.max(...[...BASES].map(b => b.length));
function namedBases(src) {
  const hit = new Set(NO_EXT.filter(b => src.includes(b)));
  for (const ext of EXTS) for (let i = src.indexOf(ext); i >= 0; i = src.indexOf(ext, i + 1)) {
    const end = i + ext.length;
    for (let s = Math.max(0, end - MAX_BASE); s <= i; s++) { const b = src.slice(s, end); if (BASES.has(b)) hit.add(b); }
  }
  return hit;
}
const refMemo = new Map();
function referencedInputs(rel, seen = new Set()) {
  if (refMemo.has(rel)) return refMemo.get(rel);
  if (seen.has(rel)) return new Set();
  seen.add(rel);
  let src = '';
  try { src = fs.readFileSync(path.join(ROOT, rel), 'utf8'); } catch (e) { }
  const refs = new Set([rel]);
  const named = namedBases(src), dirHit = new Map(); // one regex per folder name, not per file
  const artCardsHit = /art\/cards|['"`]art['"`]\s*,\s*['"`]cards['"`]/.test(src); // SHRINK4: 'art/cards/' + id (a string, so the folder-name rule above misses it)
  for (const c of CANDIDATES) {
    const dir = path.dirname(c).split(path.sep).pop();
    if (dir && dir !== '.' && !dirHit.has(dir)) dirHit.set(dir, new RegExp(`['"\`]${dir}['"\`/]`).test(src));
    if (named.has(path.basename(c)) || dirHit.get(dir) || (c.startsWith('art/cards/') && artCardsHit)) refs.add(c);
  }
  // local helpers it requires (tests/lib/*, other test files): their inputs count too
  const reqRe = /require\(\s*(?:path\.join\([^)]*?)?['"`]([^'"`]+)['"`]/g;
  let m;
  while ((m = reqRe.exec(src))) {
    const spec = m[1];
    if (!spec.startsWith('.') && !spec.includes('/')) continue;
    for (const cand of [path.join(path.dirname(rel), spec), path.join(path.dirname(rel), spec + '.js'), spec, spec + '.js']) {
      if (fs.existsSync(path.join(ROOT, cand)) && fs.statSync(path.join(ROOT, cand)).isFile()) {
        referencedInputs(cand, seen).forEach(r => refs.add(r));
        break;
      }
    }
  }
  if (refs.size === 1 && rel.startsWith('tests/')) ALL_SOURCES.forEach(s => refs.add(s)); // names nothing we know: depend on everything
  refMemo.set(rel, refs);
  return refs;
}
function inputKey(t) {
  const refs = [...referencedInputs(t.file)].sort();
  const h = crypto.createHash('sha1');
  h.update(process.version + '\n' + t.cmd + ' ' + t.file + ' ' + t.extra + '\n');
  refs.forEach(r => h.update(r + ':' + fileHash(r) + '\n'));
  ['tests/lib/built-page.js', 'tools/lib/gzfs.js'].forEach(r => h.update(r + ':' + fileHash(r) + '\n')); // 2026-12-16 (SHRINK2): the preloads change what every test reads
  return { key: h.digest('hex'), refs };
}

// ---- cache ----
// A test name maps to the input keys that passed (newest first, KEEP of them): worktrees with different sources share one entry
// without overwriting each other. The old file held one key string per name; that still reads.
const KEEP = 12;
function readCache(file) {
  let raw = {};
  try { raw = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { }
  return Object.fromEntries(Object.entries(raw).map(([name, v]) => [name, Array.isArray(v) ? v : [v]]));
}
function writeCache(cache) { // temp file + rename: a reader never sees half a file
  const tmp = `${CACHE_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(cache, null, 1));
  fs.renameSync(tmp, CACHE_FILE);
}
let warned = false;
function record(name, key, passed) { // merges into what is on disk now, so runs in two worktrees never drop each other's entries
  try {
    const disk = readCache(CACHE_FILE);
    const keys = (disk[name] || []).filter(k => k !== key);
    if (passed) keys.unshift(key);
    if (keys.length) disk[name] = keys.slice(0, KEEP); else delete disk[name];
    writeCache(disk);
  } catch (e) { if (!warned) { warned = true; console.log(`warning: cannot write ${CACHE_FILE} (${e.code || e.message}); passes are not cached`); } }
}
fs.mkdirSync(OUT, { recursive: true });
if (!LIST && CACHE_DIR !== OUT && !process.env.BW_TEST_CACHE_DIR) { // fold the old per-checkout caches into the shared file (--list writes nothing)
  try {
    const own = path.join(OUT, 'test-cache.json'); // this checkout's: always, then deleted so a stale pass cannot come back after a failure
    const files = [MAIN_ROOT && !fs.existsSync(CACHE_FILE) ? path.join(MAIN_ROOT, 'tests', 'out', 'test-cache.json') : null, own].filter(f => f && fs.existsSync(f)); // the main checkout's: once, when the shared file is new
    if (files.length) {
      const merged = readCache(CACHE_FILE);
      for (const f of files) for (const [nm, ks] of Object.entries(readCache(f))) merged[nm] = [...new Set([...(merged[nm] || []), ...ks])].slice(0, KEEP);
      writeCache(merged);
      if (files.includes(own)) fs.unlinkSync(own);
    }
  } catch (e) { }
}
const cache = readCache(CACHE_FILE);
let timings = {};
try { timings = JSON.parse(fs.readFileSync(TIMINGS_FILE, 'utf8')); } catch (e) { }

const plan = tests.map(t => { const k = inputKey(t); return Object.assign(t, k, { cached: !NO_CACHE && (cache[t.name] || []).includes(k.key) }); });
if (LIST) {
  plan.forEach(t => console.log(`${t.cached ? 'cached' : 'run   '}  ${t.name}  (${t.refs.length} inputs${timings[t.name] ? ', last ' + timings[t.name].toFixed(1) + 's' : ''})`));
  process.exit(0);
}

// ---- run ----
const started = Date.now();
const results = [];
const queue = plan.filter(t => !t.cached).sort((a, b) => (timings[b.name] || 0) - (timings[a.name] || 0)); // slowest first
// 2026-12-11 (TESTDEBT1): tests that time the page in a browser (uisweep3's curtain: swap at about 400 ms) fail beside another browser test
// (1088 ms at 05:34, beside nav4 again today) and pass alone (53-55 s): they run after the pool, one at a time, with nothing beside them
// 2026-12-18 (TESTFIX1218): perf3 and fieldperf2 time frames too and failed only beside a long browser test, so they run alone as well
const SOLO = new Set(['tests/uisweep3-2026-11-27.js', 'tests/perf3-2026-12-16.js', 'tests/fieldperf2-2026-12-18.js']), solo = queue.filter(t => SOLO.has(t.file));
solo.forEach(t => queue.splice(queue.indexOf(t), 1));
// 2026-12-15 (AGENT2): on this machine a browser test runs under the pipeline's lock (tools/pipeline/locked.sh --class ui), so two packages'
// browser tests or a simulation never run beside it (timing checks failed at load 8-9); its time limit starts once it holds the lock
const LOCK_UI = process.env.CI !== 'true' && !process.env.PIPELINE_LOCK_HELD && !process.env.BW_NO_LOCK;
const LOCK_WAIT = +process.env.BW_LOCK_WAIT || 3600;
// 2026-12-31 (LAG4): a test that times frames, loading or the main thread runs alone (class ui); the others share two lanes (class test)
const TIMED = t => SOLO.has(t.file) || /perf|lag\d|startcost|stage|opt\d*-2026-1[01]|animspeed|poll\d|loadcut|codexlag|rainfx|vfx1207/i.test(t.file); // 2026-12-31: the December opt tests check behaviour, not times: one lane
// 2026-12-24 (E2E-RPG): a long browser test that takes and gives back the lock per segment itself (each segment under locked.sh), so other packages' tests run between its segments
const SELF_LOCK = new Set(['tests/e2e/rpg_flow_2026_12_24.py']);
const isBrowser = t => { try { return isE2E(t) || /playwright|chromium|\.launch\(/ /* 2026-12-31: L.launch() of tools/audit/lib.js too: such a test stood still while a timing job ran, and its waits ran out */.test(fs.readFileSync(path.join(ROOT, t.file), 'utf8')); } catch (e) { return false; } };
const lockHolder = () => { try { return fs.readFileSync(path.join(CACHE_DIR, '..', 'bramble-pipeline.lock'), 'utf8').trim(); } catch (e) { return '?'; } };
// 2026-12-31: while a timing job (class ui, of any worktree) holds the browser line, this run's computing tests stand still: with them on the other core a fight's script time read 35 s, alone 17 s
const COMPUTING = new Set(), LINE = path.join(CACHE_DIR, '..', 'bramble-pipeline.lock');
const timing = () => { try { return /^locked \[ui\]/.test(fs.readFileSync(LINE, 'utf8')) && require('child_process').spawnSync('flock', ['-n', LINE, 'true']).status === 1; } catch (e) { return false; } };
if (LOCK_UI) { let still = false; setInterval(() => { const now = COMPUTING.size > 0 && timing(); if (now === still && !now) return; still = now; COMPUTING.forEach(k => k.hold(now)); }, 1500).unref(); }
function runOne(t) {
  return new Promise(resolve => {
    let t0 = Date.now();
    const argv = [t.file, ...(t.extra ? t.extra.split(/\s+/) : [])];
    const locked = LOCK_UI && isBrowser(t) && !SELF_LOCK.has(t.file);
    // 2026-12-05 (PERF1205d): the built page names its engine / app scripts as external files; this preload makes a test's fs.readFileSync(index.html) see them inline again (tests/lib/built-page.js)
    const env = /^node/.test(t.cmd) ? { ...process.env, NODE_OPTIONS: ((process.env.NODE_OPTIONS || '') + ' --require ' + path.join(ROOT, 'tests', 'lib', 'built-page.js') + ' --require ' + path.join(ROOT, 'tools', 'lib', 'gzfs.js')).trim() } : process.env;
    const p = locked ? spawn('bash', [path.join(ROOT, 'tools/pipeline/locked.sh'), '--class', TIMED(t) ? 'ui' : 'test', t.cmd, ...argv], { cwd: ROOT, env, detached: true })
      : spawn('nice', ['-n', '15', t.cmd, ...argv], { cwd: ROOT, env }); // 2026-12-31: a test that only computes gives way to the browser beside it (a fight measured with five of them running read twice as slow)
    let out = '';
    // 2026-11-12: a hung test stalled the 11-12 suite for its whole 2-hour limit; one test may take 10 min (BW_TEST_TIMEOUT seconds), then it fails
    const cap = Math.max(TEST_TIMEOUT, TEST_CAPS[t.file] || 0), stop = why => { out += `\n(${why})`; try { locked ? process.kill(-p.pid, 'SIGKILL') : p.kill('SIGKILL'); } catch (e) { } };
    let kill = setTimeout(() => stop(locked ? `no lock after ${LOCK_WAIT}s: ${lockHolder()}` : `killed after ${cap}s`), (locked ? LOCK_WAIT : cap) * 1000);
    const self = { still: 0, hold(on) { if (locked || !!self.still === on) return; try { p.kill(on ? 'SIGSTOP' : 'SIGCONT'); } catch (e) { } if (on) { self.still = Date.now(); clearTimeout(kill); } else { t0 += Date.now() - self.still; self.still = 0; kill = setTimeout(() => stop(`killed after ${cap}s`), Math.max(5000, cap * 1000 - (Date.now() - t0))); } } };
    if (!locked) COMPUTING.add(self);
    let held = false;
    const seen = d => { if (locked && !held && /locked\.sh: holding the lock/.test(d)) { held = true; clearTimeout(kill); t0 = Date.now(); kill = setTimeout(() => stop(`killed after ${cap}s`), cap * 1000); } };
    p.stdout.on('data', d => { out += d; if (out.length > 400000) out = out.slice(-200000); });
    p.stderr.on('data', d => { seen(String(d)); out += d; if (out.length > 400000) out = out.slice(-200000); });
    p.on('close', code => {
      COMPUTING.delete(self); clearTimeout(kill);
      const secs = (Date.now() - t0) / 1000;
      timings[t.name] = secs;
      results.push({ t, code, secs, out });
      record(t.name, t.key, code === 0);
      // 2026-12-31: a line per finished test (a failure with its last lines), so a run that a server restart cuts off still says what it found: tests/out/progress.log
      try { fs.appendFileSync(PROGRESS, `${code === 0 ? 'ok  ' : 'FAIL'} ${t.name} ${secs.toFixed(0)}s\n` + (code === 0 ? '' : out.trim().split('\n').slice(-12).map(l => '     ' + l.slice(0, 300) + '\n').join(''))); } catch (e) { }
      resolve();
    });
  });
}
const PROGRESS = path.join(ROOT, 'tests', 'out', 'progress.log'); try { fs.mkdirSync(path.dirname(PROGRESS), { recursive: true }); fs.writeFileSync(PROGRESS, `started ${new Date().toISOString()}\n`); } catch (e) { }
async function worker() { while (queue.length) await runOne(queue.shift()); }
Promise.all(Array.from({ length: Math.min(JOBS, queue.length || 1) }, worker)).then(async () => { for (const t of solo) await runOne(t); }).then(() => {
  fs.writeFileSync(TIMINGS_FILE, JSON.stringify(Object.fromEntries(Object.entries(timings).sort((a, b) => b[1] - a[1])), null, 1));
  const failed = results.filter(r => r.code !== 0);
  for (const r of failed) {
    console.log(`\n✗ ${r.t.name} (exit ${r.code}, ${r.secs.toFixed(1)}s) — last lines:`);
    console.log(r.out.trim().split('\n').slice(-25).map(l => '  ' + l).join('\n'));
  }
  const cachedN = plan.filter(t => t.cached).length;
  const slow = results.slice().sort((a, b) => b.secs - a.secs).slice(0, 3).map(r => `${r.t.name} ${r.secs.toFixed(0)}s`).join(', ');
  console.log(`\n${MODE === 'smoke' ? 'smoke' : 'tests'}: ${results.length - failed.length} passed, ${failed.length} failed, ${cachedN} skipped (passed before on identical inputs)` +
    ` · ${((Date.now() - started) / 1000).toFixed(0)}s${slow ? ' · slowest: ' + slow : ''}`);
  // 2026-11-16 (INFRA1): the failing names, one a line, for CI artifacts and for rerunning them (--only)
  fs.writeFileSync(FAILURES_FILE, failed.map(r => r.t.name + '\n').join(''));
  console.log(`failing tests: ${path.relative(process.cwd(), FAILURES_FILE) || FAILURES_FILE} (${failed.length})`);
  process.exit(failed.length ? 1 : 0);
});
