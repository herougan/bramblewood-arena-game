#!/usr/bin/env node
// 2026-12-04 (package ROAD53; owner SKLEAD1, 12-01 22:43: avoid the leader in its own deck, "occasionally, having like 3 copies of a card + a copy
// as a leader is okay"): a skirmish whose leader also sits in its deck at 1-2 copies gets one of two fixes, whichever plays nearer the fight's
// road-curve target: (a) the leader's copies go to a card already in the deck or to a card of the fight's pool that shares its theme (species,
// animal group or archetype, as tools/road51/repick.js); (b) the leader goes to 3 copies, the extra ones taken from the deck's other cards.
// Size, kept cards and the deck rules (skir1 via tools/road50/skir1_rules.js; the fight library's caps, pool, K14) are held; no Enemy level.
// Trials: --games games on --seed (screen --sgames); the pick is re-played on --fresh seeds.
//   node tools/road53/leaders.js --from=<tag> --codes=6-4,13-1 [--games=100] [--seed=231000] [--fresh=236000] [--sgames=40] [--fixes=road53-lead-fixes]
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const L = require('../skir1/lib_fight_2026_11_11.js'), G = L.G, D = L.D, SK1 = require('../road50/skir1_rules.js'), NL = require('../road50/no_levels.js');
const argv = process.argv.slice(2), opt = (k, d)=>{ const a = argv.find(x=> x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const GAMES = +opt('games', 100), SEED = +opt('seed', 231000), FRESH = +opt('fresh', 236000), SG = +opt('sgames', 40);
const FIX = path.join(ROOT, 'docs', 'balance', opt('fixes', 'road53-lead-fixes') + '.jsonl');
const rows = {}; opt('from', '').split(',').filter(Boolean).forEach(t=> fs.readFileSync(path.join(ROOT, 'docs', 'balance', `skirmish-pass-${t}.jsonl`), 'utf8').split('\n').filter(Boolean).forEach(l=>{ const r = JSON.parse(l); rows[r.key] = r; }));
const UT = {}; JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'unit-themes.json'), 'utf8')).units.forEach(u=>{ UT[u.id] = u; });
const GENERIC = new Set(['Leader', 'Structure', 'Beast', 'Mammal']);
const kin = id=> new Set([].concat((D[id] || {}).species || [], ((D[id] || {}).archetypes || []).filter(a=> !GENERIC.has(a)), (UT[id] || {}).animalGroup || [], (D[id] || {}).animal || []));
const themeOk = (y, d, leaders)=>{ const ky = kin(y); return Object.keys(d).concat(leaders).some(x=> [...kin(x)].some(t=> ky.has(t))); };
const find = key=>{ for(const m of G.CONQUEST_MAPS){ const n = (m.nodes || []).find(x=> x.key === key && x.deck); if(n) return {m, n}; } return null; };
const measure = (m, node, games, seed)=>{ G.NODE_MAP_HINT.set(node, m.id); const r = G.simulateReferenceFight(m.id, node, games, {seed0: seed}); return Math.round(r.wins / games * 1000) / 10; };
for(const key of opt('codes', '').split(',').filter(Boolean)){
  const fm = find(key); if(!fm){ console.log(key, 'no such fight'); continue; } const {m, n} = fm, row = rows[key]; if(!row){ console.log(key, 'not in --from'); continue; }
  const lead = (n.leaders || [])[0], k = n.deck[lead] || 0; if(!(k >= 1 && k < 3)){ console.log(key, 'leader not at 1-2 copies'); continue; }
  const F = L.fight(m, n), d = n.deck, want = row.target, off = w=> Math.abs(w - want), t0 = Date.now();
  const leadMsg = b=> b.startsWith(`kept card ${lead} x`); // the leader leaving its own deck is the fix, not a break
  const breaks = t=> F.problems(t).concat(SK1.breaks(m.id, key, t)).filter(b=> !leadMsg(b));
  const was = new Set(breaks(d)), legal = t=> !(t[lead] > 0 && t[lead] < 3) && breaks(t).every(b=> was.has(b));
  const cands = [], add = (t, why)=>{ if(legal(t)) cands.push({t, why}); };
  const others = Object.keys(d).filter(x=> x !== lead);
  // (a) the leader's copies out, to a card in the deck or a themed pool card
  others.forEach(x=>{ if(F.cap(x) - d[x] >= k){ const t = Object.assign({}, d); delete t[lead]; t[x] += k; add(t, `${lead} -${k}, ${x} +${k}`); } });
  if(k === 2) others.forEach((x, i)=> others.slice(i + 1).forEach(z=>{ if(F.cap(x) > d[x] && F.cap(z) > d[z]){ const t = Object.assign({}, d); delete t[lead]; t[x]++; t[z]++; add(t, `${lead} -2, ${x} +1, ${z} +1`); } }));
  F.pool.filter(y=> !d[y] && y !== lead && themeOk(y, d, F.L0 || [])).forEach(y=>{ if(F.cap(y) >= k){ const t = Object.assign({}, d); delete t[lead]; t[y] = k; add(t, `${lead} -${k}, ${y} +${k}`); } });
  // (b) the leader to 3 copies
  if(F.cap(lead) >= 3){ const need = 3 - k; others.forEach(x=>{ if(d[x] - need >= (F.keep.get(x) || 0)){ const t = Object.assign({}, d); t[lead] = 3; t[x] -= need; if(!t[x]) delete t[x]; add(t, `${lead} +${need} (3 + the leader), ${x} -${need}`); } }); }
  if(!cands.length){ console.log(key, 'no legal fix'); fs.appendFileSync(FIX, JSON.stringify({map: m.id, key, code: key, apply: false, why: 'no legal fix'}) + '\n'); continue; }
  if(argv.includes('--dry')){ console.log(key, lead, 'x' + k, cands.length, 'legal:', cands.slice(0, 6).map(c=> c.why).join(' | '), '| breaks now:', [...was].join('; ')); continue; }
  const cur = measure(m, n, GAMES, SEED);
  const screened = cands.map(c=> Object.assign(c, {s: measure(m, Object.assign({}, n, {deck: c.t}), SG, SEED)})).sort((p, q)=> off(p.s) - off(q.s)).slice(0, 3);
  screened.forEach(c=>{ c.w = measure(m, Object.assign({}, n, {deck: c.t}), GAMES, SEED); }); screened.sort((p, q)=> off(p.w) - off(q.w));
  const best = screened[0], freshCur = measure(m, n, GAMES, FRESH), freshNew = measure(m, Object.assign({}, n, {deck: best.t}), GAMES, FRESH);
  const note = `2026-12-04 (ROAD53, SKLEAD1: the leader ${lead} not also in its deck at ${k}): ${best.why}; target ${want}: ${freshCur} -> ${freshNew} at ${GAMES} games on seeds ${FRESH} (tune ${cur} -> ${best.w} on ${SEED})`;
  const out = NL.guard({map: m.id, key, code: key, name: n.name, target: want, lo: row.lo, hi: row.hi, before: row.win, tune: [cur, best.w], fresh: [freshCur, freshNew], deck: best.t, note, cands: cands.length, ms: Date.now() - t0}, 'leaders');
  fs.appendFileSync(FIX, JSON.stringify(out) + '\n');
  console.log(key.padEnd(7), 'target', want, 'fresh', freshCur, '->', freshNew, '|', best.why, `(${cands.length} legal, ${Math.round((Date.now() - t0) / 1000)}s)`);
}
