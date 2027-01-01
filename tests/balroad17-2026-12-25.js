// 2026-12-25 (package BALROAD17): (1) Fortify's Armor adds up to 2 on a bramble (five Shellwright Apprentices made it immune), its text says so in all
// 12 packs; (2) your seat gets no free Big Bee once its cards run out: Auto-play and the road's reference player, as when you play by hand.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
let checks = 0, fail = 0; const ok = (c, m) => { checks++; if (!c) { fail++; console.log('FAIL ' + m); } };
const { watch, setup } = require('../tools/balroad17/watch.js'), B = require('../tools/lib_bramble.js'), E = B.E, G = B.G, defs = G.getCardDefs(), so = id => (id === 1 ? 'A' : 'B');
const mk = () => { const e = E.makeSimEngine(defs, E.mulberry32(5), { recordEvents: true, battleMode: 'hearthstone' }); return { e, P: { 1: e.newPlayer(1, {}), 2: e.newPlayer(2, {}) } }; };
// 1. the cap
{ const { e, P } = mk(), ev = [], armor = []; for (let i = 0; i < 5; i++) { e.debugSpawnCard(P, so, 1, 'shellwright-apprentice', i % 2 ? 'left' : 'right', {}, ev); armor.push(P[1].hqArmor); }
  ok(armor.join() === '1,2,2,2,2', 'five Shellwright Apprentices: the bramble has Armor 1, 2, 2, 2, 2 (' + armor + ')');
  ok(P[1].eng27Fort.armor === 2 && ev.filter(x => x.type === 'fortify').length === 2, 'the pip reads 2, and a Fortify that gives nothing makes no event'); }
{ const { e, P } = mk(); P[1].hqArmor = 2; e.debugSpawnCard(P, so, 1, 'great-gate', 'left', {}, []); e.debugSpawnCard(P, so, 1, 'shieldbearer-hound', 'left', {}, []); e.debugSpawnCard(P, so, 1, 'shieldbearer-hound', 'left', {}, []);
  ok(P[1].hqArmor === 4, "an Expedition artefact's Armor +2 is not Fortify's: 2 + 2 (" + P[1].hqArmor + ')'); }
{ const T = require('../bramblewood-texts.js'), X = T.TEXT || T, codes = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'];
  ['ui.e22-fortify-codex', 'ui.sklong-fortify'].forEach(k => { ok(/Armor: 2 at most/.test(X[k]), k + ' states the limit'); codes.forEach(c => { const v = JSON.parse(rd('lang/' + c + '.json'))[X[k]]; ok(v && /2[^0-9]*$/.test(v), k + ' ' + c + ' states the limit'); }); }); }
// 2. no free bees for your seat
{ let bees = 0, long = 0, games = 0; // 2027-01-01 (ZONES3): plays on until one game outlasts the deck (the Flagellant Vulture there lays Wanted now)
  setup({ map: 'mtr', key: '68-7' }, 7300, ctx => { for (let g = 0; g < 12 && (g < 4 || long <= 18); g++) { const x = watch(ctx, g, 0); games = g + 1; bees += (x.cards.A['bee-tank'] || { plays: 0 }).plays; long = Math.max(long, x.r.rounds); } });
  ok(long > 18 && bees === 0, `The Tar Monarch, ${games} games of up to ${long} rounds: the reference player summons no Big Bee (${bees})`); }
{ const { e, P } = mk(), turn = lc => { P[1].loopCards = lc; const ev = []; e.aiTakeTurn(P, so, 1, {}, ev); return ev.filter(x => x.type === 'play').length + [].concat(P[1].row.left, P[1].row.center, P[1].row.right).length; };
  ok(turn([]) === 0, 'a seat with loopCards [] and no cards plays nothing');
  ok(/async function autoplayStep\(\)[\s\S]{0,1400}?const me = m\.players\[1\]; me\.loopCards = \[\];[\s\S]{0,400}?aiTakeTurn\(m\.players, m\.sideOf, 1,/.test(rd('arena_app.js')), 'Auto-play sets it before it plays your turn'); }
console.log(`balroad17: ${checks - fail} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
