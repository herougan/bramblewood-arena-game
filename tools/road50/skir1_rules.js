#!/usr/bin/env node
// 2026-12-03 (package ROAD50 phase 2b; coordinator 12-03: "make your re-pick tool check skir1's rules before accepting a move"): the deck rules of
// tests/skir1-2026-11-11.js (2: pool, size, different cards, copy caps, kept cards, K14, Stone before Map 21, the showcase leader, the boon; 3: a
// card in at most the map's reuse limit of its fights, two cards of a two-card family never in one fight, the map's mix of kinds), read from the same library
// (tools/skir1/lib_fight_2026_11_11.js), for a trial deck of one fight with the map's other decks as they are. skir1 covers Maps 0-20 and their
// side maps; a fight outside it has no breaks here.
//   breaks(mapId, key, deck) -> [string]      ok(mapId, key, trial, current) -> the trial adds no break the current deck does not have
//   node tools/road50/skir1_rules.js check    every break skir1 would report
//   node tools/road50/skir1_rules.js fix [--out=road50-skir1-fixes]   a swap per break (the closest card by stat score, no new break) ->
//        docs/balance/<out>.jsonl for `node tools/skirmish_pass.js apply --fixes=<out>`
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), J = f=> JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const L = require('../skir1/lib_fight_2026_11_11.js'), G = L.G, D = L.D;
const UT = {}; J('canonical/unit-themes.json').units.forEach(u=>{ UT[u.id] = u; }); const AT = {}; J('canonical/animal-tags.json').cards.forEach(t=>{ AT[t.id] = t; });
const family = id=> (UT[id] || {}).animalGroup || (AT[id] || {}).group || (D[id] || {}).animal || id;
const S3SLACK = (()=>{ try{ return J('docs/balance/skir3/slack-2026-11-12.json').maps || {}; }catch(e){ return {}; } })();
const K14_OK = {'6-3': ['constrictor-coil x2'], '0-B-3': ['earthworm x4']}; // as skir1 (REFIT11-2 a; 2026-12-04 ROAD52: ROAD51-1 a, Root Gate only)
const MIN = {cost1: 4, cost0: 3, wait1: 4, wait0: 3, lumber: 2, plain: 2, status: 2}; // skir1 3: each kind the map's decks show, up to what the pools hold
let mapsCache = null; const fc = {}, mc = {};
// 2026-12-18 (ROAD4160 review): anyMap() opts in to fights on any map (tools/road4160/chk41.js, Maps 41-49); off by default, so callers here
// (skirmish_pass, road51-53) still see no break outside skir1's Maps 0-20
let ANY = false; const anyMap = (on = true)=>{ ANY = !!on; };
const mapOf = id=> ANY ? (G.CONQUEST_MAPS.find(m=> m.id === id) || null) : (mapsCache = mapsCache || L.maps()).find(m=> m.id === id) || null;
const fightOf = (m, n)=> fc[m.id + ':' + n.key] || (fc[m.id + ':' + n.key] = L.fight(m, n)); // first read: the fight as it stands (its size, its kept cards)
function mapInfo(m){ if(mc[m.id]) return mc[m.id]; const fl = L.fightsOf(m), fam = {}, avail = [...new Set([].concat(...fl.map(n=> fightOf(m, n).pool)))];
  avail.forEach(id=>{ fam[family(id)] = (fam[family(id)] || 0) + 1; }); return (mc[m.id] = {fl, fam, avail, ucap: L.ucapOf(m) + ((S3SLACK[m.id] || {}).extra || 0)}); }
function breaks(mapId, key, deck, decks){
  const m = mapOf(mapId); if(!m) return []; const I = mapInfo(m), n = I.fl.find(x=> x.key === key); if(!n) return [];
  const f = fightOf(m, n), out = f.problems(deck).filter(p=> !(K14_OK[key] || []).includes(p));
  const use = {}; I.fl.forEach(x=>{ const d = x.key === key ? deck : (decks && decks[x.key]) || x.deck, fx = fightOf(m, x); Object.keys(d).forEach(id=>{ if(!fx.keep.has(id)) use[id] = (use[id] || 0) + 1; }); });
  Object.keys(deck).filter(id=> !f.keep.has(id) && use[id] > I.ucap).forEach(id=> out.push(`${id} in ${use[id]} of the map's fights (at most ${I.ucap})`));
  const shown = new Set([].concat(...I.fl.map(x=> Object.keys(x.key === key ? deck : (decks && decks[x.key]) || x.deck)))); // skir1 3: the map's mix
  Object.entries(MIN).forEach(([k, v])=>{ const s = [...shown].filter(id=> L.M.kinds(D[id])[k]).length; if(s < Math.min(v, I.avail.filter(id=> L.M.kinds(D[id])[k]).length)) out.push(`the map's decks show ${s} ${k} card(s)`); });
  const by = {}; Object.keys(deck).filter(id=> I.fam[family(id)] === 2).forEach(id=> (by[family(id)] = by[family(id)] || []).push(id));
  Object.values(by).filter(p=> p.length > 1 && !p.every(id=> f.keep.has(id))).forEach(p=> out.push('two-card family ' + p.join(' + ')));
  return out;
}
const ok = (mapId, key, trial, current)=>{ const was = new Set(breaks(mapId, key, current)); return breaks(mapId, key, trial).every(b=> was.has(b)); };
module.exports = {breaks, ok, anyMap, family}; // 2026-12-23 (ROAD4160-C): family, for its no-repeated-animal check

if(require.main === module){
  const argv = process.argv.slice(2), cmd = argv[0] || 'check', opt = (k, d)=>{ const a = argv.find(x=> x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
  const score = id=> G.skirmishCardScore(D[id] || {}), all = [];
  for(const m of L.maps()){ const I = mapInfo(m), decks = Object.fromEntries(I.fl.map(n=> [n.key, Object.assign({}, n.deck)]));
    for(let pass = 0; pass < 3; pass++) for(const n of I.fl){ const b = breaks(m.id, n.key, decks[n.key], decks); if(!b.filter(x=> !/^kept card/.test(x)).length) continue; // skir1 reads first-clear cards, not KEEP_MIN (2-2)
      if(cmd !== 'fix'){ if(!pass) console.log(n.key, m.id, b.join('; ')); continue; }
      const f = fightOf(m, n), d = decks[n.key], cands = [];
      Object.keys(d).filter(x=> !f.keep.has(x)).forEach(x=>{
        f.pool.filter(y=> !d[y] && f.cap(y) >= d[x]).forEach(y=>{ const t = Object.assign({}, d); delete t[x]; t[y] = d[x]; cands.push({t, why: `${x} x${d[x]} -> ${y}`, cost: Math.abs(score(y) - score(x))}); });
        if(d[x] > 1) Object.keys(d).filter(z=> z !== x && d[z] < f.cap(z)).forEach(z=>{ const k = Math.min(d[x] - 1, f.cap(z) - d[z]), t = Object.assign({}, d); t[x] -= k; t[z] += k; cands.push({t, why: `${x} -${k}, ${z} +${k}`, cost: Math.abs(score(z) - score(x)) * k / d[x]}); }); });
      const best = cands.filter(c=> breaks(m.id, n.key, c.t, Object.assign({}, decks, {[n.key]: c.t})).length < b.length && I.fl.every(x=> x.key === n.key || breaks(m.id, x.key, decks[x.key], Object.assign({}, decks, {[n.key]: c.t})).length <= breaks(m.id, x.key, decks[x.key], decks).length))
        .sort((a, c)=> breaks(m.id, n.key, a.t, Object.assign({}, decks, {[n.key]: a.t})).length - breaks(m.id, n.key, c.t, Object.assign({}, decks, {[n.key]: c.t})).length || a.cost - c.cost)[0];
      if(!best){ console.log(n.key, 'no repair:', b.join('; ')); continue; }
      decks[n.key] = best.t; const prev = all.findIndex(x=> x.key === n.key); if(prev >= 0) all.splice(prev, 1);
      all.push({key: n.key, map: m.id, code: n.key, deck: best.t, note: `2026-12-03 (ROAD50): skir1 rule fix, ${best.why} (was: ${b.join('; ')})`}); console.log(n.key, best.why, '| fixes', b.join('; ')); }
  }
  if(cmd === 'fix'){ const out = path.join(ROOT, 'docs', 'balance', opt('out', 'road50-skir1-fixes') + '.jsonl'); fs.writeFileSync(out, all.map(x=> JSON.stringify(x)).join('\n') + (all.length ? '\n' : '')); console.log(all.length, 'fixes ->', path.relative(ROOT, out)); }
}
