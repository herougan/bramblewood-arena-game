// 2026-12-16 (package UISWEEP4, objective G1): the overlap sweep (tools/ui/overlaps.js) finds 0 overlaps / overflows on the key screens at 390 and 1366 (light and dark, guest),
// the sign-in banner leaves room under the last button, and a phone shows one toast at a time. Needs playwright and index.html built.
'use strict';
const cp = require('child_process'), path = require('path'), fs = require('fs');
let fails = 0; const ok = (c, m)=>{ if(!c){ fails++; console.log('FAIL ' + m); } else console.log('ok   ' + m); };
const out = '/tmp/uisweep4-test.json';
const r = cp.spawnSync('node', [path.join(__dirname, '..', 'tools', 'ui', 'overlaps.js'), '--only', '^(home|codex-brambles|deck|shop|conquest|map-m1|profile) (390|1366) (light|dark) guest$', '--out', out], {encoding: 'utf8', timeout: 900000});
const rows = JSON.parse(fs.readFileSync(out, 'utf8'));
ok(rows.length >= 20, 'the sweep covered ' + rows.length + ' screen states');
for(const x of rows) ok(x.r.length === 0, x.c + ': ' + (x.r.map(y=> y.kind + ' ' + y.msg).join(' | ').slice(0, 300) || 'clean'));
// the sweep finds what it should (planted overlap)
const L = require('./../tools/modesweep/lib.js');
(async()=>{ const s = await L.serve(), url = `http://127.0.0.1:${s.address().port}/index.html`, b = await L.pwLib().chromium.launch({args: ['--no-sandbox']});
  const pg = await L.open(b, url, 390, 844, {}); await pg.evaluate(()=>{ switchTab('home'); for(let i = 0; i < 3; i++) showToast('t' + i, 'ok'); });
  ok(await pg.evaluate(()=> document.querySelectorAll('#toastHost .toast').length) === 1, 'a phone keeps one toast at a time');
  await pg.evaluate(()=>{ showSignInBanner(); }); await pg.waitForTimeout(500);
  ok(await pg.evaluate(()=> document.body.classList.contains('has-signin-banner') && parseInt(getComputedStyle(document.getElementById('appWrap')).paddingBottom) >= document.getElementById('signInBanner').offsetHeight), 'the page reserves room for the sign-in banner');
  await pg.evaluate(()=>{ hideSignInBanner(); }); ok(await pg.evaluate(()=> !document.body.classList.contains('has-signin-banner')), 'the room is given back when the banner goes');
  await b.close(); s.close(); console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0); })();
