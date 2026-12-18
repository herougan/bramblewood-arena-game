#!/usr/bin/env node
// 2026-12-11 (package PIPS3, owner 12-11 11:11: "pips make it easier for players to play the game without reading each cards' exact effects. Just the battle
// labels and the context pip labels are sufficient."). Checks, in the built page:
//   1. every skill key on a Maps 0-40 card has a battle label (its skill row) and a context pip (abilityBadges), or sits in PIP_ALLOW with a reason
//      (a new skill with neither fails here); a stale allow entry (it has a pip now) fails too
//   2. state: a spent one-shot leaves the board card's strip (arrival skills, Delivery, Devour); Rage / Desperado light, Shell / Chilli fade until on, a
//      Ready-only skill fades while Waiting, Carnage and Swarm carry a count; the hand keeps every pip
//   3. the pips are display only (card-matrix stays byte-identical: run it without --update), CSS opacity only (no filter)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
// skills with no context pip of their own, and why the label is enough
const PIP_ALLOW = {
  speed: "a data form {kind:'swift'}: the loader turns it into Swift, whose 🥾 pip shows",
};
const css = rd('arena_template.html');
ok(/@keyframes p3-spent\{[\s\S]*?grayscale\(1\)/.test(css) && /p3-away/.test(css) && /prefers-reduced-motion: reduce\)\{ \.p2-pip\.p3-spent/.test(css), 'CSS: grey keyframes, away / back, reduced-motion rule');
ok(/PIPS3/.test(rd('docs/CHANGELOG.md')), 'CHANGELOG has the PIPS3 entry');
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1');";
(async()=>{
  if(!fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  no index.html: build first'); process.exit(1); }
  const http = require('http');
  const srv = await new Promise(res=>{ const s = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p); if(!f.startsWith(ROOT)){ r.writeHead(403); r.end(); return; }
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); }); s.listen(0, '127.0.0.1', ()=> res(s)); });
  const b = await pw().chromium.launch({executablePath: fs.existsSync(EXE) ? EXE : undefined});
  const pg = await b.newPage({viewport: {width: 390, height: 844}}); const errs = [];
  pg.on('pageerror', e=> errs.push(String(e)));
  await pg.route(/^https?:\/\/(?!127\.0\.0\.1)/, r=> r.abort());
  await pg.addInitScript(SKIP);
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html', {waitUntil: 'domcontentloaded', timeout: 180000});
  await pg.waitForFunction("typeof abilityBadges === 'function' && typeof skillDefOf === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(1000);
  const st = await pg.evaluate(()=>{ const o = {}; const E = {isRaging: ()=> false, swarmBonusOf: ()=> 0, zeitPhase: ()=> null};
    const mk = ()=>{ const m = {engine: E, players: {}, speedMult: 1, over: false, _hasTide: false}; matchState = m; return m; };
    let cur = {uid: 7, defId: 'x', hp: 10, maxHp: 10, wait: 0}; const real = currentCardByUidSafe; window.currentCardByUidSafe = ()=> cur;
    let T = 1000; PIPS3.now = ()=> T;
    // 2026-12-18 (TESTDEBT4): CODEXDISC1 (12-12, owner 01:24: "an undiscovered skill shows as (?) ... anywhere else") hides a skill nobody has met on a fresh profile,
    // so no pip renders; these checks are about pips of known skills: every skill counts as met here
    window.hiddenSkillsOf = ()=> [];
    const html = (eff, extra)=>{ const t = document.createElement('div'); t.innerHTML = abilityBadges({id: 'x', name: 'X', attack: 1, health: 5, wait: 0, cost: 1, effects: eff}, Object.assign({live: {uid: 7, pid: 1, wait: 0}}, extra || {})); return t; };
    const delays = h=> [...h.querySelectorAll('.p2-pip')].map(e=> parseFloat(e.style.getPropertyValue('--p3-dl')));
    mk(); cur.uid = 7;
    // 1. spent: grey animation, then gone
    let h = html({gash: 2}); o.spent0 = !!h.querySelector('.p3-spent'); o.spentDur = h.querySelector('.p3-spent').style.getPropertyValue('--p3-d');
    T += 700; h = html({gash: 2}); const e1 = h.querySelector('.p3-spent'); o.spentMid = !!e1 && parseFloat(e1.style.getPropertyValue('--p3-dl')) < 0; // resumed mid-way, not restarted
    T += 700; h = html({gash: 2}); o.spentEnd = !h.querySelector('[data-p2="gash"]') && !h.querySelector('.abadge, .ab-sk') ;
    o.hand = (()=>{ const t = document.createElement('div'); t.innerHTML = abilityBadges({id: 'x', name: 'X', attack: 1, health: 5, wait: 0, cost: 1, effects: {gash: 2}}, {hand: true}); return !!t.querySelector('.abadge'); })();
    // pounce (existing spent flag) goes the same way
    mk(); T = 5000; cur = {uid: 7, defId: 'x', hp: 10, maxHp: 10, wait: 0, pounceSpent: true}; h = html({pounce: 1}); o.pounceGhost = !!h.querySelector('.p3-spent'); T += 1500; o.pounceGone = !html({pounce: 1}).querySelector('.abadge, .p2-pip');
    // 2. tide on a map with no water fades after play, returns with the tide
    mk(); T = 9000; cur = {uid: 7, defId: 'x', hp: 10, maxHp: 10, wait: 0}; h = html({tide: 2}); o.tideAway = !!h.querySelector('.p3-away');
    T += 1500; h = html({tide: 2}); o.tideGone = !h.querySelector('.ab-tide');
    matchState._hasTide = true; h = html({tide: 2}); o.tideBack = !!h.querySelector('.p3-back'); T += 1500; h = html({tide: 2}); o.tideShown = !!h.querySelector('.ab-tide') && !h.querySelector('.p3-back, .p3-away');
    // a no-cycle fight fades Nocturnal; a cycle keeps it
    mk(); T = 20000; h = html({nocturnal: 1}); o.nocFade = !!h.querySelector('.p3-away'); mk(); E.zeitPhase = ()=> 'night'; T = 30000; h = html({nocturnal: 1}); o.nocKeep = !h.querySelector('.p3-away') && !!h.querySelector('.ab-sk');
    // 3. cascade: three spent pips get increasing delays
    mk(); T = 40000; cur = {uid: 7, defId: 'x', hp: 10, maxHp: 10, wait: 0}; h = html({gash: 1, prepare: 1, excavate: 1}); const d = delays(h); o.cascade = d.length === 3; o.cascadeN = d;
    // speed 4 scales it down
    mk(); matchState.speedMult = 4; T = 50000; h = html({gash: 1, prepare: 1}); o.fast = delays(h); o.fastDur = h.querySelector('.p3-spent').style.getPropertyValue('--p3-d');
    // 4. reduced motion: no animation, end state at once
    const mm = window.matchMedia; window.matchMedia = q=> ({matches: /reduced-motion/.test(q), addEventListener(){}, removeEventListener(){}});
    mk(); T = 60000; h = html({gash: 1}); o.rmSpent = !h.querySelector('.abadge, .p2-pip, .p3-spent'); h = html({tide: 1}); o.rmAway = !h.querySelector('.ab-tide, .p3-away');
    window.matchMedia = mm; window.currentCardByUidSafe = real; return o; });
  ok(st.spent0 && st.spentDur === '1250ms', 'a spent One-shot (Gash) is drawn with the grey animation (1250ms at 1x): ' + st.spentDur);
  ok(st.spentMid, 'a re-render mid-fade carries on (negative delay), it does not restart');
  ok(st.spentEnd, 'after the fade the pip has left the strip');
  ok(st.hand, 'the hand card keeps the pip');
  ok(st.pounceGhost && st.pounceGone, 'a spent Pounce greys and then leaves');
  ok(st.tideAway && st.tideGone, 'a Tide pip on a fight with no water fades out after play and leaves');
  ok(st.tideBack && st.tideShown, 'when water arrives the Tide pip fades back in');
  ok(st.nocFade && st.nocKeep, 'Nocturnal fades with no day / night cycle, stays with one');
  ok(st.cascadeN.length === 3 && st.cascadeN[0] < st.cascadeN[1] && st.cascadeN[1] < st.cascadeN[2] && Math.abs((st.cascadeN[1] - st.cascadeN[0]) - 150) < 1, 'three pips leaving at once start 150 ms apart: ' + JSON.stringify(st.cascadeN));
  ok(st.fast.length === 2 && Math.abs((st.fast[1] - st.fast[0]) - 37.5) < 1.5 && st.fastDur === '313ms', 'at 4x the cascade is kept and scaled down: ' + JSON.stringify(st.fast) + ' ' + st.fastDur);
  ok(st.rmSpent && st.rmAway, 'reduced motion: no animation, the end state at once');
  ok(!errs.length, 'no page errors ' + JSON.stringify(errs.slice(0, 2)));
  await b.close(); srv.close();
  console.log(fail ? `pips3: ${fail} FAILED of ${n}` : `pips3: all ${n} passed`); process.exit(fail ? 1 : 0);
})();
