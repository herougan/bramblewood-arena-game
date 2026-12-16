#!/usr/bin/env node
// 2026-12-16 (package PERF2, objectives B2 B3): guards for the tap and pack fixes. Static checks on arena_app.js / arena_template.html (the lab, tools/perf/lab.js, measures the numbers).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('  x ' + m); } };
const app = rd('arena_app.js'), css = rd('arena_template.html');
const fn = name => { const i = app.indexOf('function ' + name + '('); if (i < 0) return ''; const j = app.indexOf('\nfunction ', i + 10); return app.slice(i, j < 0 ? i + 8000 : j); };

ok(/perf2-2026-12-16/.test(rd('tests/run-all.sh')), '1. run-all.sh lists this test');
ok(/^## 2026-12-16 Package PERF2\b/m.test(rd('docs/CHANGELOG.md')), '1. CHANGELOG entry');

// ---- B3: the pack answers before anything is rolled
const bp = fn('buyPack');
const iPress = bp.indexOf('packPressFeedback('), iRoll = bp.indexOf('purchasePackOnce('), iSound = bp.indexOf('SoundKit.coinRegister()');
ok(iPress > 0 && iRoll > iPress, '2. buyPack shows the pressed pack before it rolls (purchasePackOnce comes after packPressFeedback)');
ok(iSound > 0 && iSound < iRoll && iSound < bp.indexOf('const run'), '2. the coin sound plays in the tap\'s own task, before the deferred roll');
ok(/requestAnimationFrame\(\(\)=> setTimeout\(go, 0\)\)/.test(bp) && /document\.hidden\) setTimeout\(go, 0\)/.test(bp), '2. the roll runs after the next paint (rAF then a task), at once in a hidden tab');
ok(!/await /.test(bp), '2. no await between the tap and the first feedback');
ok(/id="poPack"/.test(fn('packPressFeedback')) && /po2-pack is-pending/.test(fn('packPressFeedback')), '2. the pressed pack is the #poPack the opener knows');
ok(/\.po2-pack\.is-pending\{animation:po2Press/.test(css) && !/po2Press[^}]*filter/.test(css), '2. the press is a transform-free (translate / rotate / scale) animation, no filter');
ok(/ensureGroup\('pack'\)/.test(fn('renderShop')), '3. the opener script group is fetched while the Shop is open');
ok(/new Image\(\); im\.decoding = 'async'; im\.src = a;/.test(app), '3. the pulled cards\' art loads while the pack is torn');
ok(/later\(\(\)=> showReveal\(\), 650\)/.test(app) && /is-rising'\), 150\)/.test(app), '4. the tear takes 0.65 s (was 1.1 s)');
ok(/po2-open'\)\) ms = 1500/.test(app), '5. the card defs are kept while the opener is open');
ok(/skillMetMemo\.at < 20000 && document\.documentElement\.classList\.contains\('po2-open'\)/.test(app), '5. the met-skills set is kept while the opener is open');
ok(/requestAnimationFrame\(\(\)=>\{ if\(c\.isConnected && cards\[cur\] === c\) c\.focus/.test(app), '6. a card takes focus at the frame, not inside the tap');

console.log(`perf2: ${n - fail}/${n} ok`);
process.exit(fail ? 1 : 0);
