#!/usr/bin/env node
// 2026-12-04 (package CARDPOW4): the test decks' Lumber economy next to the road's. Lumber makers a 20-card deck (cards whose effects give
// Lumber: Delivery {Lumber}, Milling, Felling, Stockpile, Bee Delivery, gain-Lumber triggers ...; a keyword list, approximate) and the mean
// Lumber cost a card, for the bench rests and opponents (the first 200 fights of the global context, and of the Lumber 0-1 pool) and for
// the Map reference decks (arena_app.js referenceDeckFor, each main map's first fight), Maps 0-20 and 21-50. Read-only.
//   node tools/cardpow4/lumber_2026_12_04.js   -> docs/balance/cardpow4/lumber-economy.json and one line a set
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), BL = require('../bench/lib.js'), gm = BL.O.loadGame(BL.ROOT), G = gm.G;
const D = id=> gm.D[String(id).replace(/@p\d+$/, '')];
const maker = id=>{ const d = D(id); if(!d) return false; const e = d.effects || {};
  if(e.delivery || e.deliveryEvery || e.milling || e.felling || e.midas || e.stockpile || e.onReadyGold || e.onSpawnGold || e.tribeDelivery || e.lumberjack) return !(e.deliveryRes && !/lumber/i.test(JSON.stringify(e.deliveryRes)));
  return /gainGold|"resource":"lumber"|gainLumber/.test(JSON.stringify(e)); };
const stat = decks=>{ let n = 0, p = 0, c = 0; decks.forEach(dk=> Object.entries(dk).forEach(([id, k])=>{ n += k; if(maker(id)) p += k; c += k * ((D(id) || {}).cost || 0); })); return {decks: decks.length, makersPer20: +(p / n * 20).toFixed(2), meanLumberCost: +(c / n).toFixed(2)}; };
const bench = pool=>{ const X = BL.contextOf(gm, Object.assign({kind: 'global', seed: 'tools1', k: 6, level: 1, bramble: 15}, pool ? {pool} : {})), R = [], B = [];
  for(let i = 0; i < 200; i++){ const f = BL.fightOf(gm, X, i); R.push(f.R); B.push(f.B); } return {rests: stat(R), opponents: stat(B), poolSize: X.pool.length}; };
const refs = (lo, hi)=> stat(G.CONQUEST_MAPS.filter(m=> !m.reserved && m.id !== 'mtut').filter(m=>{ const n = G.mapNumberOf(m.id); return n >= lo && n <= hi; })
  .map(m=>{ try{ const r = G.referenceDeckFor(m.id, BL.O.fightsOf(m)[0]); return r && (r.deck || r); }catch(e){ return null; } }).filter(d=> d && Object.keys(d).length));
const out = {_about: 'CARDPOW4 (2026-12-04): tools/cardpow4/lumber_2026_12_04.js', benchGlobal: bench(null), benchLumber01: bench(JSON.parse(fs.readFileSync(path.join(BL.ROOT, 'docs/balance/cardpow4/pool-lumber01.json'), 'utf8'))),
  mapReference: {'0-20': refs(0, 20), '21-50': refs(21, 50)}};
fs.writeFileSync(path.join(BL.ROOT, 'docs/balance/cardpow4/lumber-economy.json'), JSON.stringify(out, null, 1) + '\n');
console.log(JSON.stringify(out));
