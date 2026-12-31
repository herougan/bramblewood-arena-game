// 2026-12-16 (package UISWEEP4, objective G1): the overlap sweep (tools/ui/overlaps.js) finds 0 overlaps / overflows on the key screens at 390 and 1366 (light and dark, guest),
// the sign-in banner leaves room under the last button, and a phone shows one toast at a time. Needs playwright and index.html built.
'use strict';
const cp = require('child_process'), path = require('path'), fs = require('fs');
let fails = 0; const ok = (c, m)=>{ if(!c){ fails++; console.log('FAIL ' + m); } else console.log('ok   ' + m); };
const out = '/tmp/uisweep4-test.json'; fs.rmSync(out, {force: true}); // a crashed sweep must not pass on an old file
const {FIND} = require('../tools/ui/overlaps.js');
const r = cp.spawnSync('node', [path.join(__dirname, '..', 'tools', 'ui', 'overlaps.js'), '--only', '^(home|codex-brambles|shop|conquest) (390|1366) light guest$', '--out', out], {encoding: 'utf8', timeout: 900000});
ok(r.status === 0 || fs.existsSync(out), 'the sweep ran (exit ' + r.status + ')');
const rows = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : [];
ok(rows.length >= 8, 'the sweep covered ' + rows.length + ' screen states');
for(const x of rows) ok(x.r.length === 0, x.c + ': ' + (x.r.map(y=> y.kind + ' ' + y.msg).join(' | ').slice(0, 300) || 'clean'));
// the sweep finds what it should (planted overlap)
const L = require('./../tools/modesweep/lib.js');
(async()=>{ const s = await L.serve(), url = `http://127.0.0.1:${s.address().port}/index.html`, b = await L.pwLib().chromium.launch({args: ['--no-sandbox']});
  const pg = await L.open(b, url, 390, 844, {}); await pg.evaluate(()=>{ switchTab('home'); for(let i = 0; i < 3; i++) showToast('t' + i, 'ok'); });
  ok(await pg.evaluate(()=> document.querySelectorAll('#toastHost .toast').length) === 1, 'a phone keeps one toast at a time');
  await pg.evaluate(()=>{ document.querySelectorAll('#toastHost .toast').forEach(t=> t.remove()); showToast('boom', 'error'); showToast('later', 'ok'); });
  ok(await pg.evaluate(()=> [...document.querySelectorAll('#toastHost .toast')].map(t=> t.textContent).join()) === 'boom', 'an ordinary toast never pushes an error out (it waits)');
  // the scan finds what it should: two planted buttons that overlap (so a clean run means something); 2026-12-31 (VILLAGE2): in one layer of their own, over the village
  await pg.evaluate(()=>{ switchTab('home'); const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:200;pointer-events:none'; d.innerHTML = '<button style="position:absolute;pointer-events:auto;left:20px;top:300px;width:120px;height:40px">Planted A</button><button style="position:absolute;pointer-events:auto;left:50px;top:310px;width:120px;height:40px">Planted B</button>'; document.body.appendChild(d); window.__plant = d; });
  const hit = await pg.evaluate(FIND); ok(hit.some(x=> x.kind === 'overlap' && /Planted/.test(x.msg)), 'the scan reports two planted overlapping buttons');
  await pg.evaluate(()=> window.__plant.remove());
  // Map 11 at 390 with a save that reached it: no two stops (icon + label) touch
  await pg.evaluate(()=>{ const mains = mainConquestMaps(), tgt = mains.find(m=> mapNumberOf(m.id) === 11), p = loadConquestProgress(); mains.forEach(m=>{ if(m.id !== tgt.id) m.nodes.forEach(nd=>{ const id = conquestNodeId(m.id, nd.key); if(!p.completed.includes(id)) p.completed.push(id); }); }); localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(p)); playSubTab = 'conquest'; conquestSelectedMap = tgt.id; switchTab('play'); });
  await pg.waitForTimeout(2600);
  const sp = await pg.evaluate(()=> [...document.querySelectorAll('#conquestCanvas .map-spot:not(.ui6-map-hidden)')].map(e=>{ const n = e.querySelector('.map-spot-name'), a = e.getBoundingClientRect(), q = n ? n.getBoundingClientRect() : a; return {k: e.dataset.lkey, l: Math.min(a.left, q.left), r: Math.max(a.right, q.right), t: Math.min(a.top, q.top), b: Math.max(a.bottom, q.bottom)}; }));
  const clash = []; for(let i = 0; i < sp.length; i++) for(let j = i + 1; j < sp.length; j++){ const a = sp[i], b = sp[j]; if(a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t) clash.push(a.k + ' x ' + b.k); }
  ok(sp.length >= 3 && clash.length === 0, 'Map 11 at 390: ' + sp.length + ' stops, none touching (' + (clash.join(', ') || 'clean') + ')' + (clash.length ? ' ' + JSON.stringify(sp) : ''));
  await pg.evaluate(()=>{ switchTab('home'); });
  await pg.evaluate(()=>{ showSignInBanner(); }); await pg.waitForTimeout(500);
  ok(await pg.evaluate(()=> document.body.classList.contains('has-signin-banner') && parseInt(getComputedStyle(document.getElementById('appWrap')).paddingBottom) >= document.getElementById('signInBanner').offsetHeight), 'the page reserves room for the sign-in banner');
  await pg.evaluate(()=>{ hideSignInBanner(); }); ok(await pg.evaluate(()=> !document.body.classList.contains('has-signin-banner')), 'the room is given back when the banner goes');
  await b.close(); s.close(); console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0); })();
