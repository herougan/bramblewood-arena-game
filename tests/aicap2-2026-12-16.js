#!/usr/bin/env node
// 2026-12-16 (package AICAP2, owner 12-16 00:20 "determine the required packages, and download, try, and measure, and execute"): the tools it adopted.
//   1. tools/art/pixelize.py --colours / --width: a wide scene comes out at exactly width x size, as a palette PNG of at most N colours (libimagequant);
//      skipped where `imagequant` is not installed (pip install imagequant)
//   2. tools/merge/deslop.py on a made-up diff: each kind it names (narrate, dead, catch, debug, todo, unused), nothing on a clean dated line,
//      and test files may print and catch
//   3. tools/shot.py --rev serves a commit's files from git (version.json at HEAD), --url / --console are options
//   4. tools/release/canary.py: its options; picture compare and blank-screen helpers; a crashed shot is no picture (a stale one is removed); the retry
//   5. the root-cause skill passes tools/ci/check_skills.py; merge-and-test has the deslop step, release the canary step
//   6. tools/music/gm_render.mjs / gm_master.py parse; measure_loops.py on a made-up 440 Hz loop
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); return !!c; };
const py = (code, input)=> cp.spawnSync('python3', ['-c', code], {cwd: ROOT, encoding: 'utf8', input});
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aicap2-'));

// 1. pixelize --colours / --width
if(py('import imagequant').status === 0){
  const src = path.join(tmp, 'sky.png'), out = path.join(tmp, 'sky-px.png');
  py(`from PIL import Image\nim = Image.new('RGB', (400, 300))\nim.putdata([(x * 255 // 399, y * 255 // 299, 120) for y in range(300) for x in range(400)])\nim.save(${JSON.stringify(src)})`);
  const r = cp.spawnSync('python3', ['tools/art/pixelize.py', src, out, '--size', '32', '--width', '48', '--colours', '8'], {cwd: ROOT, encoding: 'utf8'});
  ok(r.status === 0, '1. pixelize --colours runs (' + (r.stderr || '').trim().slice(-120) + ')');
  const m = py(`from PIL import Image\nim = Image.open(${JSON.stringify(out)})\nprint(im.size[0], im.size[1], im.mode, len(im.convert('RGB').getcolors(1 << 16)))`).stdout.trim().split(' ');
  ok(m[0] === '48' && m[1] === '32', `1. --width 48 --size 32 gives 48x32 (${m[0]}x${m[1]})`);
  ok(m[2] === 'P' && +m[3] <= 8 && +m[3] >= 4, `1. an opaque scene is a palette PNG of its own colours, at most 8 (${m[2]}, ${m[3]} colours)`);
} else console.log('  (pixelize --colours skipped: no imagequant)');

// 2. deslop on a made-up diff
const FN = 'aicap2Fixture' + process.pid + 'x' + Date.now();   // a new name each run: in no file git can grep
const DIFF = `diff --git a/arena_app.js b/arena_app.js
--- a/arena_app.js
+++ b/arena_app.js
@@ -10,0 +11,7 @@
+// loop over the cards
+// const old = makeBoardCard(id);
+try{ console.warn('x'); }catch(e){}
+console.log('here');
+// TODO tidy
+function ${FN}(){ return 1; }
+// 2026-12-16 (AICAP2): a dated reason stays
diff --git a/tests/x-2026-12-16.js b/tests/x-2026-12-16.js
--- a/tests/x-2026-12-16.js
+++ b/tests/x-2026-12-16.js
@@ -1,0 +2,2 @@
+console.log('a test prints');
+try{ fs.unlinkSync(f); }catch(e){}
`;
const d = cp.spawnSync('python3', ['tools/merge/deslop.py', '-'], {cwd: ROOT, encoding: 'utf8', input: DIFF}), out = d.stdout || '';
const kinds = k=> out.split('\n').filter(l=> l.startsWith(k + ' ')).length;
['narrate', 'dead', 'catch', 'debug', 'todo', 'unused'].forEach(k=> ok(kinds(k) >= 1, `2. deslop names ${k} (${out.split('\n').filter(l=> l.startsWith(k)).join(' | ').slice(0, 120) || 'none'})`));
ok(!/2026-12-16 \(AICAP2\)/.test(out), '2. a dated comment is not a candidate');
ok(!/tests\/x-2026-12-16\.js/.test(out), '2. a test file may print and catch');
ok(/deslop: \d+ candidates/.test(out), '2. it ends with a count');

// 3. shot.py --rev serves a commit from git
const want = cp.execSync('git show HEAD:version.json', {cwd: ROOT, encoding: 'utf8'}).trim();
const got = py(`import sys, urllib.request, importlib.util\nspec = importlib.util.spec_from_file_location('shot', 'tools/shot.py'); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)\nh = m.serve('HEAD'); print(urllib.request.urlopen('http://127.0.0.1:%d/version.json' % h.server_address[1]).read().decode().strip()); h.shutdown()`).stdout.trim();
ok(got === want, `3. shot.py --rev HEAD serves the committed version.json (${got.slice(0, 40)})`);
const sh = fs.readFileSync(path.join(ROOT, 'tools', 'shot.py'), 'utf8');
ok(/'--rev'/.test(sh) && /'--url'/.test(sh) && /'--console'/.test(sh), '3. shot.py has --rev, --url and --console');

// 4. canary.py
const c = cp.spawnSync('python3', ['tools/release/canary.py', '--help'], {cwd: ROOT, encoding: 'utf8'});
ok(c.status === 0 && /--live-rev/.test(c.stdout) && /--base/.test(c.stdout) && /--live-build/.test(c.stdout), '4. canary.py --help names --live-rev, --base, --live-build');
const cmp = py(`import importlib.util, numpy as np\nfrom PIL import Image\nspec = importlib.util.spec_from_file_location('c', 'tools/release/canary.py'); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)\na = ${JSON.stringify(path.join(tmp, 'a.png'))}; b = ${JSON.stringify(path.join(tmp, 'b.png'))}\nImage.new('RGB', (40, 40), (90, 90, 90)).save(a)\nx = np.zeros((40, 40, 3), np.uint8); x[:20] = 200; Image.fromarray(x).save(b)\nprint(m.compare(a, a)[1], round(m.compare(a, b)[1]), m.blank(a), m.blank(b))`).stdout.trim();
ok(cmp === '0.0 100 True False', `4. compare: the same picture moves 0%, a changed one 100%; a flat screen reads blank (${cmp})`);

const st = py(`import importlib.util, os\nspec = importlib.util.spec_from_file_location('c', 'tools/release/canary.py'); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)\nd = ${JSON.stringify(tmp)}; open(os.path.join(d, 'home-live-390.webp'), 'wb').write(b'stale')\nfail = os.path.join(d, 'fail.py'); open(fail, 'w').write('import sys; sys.exit(1)')\nm.SHOT = fail; f, e, x = m.shoot('home', 'live', d, 390, rev='HEAD')\nprint(f is None, os.path.exists(os.path.join(d, 'home-live-390.webp')), bool(x))`).stdout.trim();
ok(st === 'True False True', `4. a crashed shot gives no picture, and an older run's picture is gone (${st})`);
ok(/passed on the retry/.test(fs.readFileSync(path.join(ROOT, 'tools', 'release', 'canary.py'), 'utf8')) && /fails again/.test(fs.readFileSync(path.join(ROOT, '.claude', 'skills', 'release', 'SKILL.md'), 'utf8')), '4. a failing screen is shot once more before it counts (canary.py, release skill)');

// 5. skills
const sk = cp.spawnSync('python3', ['tools/ci/check_skills.py'], {cwd: ROOT, encoding: 'utf8'});
ok(sk.status === 0 && fs.existsSync(path.join(ROOT, '.claude', 'skills', 'root-cause', 'SKILL.md')), '5. the root-cause skill exists and check_skills passes (' + (sk.stdout || '').trim().split('\n').pop() + ')');
ok(/tools\/merge\/deslop\.py/.test(fs.readFileSync(path.join(ROOT, '.claude', 'skills', 'merge-and-test', 'SKILL.md'), 'utf8')), '5. merge-and-test runs deslop');
ok(/tools\/release\/canary\.py/.test(fs.readFileSync(path.join(ROOT, '.claude', 'skills', 'release', 'SKILL.md'), 'utf8')), '5. the release skill runs the canary');

// 6. the music tools: they parse; measure_loops.py on a made-up loop (a 440 Hz tone, 880 whole cycles in 2 s: centre near 440 Hz, mono, seamless)
ok(cp.spawnSync('node', ['--check', 'tools/music/gm_render.mjs'], {cwd: ROOT}).status === 0, '6. gm_render.mjs parses');
ok(cp.spawnSync('python3', ['-m', 'py_compile', 'tools/music/gm_master.py', 'tools/music/measure_loops.py'], {cwd: ROOT}).status === 0, '6. gm_master.py and measure_loops.py compile');
if(cp.spawnSync('ffmpeg', ['-version']).status === 0){
  const dir = path.join(tmp, 'loops'); fs.mkdirSync(dir);
  py(`import numpy as np\nfrom scipy.io import wavfile\nt = np.arange(96000) / 48000; x = (0.3 * np.sin(2 * np.pi * 440 * t) * 32767).astype(np.int16)\nwavfile.write(${JSON.stringify(path.join(dir, '00-tone.wav'))}, 48000, np.stack([x, x], 1))`);
  const mj = path.join(tmp, 'm.json'), r = cp.spawnSync('python3', ['tools/music/measure_loops.py', dir, '--json', mj], {cwd: ROOT, encoding: 'utf8'});
  const m = r.status === 0 ? JSON.parse(fs.readFileSync(mj, 'utf8')).tone : {};
  ok(Math.abs(m.centroid - 440) < 44 && m.corr > 0.999 && m.seam < 99.9 && Math.abs(m.secs - 2) < 1e-6, `6. measure_loops: centre ${m.centroid && m.centroid.toFixed(0)} Hz, corr ${m.corr && m.corr.toFixed(3)}, seam ${m.seam && m.seam.toFixed(1)}`);
} else console.log('  (measure_loops skipped: no ffmpeg)');

fs.rmSync(tmp, {recursive: true, force: true});
console.log(fail ? `aicap2: ${fail} of ${n} FAILED` : `aicap2: all ${n} checks passed`); process.exit(fail ? 1 : 0);
