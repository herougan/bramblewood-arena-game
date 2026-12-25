#!/usr/bin/env node
// LOCAL TEST ONLY (RANK2): random careers through bramblewood-rank.js, the same steps written as SQL; check_local.sh runs them and compares.
//   node parity.js sql > steps.sql ; psql ... > out.txt ; node parity.js cmp out.txt
'use strict';
const path = require('path'), R = require(path.join(__dirname, '..', '..', '..', 'bramblewood-rank.js'));
function rng(a){ return ()=>{ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const KEYS = ['pts', 'placement', 'soft', 'held', 'floor', 'shield', 'streak', 'bonusUntil', 'games', 'peak', 'best', 'season', 'lastPeak'], steps = [], want = [];
const mon = i=> `${2027 + Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, '0')}`, lv = sh=> sh.placement ? 0 : sh.top ? 11 : sh.tier;
const keep = (st, sh)=>{ const o = {lv: lv(sh), step: sh.step == null ? null : sh.step}; KEYS.forEach(k=> o[k] = st[k] === undefined ? null : st[k]); return o; };
let id = 0;
['collection', 'live', 'expedition'].forEach((kind, ki)=>{ for(let c = 0; c < 14; c++){
  const rnd = rng(1000 * ki + c), skill = 0.25 + 0.6 * rnd(); let m = 0, st = R.newState(kind, mon(0));
  steps.push(`s := public.rank_new(c, '${kind}', '${mon(0)}');`);
  if(c > 6){ const p = Math.floor(rnd() * 1100) + rnd(); st = Object.assign(st, {pts: p, placement: null, held: R.tierOf(p)}); steps.push(`s := s || '${JSON.stringify({pts: p, placement: null, held: st.held})}';`); }
  for(let i = 0; i < 45; i++){
    if(rnd() < .08){ m += 1 + Math.floor(rnd() * 2.2); st = R.ensureSeason(st, mon(m)); steps.push(`s := public.rank_season(c, s, '${mon(m)}');`); }
    const opp = Math.round((st.pts != null ? st.pts : R.placementNext(st).pts) + (rnd() - .5) * 400), w = kind === 'expedition' ? Math.min(10, Math.floor(rnd() * 14 * skill)) : 0, s = rnd() < skill ? 1 : 0, room = rnd() < .3 ? Math.round(rnd() * 20) : undefined;
    const r = R.applyResult(st, kind === 'expedition' ? {wentOutAt: w, opponents: [{pts: opp}], room} : {wins: s, losses: 1 - s, opponents: [{pts: opp}], room}); st = r.state;
    steps.push(`o := public.rank_apply(c, s, '${JSON.stringify(kind === 'expedition' ? {wins: w, opp, room} : {s, opp, room})}'); s := o -> 'state'; raise notice 'P ${id} %', (s || jsonb_build_object('lv', o #> '{after,lv}', 'step', o #> '{after,step}', 'delta', o -> 'delta'))::text;`);
    want[id++] = Object.assign(keep(st, r.after), {delta: r.placed || r.before.placement ? null : r.delta});
  } } });
if(process.argv[2] === 'sql') console.log(`do $$ declare c jsonb := (select cfg from public.rank_config); s jsonb; o jsonb; begin\n${steps.join('\n')}\nend $$;`);
else {
  const got = {}; require('fs').readFileSync(process.argv[3], 'utf8').split('\n').forEach(l=>{ const x = /NOTICE:\s+P (\d+) (\{.*)$/.exec(l); if(x) got[x[1]] = JSON.parse(x[2]); });
  const same = (a, b)=> a == null || b == null ? (a == null && b == null) : typeof a === 'number' ? Math.abs(a - b) < 1e-6 : typeof a === 'object' ? Object.keys(a).every(k=> same(a[k], b[k])) : a === b;
  let bad = 0; want.forEach((w, i)=>{ const g = got[i] || {}, miss = Object.keys(w).filter(k=> !same(w[k], g[k])); if(miss.length && bad++ < 5) console.log(`BAD step ${i}: ${miss.map(k=> `${k} js ${JSON.stringify(w[k])} sql ${JSON.stringify(g[k])}`).join('; ')}`); });
  console.log(`${bad ? 'BAD' : 'ok '} parity: ${want.length - bad} of ${want.length} results the same in bramblewood-rank.js and the SQL`);
}
