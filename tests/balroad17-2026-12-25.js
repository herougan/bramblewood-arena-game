// 2026-12-25 (package BALROAD17): (part 1; Fortify's cap and its checks come with part 2) your seat gets no free Big Bee once its cards run out: Auto-play and the road's reference player, as when you play by hand.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
let checks = 0, fail = 0; const ok = (c, m) => { checks++; if (!c) { fail++; console.log('FAIL ' + m); } };
const { watch, setup } = require('../tools/balroad17/watch.js'), B = require('../tools/lib_bramble.js'), E = B.E, G = B.G, defs = G.getCardDefs(), so = id => (id === 1 ? 'A' : 'B');
const mk = () => { const e = E.makeSimEngine(defs, E.mulberry32(5), { recordEvents: true, battleMode: 'hearthstone' }); return { e, P: { 1: e.newPlayer(1, {}), 2: e.newPlayer(2, {}) } }; };
// 2. no free bees for your seat
{ let bees = 0, long = 0; setup({ map: 'mtr', key: '68-7' }, 7300, ctx => { for (let g = 0; g < 4; g++) { const x = watch(ctx, g, 0); bees += (x.cards.A['bee-tank'] || { plays: 0 }).plays; long = Math.max(long, x.r.rounds); } });
  ok(long > 18 && bees === 0, `The Tar Monarch, 4 games of up to ${long} rounds: the reference player summons no Big Bee (${bees})`); }
{ const { e, P } = mk(), turn = lc => { P[1].loopCards = lc; const ev = []; e.aiTakeTurn(P, so, 1, {}, ev); return ev.filter(x => x.type === 'play').length + [].concat(P[1].row.left, P[1].row.center, P[1].row.right).length; };
  ok(turn([]) === 0, 'a seat with loopCards [] and no cards plays nothing');
  ok(/async function autoplayStep\(\)[\s\S]{0,1400}?const me = m\.players\[1\]; me\.loopCards = \[\];[\s\S]{0,400}?aiTakeTurn\(m\.players, m\.sideOf, 1,/.test(rd('arena_app.js')), 'Auto-play sets it before it plays your turn'); }
console.log(`balroad17: ${checks - fail} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
