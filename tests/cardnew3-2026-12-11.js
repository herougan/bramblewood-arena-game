#!/usr/bin/env node
// Package CARDNEW3 (2026-12-11, owner 22:48: "add a carrion fly w/ bloom (when things die, that are not themselves*. The bloomed unit doesn't have
// bloom!)"; he chose "Give it to the Carrion Fly"):
//   1. Bloom's unit condition 'death' (Another dies): a unit other than this one died, either side, while this unit stood on the board, since its
//      last bloom (c.bloomDeath, set in the death sweep, cleared when it blooms). Structures and cages are no units. Copies have no Bloom.
//   2. the Carrion Fly: Flying, Swarm, Bloom (Another dies) from Level 1 (Carrion cut), 1/1 -> 1/3 at Level 10, inside both caps; 3. its price
//      (Another dies at Day's odds, measured); 4. texts in 12 packs; 5. the Bloom pip faded until a death is seen, lit after (built page).
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness.js');
const E = H.Engine, ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } else console.log('  ✓', m); };
const so = id=> id === 1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name:id, attack:0, health:200, wait:0, cost:0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {
  'c3-fly':    U('c3-fly', {bloomCopy:{when:['death']}}),
  'c3-frail':  U('c3-frail', {}, {health:1, wait:9}),
  'c3-hit':    U('c3-hit', {}, {attack:9}),
  'c3-wall':   U('c3-wall', {}, {health:5000, wait:9}),
  'c3-struct': U('c3-struct', {}, {health:1, wait:9, archetypes:['Structure']}),
});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
function mk(seed){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 5), {recordEvents:true, battleMode:'open', rules:{}});
  return {e, P:{1: e.newPlayer(1, {}, {id:'st-hq', health:500, effects:{}}), 2: e.newPlayer(2, {}, {id:'st-hq', health:500, effects:{}})}}; }
function put(e, P, pid, id, slot){ const pl = P[pid]; e.debugSpawnCard(P, so, pid, id, 'left', {}, []);
  const c = all(pl).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); c.slot = slot;
  const cs = all(pl); pl.row.center = cs.filter(x=> x.slot === 0); pl.row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); pl.row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot);
  e.syncPhaseStats(P, so, []); return c; }
// one round as the game plays it: the round start, then the fight (Bloom's pass opens it, after the Poison ticks: bloomCopyPass)
function play(e, P, r){ const ev = []; e.roundStart(P, r, so, {}, ev); e.resolveCombat(P, so, {}, ev, 1); return {ev}; }
const blooms = (ev, uid)=> ev.filter(x=> x.type === 'bloom' && x.uid === uid && !x.failed).length;
const copiesOf = (P, pid)=> all(P[pid]).filter(x=> x.bloomCopy);

// ================= 1. the rule =================
{ // an ally dies: the next round one copy grows; the copy has no Bloom (a later death blooms the original only)
  const {e, P} = mk(); const fly = put(e, P, 1, 'c3-fly', -2); put(e, P, 1, 'c3-frail', 2); put(e, P, 2, 'c3-hit', 2);
  const r1 = play(e, P, 1); ok(!blooms(r1.ev, fly.uid) && r1.ev.some(x=> x.type === 'death' && x.defId === 'c3-frail'), '1. round 1: the ally dies in the fight, no bloom yet');
  ok(fly.bloomDeath === true, '1. the fly saw it (c.bloomDeath)');
  const r2 = play(e, P, 2); ok(blooms(r2.ev, fly.uid) === 1 && copiesOf(P, 1).length === 1, `1. round 2 start: one copy grows (${copiesOf(P, 1).length})`);
  const cp = copiesOf(P, 1)[0]; ok(cp && cp.token === true && cp.bloomOf === fly.uid, '1. the copy is a token of the fly');
  ok(!fly.bloomDeath, '1. the bloom used the death up (the flag is clear)');
  put(e, P, 1, 'c3-frail', 4); put(e, P, 2, 'c3-hit', 4); if(cp) cp.wait = 0;
  const r3 = play(e, P, 3); ok(r3.ev.some(x=> x.type === 'death' && x.defId === 'c3-frail'), '1. round 3: a second ally dies');
  const r4 = play(e, P, 4), cs = copiesOf(P, 1);
  ok(blooms(r4.ev, fly.uid) === 1 && cs.length === 2 && cs.every(x=> x.bloomOf === fly.uid), `1. round 4: the fly blooms again, the copy does not (${cs.length} copies, all the fly's)`);
  ok(cp && !blooms(r4.ev, cp.uid), '1. a copy has no Bloom (no bloom event of the copy)');
}
{ // an enemy dies: it blooms
  const {e, P} = mk(); const fly = put(e, P, 1, 'c3-fly', -2); put(e, P, 1, 'c3-hit', 2); put(e, P, 2, 'c3-frail', 2);
  play(e, P, 1); const r2 = play(e, P, 2); ok(blooms(r2.ev, fly.uid) === 1, '1. an enemy dies: it blooms the next round');
}
{ // no death: no bloom
  const {e, P} = mk(); const fly = put(e, P, 1, 'c3-fly', 0); put(e, P, 2, 'c3-wall', 0);
  let ev = []; for(let r = 1; r <= 5; r++) ev = ev.concat(play(e, P, r).ev);
  ok(!blooms(ev, fly.uid) && !copiesOf(P, 1).length, '1. no death in 5 rounds: no bloom');
}
{ // two deaths in one round: one copy that round, and none the round after (no stored second death)
  const {e, P} = mk(); const fly = put(e, P, 1, 'c3-fly', 0); put(e, P, 1, 'c3-frail', 2); put(e, P, 1, 'c3-frail', 4); put(e, P, 2, 'c3-hit', 2); put(e, P, 2, 'c3-hit', 4);
  const r1 = play(e, P, 1); ok(r1.ev.filter(x=> x.type === 'death').length === 2, '1. round 1: two allies die');
  const r2 = play(e, P, 2); ok(blooms(r2.ev, fly.uid) === 1 && copiesOf(P, 1).length === 1, `1. round 2: one copy, not two (${copiesOf(P, 1).length})`);
  const r3 = play(e, P, 3); ok(!blooms(r3.ev, fly.uid) && copiesOf(P, 1).length === 1, '1. round 3 (no new death): no copy');
}
{ // no free slot: it waits with the death in hand and blooms once room opens (the room opening is no death)
  const {e, P} = mk(); const fly = put(e, P, 1, 'c3-fly', 0), wl = put(e, P, 1, 'c3-wall', -1); put(e, P, 1, 'c3-wall', 1); put(e, P, 1, 'c3-frail', 3); put(e, P, 2, 'c3-hit', 3);
  play(e, P, 1); const r2 = play(e, P, 2);
  ok(!blooms(r2.ev, fly.uid) && !copiesOf(P, 1).length && fly.bloomDeath === true, '1. hemmed in: no copy, the death is kept');
  P[1].row.left = P[1].row.left.filter(x=> x !== wl); // the wall walks off (no death)
  const r3 = play(e, P, 3); ok(blooms(r3.ev, fly.uid) === 1 && copiesOf(P, 1).length === 1, '1. room opens: it blooms the next round');
}
{ // a Structure is no unit: its fall does not count
  const {e, P} = mk(); const fly = put(e, P, 1, 'c3-fly', -2); put(e, P, 1, 'c3-struct', 2); put(e, P, 2, 'c3-hit', 2);
  const r1 = play(e, P, 1); const r2 = play(e, P, 2);
  ok(r1.ev.some(x=> x.type === 'death' && x.defId === 'c3-struct') && !blooms(r2.ev, fly.uid), '1. a Structure falls: no bloom');
}
{ // a death before the fly is on the board does not count
  const {e, P} = mk(); put(e, P, 1, 'c3-frail', 2); put(e, P, 2, 'c3-hit', 2); play(e, P, 1);
  const fly = put(e, P, 1, 'c3-fly', -2); const r2 = play(e, P, 2); ok(!fly.bloomDeath && !blooms(r2.ev, fly.uid), '1. a death before it arrived: no bloom');
}
const eng = rd('bramblewood-engine.js'), app = rd('arena_app.js');
ok(/BLOOM_UNIT_CONDS = \[[^\]]*'death'/.test(eng), '1. the engine lists death among Bloom\'s unit conditions');
ok(/k === 'death' \/\* CARDNEW3[^\n]*\? 0\.4/.test(eng), '1. the CPU reads Another dies as likely as Kill (0.4), not 0.05');

// ================= 2. the card =================
const cards = JSON.parse(rd('canonical/cards.json')), fly = cards.find(c=> c.id === 'carrion-fly-swarm');
ok(JSON.stringify(fly.effects) === JSON.stringify({flying: true, swarm: true, bloomCopy: {when: ['death']}}), '2. Carrion Fly: Flying, Swarm, Bloom (Another dies) from Level 1; Carrion cut');
// 2026-12-18 (TESTDEBT4): SKMAP1-CARDS (12-12, f9c11798c) re-ran BUDGET3's fit on it, 1/1 -> 1/2, recorded in its creatorNote; the band check below still reads it
ok(((fly.attack === 1 && fly.health <= 2) || (fly.attack === 2 && fly.health === 2 && /CARDS4160/.test(fly.creatorNote || ''))) && fly.cost === 0 && fly.rarity === 'rare', `2. a 1/1 (or its re-fits 1/2, and 2/2 by CARDS4160 2026-12-18, decision CARDS4160-2), cost 0, rare (${fly.attack}/${fly.health})`);
ok(!JSON.stringify([fly.levelSkills || {}, fly.levelBonus || {}]).includes('carrion'), '2. no Carrion at any level');
{ const L = require('../tools/budget3/lib_2026_12_03.js'), ctx = L.load(), from = ctx.G.cardBaseLevel(ctx.LB.CARD_DEFS_BASELINE[fly.id] || fly), rows = [];
  for(let Lv = Math.max(1, from); Lv <= 10; Lv++) rows.push(L.at(ctx, fly, Lv, from));
  ok(rows.every(r=> r.ok), `2. inside both caps at Levels 1-10 (cap 1 ${rows.map(r=> r.u1).join(' ')})`);
  ok(rows[0].band && rows[rows.length - 1].band, '2. Levels 1 and 10 in the band'); }
{ const BB = require('../bramblewood-budget.js');
  ok(BB.BLOOM_ODDS.death === 0.85 && BB.bloomOdds({when: ['death']}) === BB.bloomOdds({when: ['day']}), '3. its price: Another dies at Day\'s odds (measured as Day)');
  ok(/"cardnew3Note"/.test(rd('canonical/skill-costs.json')), '3. the measure is noted on the Bloom cost entry'); }
{ // the real card on a board: an ally falls, the fly blooms; the copy is a token with no Bloom chip
  const {e, P} = mk(); const f = put(e, P, 1, 'carrion-fly-swarm', -2); f.wait = 0; put(e, P, 1, 'c3-frail', 2); put(e, P, 2, 'c3-hit', 2);
  play(e, P, 1); const r2 = play(e, P, 2), cp = copiesOf(P, 1)[0];
  ok(blooms(r2.ev, f.uid) === 1 && cp && cp.defId === 'carrion-fly-swarm' && cp.token, '2. the Carrion Fly blooms after an ally falls; the copy is a token');
  ok(/lv\.bloomCopy/.test(app) && /bopts\.live\.bloomCopy\)\) && !ui11BloomImpossible/.test(app), '2. a copy shows no Bloom chip (the board hides it)'); }

// ================= 4. texts =================
const TX = require(path.join(ROOT, 'bramblewood-texts.js')).TEXT, KEYS = ['ui.cardnew3-bl-cond-death', 'ui.eng19-bc-death'];
ok(TX['ui.cardnew3-bl-cond-death'] === 'Another dies' && /^Another dies: /.test(TX['ui.eng19-bc-death']), '4. the label and its fill text');
ok(/death: TX\('ui\.cardnew3-bl-cond-death'\)/.test(app) && /'poisonkill' \/\* DAUNT2 \*\/, 'death'/.test(app), '4. the Bloom label and the how-it-fills line read them');
['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].forEach(l=>{ const pk = JSON.parse(rd(`lang/${l}.json`)); ok(KEYS.every(k=> pk[TX[k]]), `4. translated (${l})`); });

// ================= 5. the pip (built page): faded until a death is seen, lit after =================
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
(async()=>{
  if(!fs.existsSync(path.join(ROOT, 'index.html'))){ ok(false, '5. no index.html: build first'); }
  else {
    const http = require('http'), TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2'};
    const srv = await new Promise(res=>{ const s = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p); if(!f.startsWith(ROOT)){ r.writeHead(403); r.end(); return; }
      fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); }); s.listen(0, '127.0.0.1', ()=> res(s)); });
    const b = await pw().chromium.launch({executablePath: fs.existsSync(EXE) ? EXE : undefined}), pg = await b.newPage({viewport: {width: 390, height: 844}}), errs = [];
    pg.on('pageerror', e=> errs.push(String(e))); await pg.route(/^https?:\/\/(?!127\.0\.0\.1)/, r=> r.abort());
    await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1');");
    await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html', {waitUntil: 'domcontentloaded', timeout: 180000});
    await pg.waitForFunction("typeof abilityBadges === 'function' && typeof pips2State === 'function' && (typeof bwLateIn !== 'function' || bwLateIn())", null, {timeout: 180000});
    const st = await pg.evaluate(()=>{ const bc = {when: ['death']}, E = {effectsOf: ()=> ({bloomCopy: bc}), bloomCopyConds: x=> x.when};
      matchState = {engine: E, players: {}}; let cur = null; const real = currentCardByUidSafe; window.currentCardByUidSafe = ()=> cur; // eslint-disable-line
      const html = (over, lv)=>{ cur = Object.assign({uid: 1, defId: 'x', hp: 1, maxHp: 1, wait: 0}, over); const t = document.createElement('div');
        t.innerHTML = abilityBadges({id: 'x', name: 'X', attack: 1, health: 1, wait: 1, cost: 0, effects: {bloomCopy: bc}}, {live: Object.assign({uid: 1, pid: 1, wait: 0}, lv || {})}); return t.innerHTML; };
      const o = {off: /p2-off[^>]*data-p2="bloomCopy"/.test(html({})), on: /p2-on[^>]*data-p2="bloomCopy"/.test(html({bloomDeath: true})), copy: !/ab-bloomcopy/.test(html({bloomDeath: true}, {bloomCopy: true})),
        title: /Another dies/.test(html({}))};
      window.currentCardByUidSafe = real; return o; });
    ok(st.off && st.on, `5. the Bloom pip is faded until a death is seen, lit after (${JSON.stringify(st)})`);
    ok(st.copy, '5. a copy shows no Bloom pip');
    ok(st.title, '5. its tooltip names Another dies');
    ok(!errs.length, '5. no page errors ' + JSON.stringify(errs.slice(0, 2)));
    await b.close(); srv.close(); }
  console.log(fail ? `cardnew3: ${fail} FAILED of ${n}` : `cardnew3: all ${n} passed`);
  process.exit(fail ? 1 : 0);
})();
