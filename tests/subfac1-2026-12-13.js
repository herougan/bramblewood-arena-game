#!/usr/bin/env node
// 2026-12-13 (package SUBFAC1): the subfaction skeleton. Checks: 1. the SUBFACTIONS registry (5 ids, icon, name and blurb texts in 12 packs);
// 2. the field: one registered id per card, the 8 named existing cards joined, 5 new cards, one per clan; 3. the new cards are not obtainable
// (no list, pack extra, reward or skirmish deck holds them; unattainable + awaitingSource) and fit the budget at their map; 4. the Codex group
// and filter exist and the faction code never reads `subfaction`.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const read = rel=> fs.readFileSync(path.join(ROOT, rel), 'utf8'), cards = JSON.parse(read('canonical/cards.json')), by = Object.fromEntries(cards.map(c=> [c.id, c]));
const app = read('arena_app.js'), {TX} = require(path.join(ROOT, 'bramblewood-texts.js'));
const IDS = ['thieves-guild', 'kindlers', 'lantern-athenaeum', 'hollow-tithe', 'dune-chorus'];
// 1. registry
const m = app.match(/const SUBFACTIONS = \{[\s\S]*?\n\};/); ok(!!m, '1. SUBFACTIONS registry found');
const ctx = {TX}; vm.createContext(ctx); vm.runInContext(m[0] + '\nout = SUBFACTIONS;', ctx); const R = ctx.out || {};
ok(JSON.stringify(Object.keys(R)) === JSON.stringify(IDS), '1. the five ids: ' + Object.keys(R));
IDS.forEach(id=>{ const r = R[id] || {}; ok(r.icon && r.name() && !/^ui\./.test(r.name()) && r.blurb() && !/^ui\./.test(r.blurb()), '1. ' + id + ' has icon, name, blurb');
});
['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].forEach(c=>{ const p = JSON.parse(read('lang/' + c + '.json'));
  ok(['The Kindlers', 'The Dune Chorus', 'All clans'].every(k=> p[k]), '1. pack ' + c + ' has the clan texts'); });
// 2. field
const sub = cards.filter(c=> c.subfaction); ok(sub.every(c=> IDS.includes(c.subfaction)), '2. every subfaction value is registered');
const JOIN = {'hollow-tithe': ['dread-bell', 'hollow-oath-keeper', 'bone-diviner', 'tithe-collector', 'puppeteer-imp'], 'dune-chorus': ['chuckwalla-waterbearer', 'collared-lizard-firekeeper', 'horned-lizard']};
Object.entries(JOIN).forEach(([s, l])=> l.forEach(id=> ok(by[id] && by[id].subfaction === s, '2. ' + id + ' is ' + s)));
const NEW = {'thieves-guild': 'raccoon-burglar', 'kindlers': 'firehawk', 'lantern-athenaeum': 'owl-scholar', 'hollow-tithe': 'tithe-taker', 'dune-chorus': 'barking-gecko-elder'};
Object.entries(NEW).forEach(([s, id])=>{ const c = by[id]; ok(c && c.subfaction === s, '2. new card ' + id + ' in ' + s);
  // 3. not obtainable
  ok(c && c.unattainable && c.awaitingSource && !c.pool, '3. ' + id + ' is unattainable + awaitingSource'); });
ok(new Set(cards.map(c=> c.numericId)).size === cards.length && new Set(cards.map(c=> c.id)).size === cards.length, '2. ids and numericIds unique');
const hay = ['canonical/map-pools.json', 'canonical/pack-extras.json', 'canonical/card-obtain-maps.json', 'canonical/pack-plan.json'].map(read).join('\n');
Object.values(NEW).forEach(id=> ok(!hay.includes('"' + id + '"') && !new RegExp("['\"]" + id + "['\"]").test(app), '3. ' + id + ' is on no pool, pack list, reward or deck'));
const SC = require(path.join(ROOT, 'tools', 'skill_costs.js')), T = SC.make(JSON.parse(read('canonical/skill-costs.json')));
const MAPS = {'raccoon-burglar': 15, 'firehawk': 17, 'owl-scholar': 20, 'tithe-taker': 30, 'barking-gecko-elder': 19};
Object.entries(MAPS).forEach(([id, mp])=>{ const b = T.budget(Object.assign({}, by[id], {obtainMap: mp}), {level: 1}); ok(b.ok && b.x1 / b.N <= 1, '3. ' + id + ' fits its budget at Map ' + mp); });
// 4. the Codex and the factions
ok(/id="cxSub"/.test(app) && /codexFilter\.sub/.test(app) && /key:'sub-' \+ sf/.test(app), '4. the Codex clan select, filter and group exist');
ok(!/subfaction/.test(app.match(/const FACTION2_TRACK[\s\S]{0,3000}/)[0]) && !/subfaction/.test(read('canonical/map-pools.json')), '4. faction tracks and map pools never read subfaction');
console.log(`subfac1: ${n} checks, ${fail} failed`); process.exit(fail ? 1 : 0);
