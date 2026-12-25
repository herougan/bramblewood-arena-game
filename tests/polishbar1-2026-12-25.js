// 2026-12-25 (POLISHBAR1): tools/ui/polish_check.py names one fault of each kind on a fixture page (chromium), and dates a stale picture.
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..');

const r = spawnSync('python3', ['tools/ui/polish_check.py', '--page', 'tests/fixtures/polish/faults.html', '--widths', '390', '--langs', 'en'], { cwd: ROOT, encoding: 'utf8' });
assert.strictEqual(r.status, 2, r.stdout + r.stderr);
const found = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/out/polish/faults.json'), 'utf8')).findings;
const names = rule => found.filter(f => f.rule === rule).map(f => f.sel).sort().join(' ');
for (const [rule, sel] of [['tap', '#tap'], ['cut', '#cut'], ['small', '#small'], ['contrast', '#contrast'], ['covered', '#covered']])
  assert.strictEqual(names(rule), sel, `${rule}: ${names(rule)}`);
assert.ok(names('scroll').includes('#wide'), 'scroll: ' + names('scroll'));
assert.ok(!found.some(f => f.sel.includes('#ok')), 'the clean button is named');

// stale: a page committed after its picture is named, a newer picture is not
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'polish-'));
const git = (date, ...a) => assert.strictEqual(spawnSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { env: { ...process.env, GIT_COMMITTER_DATE: date } }).status, 0, a.join(' '));
const commit = (date, file, text) => { fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true }); fs.writeFileSync(path.join(dir, file), text); git(date, 'add', file); git(date, 'commit', '-qm', file); };
const ask = () => spawnSync('python3', ['-c', `import sys; sys.path.insert(0, 'tools/ui'); import polish_check as p; print(p.stale(p.S('', 'renderX', '', 'x'), sys.argv[1]))`, dir], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
git('', 'init', '-q');
commit('2026-01-01T00:00:00', 'arena_app.js', 'function renderX(){\n  return 1;\n}\n');
assert.ok(ask().includes('no committed picture'));
commit('2026-01-02T00:00:00', 'docs/screens/p/x-after-390.webp', 'a');
assert.strictEqual(ask(), 'None');
commit('2026-01-03T00:00:00', 'arena_app.js', 'function renderX(){\n  return 2;\n}\n');
assert.ok(ask().includes('page changed'), ask());
fs.rmSync(dir, { recursive: true, force: true });
console.log('polishbar1: ok');
