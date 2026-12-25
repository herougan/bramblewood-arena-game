#!/usr/bin/env node
// 2026-12-04 (package CARDPOW3): the re-rate played the Maps 0-20 scope (tools/card_balance.js --v3: fresh advanced pool and fit) and then every
// card a player can own past Map 20 (--scope=all --only, folded in). The rows it did not play (cards no player can own: tokens, fields, pool
// candidates, unattainable cards) are kept from the report before the re-rate, as on 2026-11-29 (commit 67f2f335f): marked ratedOn and scope
// "extra" (out of the pool and the fit), "for its budget" read on the new fit (expected = a + b x N, the fit's printed a and b).
//   node tools/cardpow3/splice_2026_12_04.js <card-power.json before the re-rate>
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), FILE = path.join(ROOT, 'docs/balance/bal25/card-power.json');
const cur = JSON.parse(fs.readFileSync(FILE, 'utf8')), prev = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const playable = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/cards.json'), 'utf8')).filter(c => !c.test && !c.hallOfFame && !c.baseId && c.cardType !== 'materia').map(c => c.id));
const have = new Set(cur.rows.map(r => r.id)), { a, b } = cur.fit;
const dateOf = r => { const m = (prev.merged || []).filter(x => x.cards.includes(r.id)).pop(); return r.ratedOn || (m ? m.date : r.scope === 'extra' ? '2026-11-16' : prev.generated); };
const keep = prev.rows.filter(r => !have.has(r.id) && playable.has(r.id)).map(r => Object.assign({}, r, { ratedOn: dateOf(r), scope: 'extra',
  expected: r.power == null || !Number.isFinite(r.N) || r.fitNote ? null : Math.round((a + b * r.N) * 10) / 10,
  forBudget: r.power == null || !Number.isFinite(r.N) || r.fitNote ? null : Math.round((r.power - (a + b * r.N)) * 10) / 10 }));
cur.rows = cur.rows.concat(keep).sort((x, y) => x.id < y.id ? -1 : 1);
cur.scope = Object.assign({}, cur.scope, { rule: cur.scope.rule.replace(/; --scope=all.*$/, '') + '; --scope=all: also every other playable card (rows marked scope "extra": Map 21+, in no list, tokens, fields, pool candidates), left out of the advanced pool and the fit',
  cards: cur.rows.length, extraFrom: `CARDPOW3 2026-12-04: Maps 0-20 scope re-rated (fresh pool and fit), then every card a player can own past Map 20 (--scope=all --only); ${keep.length} rows no player can own kept from the report before (marked ratedOn)` });
fs.writeFileSync(FILE, JSON.stringify(cur, null, 1) + '\n');
console.log(`kept ${keep.length} rows (${[...new Set(keep.map(r => r.ratedOn))].join(', ')}); ${cur.rows.length} rows; playable without a row: ${[...playable].filter(id => !cur.rows.some(r => r.id === id)).join(', ') || 'none'}`);
