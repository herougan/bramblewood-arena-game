#!/usr/bin/env node
// 2026-12-31 (package BALROAD18, BALROAD18-1): the PRO / BPRO / WPRO decks held 4 copies of cards that are Rare now (3 at most). Each copy over the limit goes to the
// deck's own card nearest in stat score with room, else to a card of the map's list (canonical/pro-skirmishes.json; the decks' measured marks are from before). --apply writes.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..', '..'), P = path.join(ROOT, 'canonical/pro-skirmishes.json'), { G, CARD_DEFS_BASELINE: D } = require('../lib_bramble.js'), LP = require('../lib_map_pools.js');
const raw = fs.readFileSync(P, 'utf8'), J = JSON.parse(raw), pools = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/map-pools.json'), 'utf8')), cap = id => G.maxCopiesForRarity(D[id].rarity), sc = id => G.skirmishCardScore(D[id]); let n = 0;
for (const [m, e] of Object.entries(J.maps)) for (const kind of ['pro', 'bpro', 'wpro']) for (const d of e[kind] || []) { const over = Object.keys(d.deck || {}).filter(id => D[id] && d.deck[id] > cap(id)); if (!over.length) continue; const was = Object.assign({}, d.deck), moves = [];
  over.forEach(id => { while (d.deck[id] > cap(id)) { const near = l => l.sort((a, b) => Math.abs(sc(a) - sc(id)) - Math.abs(sc(b) - sc(id)) || (a < b ? -1 : 1))[0]; const mm = G.CONQUEST_MAPS.find(x => x.id === m);
      const to = near(Object.keys(d.deck).filter(x => x !== id && D[x] && d.deck[x] < Math.min(4, cap(x)) && !over.includes(x))) || near([...(LP.fightPool(pools, m, mm && mm.sub ? mm.parent : null) || [])].filter(x => D[x] && !d.deck[x] && !D[x].token && !(D[x].effects || {}).leader)); d.deck[id]--; d.deck[to] = (d.deck[to] || 0) + 1; moves.push(id + ' -1 / ' + to + ' +1'); } });
  n++; d.balroad18 = '2026-12-31 (BALROAD18): ' + moves.join(', ') + ' (copy limit)'; console.log(d.id, moves.join(', ')); }
console.log(n, 'decks'); if (process.argv.includes('--apply')) { const ind = (/\n( +)"/.exec(raw) || [0, ' '])[1].length; fs.writeFileSync(P, JSON.stringify(J, null, ind) + (raw.endsWith('\n') ? '\n' : '')); }
