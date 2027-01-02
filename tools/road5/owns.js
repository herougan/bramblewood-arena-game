#!/usr/bin/env node
// 2027-01-02 (package ROAD5, item 2): do the eight players behind the fun decks hold the cards that would lift them? Copies held at a map, copies in their deck there,
// and the free (Lumber 0) cards they hold but leave out.   node tools/road5/owns.js bee-drone,newt-doctor 10,20,31,40
'use strict';
const path = require('path'), O = require('../opt/deckopt.js'), R5 = require('../opt/ref5_prog.js'), FD = require('../eval2/fave_decks.js'), gm = O.loadGame(path.resolve(__dirname, '..', '..')), D = gm.D, ids = process.argv[2].split(','), maps = process.argv[3].split(',').map(Number), at = {}, unl = {};
for (let p = 1; p <= 8; p++) { at[p] = {}; const st = R5.walk('bal24-' + p, Math.max(...maps), () => null, { pg: true, arrive: (i, s) => { if (maps.includes(i)) at[p][i] = Object.assign({}, s.owned); } }); unl[p] = new Set(st.unlimited); }
const set = FD.load(), L = d => { const n = Object.values(d).reduce((a, b) => a + b, 0); return Object.entries(d).reduce((t, [id, k]) => t + k * (D[id].cost || 0), 0) / n; };
maps.forEach(m => { console.log('Map ' + m); set.maps[m].decks.forEach(d => { const own = at[d.k][m], cap = id => Math.min(own[id] || 0, gm.G.maxCopiesForRarity(D[id].rarity)), free = Object.keys(own).filter(id => D[id] && O.deckable(gm, id) && !(D[id].cost > 0) && !D[id].stoneCost);
  console.log(`  player ${d.k} ${d.theme.padEnd(28)} Lumber a card ${L(d.counts).toFixed(2)} | ` + ids.map(id => `${id} holds ${unl[d.k].has(id) ? 'any' : own[id] || 0}, plays ${d.counts[id] || 0}`).join(' | ') + ` | free cards held ${free.reduce((t, id) => t + cap(id), 0)}, played ${Object.entries(d.counts).reduce((t, [id, k]) => t + (D[id].cost > 0 ? 0 : k), 0)}`); }); });
