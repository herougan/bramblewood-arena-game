// 2026-12-16 (package A11Y2, objectives G2 G3; playwright): the scan (tools/ui/a11y.js) finds no text under 4.5:1 (large 3:1) and no tap target under 24 px (main buttons 44 tall) on a slice of
// screens at 390 and 1366 (light and dark); it sees a planted pale text and a planted tiny button; TESTDEBT3-BUG4 (the profile's "Other sign-in" link is a 40 px target) and
// TESTDEBT3-BUG5 (360 x 640 with Admin on: the 🧭 and ⛶ share a row, the 🚨 sits under the ⛶). Needs index.html built.
'use strict';
const cp = require('child_process'), path = require('path'), fs = require('fs');
let fails = 0; const ok = (c, m)=>{ if(!c){ fails++; console.log('FAIL ' + m); } else console.log('ok   ' + m); };
const out = '/tmp/a11y2-test.json'; fs.rmSync(out, {force: true});
const r = cp.spawnSync('node', [path.join(__dirname, '..', 'tools', 'ui', 'a11y.js'), '--only', '^(home|profile|shop|deck) 390 light guest$|^(home|codex-brambles) 390 dark guest$|^(home|profile) 1366 light guest$', '--out', out], {encoding: 'utf8', timeout: 900000});
const rows = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : [];
ok(rows.length === 8, 'the scan covered ' + rows.length + ' of 8 screen states');
ok(rows.reduce((a, x)=> a + x.tested, 0) > 300, 'it measured many text leaves (' + rows.reduce((a, x)=> a + x.tested, 0) + ')');
for(const x of rows) ok(x.r.length === 0, x.c + ': ' + (x.r.map(y=> y.kind + ' ' + y.msg).join(' | ').slice(0, 300) || 'clean'));
const L = require('../tools/modesweep/lib.js'), A = require('../tools/ui/a11y.js');
(async()=>{ const s = await L.serve(), url = `http://127.0.0.1:${s.address().port}/index.html`, b = await L.pwLib().chromium.launch({args: ['--no-sandbox']});
  let pg = await L.open(b, url, 390, 844, {}); await pg.evaluate(()=>{ switchTab('home'); const d = document.createElement('div'); d.id = 'plant'; d.style.cssText = 'position:fixed;left:10px;top:300px;z-index:99999;background:#fff;padding:8px';
    d.innerHTML = '<span style="color:#cfcfcf;font:16px sans-serif">Planted pale words</span><br><button style="width:14px;height:14px;padding:0">x</button>'; document.body.appendChild(d); });
  await pg.waitForTimeout(600); const q = await pg.evaluate(A.SCAN);
  ok(q.out.some(x=> x.kind === 'tap' && /14x14/.test(x.msg)), 'the scan reports a planted 14 x 14 button');
  ok(q.leaves.some(l=> /Planted pale/.test(l.label)), 'the scan collects the planted text for the pixel check');
  await pg.ctx.close();
  // BUG4: the profile's "Other sign-in" link (profileGoogleBtn once Google's own button is up) is a real target
  pg = await L.open(b, url, 390, 844, {}); await pg.evaluate(()=>{ switchTab('profile'); }); await pg.waitForTimeout(1500);
  const g = await pg.evaluate(()=>{ const e = document.getElementById('profileGoogleBtn'); if(!e) return null; e.classList.remove('gsi-btn'); e.classList.add('auth-other-link'); e.textContent = 'Other sign-in'; e.hidden = false; const r = e.getBoundingClientRect(); return {w: r.width, h: r.height}; });
  ok(g && g.h >= 40 && g.w >= 40, 'profileGoogleBtn as the "Other sign-in" link is ' + (g && Math.round(g.w) + 'x' + Math.round(g.h)) + ' (>= 40 x 40)'); await pg.ctx.close();
  // BUG5: 360 x 640, Admin on
  pg = await L.open(b, url, 360, 640, {}); await pg.evaluate(()=>{ adminModeEnabled = true; playSubTab = 'conquest'; switchTab('play'); }); await pg.waitForTimeout(3000);
  const m = await pg.evaluate(()=>{ const f = i=>{ const e = document.getElementById(i); if(!e) return null; const r = e.getBoundingClientRect(); return {l: r.left, t: r.top, r: r.right, b: r.bottom}; }; return {w: f('conquestWorldBtn'), fs: f('conquestFsBtn'), a: f('conquestAdminBtn')}; });
  ok(m.w && m.fs && m.a && Math.abs(m.w.t - m.fs.t) < 2 && Math.abs(m.a.t - m.fs.t) < 2 && m.w.r <= m.a.l + 1 && m.a.r <= m.fs.l + 1 && m.fs.r <= 360, /* 2026-12-25 (BATCHFIX2): MAPUI1 put the map's buttons, 🚨 too, on the name's row in the top bar */ '360 x 640, Admin on: 🧭 🚨 ⛶ on one row, apart, on screen ' + JSON.stringify(m));
  await b.close(); s.close(); console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0); })();
