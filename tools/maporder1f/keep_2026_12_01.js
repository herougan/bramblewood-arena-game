#!/usr/bin/env node
// MAPORDER1-F step 2 (2026-12-01): after a curve round is applied and its touched fights re-measured at 400 games on the road seeds (9100),
// keep a fight's new deck only if it closes the gap to target by 2+ points against the state before the round; otherwise write a revert
// fix (the deck as measured before). Writes the merged state for the next round (the before rows, the kept after rows over them).
//   node tools/maporder1f/keep_2026_12_01.js --state=<tag before> --after=<tag> --fixes=<fixes> --out=<state tag> --revert=<fixes name>
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..'), D = path.join(ROOT, 'docs', 'balance');
const argv = process.argv.slice(2), opt = k=>{ const a = argv.find(x=> x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : null; };
const rd = f=>{ try{ return fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l=> JSON.parse(l)); }catch(e){ return []; } };
const byKey = rows=>{ const o = {}; rows.forEach(r=> o[r.map + ':' + r.key] = r); return o; };
const before = byKey(rd(path.join(D, `skirmish-pass-${opt('state')}.jsonl`))), after = byKey(rd(path.join(D, `skirmish-pass-${opt('after')}.jsonl`)));
const fixes = byKey(rd(path.join(D, opt('fixes') + '.jsonl')).filter(x=> x.deck));
const state = Object.assign({}, before), reverts = []; let kept = 0, rej = 0;
for(const k of Object.keys(fixes)){ const b = before[k], a = after[k]; if(!b || !a){ console.log('no measure for', k); continue; }
  const gb = Math.abs(b.win - b.target), ga = Math.abs(a.win - a.target);
  if(ga <= gb - 2){ state[k] = a; kept++; console.log('keep  ', a.code.padEnd(7), b.win, '->', a.win, 't', a.target); }
  else { rej++; reverts.push({map: b.map, key: b.key, code: b.code, deck: b.deck, why: `revert: ${b.win} -> ${a.win} (target ${a.target}) does not close the gap by 2`}); console.log('revert', a.code.padEnd(7), b.win, '->', a.win, 't', a.target); } }
// a fight re-measured without a deck fix of this round (a design / level fix) takes its new row
Object.keys(after).forEach(k=>{ if(!fixes[k]){ state[k] = after[k]; console.log('remeas', after[k].code.padEnd(7), (before[k] || {}).win, '->', after[k].win, 't', after[k].target); } });
fs.writeFileSync(path.join(D, `skirmish-pass-${opt('out')}.jsonl`), Object.values(state).map(r=> JSON.stringify(r)).join('\n') + '\n');
fs.writeFileSync(path.join(D, opt('revert') + '.jsonl'), reverts.map(r=> JSON.stringify(r)).join('\n') + (reverts.length ? '\n' : ''));
console.log('kept', kept, 'reverted', rej);
