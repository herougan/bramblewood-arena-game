#!/usr/bin/env node
// 2026-12-04 (package ROAD52, decision ROAD51-1 a): the levers ROAD51's repick.js may not use, trialled toward the fight's road-curve target
// (the band each row of the --from measure carries) at --games on --seed (seed + 37g; not the measure seeds):
//   hp <codes>    --values=16,20,24,30  the enemy bramble's Health (hqHp, before BRAMBLE_SCALE) raised toward the rule (the castle's own 30)
//   grow <codes>  --size=15             the deck grown to --size with copies of its own cards, or one whole card swapped for a card of its list
//                                       that shares a species, group or habitat with the deck (repick.js's theme check); every other rule kept
//   k14 <codes>   --cards=a,b           one card of --cards (non-map-unique, from the fight's list) over K14's 1 copy: the named exception
//                                       ROAD51-1 a allows; every other rule kept (the deck size, 5-6 different cards, the caps, kept cards)
//   decks <code> '<json deck>' ...      the listed decks as they are (the fight rules checked and printed, not enforced)
// Each screens its candidates at --sgames, confirms the best --confirm at --games, and appends the best to docs/balance/<fixes>.jsonl for
// `node tools/skirmish_pass.js apply --fixes=<fixes>` when it closes the gap by 2+ points (then tools/road51/verify.js on fresh seeds).
//   node tools/road52/special.js grow 2-3,2-4 --from=road52-before --size=15 [--games=100] [--seed=33000] [--sgames=40] [--confirm=3] [--fixes=road52-s2-fixes]
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const L = require('../skir1/lib_fight_2026_11_11.js'), G = L.G, D = L.D;
const SK1 = require('../road50/skir1_rules.js');
const argv = process.argv.slice(2), opt = (k, d)=>{ const a = argv.find(x=> x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const [MODE, CODES_ARG] = argv.filter(a=> !a.startsWith('--')), EXTRA = argv.filter(a=> !a.startsWith('--')).slice(2);
const GAMES = +opt('games', 100), SEED = +opt('seed', 33000), SG = +opt('sgames', 40), CONFIRM = +opt('confirm', 3);
const FIX = path.join(ROOT, 'docs', 'balance', opt('fixes', 'road52-fixes') + '.jsonl');
const rows = {}; opt('from', '').split(',').filter(Boolean).forEach(t=> fs.readFileSync(path.join(ROOT, 'docs', 'balance', `skirmish-pass-${t}.jsonl`), 'utf8').split('\n').filter(Boolean).forEach(l=>{ const r = JSON.parse(l); rows[r.code] = r; }));
const all = {}; // the fights, coded as skirmish_pass codes them (as repick.js)
for(const m of G.CONQUEST_MAPS){ if(m.reserved || m.tower) continue; const no = G.mapNumberOf(m.id); if(no == null) continue; const sibs = G.CONQUEST_MAPS.filter(x=> x.sub && x.parent === m.parent && !x.endless);
  m.nodes.forEach((n, i)=>{ if(!n.deck || !Object.keys(n.deck).length) return; const code = n.code || (m.sub ? `${no}-${String.fromCharCode(65 + Math.max(0, sibs.indexOf(m)))}-${i+1}` : `${no}-${i+1}`); all[code] = {m, n, code, no}; }); }
const size = d=> Object.values(d).reduce((t, k)=> t + k, 0);
const UT = {}; JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'unit-themes.json'), 'utf8')).units.forEach(u=>{ UT[u.id] = u; });
const GENERIC = new Set(['Leader', 'Structure', 'Beast', 'Mammal']);
const kin = id=> new Set([].concat((D[id] || {}).species || [], ((D[id] || {}).archetypes || []).filter(a=> !GENERIC.has(a)), (UT[id] || {}).animalGroup || [], (D[id] || {}).animal || []));
const themeOk = (y, d, leaders)=>{ if(d[y]) return true; const ky = kin(y); return Object.keys(d).concat(leaders).some(x=> [...kin(x)].some(t=> ky.has(t))); };
function measure(f, node, games){ G.NODE_MAP_HINT.set(node, f.m.id); const r = G.simulateReferenceFight(f.m.id, node, games, {seed0: SEED}); return Math.round(r.wins / games * 1000) / 10; }
// the rule breaks a trial adds over the current deck, `allow` (strings) excused: fight rules everywhere, skir1's map rules on Maps 0-20
function added(f, F, trial, allow){ const cur = f.n.deck, ok = p=> !allow.some(a=> a instanceof RegExp ? a.test(p) : a === p);
  const was = new Set(F.problems(cur).concat(f.no <= 20 ? SK1.breaks(f.m.id, f.n.key, cur) : []));
  return F.problems(trial).concat(f.no <= 20 ? SK1.breaks(f.m.id, f.n.key, trial) : []).filter(p=> !was.has(p) && ok(p)); }

function candidates(f, F){
  const d = f.n.deck, out = [], seen = new Set(), push = (t, why)=>{ const k = L.keyOf(t); if(!seen.has(k)){ seen.add(k); out.push({t, why}); } };
  if(MODE === 'grow'){ const want = +opt('size', 15), sizeMsg = new RegExp(`^${want} cards, not ${F.S}$`);
    const fill = (t, left, why)=>{ // every way to place `left` more copies on the deck's cards within their caps (K14's 1 copy on the others)
      const ids = Object.keys(t).sort(), room = ids.map(id=> Math.max(0, (F.U && !F.U.has(id) && !F.L0.includes(id) ? 1 : F.cap(id)) - t[id]));
      const rec = (i, l, acc)=>{ if(l === 0){ const x = Object.assign({}, t); acc.forEach(([id, k])=> x[id] += k); push(x, why + acc.map(([id, k])=> `${id} +${k}`).join(', ')); return; }
        if(i >= ids.length) return; for(let k = Math.min(room[i], l); k >= 0; k--) rec(i + 1, l - k, k ? acc.concat([[ids[i], k]]) : acc); };
      rec(0, left, []); };
    fill(Object.assign({}, d), want - size(d), '');
    Object.keys(d).filter(x=> !(F.keep.get(x) > 0)).forEach(x=> F.pool.filter(y=> !d[y] && !F.L0.includes(y) && themeOk(y, d, F.L0)).forEach(y=>{
      const t = Object.assign({}, d); delete t[x]; t[y] = 1; fill(t, want - size(t), `${x} -${d[x]}, ${y} in; `); }));
    return out.filter(c=> size(c.t) === want && !added(f, F, c.t, [sizeMsg]).length); }
  if(MODE === 'k14'){ const cards = opt('cards', '').split(',').filter(Boolean);
    cards.filter(y=> F.pool.includes(y) && F.U && !F.U.has(y)).forEach(y=> Object.keys(d).filter(x=> x !== y).forEach(x=>{ const room = d[x] - (F.keep.get(x) || 0);
      for(let k = 1; k <= room; k++){ const t = Object.assign({}, d); t[x] -= k; if(!t[x]) delete t[x]; t[y] = (t[y] || 0) + k; if(t[y] < 2 || t[y] > F.cap(y)) continue;
        const exc = `${y} x${t[y]}`; if(!added(f, F, t, [exc]).length) push(t, `${x} -${k}, ${y} +${k} (K14 exception ${exc})`); } }));
    return out; }
  if(MODE === 'decks'){ EXTRA.forEach((j, i)=>{ const t = JSON.parse(j); push(t, `deck ${i + 1}: ` + JSON.stringify(t) + ' | adds: ' + (added(f, F, t, []).join('; ') || 'no break')); }); return out; }
  return out;
}

for(const code of (CODES_ARG || '').split(',').filter(Boolean)){
  const f = all[code], row = rows[code]; if(!f){ console.log(code, 'no such fight'); continue; } if(!row){ console.log(code, 'not in --from'); continue; }
  const t0 = Date.now(), want = row.target, off = w=> Math.abs(w - want), trail = [];
  const cur = measure(f, Object.assign({}, f.n), GAMES); trail.push({what: 'start', win: cur, games: GAMES});
  let best = null;
  if(MODE === 'hp'){ (opt('values', '16,20,24,30')).split(',').map(Number).filter(v=> v > (+f.n.hqHp || 0)).forEach(v=>{
      const w = measure(f, Object.assign({}, f.n, {hqHp: v}), GAMES); trail.push({what: {hqHp: v}, win: w, games: GAMES}); if(!best || off(w) < off(best.win)) best = {hqHp: v, win: w}; }); }
  else { const F = L.fight(f.m, f.n), cs = candidates(f, F);
    if(!cs.length){ console.log(code, 'no legal candidate'); continue; }
    const scr = cs.map(c=> Object.assign(c, {sw: cs.length > CONFIRM ? measure(f, Object.assign({}, f.n, {deck: c.t}), SG) : null})).sort((p, q)=> off(p.sw || 0) - off(q.sw || 0)).slice(0, CONFIRM);
    cs.forEach(c=> c.sw != null && trail.push({what: c.why, win: c.sw, games: SG}));
    scr.forEach(c=>{ const w = measure(f, Object.assign({}, f.n, {deck: c.t}), GAMES); trail.push({what: c.why, win: w, games: GAMES}); if(!best || off(w) < off(best.win)) best = {deck: c.t, why: c.why, win: w}; }); }
  const apply = !!best && off(best.win) <= off(cur) - 2;
  const bits = best ? (best.hqHp ? `bramble Health ${f.n.hqHp || 30} -> ${best.hqHp} (hqHp)` : best.why) : 'no candidate';
  const note = `2026-12-04 (ROAD52, ROAD51-1 a): toward the road curve (target ${want}), ${cur} -> ${best ? best.win : cur} at ${GAMES} games on seeds ${SEED}; ${bits}`;
  const out = {map: f.m.id, key: f.n.key, code, name: f.n.name, kind: f.n.kind || 'skirmish', target: want, lo: row.lo, hi: row.hi, before: row.win, start: cur, after: best ? best.win : cur, ms: Date.now() - t0, apply};
  if(apply){ out.note = note; if(best.hqHp) out.hqHp = best.hqHp; else out.deck = best.deck; }
  out.trail = trail; fs.appendFileSync(FIX, JSON.stringify(out) + '\n');
  console.log(code.padEnd(6), 'target', want, 'start', cur, '->', best ? best.win : '-', apply ? 'APPLY' : 'keep', '|', bits, `${Math.round((Date.now() - t0) / 1000)}s`);
}
