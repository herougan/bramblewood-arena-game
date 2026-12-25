#!/usr/bin/env node
// Whole-campaign retune (2026-10-09, decision B2). For every fight, in play order, it builds the deck
// a new player would likely own there (Base cards + every earlier reward, the same model as the
// skirmish editor's tools) and moves the enemy castle HP until that deck's win rate lands near the
// fight's target: a map's first skirmish ~85% falling to ~60% by its last, elites ~45%, bosses ~35%,
// raid bosses ~20%. HP stays between 0.35× and 2× the current value. Only if HP alone can't get within
// 12 points does it trade two copies at a time with cards from the same map's other fights, at most 4
// times. Raid bosses are left to the Raid editor.
//
//   node tools/retune_all.js [games=60] [--apply]     prints a table; --apply writes arena_app.js
//
// 2026-10-18 (package SKB, after X3's Shield rule): "HP" here is the enemy bramble's total (Health + Shield as the game builds it,
// tools/lib_bramble.js), not hqHp, which can now only lower the Health; --apply writes it as a shieldOverride (or, below the
// bramble's own Health, a lower hqHp and no Shield). For a pass with the game's real fight build, see tools/skirmish_pass.js.
'use strict';
require('./lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const E = require(path.join(ROOT, 'bramblewood-engine.js'));
const cards = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/cards.json'), 'utf8'));
const chars = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/characters.json'), 'utf8'));
const defs = {}; cards.forEach(c=>{ const d = Object.assign({effects:{}}, c); delete d.art; defs[c.id] = d; });
const charById = {}; (Array.isArray(chars) ? chars : Object.values(chars)).forEach(c=> charById[c.id] = c);
const APP = path.join(ROOT, 'arena_app.js');
let src = fs.readFileSync(APP, 'utf8');
const B = require('./lib_bramble.js'); // 2026-10-18 (SKB)
const i0 = src.indexOf('const CONQUEST_MAPS = ['), j0 = src.indexOf('\n];', i0);
const MAPS = eval(src.slice(i0 + 'const CONQUEST_MAPS = '.length, j0 + 2));
const N = +(process.argv.find(a=> /^\d+$/.test(a)) || 60), APPLY = process.argv.includes('--apply'), HP_ONLY = process.argv.includes('--hp-only'); // --hp-only: never swap cards (keeps a boss's namesake in its deck)
// --only=m2,3-2 limits the run to those maps / fight keys; --borrow=m2:m7+mb lets a map's swaps also draw
// themed cards from other maps' fights (e.g. Sunken Hollow borrowing reef and beach cards).
const ONLY = ((process.argv.find(a=> a.startsWith('--only=')) || '').slice(7)).split(',').filter(Boolean);
// --swaps=N (default 4) allows more card trades; --cap applies the road's castle-Health caps (240, the campaign boss 300)
// inside the search, so a fight that can't get hard enough on Health trades cards instead; --borrow-next=K lets elites and
// bosses (and stuck skirmishes) also draw from the next K main maps (a preview of what's coming, per the mechanics on-ramp note). (2026-10-11)
const SWAPS = +((process.argv.find(a=> a.startsWith('--swaps=')) || '--swaps=4').slice(8)), CAPHP = process.argv.includes('--cap');
const BORROW_NEXT = +((process.argv.find(a=> a.startsWith('--borrow-next=')) || '--borrow-next=0').slice(14));
// --borrow-biome lets a fight also draw from maps of the same biome (or a neighbouring one) up to 2 maps ahead, instead of
// simply the next maps, so a Tundra fight never picks up savanna animals. --keep-rare never trades away an Epic-or-rarer
// card (usually the fight's namesake).
const BORROW_BIOME = process.argv.includes('--borrow-biome'), KEEP_RARE = process.argv.includes('--keep-rare');
const BIOME_OF = (()=>{ const i = src.indexOf('const MAP_BIOME_OF = '); return i < 0 ? {} : eval('(' + src.slice(i + 'const MAP_BIOME_OF = '.length, src.indexOf('};', i) + 1) + ')'); })();
const BIOME_AFFINE = {forge:['ash'], ash:['forge'], water:['swamp'], swamp:['water'], reef:['beach'], beach:['reef']};
const KEEP = new Set(((process.argv.find(a=> a.startsWith('--keep=')) || '').slice(7)).split(',').filter(Boolean)); // --keep=a,b never trades these away (e.g. a deck's Lumber maker)
const RARE_UP = new Set(['epic','heroic','unique','questunique','legendary','mythic','ancient','devlegendary','devancient','eventlegendary']);
// --theme: trades only bring in cards that share a type (archetype or species) with the map's three most common types,
// drawn from any map's decks up to 2 maps ahead, so a volcano keeps its fire creatures. (2026-10-11)
const THEME = process.argv.includes('--theme');
const typesOf = id=> [...((defs[id]||{}).archetypes||[]), ...((defs[id]||{}).species||[])];
const BORROW = {}; ((process.argv.find(a=> a.startsWith('--borrow=')) || '').slice(9)).split(',').filter(Boolean).forEach(x=>{ const [m, from] = x.split(':'); BORROW[m] = (from||'').split('+'); });

const score = id=>{ const d = defs[id]; return ((d.attack||0)*1.6 + (d.health||0)*0.6 + Object.keys(d.effects||{}).length*2) / (1 + (d.cost||0)*0.9 + (d.devilryCost||0)*1.2 + (d.prayerReq||0)*0.4 + (d.wait||0)*0.5) * ((d.effects||{}).ritual ? 0.35 : 1); } // a Ritual card is slow to wake; // devilryCost (2026-10-10): Darkness is scarce, so dark cards rank lower
const CAP = {devlegendary:1, devancient:1, eventlegendary:1, legendary:1, mythic:1, ancient:1, unique:1, questunique:1, epic:2, heroic:2, veryrare:3, superrare:3, rare:4, uncommon:5};
const isBase = c=> !c.token && !c.test && !c.hallOfFame && c.id!=='wandering-traveller' && !(c.source && c.source.kind) && (c.rarity==='starter' || c.basic || !c.locked);
const rewardsOf = (mid, key)=> cards.filter(c=> c.source && c.source.kind==='map' && c.source.id===mid && c.source.node===key).map(c=> c.id);
function buildDeck(owned){ const ids = [...new Set(owned)].filter(id=> defs[id]).sort((a,b)=> score(b)-score(a) || (a<b?-1:1)); const deck = {}; let n = 0; for(const id of ids){ const k = Math.min(4, CAP[defs[id].rarity] || 10, 20-n); if(k<=0) break; deck[id] = k; n += k; } return deck; }

let CURRENT_RULES = null; // node.rules (2026-10-10)
function play(A, B, charB, hpB, mode, seed){
  const e = E.makeSimEngine(defs, E.mulberry32(seed), {battleMode: mode || 'open', rules: CURRENT_RULES || undefined}); const so = p=> p===1 ? 'A' : 'B';
  if(CURRENT_FIELD) e.setField(CURRENT_FIELD, null, 'map'); // the Tundra is fought on Frozen Ground
  const P = {1: e.newPlayer(1, A, Object.assign({}, charById.castle, {health:30})), 2: e.newPlayer(2, B, Object.assign({}, charB || charById.castle, {health: hpB}))}; const st = {};
  P[2].loopCards = []; // as in real Conquest fights (unless the node says never surrender)
  e.draw(P[1], 3, 'A', st, null); e.draw(P[2], 3, 'B', st, null);
  for(let r=1; r<=E.DRAW_ROUND_CAP; r++){ e.setSuddenDeath(r >= E.SUDDEN_DEATH_ROUND, r >= E.SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1); [1,2].forEach(p=>{ P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; }); if(r > 1) e.roundStart(P, r, so, st, null);
    e.aiTakeTurn(P, so, 1, st, null); e.aiTakeTurn(P, so, 2, st, null);
    if(e.resolveCombat(P, so, st, null, r%2===0 ? 1 : 2)){ const a = P[1].hq.hp<=0, b = P[2].hq.hp<=0; return a&&b ? 0 : a ? 2 : 1; }
    e.draw(P[1], 1, 'A', st, null); e.draw(P[2], 1, 'B', st, null); }
  return 0;
}
const rate = (deck, nd, ch, hp, mode)=>{ let w = 0; for(let k=0;k<N;k++) if(play(deck, nd, ch, hp, mode, 300 + k*29) === 1) w++; return w/N; };
function target(map, n){
  if(n.kind==='elite') return .45; if(n.kind==='boss' || n.kind==='finalboss') return .35; if(n.kind==='raidboss') return .2;
  const sk = map.nodes.filter(x=> x.kind==='skirmish'); return .85 - .25 * (Math.max(0, sk.indexOf(n)) / Math.max(1, sk.length-1));
}
// Castle-HP floors (2026-10-09): below these a fight ends before it starts, so past them the tuner swaps cards instead.
const HP_FLOOR = {skirmish:14, elite:25, boss:30, finalboss:30};
function tuneHp(deck, nd, ch, hp0, mode, tgt, kind){
  let lo = Math.max(HP_FLOOR[kind] || 8, Math.round(hp0*0.35)), hi = Math.round(hp0*2), best = hp0, bestR = rate(deck, nd, ch, hp0, mode);
  if(CAPHP){ const cap = kind==='finalboss' ? 300 : 240; hi = Math.min(hi, Math.max(cap, 0)); if(hp0 > cap){ best = cap; bestR = rate(deck, nd, ch, cap, mode); } lo = Math.min(lo, hi); }
  while(lo <= hi){ const mid = Math.floor((lo+hi)/2), r = rate(deck, nd, ch, mid, mode); if(Math.abs(r-tgt) < Math.abs(bestR-tgt) - 1e-9 || (Math.abs(r-tgt) === Math.abs(bestR-tgt) && Math.abs(mid-hp0) < Math.abs(best-hp0))){ best = mid; bestR = r; } if(r > tgt) lo = mid+1; else hi = mid-1; }
  return {hp: best, r: bestR};
}

const owned = cards.filter(isBase).map(c=> c.id);
const out = [];
const mains = MAPS.filter(m=> !m.sub);
const order = [];
mains.forEach(m=>{ order.push(m); MAPS.filter(s=> s.sub && s.parent===m.id).forEach(s=> order.push(s)); });
const ownedAt = {}; // map id -> owned list when entering the map (main maps)
let CURRENT_FIELD = null;
for(const map of order){
  CURRENT_FIELD = map.id==='m6' ? 'frozen' : null;
  let myOwned;
  if(map.sub){ const parent = MAPS.find(m=> m.id===map.parent); const ix = parent.nodes.findIndex(n=> n.key===map.entry.after); myOwned = ownedAt[parent.id].slice(); parent.nodes.slice(0, ix+1).forEach(n=> rewardsOf(parent.id, n.key).forEach(id=> myOwned.push(id))); }
  else { ownedAt[map.id] = owned.slice(); myOwned = owned; }
  for(const n of map.nodes){
    if(!n.deck || n.kind==='tutorial'){ continue; }
    if(n.kind==='raidboss'){ if(!map.sub) rewardsOf(map.id, n.key).forEach(id=> owned.push(id)); continue; } // raid bosses are tuned in the Raid editor
    if(ONLY.length && !ONLY.includes(map.id) && !ONLY.includes(n.key)){ if(!map.sub) rewardsOf(map.id, n.key).forEach(id=> owned.push(id)); continue; }
    CURRENT_RULES = n.rules || null;
    const deck = buildDeck(myOwned), ch = n.characterId && charById[n.characterId], tgt = target(map, n), mode = n.battleMode || 'open';
    const total0 = B.brambleOf(map.id, n).total; // 2026-10-18 (SKB): Health + Shield, not hqHp
    let nd = Object.assign({}, n.deck), before = rate(deck, nd, ch, total0, mode);
    let t = tuneHp(deck, nd, ch, total0, mode, tgt, n.kind), swaps = 0;
    // Too far off with HP alone: trade two copies at a time with cards from this map's other fights
    // (so the theme holds): out goes the enemy's strongest (too hard) or weakest (too easy) card, in
    // comes the weakest / strongest card of the map pool.
    const nextMains = (()=>{ if(!BORROW_NEXT) return []; const mainId = map.sub ? map.parent : map.id, i = mains.findIndex(m=> m.id===mainId); return i < 0 ? [] : mains.slice(i+1, i+1+BORROW_NEXT); })();
    const biomeMaps = (()=>{ if(!BORROW_BIOME) return []; const b = BIOME_OF[map.id]; if(!b) return []; const ok = new Set([b, ...(BIOME_AFFINE[b]||[])]);
      const mainId = map.sub ? map.parent : map.id, i = mains.findIndex(m=> m.id===mainId);
      return MAPS.filter(mm=> mm !== map && !mm.reserved && ok.has(BIOME_OF[mm.id]) && (()=>{ const j = mains.findIndex(m=> m.id===(mm.sub ? mm.parent : mm.id)); return j >= 0 && j <= i + 2; })()); })();
    const poolMaps = [map].concat((BORROW[map.id]||[]).map(id=> MAPS.find(m=> m.id===id)).filter(Boolean), nextMains, biomeMaps);
    let pool = [...new Set(poolMaps.flatMap(mm=> mm.nodes.filter(x=> x.kind!=='raidboss').flatMap(x=> Object.keys(x.deck||{}))))].filter(id=> defs[id]);
    if(THEME){
      const tally = {}; map.nodes.forEach(x=> Object.entries(x.deck||{}).forEach(([id, c])=> typesOf(id).forEach(t=> tally[t] = (tally[t]||0) + c)));
      const top = new Set(Object.entries(tally).filter(([t])=> !['Structure','Leader','Bird','Beast'].includes(t)).sort((a,b)=> b[1]-a[1]).slice(0, 3).map(([t])=> t));
      const mainId = map.sub ? map.parent : map.id, i = mains.findIndex(m=> m.id===mainId);
      const reach = MAPS.filter(mm=> !mm.reserved && (()=>{ const j = mains.findIndex(m=> m.id===(mm.sub ? mm.parent : mm.id)); return j >= 0 && j <= i + 2; })());
      const themed = [...new Set(reach.flatMap(mm=> mm.nodes.filter(x=> x.kind!=='raidboss').flatMap(x=> Object.keys(x.deck||{}))))].filter(id=> defs[id] && typesOf(id).some(t=> top.has(t)));
      pool = [...new Set([...pool.filter(id=> typesOf(id).some(t=> top.has(t))), ...themed])];
    }
    pool.sort((a,b)=> score(b)-score(a));
    // 2026-10-11: a trade is kept only if it brings the win rate closer to target (the score heuristic over-rates
    // expensive cards the CPU can't always afford); a rejected candidate isn't tried again. Up to 3×SWAPS attempts.
    const tried = new Set(); let attempts = 0;
    while(!HP_ONLY && Math.abs(t.r - tgt) > .12 && swaps < SWAPS && attempts < SWAPS*3){
      attempts++;
      const ids = Object.keys(nd).sort((a,b)=> score(b)-score(a));
      const easy = t.r > tgt;
      const removable = ids.filter(id=> !KEEP.has(id) && !(KEEP_RARE && RARE_UP.has(defs[id].rarity))); if(!removable.length) break;
      const out = easy ? removable[removable.length-1] : removable[0];
      const cand = easy ? pool.find(id=> !tried.has(id) && (score(id) > score(ids[0]) || !nd[id])) : pool.slice().reverse().find(id=> !tried.has(id) && (score(id) < score(ids[ids.length-1]) || !nd[id]));
      if(!cand || cand === out) break;
      tried.add(cand);
      const save = Object.assign({}, nd);
      const k = Math.min(2, nd[out]); nd[out] -= k; if(!nd[out]) delete nd[out]; nd[cand] = (nd[cand]||0) + k;
      if(Object.keys(nd).length < 2){ nd = save; break; }
      const t2 = tuneHp(deck, nd, ch, total0, mode, tgt, n.kind);
      if(Math.abs(t2.r - tgt) < Math.abs(t.r - tgt) - 0.01){ t = t2; swaps++; } else nd = save;
    }
    out.push({map: map.id, key: n.key, kind: n.kind, target: Math.round(tgt*100), before: Math.round(before*100), after: Math.round(t.r*100), hp: [total0, t.hp], edit: B.retotal(map.id, n, t.hp), swaps, deck: swaps ? nd : null});
    console.log(`${map.id.padEnd(4)} ${n.key.padEnd(8)} ${n.kind.padEnd(9)} target ${String(Math.round(tgt*100)).padStart(3)}%  ${String(Math.round(before*100)).padStart(3)}% → ${String(Math.round(t.r*100)).padStart(3)}%  bramble ${total0} → ${t.hp}${swaps ? `  (${swaps} swap${swaps>1?'s':''})` : ''}`);
    if(!map.sub) rewardsOf(map.id, n.key).forEach(id=> owned.push(id));
  }
}
fs.writeFileSync(path.join(ROOT, 'docs', 'balance', ONLY.length ? 'retune-partial.json' : 'retune-all.json'), JSON.stringify(out, null, 1) + '\n');
if(APPLY){ // 2026-10-18 (SKB): the total goes in as a shieldOverride / lower hqHp under the Shield rule
  const n = B.writeNodeEdits(out.map(o=> Object.assign({key: o.key}, o.edit, o.deck ? {deck: o.deck} : {})), true);
  console.log('applied', n, 'fights to arena_app.js');
}
