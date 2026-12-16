#!/usr/bin/env node
// 2026-12-16 (package COUNTPIP1, owner 22:52: "Carnage icon ... context pip says <Meat>-N at the start. But this N drops to 0 slowly overtime as creatures die. When it hits 0, the meat glows
// like how tide glows. Other cards that activate under certain conditions follow the same philosophy"):
//   1. the engine getter pipProgress (read-only): {key, have, need, left, on} for Carnage (only the deaths it saw), Requiem, Plenty / Scarcity, Timbered, Last Stand; `on` is the rule's own test
//   2. the built page: a board Carnage pip reads -3 at play, -1 after two deaths it saw, glows at 0, ignores a death it did not see; a hand Carnage pip reads -3;
//      a condition skill (Last Stand) is dim while off and lit while on; one shared glow class (.p2-on); no new animation
//   3. no rule changed: the engine getter is not called by any rule (card-matrix golden / determinism run on their own)
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness.js');
const ROOT = H.ROOT, E = H.Engine;
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const so = H.sideOf, U = (id, effects, o)=> Object.assign({id, name: id, attack: 0, health: 50, wait: 0, cost: 0, effects}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {'cp-carn': U('cp-carn', {carnage: 3}, {health: 500, wait: 9}), 'cp-req': U('cp-req', {requiem: 2}, {health: 500, wait: 9}), 'cp-weak': U('cp-weak', {}, {health: 1, wait: 9}),
  'cp-plenty': U('cp-plenty', {plenty: true}, {health: 50, wait: 9}), 'cp-scar': U('cp-scar', {scarcity: true}, {health: 50, wait: 9}), 'cp-last': U('cp-last', {lastStand: true}, {health: 50, wait: 9}),
  'cp-timb': U('cp-timb', {timbered: true}, {health: 50, wait: 9}), 'cp-swarm': U('cp-swarm', {swarm: true}, {health: 50, wait: 9}), 'cp-rage': U('cp-rage', {rage: true}, {health: 50, wait: 9}), 'cp-desp': U('cp-desp', {desperado: true}, {health: 50, wait: 9}), 'cp-day': U('cp-day', {diurnal: true}, {health: 50, wait: 9})});
const mk = ()=>{ const e = E.makeSimEngine(defs, H.seededRng(7), {rules: {}}); return {e, P: {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}}; };
const all = pl=> [].concat(pl.row.left, pl.row.center, pl.row.right);
let slotN = 0; const put = (e, P, pid, id)=>{ const pl = P[pid], c = e.makeBoardCard(id); c.slot = slotN++ % 7 - 3; c._seenAt = c.slot; const cs = all(pl).concat(c);
  pl.row.center = cs.filter(x=> x.slot === 0); pl.row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); pl.row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot); e.syncSlots(pl); return c; };
const spawn = (w, pid, id)=> put(w.e, w.P, pid, id);
const prog = (w, pid, c, k)=> w.e.pipProgress(w.P, pid, c).find(x=> x.key === k);
// 1. engine
{ const w = mk(); w.P[1].deck = []; w.P[2].deck = []; const foes = [0, 1, 2, 3].map(()=> spawn(w, 2, 'cp-weak', 'left')), c = spawn(w, 1, 'cp-carn');
  let r = prog(w, 1, c, 'carnage'); ok(r && r.have === 0 && r.need === 3 && r.left === 3 && !r.on, 'Carnage 3 at play: 0 of 3, left 3 ' + JSON.stringify(r));
  const dead = (x)=> w.e.debugDamage(w.P, so, x.uid, 9, {}, []); dead(foes[0]); dead(foes[1]); w.e.syncPhaseStats(w.P, so, []);
  r = prog(w, 1, c, 'carnage'); ok(r.have === 2 && r.left === 1 && !r.on, 'after two deaths it saw: left 1 ' + JSON.stringify(r));
  dead(foes[2]); w.e.syncPhaseStats(w.P, so, []); r = prog(w, 1, c, 'carnage'); ok(r.left === 0 && r.on && c.carnageSeen === 3, 'after the third: left 0, on');
  ok(r.on === w.e.en6StatesOn(defs['cp-carn'].effects, w.P[1], w.P[2], c).includes('carnage'), 'on is the rule\'s own test (en6StatesOn)');
  ok(prog(w, 1, c, 'tally') === undefined, 'a skill the unit lacks has no row'); }
{ const w = mk(); w.P[1].deck = []; w.P[2].deck = []; const old = [0, 1, 2].map(()=> spawn(w, 2, 'cp-weak', 'left')); old.forEach(x=> w.e.debugDamage(w.P, so, x.uid, 9, {}, [])); const c = spawn(w, 1, 'cp-carn'); w.e.syncPhaseStats(w.P, so, []);
  ok(prog(w, 1, c, 'carnage').left === 3 && !prog(w, 1, c, 'carnage').on, 'a death it did not see (before it came) does not count'); }
{ const w = mk(); w.P[1].deck = []; w.P[2].deck = []; const foe = spawn(w, 2, 'cp-weak', 'left'), mine = spawn(w, 1, 'cp-weak', 'right'), c = spawn(w, 1, 'cp-req');
  let r = prog(w, 1, c, 'requiem'); ok(r.need === 2 && r.left === 2, 'Requiem 2: left 2'); w.e.debugDamage(w.P, so, foe.uid, 9, {}, []); w.e.debugDamage(w.P, so, mine.uid, 9, {}, []); w.e.syncPhaseStats(w.P, so, []);
  r = prog(w, 1, c, 'requiem'); ok(r.left === 0 && r.on, 'Requiem: both sides\' deaths count, on at 2'); }
{ const w = mk(); w.P[1].deck = []; w.P[2].deck = []; const p = spawn(w, 1, 'cp-plenty'), s = spawn(w, 1, 'cp-scar'), l = spawn(w, 1, 'cp-last'), t = spawn(w, 1, 'cp-timb'); w.P[1].hand = [{uid: 1, defId: 'cp-weak'}, {uid: 2, defId: 'cp-weak'}];
  ok(prog(w, 1, p, 'plenty').left === 2 && !prog(w, 1, p, 'plenty').on, 'Plenty: 2 cards in hand, 4 needed: left 2'); ok(prog(w, 1, s, 'scarcity').left === 1, 'Scarcity: 2 cards, 1 allowed: left 1');
  w.P[1].hand = [{uid: 1, defId: 'cp-weak'}]; ok(prog(w, 1, s, 'scarcity').on && prog(w, 1, s, 'scarcity').left === 0, 'Scarcity on at 1 card');
  const hq = w.P[1].hq; hq.maxHp = 30; hq.hp = 30; ok(prog(w, 1, l, 'lastStand').left === 20 && !prog(w, 1, l, 'lastStand').on, 'Last Stand: 30 Health, the line at 10: left 20'); hq.hp = 10; ok(prog(w, 1, l, 'lastStand').left === 0 && prog(w, 1, l, 'lastStand').on, 'Last Stand on at the line');
  w.P[1].lumber = 1; ok(prog(w, 1, t, 'timbered').left === 2, 'Timbered: 1 Lumber of 3, left 2'); w.P[1].lumber = 3; ok(prog(w, 1, t, 'timbered').on, 'Timbered on at 3 Lumber'); }
{ const w = mk(); const c = spawn(w, 1, 'cp-swarm'); ok(w.e.pipProgress(w.P, 1, c).length === 0, 'Swarm (a per-ally bonus, no threshold) has no count row'); }
{ const w = mk(); w.P[1].deck = []; w.P[2].deck = []; const r = spawn(w, 1, 'cp-rage'), d = spawn(w, 1, 'cp-desp'); r.maxHp = 20; r.hp = 20; d.maxHp = 20; d.hp = 20;
  let a = prog(w, 1, r, 'rage'), b = prog(w, 1, d, 'desperado'); ok(a.left === 11 && !a.on && b.left === 15 && !b.on, 'Rage 20 Health (raging below 10): 11 to lose; Desperado: 15 to lose ' + JSON.stringify([a, b]));
  r.boon = 'wildRage'; ok(prog(w, 1, r, 'rage').left === 6, 'Wild Rage: raging under 3/4, so 20 Health is 6 to lose (' + prog(w, 1, r, 'rage').left + ')'); delete r.boon;
  r.hp = 9; d.hp = 5; a = prog(w, 1, r, 'rage'); b = prog(w, 1, d, 'desperado'); ok(a.on && a.left === 0 && b.on && b.left === 0, 'Rage below half and Desperado at a quarter: on'); }
{ const e = E.makeSimEngine(defs, H.seededRng(7), {rules: {phase: 'cycle', phaseLen: 3}}), P = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}; P[1].deck = []; P[2].deck = []; const w = {e, P};
  const c = spawn(w, 1, 'cp-day'); const ev = []; const seen = []; for(let r = 1; r <= 7; r++){ e.roundStart(P, r, so, {}, ev); const x = prog(w, 1, c, 'diurnal'); seen.push(e.getPhase() + ':' + (x ? x.left : '-')); }
  ok(seen.join() === 'day:0,day:0,day:0,night:3,night:2,night:1,day:0', 'Diurnal: rounds left until day, counted from the engine\'s phase step (' + seen.join() + ')'); }
// the getter is not read by any rule
{ const src = fs.readFileSync(path.join(ROOT, 'bramblewood-engine.js'), 'utf8'); ok((src.match(/pipProgress/g) || []).length === 2, 'pipProgress is defined and exported only (no rule calls it)'); }
// 2. the built page
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1');";
(async()=>{
  ok(/COUNTPIP1/.test(fs.readFileSync(path.join(ROOT, 'docs/CHANGELOG.md'), 'utf8')), 'CHANGELOG has the COUNTPIP1 entry');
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
  await pg.waitForFunction("typeof abilityBadges === 'function' && typeof makeSimEngine === 'function' && typeof getCardDefs === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(1000);
  const st = await pg.evaluate(()=>{ const o = {}, so = id=> id === 1 ? 'A' : 'B';
    const U = (id, effects, h)=> ({id, name: id, attack: 0, health: h || 50, wait: 0, cost: 0, effects});
    const D = Object.assign({}, getCardDefs(), {'cp-carn': U('cp-carn', {carnage: 3}, 500), 'cp-weak': U('cp-weak', {}, 1), 'cp-last': U('cp-last', {lastStand: true})});
    const eng = makeSimEngine(D, mulberry32(5), {rules: {}}); const P = {1: eng.newPlayer(1, {}), 2: eng.newPlayer(2, {})}; P[1].deck = []; P[2].deck = [];
    matchState = {engine: eng, players: P, speedMult: 1, over: false, _hasTide: false};
    const all = pl=> [].concat(pl.row.left, pl.row.center, pl.row.right); let slotN = 0;
    const sp = (pid, id)=>{ const pl = P[pid], c = eng.makeBoardCard(id); c.slot = slotN++ % 7 - 3; c._seenAt = c.slot; const cs = all(pl).concat(c); pl.row.center = cs.filter(x=> x.slot === 0); pl.row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); pl.row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot); eng.syncSlots(pl); return c; };
    const foes = [0, 1, 2, 3].map(()=> sp(2, 'cp-weak')), car = sp(1, 'cp-carn'), last = sp(1, 'cp-last'); let cur = car; const real = currentCardByUidSafe; window.currentCardByUidSafe = ()=> cur;
    const html = (d, c, hand)=>{ cur = c; const t = document.createElement('div'); t.innerHTML = abilityBadges(d, hand ? {hand: true, compact: true} : {live: {uid: c.uid, pid: 1, wait: 0, en5On: String(c._en5On || '')}}); return t; };
    const pip = (h, k)=> h.querySelector(`[data-p2="${k}"]`), info = p=> p ? {n: (p.querySelector('.p2-n') || {}).textContent || null, on: p.classList.contains('p2-on'), off: p.classList.contains('p2-off'), tip: p.getAttribute('title')} : null;
    o.play = info(pip(html(D['cp-carn'], car), 'carnage')); o.icon = !!(html(D['cp-carn'], car).textContent.includes('🍖') || html(D['cp-carn'], car).querySelector('[data-ik="carnage"]'));
    eng.debugDamage(P, so, foes[0].uid, 9, {}, []); eng.debugDamage(P, so, foes[1].uid, 9, {}, []); eng.syncPhaseStats(P, so, []); o.two = info(pip(html(D['cp-carn'], car), 'carnage'));
    eng.debugDamage(P, so, foes[2].uid, 9, {}, []); eng.syncPhaseStats(P, so, []); o.zero = info(pip(html(D['cp-carn'], car), 'carnage'));
    o.sharedGlow = !!(pip(html(D['cp-carn'], car), 'carnage') || {classList: {contains: ()=> false}}).classList.contains('p2-on'); o.glowCss = [...document.styleSheets].some(s=>{ try{ return [...s.cssRules].some(r=> r.selectorText === '.p2-pip.p2-on'); }catch(e){ return false; } });
    { const el = pip(html(D['cp-carn'], car), 'carnage'); const w = document.createElement('div'); w.className = 'badges'; w.appendChild(el.cloneNode(true)); document.body.appendChild(w); const q = w.querySelector('.p2-pip.p2-on > .ab-sk.zeit-live'); o.ringOnce = !!q && getComputedStyle(q).boxShadow === 'none'; o.hasEn5 = String(car._en5On || '').includes('carnage'); w.remove(); }
    o.hand = info(pip(html(D['cp-carn'], car, true), 'carnage')); // a hand card: the count is the fight's (a Carnage card in hand has seen nothing: -3)
    { const real = window.viewerHandPid; let asked = null; window.viewerHandPid = m=> (asked = 2); html(D['cp-carn'], car, true); window.viewerHandPid = real; o.handPid = asked; }
    o.sig = typeof cp1Sig === 'function';
    // a condition skill: Last Stand dim while off, lit while on
    const hq = P[1].hq; hq.maxHp = 30; hq.hp = 30; eng.syncPhaseStats(P, so, []); o.lsOff = info(pip(html(D['cp-last'], last), 'lastStand')); hq.hp = 8; eng.syncPhaseStats(P, so, []); o.lsOn = info(pip(html(D['cp-last'], last), 'lastStand'));
    window.currentCardByUidSafe = real; return o; });
  ok(st.play && st.play.n === '−3' && !st.play.on && st.play.off, 'Carnage pip at play: -3, dim ' + JSON.stringify(st.play));
  ok(st.two && st.two.n === '−1' && !st.two.on, 'after two enemy deaths it saw: -1 ' + JSON.stringify(st.two));
  ok(st.zero && st.zero.n === null && st.zero.on, 'at 0: no number, glowing (p2-on) ' + JSON.stringify(st.zero));
  ok(st.play.tip && /3/.test(st.play.tip) && st.zero.tip && !/more/.test(st.zero.tip), 'the tooltip says how many more, then "awake" ' + (st.play && st.play.tip) + ' | ' + (st.zero && st.zero.tip));
  ok(st.glowCss && st.sharedGlow, 'the glow is the one shared class .p2-on');
  ok(st.hand && st.hand.n === '−3' && st.hand.off, 'a hand Carnage card shows -3 ' + JSON.stringify(st.hand));
  ok(st.lsOff && st.lsOff.n === '−20' && st.lsOff.off && !st.lsOff.on, 'Last Stand (30 Health, the line at 10): -20, dim ' + JSON.stringify(st.lsOff));
  ok(st.lsOn && st.lsOn.on && !st.lsOn.n, 'Last Stand lit once the bramble is at the line ' + JSON.stringify(st.lsOn));
  ok(st.hasEn5 && st.ringOnce, 'lit at 0 with the engine\'s own en5On: the chip inside the pip draws no second ring ' + st.hasEn5 + ' ' + st.ringOnce);
  ok(st.handPid === 2, 'a hand pip asks for the viewer\'s hand side (viewerHandPid)');
  ok(st.icon, 'the Carnage pip carries the meat icon');
  ok(st.sig, 'the row signature carries the counts (cp1Sig)');
  ok(!errs.length, 'no page errors ' + JSON.stringify(errs.slice(0, 2)));
  await b.close(); srv.close();
  console.log(fail ? `countpip1: ${fail} FAILED of ${n}` : `countpip1: all ${n} passed`); process.exit(fail ? 1 : 0);
})();
