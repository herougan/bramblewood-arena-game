#!/usr/bin/env node
// Package ECHO1 (2026-12-12, the owner's Maps 0-40 plan, canonical/map-skills.json: Echolocation on Map 9, Caves & Alcoves; Ink on Map 14, The Sea Grotto).
// Each rule does something on a seeded board:
//   1 Echolocation (key sonar, back from retirement): no miss from the dark, Smoke, Fog or Shadow (flyers too); never Blinded; Evasive still dodges it
//     (that is Keen Sense's); a Stealth enemy facing it can't slip past (its swing meets it).
//   2 Ink: the first hit each fight hides it and the allies beside it in Smoke 1 (1 in 2 misses) until the upkeep; once a fight; Echolocation hears through.
//   3 the CPU values both.  4 the app and data (rows, texts in 12 packs, prices, delivery, counters, Codex, pip, carriers in Map 9 / Map 14 fights).
//   node tests/echo1-2026-12-12.js
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness.js');
const E = H.Engine, ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const so = id=> id === 1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name:id, attack:3, health:500, wait:0, cost:0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {
  'e-echo': U('e-echo', {sonar:true}), 'e-plain': U('e-plain'), 'e-keen': U('e-keen', {keenSense:true}), 'e-tgt': U('e-tgt', {}, {attack:0}),
  'e-shadow': U('e-shadow', {shadow:true}, {attack:0}), 'e-fly': U('e-fly', {flying:true}, {attack:0}), 'e-evasive': U('e-evasive', {evasive:true}, {attack:0}),
  'e-blinder': U('e-blinder', {blind:{chance:100, duration:1}}), 'e-stealth': U('e-stealth', {stealth:true}, {attack:2}), 'e-wall': U('e-wall', {}, {attack:0}),
  'e-ink': U('e-ink', {ink:true}, {attack:0}), 'e-echoWall': U('e-echoWall', {sonar:true}, {attack:0}),
});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
function mk(rules, seed){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 7), {recordEvents:true, battleMode:'open', rules: rules || undefined});
  const P = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}; [1, 2].forEach(p=>{ P[p].hq.hp = P[p].hq.maxHp = 400; }); return {e, P}; }
function put(e, P, pid, id, slot){ const pl = P[pid]; e.debugSpawnCard(P, so, pid, id, 'left', {}, []);
  const c = all(pl).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); c.slot = slot;
  const cs = all(pl); pl.row.center = cs.filter(x=> x.slot === 0); pl.row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); pl.row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot);
  e.syncSlots(pl); return c; }
const fight = (e, P, ev, first)=> e.resolveCombat(P, so, {}, ev || [], first || 1);
// swings of attacker `att` (player 1) at target `tgt` (player 2) over R rounds: the landed ones, and the misses by reason
function swings(att, tgt, R, opt){ opt = opt || {}; const {e, P} = mk(opt.rules, opt.seed); if(opt.field) e.setField(opt.field, 99, 'A');
  const a = put(e, P, 1, att, 0), t = put(e, P, 2, tgt, 0); let hits = 0; const why = {};
  for(let r = 0; r < R; r++){ if(opt.smoke) t.smoke = 2; const ev = []; fight(e, P, ev, 1);
    ev.forEach(x=>{ if(x.attUid !== a.uid) return; if(x.type === 'hit' && x.targetUid === t.uid) hits++; if(x.type === 'evaded' || x.type === 'blindMiss') why[x.reason || x.type] = (why[x.reason || x.type] || 0) + 1; }); }
  return {hits, why, a, t}; }

// ================= 1. Echolocation =================
{ const R = 24;
  const d0 = swings('e-plain', 'e-tgt', R, {rules:{dark:'pitch'}}), d1 = swings('e-echo', 'e-tgt', R, {rules:{dark:'pitch'}});
  ok(d0.hits < R - 4 && d1.hits === R, `1. Pitch Black: a plain unit misses (${d0.hits}/${R}), Echolocation never (${d1.hits}/${R})`);
  const s0 = swings('e-plain', 'e-tgt', R, {smoke:true}), s1 = swings('e-echo', 'e-tgt', R, {smoke:true});
  ok(s0.hits < R - 4 && s1.hits === R, `1. Smoke: a plain unit misses (${s0.hits}/${R}), Echolocation never (${s1.hits}/${R})`);
  const f0 = swings('e-plain', 'e-tgt', R, {field:'fog'}), f1 = swings('e-echo', 'e-tgt', R, {field:'fog'});
  ok(f0.hits < R - 3 && f1.hits === R, `1. Thick Fog: a plain unit misses (${f0.hits}/${R}), Echolocation never (${f1.hits}/${R})`);
  const h0 = swings('e-plain', 'e-shadow', R, {rules:{dark:'dark'}}), h1 = swings('e-echo', 'e-shadow', R, {rules:{dark:'dark'}});
  ok(h0.hits < R - 4 && h1.hits === R, `1. Shadow in the dark: a plain unit misses (${h0.hits}/${R}), Echolocation never (${h1.hits}/${R})`);
  // Keen Sense finds a grounded Evasive unit; Echolocation does not (the two skills stay apart)
  const v1 = swings('e-echo', 'e-evasive', R), vk = swings('e-keen', 'e-evasive', R);
  ok(v1.hits < R - 4 && (v1.why.evasive || 0) > 0 && vk.hits === R, `1. Evasive still dodges Echolocation (${v1.hits}/${R}); Keen Sense finds it (${vk.hits}/${R})`); }
{ const {e, P} = mk(); put(e, P, 2, 'e-blinder', 0); const s = put(e, P, 1, 'e-echo', 0); fight(e, P, [], 2); ok(!(s.blind > 0), '1. Echolocation is never Blinded'); }
{ // a Stealth enemy facing it can't slip past: its swing meets the Echolocation unit; facing a plain unit it hits the bramble
  const run = wall=>{ const {e, P} = mk(); const w = put(e, P, 1, wall, 0), st = put(e, P, 2, 'e-stealth', 0); const ev = []; fight(e, P, ev, 2);
    return {onWall: ev.some(x=> x.type === 'hit' && x.attUid === st.uid && x.targetUid === w.uid), onHq: ev.some(x=> x.type === 'hitHQ' && x.attUid === st.uid)}; };
  const p = run('e-wall'), q = run('e-echoWall');
  ok(p.onHq && !p.onWall, '1. Stealth slips past a plain unit to the bramble');
  ok(q.onWall && !q.onHq, '1. Echolocation hears the Stealth unit facing it: the swing meets it, not the bramble');
  const {e, P} = mk(); put(e, P, 1, 'e-echoWall', 1); const st = put(e, P, 2, 'e-stealth', 0); const ev = []; fight(e, P, ev, 2);
  ok(ev.some(x=> x.type === 'hitHQ' && x.attUid === st.uid), '1. only the column it faces: a Stealth unit one column over still slips past'); }

// ================= 2. Ink =================
{ const {e, P} = mk(); const L = put(e, P, 2, 'e-wall', -1), k = put(e, P, 2, 'e-ink', 0), Rr = put(e, P, 2, 'e-wall', 1), far = put(e, P, 2, 'e-wall', 2);
  put(e, P, 1, 'e-plain', 0); const ev = []; fight(e, P, ev, 1);
  const inked = ev.filter(x=> x.type === 'statusFx' && x.kind === 'smokeScreen' && x.ink);
  ok(inked.length === 3 && [k, L, Rr].every(c=> inked.some(x=> x.targetUid === c.uid)) && !inked.some(x=> x.targetUid === far.uid) && inked.every(x=> x.attUid === k.uid && x.amount === 1),
    `2. the first hit: it and the two allies beside it are hidden in Smoke 1, no one further (${inked.length} events)`);
  // 2026-12-15 (BALDEC1, decision ECHO1-1 b): through the end of the next round (was: the upkeep after the combat cleared it)
  ok(k.inkUsed && k.smoke === 1 && L.smoke === 1, '2. through the next round: the upkeep after the combat keeps it');
  const ev2 = []; fight(e, P, ev2, 1); ok(!ev2.some(x=> x.ink), '2. once a fight: the next hit squirts nothing'); ok(!(k.smoke > 0) && !(L.smoke > 0), '2. the next round\'s upkeep clears it'); }
{ // the swings after the first meet the Smoke: 1 in 2 miss; Echolocation hears through
  const tally = att=>{ let miss = 0, sw = 0; for(let s = 1; s <= 30; s++){ const {e, P} = mk(null, s); put(e, P, 2, 'e-ink', 0); put(e, P, 2, 'e-wall', -1); put(e, P, 2, 'e-wall', 1);
      put(e, P, 1, att, -1); put(e, P, 1, att, 0); put(e, P, 1, att, 1); const ev = []; fight(e, P, ev, 1);
      const first = ev.findIndex(x=> x.ink); ev.slice(first + 1).forEach(x=>{ if(x.type === 'hit' || x.type === 'evaded') sw++; if(x.type === 'evaded' && x.reason === 'smoke') miss++; }); }
    return {miss, sw}; };
  const p = tally('e-plain'), q = tally('e-echo');
  ok(p.miss > p.sw * 0.25 && p.miss < p.sw * 0.75, `2. after the ink, swings at the inked units miss about 1 in 2 (${p.miss}/${p.sw})`);
  ok(q.miss === 0 && q.sw > 0, `2. Echolocation hears through the ink (${q.miss}/${q.sw})`); }
{ // a killing first hit squirts nothing
  const {e: e2, P: P2} = mk(); const k2 = put(e2, P2, 2, 'e-ink', 0); k2.hp = 1; put(e2, P2, 1, 'e-plain', 0); const ev2 = []; fight(e2, P2, ev2, 1);
  ok(!ev2.some(x=> x.ink), '2. a first hit that kills it squirts nothing'); }

// ================= 3. the CPU =================
{ const {e, P} = mk(); put(e, P, 1, 'e-stealth', 0); put(e, P, 1, 'e-plain', 1); P[2].hand = [];
  const vE = e.aiGiWorth(P, 2, 'e-echoWall'), vW = e.aiGiWorth(P, 2, 'e-wall'); ok(vE > vW, `3. the CPU values Echolocation against a Stealth enemy (${vE} > ${vW})`);
  const vI = e.aiGiWorth(P, 2, 'e-ink'); ok(vI > vW, `3. the CPU values Ink against enemies that can swing (${vI} > ${vW})`);
  ok(e.aiChooseSlot(P, 2, 'e-echoWall') === 0, '3. the CPU puts its Echolocation unit facing the Stealth enemy'); }

// ================= 4. the app and data =================
{ const app = rd('arena_app.js'), texts = rd('bramblewood-texts.js'), costs = JSON.parse(rd('canonical/skill-costs.json')), D = JSON.parse(rd('canonical/skill-delivery.json')), C = JSON.parse(rd('canonical/skill-counters.json'));
  const SP = require('../bramblewood-skillparams.js'); ok(!SP.RETIRED.includes('sonar') && JSON.stringify(SP.retire({sonar: true})) === '{"sonar":true}', '4. sonar is live again (no longer read as Keen Sense)');
  const SK = {}; costs.skills.forEach(s=> SK[s.id] = s);
  ['sonar', 'ink'].forEach(k=> ok(SK[k] && typeof SK[k].value === 'number' && /ECHO1/.test(SK[k].measuredHow || ''), `4. skill-costs.json prices ${k} from an ECHO1 measure`));
  ['sonar', 'ink'].forEach(k=> ok(D.delivery[k] === 'none' && (C.counters[k] || C.applies[k] || C.noCounter.includes(k)), `4. ${k}: delivery none and a counters row`));
  ok(/\{key:'ink', category:'passive', label:TX\('ui\.skn-ink'\)/.test(app) && /sk1Patch\(list, 'sonar', \{label:TX\('ui\.skn-echolocation'\)/.test(app), '4. registry rows: Ink, Echolocation (label, line, Codex note)');
  ok(!/\{id:'ink', name:'Ink'/.test(app) && !/\{id:'echolocation', name:'Echolocation'/.test(app), '4. both left the Codex\'s Planned chapter (built)');
  ok(/if\(k === 'sonar' && echo1PipOff\(bopts\)\) return;/.test(app) && /function echo1PipOff\(bopts\)\{ if\(!eng28DarkPipOff\(bopts\)\) return false;/.test(app), '4. the pip: Echolocation shows in the dark (ENG28) and where Smoke, Blind, Fog or Stealth is in play');
  ok(/ink: c=> c\.inkUsed/.test(app), '4. Ink\'s pip goes once it has squirted');
  const LANGS = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'], packs = {}; LANGS.forEach(l=> packs[l] = JSON.parse(rd('lang/' + l + '.json')));
  ['ui.skn-echolocation', 'ui.sk-echolocation', 'ui.sk-echolocation-codex', 'ui.skn-ink', 'ui.sk-ink', 'ui.sk-ink-codex', 'ui.echo1-log-ink'].forEach(k=>{
    const m = texts.match(new RegExp('"' + k.replace(/[.]/g, '\\.') + '": "((?:[^"\\\\]|\\\\.)*)"')); ok(!!m, 'TX ' + k); if(!m) return; const en = JSON.parse('"' + m[1] + '"').replace(/^[^\w{(]+/u, '');
    LANGS.forEach(l=> ok(packs[l][en] && packs[l][en] !== en && (en.match(/\{\w+\}/g) || []).every(p=> packs[l][en].includes(p)), `4. ${l}: ${k}`)); });
  const cards = {}; JSON.parse(rd('canonical/cards.json')).forEach(c=> cards[c.id] = c);
  const L = require('../tools/lib_bramble.js'), node = (mid, key)=> (L.MAPS.find(m=> m.id === mid).nodes || []).find(x=> x.key === key) || {};
  const pools = JSON.parse(rd('canonical/map-pools.json')).maps, has = (id, k)=> !!((cards[id] || {}).effects || {})[k];
  const echo = pools.m4.cards.filter(id=> has(id, 'sonar')), ink = pools.m2.cards.concat(pools.m2.special).filter(id=> has(id, 'ink'));
  ok(echo.length >= 2, '4. Map 9 (Caves & Alcoves): two Echolocation carriers on its list ' + echo.join(', '));
  ok(ink.length >= 2, '4. Map 14 (The Sea Grotto): two Ink carriers ' + ink.join(', '));
  const inDeck = (mid, ids)=> (L.MAPS.find(m=> m.id === mid).nodes || []).some(x=> ids.some(id=> (x.deck || {})[id] > 0));
  ok(inDeck('m4', echo) && inDeck('m2', ink), '4. each is in at least one of its map\'s fight decks'); }

console.log(`echo1: ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
