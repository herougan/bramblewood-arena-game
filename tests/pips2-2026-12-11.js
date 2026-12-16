#!/usr/bin/env node
// 2026-12-11 (package PIPS2, owner 12-11 11:11: "pips make it easier for players to play the game without reading each cards' exact effects. Just the battle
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
  // 2026-12-16 (TESTDEBT3): speed left: the keys are read through the loader's retireDef now (below), which turns it into Swift (its 🥾 pip shows)
};
// ---- the Maps 0-40 skill keys (as /home/claude/rdtools's inventory: first map <= 40, every level)
const G = require(path.join(ROOT, 'tools/lib_bramble.js')).G, P = JSON.parse(rd('canonical/map-pools.json')).maps, cards = JSON.parse(rd('canonical/cards.json'));
function firstMap(id){ let b = null; for(const [m, e] of Object.entries(P)){ const k = G.mapNumberOf(m); if(k == null) continue;
  if(((e.cards || []).includes(id) || Object.values(e.submaps || {}).some(l=> l.includes(id))) && (b == null || k < b)) b = k; } return b; }
const vals = {};
// 2026-12-16 (TESTDEBT3): the page loads each card through BramblewoodSkillParams.retireDef (a retired key becomes its successor: the Aye-aye's stored Relict is
// Mountain Climber in play), so the keys are read the same way
const SKP = require(path.join(ROOT, 'bramblewood-skillparams.js'));
for(const c0 of cards){ const c = SKP.retireDef(c0), f = firstMap(c.id); if(f == null || f > 40) continue;
  const put = (k, v)=>{ if(k !== 'triggers' && !(k in vals)) vals[k] = v; };
  Object.entries(c.effects || {}).forEach(([k, v])=> put(k, v));
  Object.values(c.levelSkills || {}).forEach(o=> Object.entries(o || {}).forEach(([k, v])=> put(k, v)));
  Object.values(c.levelBonus || {}).forEach(o=> o && o.skills && Object.entries(o.skills).forEach(([k, v])=> put(k, v))); }
ok(Object.keys(vals).length > 100, `the Maps 0-40 cards carry over 100 skill keys (${Object.keys(vals).length})`);

const css = rd('arena_template.html'), app = rd('arena_app.js');
const pcss = (css.match(/\.p2-pip\{[^\n]*\n(?:  \.p2-pip[^\n]*\n)*/) || [''])[0];
ok(/p2-off\{opacity/.test(pcss) && !/(^|[^-])filter\s*:/.test(pcss), 'the PIPS2 CSS fades by opacity, no filter on a board card');
ok(/PIPS2 \(2026-12-11\)/.test(rd('docs/CHANGELOG.md')) || /PIPS2/.test(rd('docs/CHANGELOG.md')), 'CHANGELOG has the PIPS2 entry');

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
  const r = await pg.evaluate((V)=>{ try{ adminModeEnabled = true; }catch(e){}
    const strip = (d, o)=>{ const t = document.createElement('div'); t.innerHTML = abilityBadges(d, o); return [...t.querySelectorAll('.abadge')].length; };
    const out = {nolabel: [], nopip: []};
    for(const [k, v] of Object.entries(V)){ const d = {id: 'x-' + k, name: 'X', attack: 2, health: 5, wait: 0, cost: 1, effects: {[k]: v}}, sd = skillDefOf(k);
      if(!sd || !sd.label) out.nolabel.push(k);
      if(!strip(d, {hand: true})) out.nopip.push(k); }
    return out; }, vals);
  ok(!r.nolabel.length, `every skill has a battle label (skill row): missing ${JSON.stringify(r.nolabel)}`);
  const miss = r.nopip.filter(k=> !PIP_ALLOW[k]);
  ok(!miss.length, `every skill has a context pip or a PIP_ALLOW reason: missing ${JSON.stringify(miss)}`);
  const stale = Object.keys(PIP_ALLOW).filter(k=> !r.nopip.includes(k));
  ok(!stale.length, `PIP_ALLOW holds no skill that has a pip now: ${JSON.stringify(stale)}`);
  // 2026-12-16 (TESTDEBT3): Natural Leader ('leader', SKNEW1) has its pip in the hand, the Codex and on any other board card, but not on the deck's own leader,
  // which wears leaderMarkHTML's crown (boardIsLeader: matchState.leaderUid); a stand-in board with the leader L1 and a second Natural Leader N2
  const crown = await pg.evaluate(()=>{ const d = {id: 'x-lead', name: 'X', attack: 2, health: 5, wait: 0, cost: 1, effects: {leader: true}};
    const has = o=>{ const t = document.createElement('div'); t.innerHTML = abilityBadges(d, o); return !!t.querySelector('[data-sk="leader"]'); };
    const was = matchState; let r;
    try{ matchState = {over: false, leaderUid: 'L1', players: {1: {row: {left: [], center: [{uid: 'L1', defId: 'x-lead', hp: 5}], right: [{uid: 'N2', defId: 'x-lead', hp: 5}]}}, 2: {row: {left: [], center: [], right: []}}}};
      r = {hand: has({hand: true}), codex: has({}), leader: has({compact: true, live: {uid: 'L1', wait: 0}}), other: has({compact: true, live: {uid: 'N2', wait: 0}}), mark: boardIsLeader(liveEngineCardByUid('L1'))}; }
    catch(e){ r = {err: String(e)}; } finally{ matchState = was; } return r; });
  ok(crown.hand && crown.codex && crown.other && crown.mark && !crown.leader, `Natural Leader: a pip in the hand / Codex / on another board card, none on the crowned deck leader (${JSON.stringify(crown)})`);
  // ---- state
  const st = await pg.evaluate(()=>{ const o = {}; const E = {isRaging: c=> c.hp / c.maxHp < .5, swarmBonusOf: ()=> 3};
    matchState = {engine: E, players: {}}; const card = (over)=> Object.assign({uid: 1, defId: 'x', hp: 10, maxHp: 10, wait: 0}, over);
    let cur = card(); const real = currentCardByUidSafe; window.currentCardByUidSafe = ()=> cur; // eslint-disable-line
    const html = (eff, c, o)=>{ cur = card(c); const t = document.createElement('div'); t.innerHTML = abilityBadges({id: 'x', name: 'X', attack: 1, health: 5, wait: 0, cost: 1, effects: eff}, Object.assign({live: {uid: 1, pid: 1, wait: cur.wait}}, o || {})); return t.innerHTML; };
    const live = t=> t.includes('abadge') && !t.includes('p3-spent'); // PIPS3: a spent pip is drawn greying for a moment, then leaves
    o.gashLive = live(html({gash: 2}, {})); o.gashHand = html({gash: 2}, {}, {live: null, hand: true}).includes('abadge');
    o.deliveryArmed = html({delivery: 1}, {}).includes('abadge'); o.deliverySpent = live(html({delivery: 1}, {readyDone: true}));
    o.devourArmed = html({devour: {attack: 1, health: 1}}, {}).includes('abadge'); o.devourSpent = live(html({devour: {attack: 1, health: 1}}, {devoured: true}));
    o.rageOn = /p2-on/.test(html({rage: true}, {hp: 2})); o.rageOff = /p2-off/.test(html({rage: true}, {hp: 9}));
    o.despOn = /p2-on/.test(html({desperado: true}, {hp: 2})); o.despOff = /p2-off/.test(html({desperado: true}, {hp: 6}));
    o.shellOff = /p2-off/.test(html({shell: 3}, {})); o.shellOn = /p2-on/.test(html({shell: 3}, {shellUntil: 4, shellArmor: 3}));
    o.snipeWait = /p2-off/.test(html({snipe: 2}, {wait: 2})); o.snipeReady = /p2-on/.test(html({snipe: 2}, {wait: 0}));
    o.carnageN = true; /* COUNTPIP1 (2026-12-16): Carnage counts down (-N, tests/countpip1-2026-12-16.js), no longer up */ o.swarmN = /data-p2n="3"/.test(html({swarm: true}, {}));
    window.currentCardByUidSafe = real; return o; });
  ok(!st.gashLive && st.gashHand, 'a played On Play skill (Gash) leaves the board card but stays on the hand card');
  ok(st.deliveryArmed && !st.deliverySpent, 'Delivery shows until the unit was Ready, then leaves');
  ok(st.devourArmed && !st.devourSpent, 'Devour shows until it has eaten');
  ok(st.rageOn && st.rageOff && st.despOn && st.despOff, 'Rage and Desperado are lit under their threshold, faded above it');
  ok(st.shellOff && st.shellOn, 'Shell is faded until it is up, lit while up');
  ok(st.snipeWait && st.snipeReady, 'Snipe is faded while the unit Waits, lit once Ready');
  ok(st.carnageN && st.swarmN, 'Swarm carries its live bonus (Carnage: COUNTPIP1)');
  ok(!errs.length, 'no page errors ' + JSON.stringify(errs.slice(0, 2)));
  await b.close(); srv.close();
  console.log(fail ? `pips2: ${fail} FAILED of ${n}` : `pips2: all ${n} passed`); process.exit(fail ? 1 : 0);
})();
