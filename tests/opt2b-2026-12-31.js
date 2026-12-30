#!/usr/bin/env node
// Package OPT2 part B (2026-12-31): what must never be lost, and how often the game asks the server. The app's real sync code on fake devices
// against a fake cloud (tests/sync2-2026-12-15.js's harness; no network). BW_APP_SRC=<file> runs it on another arena_app.js (the fail-before check).
//   1. an account with more cards than the API answers at once (1,000 rows): every card arrives; a page cut short or a failed page changes nothing
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(process.env.BW_APP_SRC || path.join(ROOT, 'arena_app.js'), 'utf8');
let n = 0, bad = 0; const ok = (v, what)=>{ n++; if(!v) bad++; console.log((v ? '  ok ' : '  ✗ ') + what); };
// SYNC2's devices and cloud: that test's own lines up to its first scenario (its checks of the source stay quiet here)
const kit = fs.readFileSync(path.join(__dirname, 'sync2-2026-12-15.js'), 'utf8').replace(/^#!.*/, '');
const {makeCloud, makeDevice, cp} = new Function('require', '__dirname', 'process', 'console', kit.slice(0, kit.indexOf('(async ()=>{')) + '\nreturn {makeCloud, makeDevice, cp};')(m=> require(m), __dirname, process, {log(){}});

(async ()=>{
// ======================= 1. more than 1,000 cards =======================
{
  const ids = Array.from({length: 1067}, (_, i)=> 'card-' + String(i).padStart(4, '0')), row = (id, i)=> ({profile_id: 'acct', card_id: id, level: 1 + i % 5, copies: [{u: 'u' + i, l: 1 + i % 5, v: 1}]});
  const fresh = ()=>{ const c = makeCloud(); c.rows = ids.map(row).reverse(); c.cap = 1000; return c; }; // the table's own order is not the cards'
  const cloud = fresh(), have = d=> ({cards: d.ctx.myUnlockedCardIds.size, copies: ids.filter(id=> d.uids(id)).length});
  const B = makeDevice(cloud, {}); let r = await B.pull(), h = have(B);
  ok(r === true && h.cards === 1067 && h.copies === 1067, `1. a new device gets all 1,067 cards, not the first 1,000 (${h.cards} cards, ${h.copies} with copies)`);
  ok(Object.keys(B.base() || {}).length === 1067, '1. and knows them all as the server\'s (nothing is taken for new)');
  await B.push(); ok(cloud.upserts().length === 0, `1. nothing goes back up (${cloud.upserts().reduce((s, o)=> s + o.rows.length, 0)} rows)`);
  B.copy(ids[1050], 'u1050').level = 9; B.ctx.syncBestLevel(ids[1050]); await B.push();
  ok(cloud.list(ids[1050])[0].l === 9 && cloud.rows.length === 1067 && cloud.upserts().reduce((s, o)=> s + o.rows.length, 0) === 1, '1. a level on card 1,051 goes up alone; the other rows stay as they were');

  // the save path reads the account too when many cards changed at once
  const many = ids.slice(900); many.forEach(id=>{ B.copies(id)[0].level = 8; B.ctx.syncBestLevel(id); }); cloud.ops.length = 0; await B.push();
  ok(many.every(id=> cloud.list(id)[0].l === 8) && cloud.rows.length === 1067, '1. 167 cards changed at once: all of them land, none is lost');

  // cut short: the server says 1,067, only 1,000 arrive and the next page is empty; or the next page fails
  for(const how of ['cut', 'fails']){
    const c2 = fresh(), D = makeDevice(c2, {}); await D.pull(); D.add(ids[3], {uid: 'mine', level: 2}); const before = JSON.stringify([have(D), D.uids(ids[3]), D.uids(ids[1060]), D.base() && Object.keys(D.base()).length]);
    const real = c2.client; let page = 0;
    D.ctx.sbClient = {from: t=>{ const q = real(()=> 'acct').from(t), then = q.then; q.then = (res, rej)=> then(a=>{ if(t === 'player_card_unlocks' && a.data && ++page > 1) return how === 'cut' ? {data: [], error: null, count: 67} : {data: null, error: {message: 'Failed to fetch'}}; return a; }).then(res, rej); return q; }};
    c2.ops.length = 0; const r2 = await D.pull();
    ok(r2 === false && JSON.stringify([have(D), D.uids(ids[3]), D.uids(ids[1060]), D.base() && Object.keys(D.base()).length]) === before, `1. a second page that ${how === 'cut' ? 'comes back empty' : 'fails'}: the read counts as failed, the device keeps every card and its base`);
    page = 0; ids.slice(0, 150).forEach(id=>{ D.copies(id)[0].level = 7; D.ctx.syncBestLevel(id); }); await D.push();
    ok(c2.upserts().length === 0 && c2.rows.length === 1067, `1. and a save whose read ${how === 'cut' ? 'is cut short' : 'fails'} sends nothing (it goes with the next one)`);
  }
  // an account under the page: one request, as before
  const small = makeCloud(); small.rows = ids.slice(0, 40).map(row); small.cap = 1000; const S = makeDevice(small, {}); await S.pull();
  ok(small.ops.filter(o=> o.table === 'player_card_unlocks').length === 1 && have(S).cards === 40, '1. an account of 40 cards: one request');
}
console.log(`opt2b: ${n - bad}/${n} passed`); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
