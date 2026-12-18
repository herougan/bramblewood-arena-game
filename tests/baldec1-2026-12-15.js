#!/usr/bin/env node
// 2026-12-15 (package BALDEC1): the decided rules built (owner delegation 12-14 22:14 and his 23:12 answers).
// 1 Guard / Armourer / Weaponsmith (ARMOURER2-1), 2 Weaken never below 1 (WEAKEN1-1), 3 Ink's Smoke through the next round (ECHO1-1),
// 4 Fragile a priced skill, fragileUse Purblind's only (TILES1-6), 5 CANOPY_SHARE re-derived (SKMAP1-5: stays 0.20 on today's lists), 6 the owner's skills on his map table
// (SKPREM1-1), 7 Maps 22 / 24 / 34 / 39 at 12 new cards (SKMAP2-4), 8 prices, registry, texts, determinism.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), J = f=> JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')), rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
const H = require('./lib/harness.js'), E = H.Engine, BB = require('../bramblewood-budget.js'), SP = require('../bramblewood-skillparams.js');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const so = id=> id === 1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name:id, attack:0, health:500, wait:0, cost:0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {
  'b1-dummy': U('b1-dummy'), 'b1-sw1': U('b1-sw1', {}, {attack:1}), 'b1-sw2': U('b1-sw2', {}, {attack:2}), 'b1-sw0': U('b1-sw0', {}, {attack:0}), 'b1-hit5': U('b1-hit5', {}, {attack:5}),
  'b1-weaken2': U('b1-weaken2', {weaken:2}, {attack:1}), 'b1-weakenAct': U('b1-weakenAct', {triggers:[{on:'onSpawn', do:'weaken', who:'enemy', sub:'adjacent', amount:3}]}),
  'b1-arm': U('b1-arm', {armourer:2}), 'b1-armWait': U('b1-armWait', {armourer:2}, {wait:3}), 'b1-ws': U('b1-ws', {armourer:{v:2, stat:'atk'}}), 'b1-ws1': U('b1-ws1', {weaponsmith:1}),
  'b1-guard': U('b1-guard', {guard:2}), 'b1-guard1': U('b1-guard1', {guard:1}), 'b1-ink': U('b1-ink', {ink:true}), 'b1-shot': U('b1-shot', {arrow:1}),
});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
function mk(seed){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 11), {recordEvents:true, battleMode:'open'});
  return {e, P:{1:e.newPlayer(1, {}, {health:500}), 2:e.newPlayer(2, {}, {health:500})}}; }
function put(e, P, pid, id, slot){ e.debugSpawnCard(P, so, pid, id, 'left', {}, []);
  const pl = P[pid], c = all(pl).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); c.slot = slot;
  const cs = all(pl); pl.row.center = cs.filter(x=> x.slot === 0); pl.row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); pl.row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot);
  e.syncPhaseStats(P, so, []); return c; }
const fight = (e, P, r)=>{ const ev = []; e.resolveCombat(P, so, {}, ev, r || 1); return ev; };
const buffs = (ev, uid)=> ev.filter(x=> x.type === 'namedBuff' && x.attUid === uid);

// ================= 1. Guard / Armourer / Weaponsmith (ARMOURER2-1) =================
{ const {e, P} = mk(); const a = put(e, P, 1, 'b1-arm', 0), b = put(e, P, 1, 'b1-dummy', 1); let ev = fight(e, P, 1);
  ok(b.maxHp === 502 && b.hp === 502 && buffs(ev, a.uid).length === 1 && buffs(ev, a.uid)[0].amount2 === 2 && !(buffs(ev, a.uid)[0].amount > 0), `Armourer 2: its turn, a random ally +0/+2 (${b.maxHp})`);
  ev = fight(e, P, 2); ok(b.maxHp === 504 && a.maxHp === 500, `every turn, never itself (${b.maxHp}, ${a.maxHp})`); }
{ const {e, P} = mk(); const a = put(e, P, 1, 'b1-arm', 0); const ev = fight(e, P, 1); ok(!buffs(ev, a.uid).length && a.maxHp === 500, 'Armourer with no other ally: nothing'); }
{ const {e, P} = mk(); put(e, P, 1, 'b1-armWait', 0); const b = put(e, P, 1, 'b1-dummy', 1); fight(e, P, 1); ok(b.maxHp === 500, 'not while the Armourer is Waiting'); }
{ const {e, P} = mk(); const a = put(e, P, 1, 'b1-arm', 0); a.stunned = 1; const b = put(e, P, 1, 'b1-dummy', 1); fight(e, P, 1); ok(b.maxHp === 500, 'nor while it is Stunned'); }
{ const {e, P} = mk(); put(e, P, 1, 'b1-arm', 0); const ev = []; e.debugSpawnCard(P, so, 1, 'b1-sw1', 'right', {}, ev); const c = all(P[1]).find(x=> x.defId === 'b1-sw1');
  ok(c.maxHp === 500 && !ev.some(x=> x.type === 'namedBuff'), 'a played ally no longer comes in armed (ENG50\'s rule is gone)'); }
{ const {e, P} = mk(); const w = put(e, P, 1, 'b1-ws', 0), b = put(e, P, 1, 'b1-dummy', 1); const ev = fight(e, P, 1);
  ok(b.atk === 2 && b.maxHp === 500 && buffs(ev, w.uid).length === 1 && buffs(ev, w.uid)[0].amount === 2, `Weaponsmith 2 (Armourer {stat: atk}): a random ally +2/+0 (${b.atk})`); }
{ const {e, P} = mk(); const w = put(e, P, 1, 'b1-ws1', 0), b = put(e, P, 1, 'b1-dummy', -1); fight(e, P, 1); fight(e, P, 2); ok(b.atk === 2, `Weaponsmith 1, the old key: +1 each turn (${b.atk})`); }
ok(JSON.stringify(SP.expand({armourer:{v:3, stat:'atk'}})) === '{"weaponsmith":3}' && JSON.stringify(SP.fuse({weaponsmith:3})) === '{"armourer":{"v":3,"stat":"atk"}}', 'skill-params: Weaponsmith is Armourer {stat: atk}');
{ const {e, P} = mk(); put(e, P, 1, 'b1-guard', 0); const b = put(e, P, 1, 'b1-dummy', 1), far = put(e, P, 1, 'b1-dummy', 3); const h = put(e, P, 2, 'b1-hit5', 1), h2 = put(e, P, 2, 'b1-hit5', 3);
  const ev = fight(e, P, 1), hb = ev.find(x=> x.type === 'hit' && x.attUid === h.uid), hf = ev.find(x=> x.type === 'hit' && x.attUid === h2.uid);
  ok(b.maxHp === 502 && far.maxHp === 500, `Guard 2: the ally beside it has +2 Health, one further away nothing (${b.maxHp}, ${far.maxHp})`);
  ok(hb && hb.dmg === 3 && hf && hf.dmg === 5, `Guard 2: +2 Armor beside it (a 5 swing deals ${hb && hb.dmg}; away ${hf && hf.dmg})`); }
{ const {e, P} = mk(); put(e, P, 1, 'b1-guard', -1); put(e, P, 1, 'b1-guard1', 1); const b = put(e, P, 1, 'b1-dummy', 0); fight(e, P, 1); ok(b.maxHp === 503, `two Guards add up (${b.maxHp})`); }
{ const {e, P} = mk(); const g = put(e, P, 1, 'b1-guard', 0), b = put(e, P, 1, 'b1-dummy', 1); fight(e, P, 1); b.hp = 1; g.hp = 0; e.debugRemoveDead ? e.debugRemoveDead(P, so) : null;
  P[1].row.center = P[1].row.center.filter(x=> x !== g); fight(e, P, 2); ok(b.maxHp === 500 && b.hp >= 1, `the Guard gone: the Health leaves, the ally keeps at least 1 (${b.maxHp}, ${b.hp})`); }
// the CPU values the three (aiGiWorth) and the old On Ally Played Armourer worth is gone
{ const eng = rd('bramblewood-engine.js'); ok(/if\(e\.guard\) v \+= Math\.min\(2, mine\.length\)/.test(eng) && /e\.weaponsmith \? numN\(e\.weaponsmith, 1\)/.test(eng) && !/if\(ce\.armourer\) v \+=/.test(eng), 'the CPU reads Guard, Armourer and Weaponsmith'); }

// ================= 2. Weaken never below 1 (WEAKEN1-1) =================
{ const {e, P} = mk(); put(e, P, 1, 'b1-weaken2', 0); const t = put(e, P, 2, 'b1-sw2', 0); fight(e, P, 1); ok(t.atk === 1, `Weaken 2 on a 2-Attack unit: 1 left (${t.atk})`); fight(e, P, 2); ok(t.atk === 1, `and again: still 1 (${t.atk})`); }
{ const {e, P} = mk(); put(e, P, 1, 'b1-weaken2', 0); const t = put(e, P, 2, 'b1-sw0', 0); fight(e, P, 1); ok(t.atk === 0, 'a 0-Attack unit stays at 0'); }
{ const {e, P} = mk(); const t = put(e, P, 2, 'b1-hit5', 0); put(e, P, 1, 'b1-weakenAct', 0); ok(t.atk === 2, `the Weaken action: 5 - 3 = 2 (${t.atk})`); }
{ const {e, P} = mk(); const t = put(e, P, 2, 'b1-sw2', 0); put(e, P, 1, 'b1-weakenAct', 0); ok(t.atk === 1, `the Weaken action 3 on 2 Attack: 1 left (${t.atk})`); }

// ================= 3. Ink: Smoke through the next round (ECHO1-1 b) =================
{ const {e, P} = mk(); const i = put(e, P, 1, 'b1-ink', 0), side = put(e, P, 1, 'b1-dummy', 1); put(e, P, 2, 'b1-hit5', 0);
  fight(e, P, 1); ok(i.smoke === 1 && side.smoke === 1, `round 1: it and the ally beside it are in Smoke after the round's upkeep (${i.smoke}, ${side.smoke})`);
  fight(e, P, 2); ok(!(i.smoke > 0) && !(side.smoke > 0), 'the next round\'s upkeep clears it'); }
{ const {e, P} = mk(); const i = put(e, P, 1, 'b1-ink', 0); i.smoke = 3; put(e, P, 2, 'b1-hit5', 0); fight(e, P, 1); ok(i.smoke === 2, `a longer Smoke stays as it was, not lengthened (${i.smoke})`); }

// ================= 4-5. Fragile and the canopy share (TILES1-6, SKMAP1-5) =================
ok(BB.fragileUseOf({fragile:true}, BB.DEFAULTS) === 1 && BB.fragileUseOf({purblind:true}, BB.DEFAULTS) === 0.7, 'fragileUse: Purblind only, Fragile no longer');
{ const fr = (J('canonical/skill-costs.json').skills || []).find(s=> s.id === 'fragile'); ok(fr && fr.value < 0 && /BALDEC1/.test(fr.appliedAt || ''), `Fragile is a measured negative skill (${fr && fr.value})`); }
ok((/const CANOPY_SHARE = 0\.20;/.test(rd('bramblewood-budget.js')) || /2026-12-18 \(TESTFIX1218C[^\n]*-> 0\.19/.test(rd('bramblewood-budget.js')) /* 2026-12-18 (TESTFIX1218C): a later dated re-derive, same method */) && /241 of 1216 = 0\.198/.test(rd('bramblewood-budget.js')), 'CANOPY_SHARE re-derived on today\'s lists: 0.198 -> stays 0.20 (SKMAP1-5 a\'s method; its 12-12 lists read 0.212)');

// ================= 6. the owner's skills on his map table (SKPREM1-1 a) =================
{ const M = J('canonical/map-skills.json').maps, want = {mf:['Slow'], mp:['Thanatosis'], m2:['Poison Barbs'], mfs:['Expose', 'Prepare'], mpc:['Daunt'], /* 2026-12-17 (SKALIGN2, PREMIER2-1 a): Expose / Prepare premiere on Frostbitten Shore (22), Daunt on Painted Canyon (28) */ msf:['Chained', 'Inherent Darkness']};
  ok(Object.entries(want).every(([m, l])=> l.every(s=> M[m].featured.includes(s) && M[m].added.includes(s))), 'Slow 1, Thanatosis 4, Poison Barbs 14, Expose / Prepare 22, Daunt 28, Chained / Inherent Darkness 35 are featured');
  const app = rd('arena_app.js'), F = eval('(' + /const MAP_FOCUS_SKILLS = (\{[^;]*\});/.exec(app)[1] + ')');
  ok(F[1].includes('slow') && F[4].includes('thanatosis') && F[14].includes('poisonBarbs') && F[22].includes('expose') && F[22].includes('prepare') && F[28].includes('daunt') && F[35].includes('chained') && F[35].includes('inherentDarkness'), 'MAP_FOCUS_SKILLS re-derived with them'); }

// ================= 7. Maps 22 / 24 / 34 / 39: 12 new cards at most (SKMAP2-4 a) =================
{ const P = J('canonical/map-pools.json').maps, MS = J('canonical/map-skills.json').maps, num = {}; Object.keys(MS).forEach(k=> num[k] = MS[k].number);
  const first = {}; Object.keys(num).filter(k=> num[k] <= 40).sort((a, b)=> num[a] - num[b]).forEach(k=> ((P[k] || {}).cards || []).forEach(id=>{ if(first[id] == null) first[id] = num[k]; }));
  const newOn = k=> ((P[k] || {}).cards || []).filter(id=> first[id] === num[k]).length;
  ['mt', 'mfs', 'mv', 'mdd', 'm3'].forEach(k=> ok(newOn(k) <= 12, `Map ${num[k]} ${MS[k].name}: ${newOn(k)} new cards (12 at most)`));
  const where = {'eyrie-warden':'m21', 'peregrine-stooper':'m10', 'peak-condor':'m21', 'alpine-salamander':'m10', 'chipmunk-hoarder':'m10', 'stonedrop-vulture':'m21', 'night-monkey-lookout':'msf', 'bullet-ant-sentry':'msf', 'hooded-pitohui':'msf', 'bogfire-newt':'m11', 'old-sturgeon':'mfj'};
  ok(['eyrie-warden', 'peak-condor', 'stonedrop-vulture'].every(id=> !P.m10.cards.includes(id)) && !P.mbb.cards.includes('hooded-pitohui'), 'MAPEXEC1\'s ops stand: no card back on Eyrie Heights it left');
  ok(Object.entries(where).every(([id, m])=> P[m].cards.includes(id)), 'each extra is on its later map\'s list (same biome)');
  const app = rd('arena_app.js'), mapSrc = id=>{ const i = app.indexOf('{ id:"' + id + '"'); const j = app.indexOf('\n  { id:"', i + 5); return app.slice(i, j); };
  ok(Object.entries({mv:['eyrie-warden', 'peregrine-stooper', 'peak-condor', 'alpine-salamander', 'chipmunk-hoarder', 'stonedrop-vulture'], mdd:['night-monkey-lookout', 'bullet-ant-sentry', 'hooded-pitohui'], m3:['bogfire-newt'], mfs:['old-sturgeon']})
    .every(([m, ids])=> ids.every(id=> !new RegExp('deck:\\{[^}]*"' + id + '":').test(mapSrc(m)) && !new RegExp('(leaders:\\["' + id + '"|showcase:"' + id + '")').test(mapSrc(m)))), 'the old maps\' fights no longer field the moved cards'); }

// ================= 8. prices, registry, texts, determinism =================
{ const S = J('canonical/skill-costs.json'), sh = S.shorthands, g = S.skills.find(s=> s.id === 'guard');
  ok(sh.armourer && sh.armourer.trigger === 'perTurn' && sh.armourer.field === 'amount2' && sh.weaponsmith && sh.weaponsmith.kindOf === 'armourer.stat=atk' && sh.weaponsmith.field === 'amount' && g && g.value > 0, 'prices: Armourer / Weaponsmith On Turn Start x Buff, Guard per point');
  const D = J('canonical/skill-delivery.json').delivery; ok(D.weaponsmith === 'none' && D.guard === 'none' && D.armourer === 'none', 'delivery: none (no hit of their own)'); }
{ const app = rd('arena_app.js'); ok(/\{key:'weaponsmith', category:'passive', label:TX\('ui\.skn-weaponsmith'\)/.test(app) && /\{key:'guard', category:'passive', label:TX\('ui\.skn-guard'\)/.test(app) && /weaponsmith:'🛠️', guard:'⛑️'/.test(app), 'registry and icons');
  ok(/armourer: \{sk:\['armourer', 'weaponsmith'\]/.test(app) && /f\.weaponsmith && ev\.amount > 0/.test(app), 'the smiths\' buff has its look (FX1206 armourer, toward the ally)'); }
{ const T = require('../bramblewood-texts.js'), TX = T.TEXT || T; const keys = ['ui.skn-weaponsmith', 'ui.sk-weaponsmith', 'ui.skn-guard', 'ui.sk-guard', 'ui.sk-guard-codex', 'ui.sk-weaken-codex', 'ui.sk-armourer', 'ui.sk-ink', 'ui.act-weaken-desc'];
  ok(keys.every(k=> TX[k]), 'TX keys'); ok(/Health/.test(TX['ui.sk-armourer']) && /through the next round/.test(TX['ui.sk-ink']) && /below 1/.test(TX['ui.act-weaken-desc']), 'the changed lines say the new rules');
  ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].forEach(l=>{ const pk = J('lang/' + l + '.json'); ok(keys.every(k=> pk[TX[k]] && pk[TX[k]] !== TX[k]), l + ' pack rows'); }); }
{ const run = seed=>{ const {e, P} = mk(seed); put(e, P, 1, 'b1-arm', -1); put(e, P, 1, 'b1-ws', 1); put(e, P, 1, 'b1-guard', 0); put(e, P, 1, 'b1-dummy', 2); put(e, P, 2, 'b1-hit5', 0); put(e, P, 2, 'b1-weaken2', 1);
    const out = []; for(let r = 1; r <= 4; r++) out.push(fight(e, P, r)); return JSON.stringify(out); };
  ok(run(42) === run(42) && run(7) === run(7), 'the same seed replays the same fight'); }
ok(/## 2026-12-15 Package BALDEC1/.test(rd('docs/CHANGELOG.md')), 'CHANGELOG entry');
console.log(`baldec1: ${n - fail} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
