// BALROAD9: node cands.js map:key[=<deck json>] ...   every legal one-step deck of a fight, held to tools/skirmish_pass.js weak's legal()
// (pool = lib_map_pools fightPool, no token / test / Baby / egg / leader-only / unplayable, road rarity cap, never another fight's reward, the
// family rule for source-less cards; kept = leaders, first-clear cards incl. firstCard / SKIRMISH_FIRST_PACK_CARDS, BAL16 combos, showcase,
// dromedary; size kept; distinct count 5..6 (7 where it had 7) in a skirmish, 5..max(8, n) else; copy caps; rank caps; selfish boon; skir1
// no new break; SKSPREAD2 okDeck; K14 no worse). Moves: whole swaps of a movable card (spill strong-first and weak-first), k copies of a movable
// card to a list card, and 1-copy shifts inside the deck. -> JSON {"map:key": [{tag, deck}, ...]} on stdout, counts on stderr.
// A fight given as map:key=<deck json> starts from that deck (the rules still compare with the game's deck).
'use strict';
const NOSKILL = process.env.NOSKILL !== '0', VARIETY = process.env.VARIETY !== '0'; // BALROAD11 round 2: on by default
const fs = require('fs'), path = require('path'), ROOT = '/home/claude/wt-balwall1';
const B = require(ROOT + '/tools/lib_bramble.js'), G = B.G, D = B.CARD_DEFS_BASELINE, E = require(ROOT + '/bramblewood-engine.js');
const LP = require(ROOT + '/tools/lib_map_pools.js'), MP = JSON.parse(fs.readFileSync(ROOT + '/canonical/map-pools.json', 'utf8')).maps;
// BALROAD14: EXTRA (env, JSON {mapId: [card ids]}) = cards a trial list adds to a map list (the list lever); they join the pool as list cards
if(process.env.EXTRA){ const X = JSON.parse(process.env.EXTRA); for(const [mid, ids] of Object.entries(X)){ const ps = mid.split("/"); const tgt = ps.length > 1 ? (MP[ps[0]].submaps[ps[1]] = MP[ps[0]].submaps[ps[1]] || []) : MP[mid].cards; ids.forEach(id=> { if(!tgt.includes(id)) tgt.push(id); }); } }
const SK1 = require(ROOT + '/tools/road50/skir1_rules.js'), SKS = require(ROOT + '/tools/skspread1_2026_12_06.js'), K14 = require(ROOT + '/tools/bal7_k14_decks_2026_10_28.js');
const BB = require(ROOT + '/bramblewood-budget.js');
const src = fs.readFileSync(ROOT + '/arena_app.js', 'utf8');
const FIRST_PACK = (()=>{ const i = src.indexOf('const SKIRMISH_FIRST_PACK_CARDS = {'), out = {}; if(i < 0) return out;
  src.slice(i, src.indexOf('\n};', i)).replace(/'([^']+:[^']+)': *'([a-z0-9-]+)'/g, (m, k, id)=>{ out[k] = id; return m; }); return out; })();
const BAL16 = (()=>{ try{ return JSON.parse(fs.readFileSync(ROOT + '/docs/balance/bal16/decks-plan-2026-11-05.json', 'utf8')).combos || {}; }catch(e){ return {}; } })();
const playable = c=> c && !c.token && !c.test && !c.hallOfFame && !c.hero && c.cardType !== 'materia' && c.cardType !== 'equipment' && c.id !== 'wandering-traveller' && c.id !== 'missingno' && !(c.effects||{}).leader && !(c.archetypes||[]).includes('Leader') && !(c.source && c.source.kind === 'secret');
const size = x=> Object.values(x).reduce((a, b)=> a + b, 0), cap = id=> G.maxCopiesForRarity(D[id].rarity), score = id=> G.skirmishCardScore(D[id]) || 0;
const out = {};
// BALWALL1 (12-19): MET=1 (env) = a skill the player has met before this map may come into a fight (BALLIST1-4's reading: the "no skill new
// to the fight" rule holds for skills not met yet): first on a road list of an earlier map (or on this map's sheet) and planned no later
// (as BALLIST1's cand.js); ANYMAP=1 (env) = skir1's deck rules (the reuse line, families, the map's mix) on Maps 21-40 too (ROAD4160's chk41)
const MET = process.env.MET === '1'; if(process.env.ANYMAP === '1') SK1.anyMap();
const skFirst = {}, sheetSk = {}, planK = {};
if(MET){ const keysOfM = id=> Object.keys((D[id] || {}).effects || {}).filter(k=> !/Grant$|Hp$/.test(k));
  Object.entries(MP).map(([m_, v])=> [m_, v, G.mapNumberOf(m_)]).filter(x=> x[2] != null).sort((a, b)=> a[2] - b[2]).forEach(([m_, v, no])=>
    (v.cards || []).concat(v.special || []).concat(...Object.values(v.submaps || {})).forEach(id=> keysOfM(id).forEach(k=>{ if(skFirst[k] == null) skFirst[k] = no; })));
  const SHEET = JSON.parse(fs.readFileSync(ROOT + '/canonical/map-skills.json', 'utf8')).maps;
  Object.values(SHEET).forEach(v=>{ if(v.number != null) sheetSk[v.number] = new Set((v.skills || v.focus || []).map(x=> x.key || x.id || x)); });
  const ph = require(ROOT + '/tools/philosophy/check.js'), kw = JSON.parse(fs.readFileSync(ROOT + '/canonical/map-keywords.json', 'utf8')).keywords;
  const focus = (()=>{ const m = src.match(/^const MAP_FOCUS_SKILLS = (\{[^\n]*\});/m); return Function('return ' + m[1])(); })();
  Object.entries(ph.premierePlan(Object.entries(SHEET).map(([id, v])=> ({id, n: v.number})).filter(m=> m.n != null), focus, kw)).forEach(([n, ks])=> ks.forEach(k=> planK[k] = +n)); }
const metAt = (k, no)=> ((skFirst[k] != null && skFirst[k] < no) || (sheetSk[no] && sheetSk[no].has(k))) && !(planK[k] != null && planK[k] > no);
const ARGS = process.argv[2] && process.argv[2][0] === '@' ? fs.readFileSync(process.argv[2].slice(1), 'utf8').split('\n').filter(Boolean) : process.argv.slice(2); // BALROAD11: @file = one arg a line
for(const a0 of ARGS){
  const a1 = a0.split('=')[0], dir = a1.endsWith('@+') ? 1 : a1.endsWith('@-') ? -1 : 0, a = a1.replace(/@[+-]$/, ''), start = a0.includes('=') ? JSON.parse(a0.slice(a0.indexOf('=') + 1)) : null, [mid, key] = a.split(':');
  const m = G.CONQUEST_MAPS.find(x=> x.id === mid), n = m.nodes.find(x=> x.key === key); G.NODE_MAP_HINT.set(n, mid);
  const no = G.mapNumberOf(mid), deck0 = n.deck, from = start || deck0, kind = n.kind || 'skirmish', f = {map: mid, key, n, m, mapNo: no, kind};
  let lead = []; try{ lead = G.skirmishLeadersOf(n, mid) || []; }catch(e){}
  let fc = []; try{ fc = (G.nodeFirstClearCardIds || G.nodeRewardCardIds)(mid, key) || []; }catch(e){}
  if(BAL16[key]) fc = fc.concat(Object.keys(BAL16[key].cards));
  fc = fc.concat([].concat(n.firstCard != null ? n.firstCard : FIRST_PACK[mid + ':' + key] || []).filter(x=> typeof x === 'string'));
  const kept = new Set([...lead, ...fc, n.showcase, 'dromedary'].filter(Boolean).filter(id=> deck0[id]));
  const fam = new Set(G.CONQUEST_MAPS.filter(mm=> mm === m || mm.id === mid).flatMap(mm=> mm.nodes.flatMap(x=> Object.keys(x.deck || {}))));
  const otherReward = id=>{ const s = D[id].source; return !!(s && s.kind === 'map' && s.node && !(s.id === mid && s.node === key)); };
  const pool = [...(LP.fightPool({maps: MP}, mid, m.sub ? m.parent : null) || [])].filter(id=>{ const c = D[id]; return c && !c.token && !c.test && c.kind !== 'baby' && !/^egg-/.test(id) && playable(c)
    && G.roadRarityOk(c.rarity, no, kind, mid) && !otherReward(id) && !kept.has(id) && !(!(c.source && c.source.kind) && c.rarity !== 'starter' && !fam.has(id)); });
  const k14x = mid === 'm1' || /^T-/.test(key), U = K14.uniqueOf(mid), nonU = id=> !k14x && !U.has(id) && !lead.includes(id);
  const S = size(deck0), n0 = Object.keys(deck0).length, dMin = Math.min(5, n0), dMax = kind === 'skirmish' ? (n0 >= 7 ? n0 : 6) : Math.max(8, n0);
  const nuTot = x=> Object.keys(x).filter(nonU).reduce((t, id)=> t + x[id], 0), viol = x=> K14.violations(Object.assign({}, f, {n: Object.assign({}, n, {deck: x})}), x);
  const v0 = viol(deck0).length, nu0 = nuTot(deck0), why = {};
  const FREE = new Set(['tide', 'leader']), skillsOf = d=> new Set(Object.keys(d).flatMap(id=> Object.keys((D[id] || {}).effects || {}).filter(k=> !FREE.has(k))));
  const animals = d=>{ const o = {}; Object.keys(d).forEach(id=>{ const an = (D[id] || {}).animal; if(an) o[an] = (o[an] || 0) + 1; }); return o; };
  const sk0 = skillsOf(deck0), a0c = animals(deck0), nm = (n.name || '').toLowerCase();
  const theme = new Set([...lead, n.showcase].filter(Boolean).map(id=> (D[id] || {}).animal).filter(Boolean).concat(Object.keys(a0c).filter(an=> nm.includes(String(an).toLowerCase()))));
  const legal = d=>{ const ids = Object.keys(d), no_ = r=>{ why[r] = (why[r] || 0) + 1; return false; };
    if(ids.length < dMin || ids.length > dMax) return no_('distinct'); if(size(d) !== S) return no_('size');
    if(ids.some(id=> !pool.includes(id) && d[id] > (deck0[id] || 0))) return no_('pool'); // BALROAD9 review: an off-pool card already in the deck (e.g. another fight's reward) may keep its copies, never gain one
    if(ids.some(id=> d[id] > cap(id))) return no_('cap'); // BALROAD10: this check sat inside the comment above in BALROAD9's copy
    for(const id of kept) if(d[id] !== deck0[id]) return no_('kept');
    try{ if(ids.some(id=> BB.deckRankBlock(Object.assign({}, d, {[id]: d[id] - 1}), id, D, lead))) return no_('rank'); }catch(e){}
    if(n.rules && n.rules.boon && E.selfishBoonCount && !E.selfishBoonCount(D, d, n.rules.boon).on) return no_('boon');
    if(!SK1.ok(mid, key, d, deck0)) return no_('skir1'); if(!SKS.okDeck(mid, key, d)) return no_('skspread2');
    if(!k14x && (viol(d).length > v0 || nuTot(d) > Math.max(6, nu0))) return no_('k14');
    // BALROAD11 round 2 (owner 12-16 23:47 / 12-17 00:18): no skill new to the fight (Tide, Natural Leader free), and variety: no animal on more
    // cards of the deck than before unless it is the fight's theme (its leaders', its showcase's animal, or named in the fight's name)
    // BALROAD14 (brief item 2): the owner's fossils (weak by design, Excavate draws them) stay in a deck that holds them: 1+ copy each
    if(Object.keys(deck0).some(id=> /-fossil$/.test(id) && !(d[id] >= 1))) return no_('fossil');
    if(NOSKILL && [...skillsOf(d)].some(k=> !sk0.has(k) && !(MET && metAt(k, no)))) return no_('newskill');
    if(VARIETY){ const a1 = animals(d); for(const [an, k] of Object.entries(a1)) if(k >= 2 && k > (a0c[an] || 0) && !theme.has(an)) return no_('variety'); }
    return true; };
  const k0 = d=> JSON.stringify(Object.keys(d).sort().map(id=> [id, d[id]])), seen = new Set([k0(from), k0(deck0)]), res = [];
  const dl = (d, f0)=> Math.round(Object.keys(Object.assign({}, d, f0)).reduce((t, id)=> t + ((d[id] || 0) - (f0[id] || 0)) * score(id), 0) * 10) / 10;
  const delta = d=> dl(d, from); // predicted strength change (skirmishCardScore), for ordering only
  const push = (d, tag)=>{ if(!d) return; const s = k0(d); if(seen.has(s)) return; seen.add(s); if(legal(d)) res.push({tag, deck: d, delta: delta(d)}); };
  const capIn = id=> nonU(id) ? 1 : cap(id);
  // BALROAD11: the one-step moves of any deck (fr), each legal one with its tag
  const steps = (fr, emit)=>{ const movable = Object.keys(fr).filter(id=> !kept.has(id));
    const swapIn = (o, i, strongFirst)=>{ const d = Object.assign({}, fr), k = d[o]; delete d[o]; d[i] = Math.min(k, capIn(i)); let room = k - d[i];
      const order = Object.keys(d).filter(id=> id !== i && !kept.has(id)).sort((x, y)=> strongFirst ? score(y) - score(x) : score(x) - score(y));
      for(const id of order){ if(room <= 0) break; const add = Math.min(room, (deck0[id] ? cap(id) : capIn(id)) - d[id]); if(add > 0){ d[id] += add; room -= add; } }
      return room === 0 ? d : null; };
    for(const o of movable) for(const i of pool.filter(id=> !fr[id])){
      emit(swapIn(o, i, true), `${o} -> ${i}`); emit(swapIn(o, i, false), `${o} -> ${i} (spill weak)`);
      for(let k = 1; k < fr[o]; k++) if(k <= capIn(i)){ const d = Object.assign({}, fr); d[o] -= k; d[i] = k; emit(d, `${o} -${k} -> ${i} x${k}`); } }
    for(const o of Object.keys(fr)) for(const i of Object.keys(fr)){ if(o === i || kept.has(o) || kept.has(i)) continue; const d = Object.assign({}, fr); d[o]--; d[i]++; if(!d[o]) delete d[o]; if(d[i] > Math.max(capIn(i), deck0[i] || 0)) continue; /* BALROAD11 04:35: a shift may not lift a non-map card past one copy (K14, tests/bal7) */ emit(d, `${o} -1 -> ${i} +1`); } };
  steps(from, push);
  // BALROAD11: GREEDY=n (env) with a direction (@+ stronger CPU deck, @- weaker): n steps, each the legal one-step move of the largest predicted
  // change that way (skirmishCardScore); every step's deck is a candidate (tag "greedy k")
  const GREEDY = +(process.env.GREEDY || 0);
  if(GREEDY && dir){ let cur = from; const vis = new Set([k0(from), k0(deck0)]);
    for(let st = 1; st <= GREEDY; st++){ let best = null, bt = '';
      steps(cur, (d, tag)=>{ if(!d) return; const s = k0(d); if(vis.has(s)) return; const g = dir * dl(d, cur); if(g <= 0 || (best && g <= best.g)) return; if(!legal(d)) return; best = {d, g}; bt = tag; });
      if(!best) break; cur = best.d; vis.add(k0(cur)); const s = k0(cur);
      const prev = res.find(x=> k0(x.deck) === s); if(prev){ prev.greedy = st; prev.tag = 'greedy ' + st + ' (' + bt + ')'; } else { seen.add(s); res.push({tag: 'greedy ' + st + ' (' + bt + ')', deck: cur, delta: delta(cur), greedy: st}); } } }
  // RANDOM=K (env): K random legal decks of the list too (weak --random's draw: the kept cards, then 5..max distinct cards at random, copies
  // spread at random up to each card's cap; K14's 1-copy cap for a non-unique card new to the deck)
  const RANDOM = +(process.env.RANDOM_DECKS || 0);
  if(RANDOM){ let h = 2166136261; for(const ch of a + (process.env.SALT || '')){ /* BALROAD15: SALT (env) draws other random decks than BALROAD13/14's rounds */ h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } const rng = E.mulberry32(h >>> 0);
    const ids0 = [...new Set([...pool, ...Object.keys(deck0)])].filter(id=> !kept.has(id)), capR = id=> deck0[id] ? cap(id) : capIn(id);
    let tries = 0, got = 0;
    while(got < RANDOM && tries++ < RANDOM * 500){ const d = {}; kept.forEach(id=> d[id] = deck0[id]);
      const nd = dMin + Math.floor(rng() * (dMax - dMin + 1)) - Object.keys(d).length; if(nd < 1) continue;
      const sh = ids0.slice(); for(let i = sh.length - 1; i > 0; i--){ const j = Math.floor(rng() * (i + 1)); [sh[i], sh[j]] = [sh[j], sh[i]]; }
      const pick = sh.slice(0, nd); pick.forEach(id=> d[id] = 1); let room = S - size(d), g = 0; if(room < 0) continue;
      while(room > 0 && g++ < 300){ const open = pick.filter(id=> d[id] < capR(id)); if(!open.length) break; const id = open[Math.floor(rng() * open.length)]; d[id]++; room--; }
      if(room) continue; const n1 = res.length; push(d, 'random ' + (got + 1)); if(res.length > n1) got++; } }
  out[a] = res;
  console.error(a, n.code || '', n.name, kind, 'size', S, 'distinct', n0, '| kept', [...kept].join(','), '| pool', pool.length, '| legal', res.length, '| refused', JSON.stringify(why));
}
console.log(JSON.stringify(out));
