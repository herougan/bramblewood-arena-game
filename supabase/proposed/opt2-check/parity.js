#!/usr/bin/env node
// LOCAL TEST ONLY (OPT2): random collections and decks written as SQL; their versions from bramblewood-start.js against public.start_up_v1's.
//   node parity.js sql > steps.sql ; psql ... > out.txt ; node parity.js cmp out.txt
'use strict';
const path = require('path'), S = require(path.join(__dirname, '..', '..', '..', 'bramblewood-start.js'));
let a = 20261230; const rnd = ()=>{ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, int = n=> Math.floor(rnd() * n);
const q = s=> "'" + String(s).replace(/'/g, "''") + "'", uid = n=> '10000000-0000-0000-0000-' + String(n).padStart(12, '0'), out = [], want = [];
const word = ()=> ['ant', 'bog-frog', 'crane-9', 'elk', 'é-fox', "o'hare", 'Zebra', 'zebra', 'x_1'][int(9)] + '-' + int(500);
for(let p = 0; p < 60; p++){
  const by = {}, seen = {}, rows = [], decks = [];
  for(let i = int(120); i >= 0; i--){ const id = word(); if(by[id]) continue;
    const c = rnd() < .1 ? null : Array.from({length: int(5)}, (x, k)=> Object.assign({u: Math.floor(rnd() * 1e12).toString(36), l: int(13)}, k ? {} : {v: 1}, rnd() < .2 ? {f: ['foil', 'gold "x"', 'é\\n'][int(3)]} : {}, rnd() < .1 ? {s: rnd() < .5 ? 1 : true} : {}, rnd() < .1 ? {i: [1, 2.5]} : {}));
    const r = {card_id: id, level: int(20), copies: c}; by[id] = S.unlockHash(r); rows.push(`(${q(uid(p))}, ${q(id)}, ${r.level}, ${c ? q(JSON.stringify(c)) + '::jsonb' : 'null'})`); }
  for(let i = int(8); i > 0; i--){ const id = `20000000-0000-4000-8000-${String(p * 100 + i).padStart(12, '0')}`, at = 1765000000000 + int(3e9), del = rnd() < .2; if(!del) seen[id] = at; decks.push(`(${q(id)}, ${q(uid(p))}, ${q(new Date(at).toISOString())}, ${del ? 'now()' : 'null'})`); }
  if(rows.length) out.push('insert into public.player_card_unlocks (profile_id, card_id, level, copies) values ' + rows.join(', ') + ';');
  if(decks.length) out.push('insert into public.player_decks (id, profile_id, updated_at, deleted_at) values ' + decks.join(', ') + ';');
  out.push(`select set_config('request.jwt.claims', '{"sub":"${uid(p)}"}', false) is null; select 'P ${p} ' || (r #>> '{unlocks,h}') || ' ' || (r #>> '{decks,h}') from public.start_up_v1() r;`);
  want[p] = S.unlocksVersion(by) + ' ' + S.decksVersion(seen);
}
if(process.argv[2] === 'sql') console.log(out.join('\n'));
else { const got = {}; require('fs').readFileSync(process.argv[3], 'utf8').split('\n').forEach(l=>{ const x = /^\s*P (\d+) (\S+ \S+)/.exec(l); if(x) got[x[1]] = x[2]; });
  const bad = want.filter((w, i)=> got[i] !== w).length; console.log(`${bad ? 'BAD' : 'ok '} versions: ${want.length - bad} of ${want.length} collections and deck lists the same in bramblewood-start.js and the SQL`); }
