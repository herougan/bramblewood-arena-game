#!/usr/bin/env node
// Package CIV2 + SKSPREAD1 (2026-12-06): the two civilised units of The Briar Glade (Map 9) on its list and in two fights, and the deck swaps that
// spread Maps 6, 8 and 18's premieres over their first fights (swaps of like cost and power; every new deck is checked with tools/skir1's `legal`).
//   node tools/skspread1_edit_2026_12_06.js [--write]
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), L = require('./skir1/lib_fight_2026_11_11.js');
const POOLF = path.join(ROOT, 'canonical', 'map-pools.json'), APP = path.join(ROOT, 'arena_app.js');
const WRITE = process.argv.includes('--write');
// [node key, {card: new copies} (0 removes), why]
const DECKS = require(path.resolve(process.argv.find(a => /\.json$/.test(a)) || path.join(__dirname, 'skspread1_decks_2026_12_06.json')));
const pools = JSON.parse(fs.readFileSync(POOLF, 'utf8'));
let list = pools.maps.mh.cards;
['terrier-pup', 'land-tiller'].forEach(id => { if (!list.includes(id)) list.push(id); });
if (WRITE && !pools._changes.some(x => /CIV2 mh/.test(x))) { // the list note first, so the legality check below reads the new list
  const raw = fs.readFileSync(POOLF, 'utf8');
  pools._changes.push('2026-12-06 CIV2 mh (Map 9) cards: + terrier-pup, + land-tiller (the Briar Glade is the one civilised map of 0-20: a farm terrier and a mouse at the plough; owner 12-06 21:44 item 6)');
  const ind = /^\{\n( +)"/.exec(raw); fs.writeFileSync(POOLF, JSON.stringify(pools, null, ind ? ind[1].length : 2) + (raw.endsWith('\n') ? '\n' : ''));
}
let src = fs.readFileSync(APP, 'utf8'), bad = 0;
const maps = L.maps();
Object.entries(DECKS).forEach(([key, [change, why]]) => {
  const m = maps.find(x => x.nodes.some(n => n.key === key)), n = m.nodes.find(x => x.key === key);
  const old = Object.assign({}, n.deck), nu = Object.assign({}, old);
  Object.entries(change).forEach(([id, k]) => { if (k > 0) nu[id] = k; else delete nu[id]; });
  const f = L.fight(m, n), p = f.problems(nu);
  if (L.size(nu) !== L.size(old) || p.length) { bad++; console.log('✗', key, L.size(old), '->', L.size(nu), p.join('; ')); return; }
  const srt = d => JSON.stringify(Object.fromEntries(Object.keys(d).sort().map(k => [k, d[k]])));
  const re = new RegExp('(\\{ key:"' + key.replace(/[-]/g, '\\-') + '",[^\\n]*?deck:)\\{[^}]*\\}');
  if (!re.test(src)) { bad++; console.log('✗ no line for', key); return; }
  src = src.replace(re, (_, a) => a + srt(nu) + ` /* 2026-12-06 (SKSPREAD1, owner 21:44 item 7): ${why}; deck (was ${srt(old)}) */`);
  console.log('✓', key, srt(nu));
});
if (WRITE && !bad) fs.writeFileSync(APP, src);
process.exit(bad ? 1 : 0);
