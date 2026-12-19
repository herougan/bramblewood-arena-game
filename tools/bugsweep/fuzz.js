#!/usr/bin/env node
// BUGSWEEP1 (2026-12-16, owner 08:20: "Make sure every mechanic in the game is bug free, interactions are bug free"): a seeded fuzzer for
// the battle engine. Each game is a case (JSON, replays from itself alone): a real map node (its fields, weather, terrain, tide, dark,
// boss gimmick, selfish boon, the bramble), sometimes with a second node's rules mixed in; two random legal decks of 20 from every card
// in play (copy caps by rarity, no Dictator in a deck), each side at a random level 0-10, random leaders (canLeadDef), random CPU levels,
// CPU vs CPU through the reference fight's own loop (arena_app.js playReferenceGame: roundStart, aiTakeTurn x2, resolveCombat, draw).
// After every engine call the invariants below are checked; a failing game is shrunk (fewer cards, no leaders, no mixed rules) to a
// minimal case that still fails the same check.
//   no exception                 'throw'           any engine call throws
//   numbers                      'nan'             a NaN / Infinity anywhere in either player (depth 5)
//                                'neg'             a unit counter (Wait, Poison, Bleed, Frozen ... every makeBoardCard 0 field), a resource
//                                                  (Lumber, Stone ...) or a bramble's Shield below 0; 'undef': one of them undefined
//                                'hp'              a unit with max Health below 1, or Health above max
//                                'frac'            a Health / Attack / Shield (unit or bramble) or an event's damage that is not a whole number (FX2: one rounding)
//   units                        'dup-uid'         a uid twice over both boards and hands, or one object in two places
//                                'dead-on-board'   a unit at 0 Health on a board when an engine call returns
//                                'dead-acts'       a unit swings / shoots / is named the attacker after its own death in one call
//                                'held-by-dead'    at a round's end, a unit still Lassoed by / a Parasite on a unit that left every board
//   statuses                     'status-stuck'    a timed status (Frozen, Blind, Smoke, Shocked ..., Bleed) that never ticks: the same value at 4 round ends
//   the game                     'hq-dead-goes-on' a bramble at 0 and resolveCombat says the game goes on; 'over-no-loser': it says over, both stand
//                                'turn-stuck'      the turn counter did not move over a round
//                                'hand-over'       a hand above 5 (MAX_HAND)
//                                'slow' / 'flood'  one call over 5 s / over 20,000 events
//   determinism                  'nondet'          the same case played again (later, after other games) gives another log
//   the log                      (per run) event types the battle log has no line for (logText would print the raw type)
// Usage:
//   node tools/bugsweep/fuzz.js run --games N [--seed S] [--shard i --of n] [--workers k] [--out file.jsonl] [--no-replay]
//   node tools/bugsweep/fuzz.js sum file.jsonl [more.jsonl]        the failures grouped by check, the log gaps, coverage -> out/seen.json
//   node tools/bugsweep/fuzz.js replay case.json|'<json>' [--trace]  one case, its violations (and the last events before the first)
//   node tools/bugsweep/fuzz.js shrink case.json|'<json>' [--check C]  the minimal case for its first violation (or check C)
// Same run / sum CLI as tools/fly1/gauntlet_2026_12_16.js, so .github/workflows/gauntlet.yml runs it sharded (tool=tools/bugsweep/fuzz.js; --variants is ignored).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const argv = process.argv.slice(2);
const arg = (k, d)=>{ const i = argv.indexOf('--' + k); return i >= 0 && i + 1 < argv.length ? argv[i + 1] : d; };
const flag = k=> argv.includes('--' + k);

let L = null, G = null, E = null;
function lib(){ if(!L){ L = require(path.join(ROOT, 'tools', 'lib_bramble.js')); G = L.G; E = L.E; } return L; }

// ---------- the pool, nodes, leaders ----------
let POOL = null;
function pool(){
  if(POOL) return POOL; lib();
  const base = G.referenceBaseDefs();
  const bands = G.RARITY_TIER_BANDS || JSON.parse(/const RARITY_TIER_BANDS = Object\.assign\((\[[^\]]*\])/.exec(L.src)[1].replace(/'/g, '"')); // lib_bramble does not export them
  const canLead = new Function('RARITY_TIER_BANDS', L.grab('canLeadDef') + '\nreturn canLeadDef;')(bands); // the game's own rule (arena_app.js)
  const ids = Object.keys(base).sort();
  const deckable = ids.filter(id=>{ const d = base[id]; return d && !d.token && !d.test && !d.hero && !d.pool && d.cardType !== 'materia' && !(d.effects && d.effects.dictator) && !d.raidBoss && !d.boss; });
  const leaders = ids.filter(id=> canLead(base[id]) && base[id].cardType !== 'materia');
  const nodes = []; L.MAPS.forEach(m=> (m.nodes || []).forEach(n=>{ if(n && n.key && n.deck && Object.keys(n.deck).length) nodes.push([m.id, n.key]); }));
  POOL = {base, deckable, leaders, nodes};
  return POOL;
}
function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hashStr(s){ let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function randomDeck(r, P){
  const out = {}; let n = 0, guard = 0;
  while(n < 20 && guard++ < 2000){ const id = P.deckable[Math.floor(r() * P.deckable.length)], d = P.base[id];
    const cap = G.maxCopiesForRarity ? G.maxCopiesForRarity(d.rarity) : 3; const k = Math.min(cap - (out[id] || 0), 20 - n, 1 + Math.floor(r() * 3)); if(k <= 0) continue;
    out[id] = (out[id] || 0) + k; n += k; }
  return out;
}
// one game's case from (seed, g)
function makeCase(seed, g){
  const P = pool(), r = mulberry32(hashStr(seed + ':' + g));
  const [mapId, nodeKey] = P.nodes[Math.floor(r() * P.nodes.length)];
  const c = {v: 1, seed: hashStr(seed + ':' + g + ':fight'), mapId, nodeKey, deckA: randomDeck(r, P), deckB: randomDeck(r, P),
    levelA: Math.floor(r() * 11), levelB: Math.floor(r() * 11), aiA: Math.floor(r() * 4), aiB: Math.floor(r() * 4),
    leaderA: r() < 0.7 ? P.leaders[Math.floor(r() * P.leaders.length)] : null, leaderB: r() < 0.4 ? P.leaders[Math.floor(r() * P.leaders.length)] : null, mix: null};
  if(r() < 0.25){ const [m2, k2] = P.nodes[Math.floor(r() * P.nodes.length)]; c.mix = [m2, k2]; }
  { const m = r(); c.mode = m < 0.6 ? 'open' : m < 0.8 ? 'gravity' : 'gladiator'; } // the engine's three boards (the road plays open)
  return c;
}

// ---------- invariants ----------
const RES = ['lumber', 'stone', 'metal', 'gold', 'grace', 'devilry', 'uranium', 'pearls', 'elementalEnergy', 'prayerTokens', 'echoes', 'acorns'];
const EXTRA_CTR = ['wait', 'fuse', 'explodeRemaining', 'chargeLeft', 'hibernateLeft', 'invincible', 'invisible', 'ffCounters', 'gpoison', 'toxin', 'bound', 'tangled', 'boundDmg'];
let CTR = null;
function counters(){ if(CTR) return CTR; const src = fs.readFileSync(path.join(ROOT, 'bramblewood-engine.js'), 'utf8'); let mb = src.slice(src.indexOf('function makeBoardCard(defId){')); mb = mb.slice(0, mb.indexOf('\n  }\n'));
  CTR = Array.from(new Set([...(mb.match(/(?<![A-Za-z_.])([a-z][A-Za-z]*):0(?=[,} ])/g) || []).map(s=> s.slice(0, -2)), ...EXTRA_CTR])); return CTR; }
const TIMED = ['frozen', 'asleep', 'paralyzed', 'brittle', 'smoke', 'blind', 'tipsy', 'confused', 'shocked', 'staggered', 'bleed' /* loses a stack a round (EN3-2) */,
  'bound', 'tangled', 'webbed', 'pinDown', 'wound', 'invincible', 'invisible' /* endOfRoundUpkeep ticks these too */];
const ACT_TYPES = new Set(['hit', 'hitHQ', 'arrow', 'bolt', 'evaded', 'blindMiss', 'tipsySwing', 'pounce', 'sweepWhiff']);
function boardUnits(pl){ const out = []; ['left', 'center', 'right'].forEach(k=> (pl.row[k] || []).forEach(c=>{ if(c && !c.gap) out.push(c); })); (pl.reserve || []).forEach(rw=> Object.values(rw || {}).forEach(c=>{ if(c && !c.gap) out.push(c); })); return out; }
function nanScan(v, p, depth, out, seen){
  if(out.length > 3) return; if(typeof v === 'number'){ if(!Number.isFinite(v)) out.push(p + '=' + v); return; }
  if(!v || typeof v !== 'object' || depth > 5 || seen.has(v)) return; seen.add(v);
  if(Array.isArray(v)){ for(let i = 0; i < v.length && i < 60; i++) nanScan(v[i], p + '[' + i + ']', depth + 1, out, seen); return; }
  for(const k of Object.keys(v)){ if(k === 'deck' || k === 'deckCounts' || k === 'character') continue; nanScan(v[k], p + '.' + k, depth + 1, out, seen); }
}
function checkState(Pl, ctx, call, evs){
  const v = []; const add = (check, detail)=> v.push({check, detail});
  // numbers
  { const out = []; nanScan({1: Pl[1], 2: Pl[2]}, 'P', 0, out, new Set()); out.forEach(d=> add('nan', d)); }
  const uids = new Map(), objs = new Set();
  [1, 2].forEach(pid=>{ const pl = Pl[pid];
    RES.forEach(k=>{ if(pl[k] === undefined) return; if(!(pl[k] >= 0)) add('neg', `P${pid}.${k}=${pl[k]}`); });
    if(pl.hq && pl.hq.shield != null && !(pl.hq.shield >= 0)) add('neg', `P${pid}.hq.shield=${pl.hq.shield}`);
    if(pl.hq) ['hp', 'shield'].forEach(k=>{ const x = pl.hq[k]; if(typeof x === 'number' && Number.isFinite(x) && x !== Math.round(x)) add('frac', `P${pid}.hq.${k}=${x}`); });
    if(!pl.hq || !Number.isFinite(pl.hq.hp) || !(pl.hq.maxHp > 0)) add('nan', `P${pid}.hq ${pl.hq && pl.hq.hp}/${pl.hq && pl.hq.maxHp}`);
    if((pl.hand || []).length > 5) add('hand-over', `P${pid} hand ${pl.hand.length}: ${(pl.hand || []).map(h=> h.defId).join(',')}`);
    (pl.hand || []).forEach(h=>{ if(h && h.uid != null){ if(uids.has(h.uid)) add('dup-uid', `uid ${h.uid} hand P${pid} and ${uids.get(h.uid)}`); uids.set(h.uid, 'hand P' + pid); } });
    const D = ctx && ctx.defs; // every card named on a board, in a hand, the graveyard or Exile has a definition (derived ~dv / ~mimic ids too)
    if(D) [['hand', pl.hand], ['graveyard', pl.graveyard], ['exile', pl.exile]].forEach(([k, l])=> (l || []).forEach(h=>{ const id = h && (h.defId || h); if(typeof id === 'string' && !D[id]) add('no-def', `P${pid} ${k} ${id}`); }));
    boardUnits(pl).forEach(c=>{
      const where = `P${pid} ${c.defId}#${c.uid}`;
      if(D && !D[c.defId]) add('no-def', `${where} on the board`);
      if(objs.has(c)) add('dup-uid', `${where}: one object in two places`); objs.add(c);
      if(uids.has(c.uid)) add('dup-uid', `${where} also ${uids.get(c.uid)}`); uids.set(c.uid, where);
      counters().forEach(k=>{ const x = c[k]; if(x === undefined || typeof x === 'boolean') return; if(typeof x !== 'number') return; if(x < 0) add('neg', `${where}.${k}=${x}`); });
      if(!(c.maxHp >= 1)) add('hp', `${where} maxHp=${c.maxHp}`);
      if(c.hp > c.maxHp + 1e-9) add('hp', `${where} hp ${c.hp} > maxHp ${c.maxHp}`);
      if(!(c.hp > 0) && !c.cageOf) add('dead-on-board', `${where} hp=${c.hp} after ${call}`);
      if(typeof c.atk === 'number' && c.atk < 0) add('neg', `${where}.atk=${c.atk}`);
      ['hp', 'maxHp', 'atk', 'shield'].forEach(k=>{ if(typeof c[k] === 'number' && Number.isFinite(c[k]) && c[k] !== Math.round(c[k])) add('frac', `${where}.${k}=${c[k]}`); }); // FX2: one rounding, as a hit lands
    });
  });
  if(evs) for(const e of evs){ if(e && typeof e.dmg === 'number' && Number.isFinite(e.dmg) && e.dmg !== Math.round(e.dmg)){ add('frac', `event ${e.type} dmg ${e.dmg} (${e.attDefId || e.defId || ''})`); break; } }
  // slot boards: one unit a slot (a Huge unit's tail counts; a Parasite rides its host's slot; reserve rows have their own)
  if(ctx && ctx.slotBoard) [1, 2].forEach(pid=>{ const at = new Map();
    ['left', 'center', 'right'].forEach(k=> (Pl[pid].row[k] || []).forEach(c=>{ if(!c || c.gap || c.parasiteOf != null || c.cageOf || !Number.isInteger(c.slot)) return;
      [c.slot].concat(c.hugeDir ? [c.slot + c.hugeDir] : []).forEach(sl=>{ if(at.has(sl)) add('slot-clash', `P${pid} slot ${sl}: ${at.get(sl)} and ${c.defId}#${c.uid}`); else at.set(sl, c.defId + '#' + c.uid); }); })); });
  // dead acting: in this call's events, a unit named as the attacker after its own death (and not back on a board)
  if(evs && evs.length){ const dead = new Map(), onBoard = new Set([...boardUnits(Pl[1]), ...boardUnits(Pl[2])].map(c=> c.uid));
    for(let i = 0; i < evs.length; i++){ const e = evs[i]; if(!e) continue;
      if(e.type === 'death' && e.uid != null && !dead.has(e.uid)) dead.set(e.uid, i);
      else if(ACT_TYPES.has(e.type) && e.attUid != null && dead.has(e.attUid) && !onBoard.has(e.attUid) && !(e.type === 'evaded') && !e.boomerang /* an uncaught Boomerang comes home on its own */) { add('dead-acts', `${e.attDefId || ''}#${e.attUid} ${e.type} after its death (ev ${dead.get(e.attUid)} -> ${i})`); dead.delete(e.attUid); }
      else if(e.type === 'play' || e.type === 'revive' || e.type === 'spawn') dead.delete(e.uid);
      else if(e.uid != null && dead.has(e.uid) && !ACT_TYPES.has(e.type) && e.type !== 'death') dead.delete(e.uid); } } // its own On Perish ('triggerFired', 'nova', ...: their damage is a 'hit' from it)
  return v;
}

// ---------- the event canon (determinism) ----------
function canon(v, seen){
  if(v === null) return 'n'; const t = typeof v;
  if(t === 'number') return Number.isNaN(v) ? 'NaN' : String(v); if(t === 'string') return JSON.stringify(v); if(t === 'boolean') return v ? 'T' : 'F'; if(t === 'undefined') return 'u'; if(t === 'function') return 'f';
  if(seen.has(v)) return '~'; seen.add(v);
  if(Array.isArray(v)) return '[' + v.map(x=> canon(x, seen)).join(',') + ']';
  if(v instanceof Set || v instanceof Map) return 'S[' + Array.from(v).map(x=> canon(x, seen)).join(',') + ']';
  return '{' + Object.keys(v).sort().filter(k=> k !== 'art' && k !== 'flavor' && k !== 'lore').map(k=> k + ':' + canon(v[k], seen)).join(',') + '}';
}
function stateSig(Pl){ return [1, 2].map(pid=>{ const pl = Pl[pid]; return pid + ':' + pl.hq.hp + '/' + (pl.hq.shield || 0) + '|' + RES.map(k=> pl[k] || 0).join(',') + '|' + (pl.hand || []).map(h=> h.defId).join(',') + '|' +
  boardUnits(pl).map(c=> [c.uid, c.defId, c.hp, c.maxHp, c.atk, c.wait, c.slot, c.poison, c.bleed].join(':')).join(';'); }).join('#'); }

// ---------- one game ----------
function setupOf(c){
  const P = pool();
  const node0 = L.byKey(c.mapId, c.nodeKey); if(!node0) throw new Error('no node ' + c.mapId + ' ' + c.nodeKey);
  const cardLevels = {}; Object.keys(c.deckB).forEach(id=>{ cardLevels[id] = c.levelB; });
  const node = Object.assign({}, node0, {deck: c.deckB, cardLevels});
  if(c.leaderB) node.leaders = [c.leaderB]; // fightRules / applySkirmishSetup read the node's own leader fields; a random one is dealt below
  const ctx = G.referenceFightSetup(c.mapId, node, {deck: c.deckA, level: c.levelA, leader: c.leaderA || undefined, noLeader: !c.leaderA, seed0: 1});
  let rules = ctx.rules;
  if(c.mix){ const n2 = L.byKey(c.mix[0], c.mix[1]); if(n2){ G.NODE_MAP_HINT.set(n2, c.mix[0]); const r2 = G.fightRules(c.mix[0], n2) || {}; rules = Object.assign({}, r2, rules); Object.keys(r2).forEach(k=>{ if(r2[k] && !rules[k]) rules[k] = r2[k]; }); } }
  return {ctx, rules};
}
function playCase(c, o){
  o = o || {}; lib();
  const {ctx, rules} = setupOf(c);
  let draws = 0; const r0 = E.mulberry32(c.seed), rnd = ()=>{ draws++; return r0(); };
  const mode = c.mode || ctx.mode; ctx.slotBoard = mode === 'open' || mode === 'gladiator';
  const engine = E.makeSimEngine(ctx.defs, rnd, {recordEvents: true, battleMode: mode, rules, aiAim: true, aiLevel: c.aiB});
  const sideOf = id=> id === 1 ? 'A' : 'B', stats = {};
  const Pl = {1: engine.newPlayer(1, ctx.mine, ctx.myCastle), 2: engine.newPlayer(2, ctx.enemyDeck, ctx.sc.character)};
  Pl[2].loopCards = []; Object.assign(Pl[2].hq, ctx.setup.hq); if(ctx.setup.hq.shieldLayers) Pl[2].hq.shieldLayers = ctx.setup.hq.shieldLayers.slice();
  if(ctx.setup.openingExtra) Pl[2].openingExtra = ctx.setup.openingExtra;
  if(mode === 'gladiator'){ // each side's leader pinned in the centre (simulateOneMatch): the case's leader, else its deck's first card
    [[1, c.leaderA, ctx.mine], [2, c.leaderB, ctx.enemyDeck]].forEach(([pid, id, deck])=>{ const lid = id && ctx.defs[id] ? id : Object.keys(deck).find(k=> ctx.defs[k] && (!ctx.defs[k].cardType || ctx.defs[k].cardType === 'unit') && ctx.defs[k].health > 0) || Object.keys(deck)[0]; engine.placeGladiatorLeader(Pl, sideOf, pid, lid, stats, []); }); }
  else {
    if(ctx.setup.reserveLeaders) Pl[2].reserveLeaders = ctx.setup.reserveLeaders.slice();
    if(c.leaderB && ctx.defs[c.leaderB]) Pl[2].reserveLeaders = Array.from(new Set([...(Pl[2].reserveLeaders || []), c.leaderB]));
    if(c.leaderA) G.dealPlayerLeader(Pl[1], c.leaderA, ctx.defs); }
  const viol = [], seenTypes = {}, seenKeys = {}, seenTrig = {}, seenCtr = {}; let h = 2166136261, callNo = 0, round = 0, trace = o.trace ? [] : null;
  const timedHist = new Map(); let touched = new Set(); // units something aimed at this round (a status can be laid again)
  const note = (call, evs)=>{ evs.forEach(e=>{ if(!e || !e.type) return; const t = e.type === 'statusFx' ? 'statusFx:' + e.kind : e.type; seenTypes[t] = 1; if(e.type === 'triggerFired'){ if(e.hook) seenTrig['on:' + e.hook] = 1; if(e.action) seenTrig['do:' + e.action] = 1; }
    if(e.type === 'play' && e.defId && ctx.defs[e.defId]) Object.keys(ctx.defs[e.defId].effects || {}).forEach(k=>{ seenKeys[k] = 1; }); }); };
  function call(name, fn){
    if(viol.length >= (o.maxViol || 1)) return undefined;
    const evs = [], t0 = Date.now(); let ret;
    try{ ret = fn(evs); }
    catch(err){ viol.push({check: 'throw', call: name, round, n: callNo, detail: String(err && err.message || err).slice(0, 160), stack: String(err && err.stack || '').split('\n').slice(1, 4).map(s=> s.trim()).join(' | ').slice(0, 300)}); return undefined; }
    const ms = Date.now() - t0;
    if(ms > 5000) viol.push({check: 'slow', call: name, round, n: callNo, detail: ms + ' ms'});
    if(evs.length > 20000) viol.push({check: 'flood', call: name, round, n: callNo, detail: evs.length + ' events'});
    checkState(Pl, ctx, name, evs).forEach(x=> viol.push(Object.assign({call: name, round, n: callNo}, x)));
    note(name, evs); evs.forEach(e=>{ if(e && e.targetUid != null) touched.add(e.targetUid); if(e && e.type === 'statusFx' && e.uid != null) touched.add(e.uid); });
    if(trace){ trace.push({n: callNo, call: name, round, evs: evs.slice(-40)}); if(trace.length > 6) trace.shift(); }
    h = hashStr(String(h) + '|' + name + '|' + canon(evs, new Set()) + '|' + stateSig(Pl) + '|' + draws);
    callNo++; return ret;
  }
  call('draw', evs=>{ engine.draw(Pl[1], 3, 'A', stats, evs); engine.draw(Pl[2], 3, 'B', stats, evs); });
  let over = false, lastSig = null, stalled = 0, endWhy = 'cap', lastTurn = -1;
  for(round = 1; round <= E.DRAW_ROUND_CAP && !over && viol.length < (o.maxViol || 1); round++){
    const r = round;
    engine.setSuddenDeath(r >= E.SUDDEN_DEATH_ROUND, r >= E.SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1);
    [1, 2].forEach(p=>{ Pl[p].playedThisTurn = false; Pl[p].discardUsedThisTurn = false; });
    if(r > 1) call('roundStart', evs=> engine.roundStart(Pl, r, sideOf, stats, evs));
    { const t = engine.turnNo(); if(r > 1 && !(t > lastTurn)) viol.push({check: 'turn-stuck', call: 'roundStart', round: r, n: callNo, detail: `turnNo ${lastTurn} -> ${t}`}); lastTurn = t; } // roundStart counts the round (round 1 has none, as in the game)
    call('aiTakeTurn A', evs=>{ engine.setAiLevel(c.aiA); engine.aiTakeTurn(Pl, sideOf, 1, stats, evs); });
    call('aiTakeTurn B', evs=>{ engine.setAiLevel(c.aiB); engine.aiTakeTurn(Pl, sideOf, 2, stats, evs); });
    over = !!call('resolveCombat', evs=> engine.resolveCombat(Pl, sideOf, stats, evs, r % 2 === 0 ? 1 : 2));
    if(o.onRound) o.onRound(Pl, engine, round, ctx);
    if(viol.length >= (o.maxViol || 1)) break;
    const a = Pl[1].hq.hp <= 0, b = Pl[2].hq.hp <= 0;
    if(over && !a && !b) viol.push({check: 'over-no-loser', call: 'resolveCombat', round: r, n: callNo, detail: `${Pl[1].hq.hp} / ${Pl[2].hq.hp}`});
    if(!over && (a || b)) viol.push({check: 'hq-dead-goes-on', call: 'resolveCombat', round: r, n: callNo, detail: `${Pl[1].hq.hp} / ${Pl[2].hq.hp}`});
    if(over){ endWhy = a && b ? 'both' : a ? 'B wins' : 'A wins'; break; }
    [1, 2].forEach(pid=> boardUnits(Pl[pid]).forEach(u=> counters().forEach(k=>{ if(u[k] > 0 || u[k] === true) seenCtr[k] = 1; })));
    // statuses at the round's end; links to a unit that has left every board (Lasso, a Parasite's host)
    { const live = new Set([...boardUnits(Pl[1]), ...boardUnits(Pl[2])].map(u=> u.uid));
      [1, 2].forEach(pid=> boardUnits(Pl[pid]).forEach(u=>{
        if(u.lassoed > 0 && u.lassoBy != null && !live.has(u.lassoBy)) viol.push({check: 'held-by-dead', call: 'resolveCombat', round: r, n: callNo, detail: `P${pid} ${u.defId}#${u.uid} Lassoed by #${u.lassoBy}, gone`});
        if(u.parasiteOf != null && !live.has(u.parasiteOf)) viol.push({check: 'held-by-dead', call: 'resolveCombat', round: r, n: callNo, detail: `P${pid} ${u.defId}#${u.uid} a Parasite on #${u.parasiteOf}, gone`}); })); }
    [1, 2].forEach(pid=> boardUnits(Pl[pid]).forEach(u=>{
      TIMED.forEach(k=>{ const key = u.uid + ':' + k, x = u[k] || 0, hist = timedHist.get(key) || [];
        if(touched.has(u.uid)){ timedHist.delete(key); return; }
        if(x > 0){ hist.push(x); if(hist.length >= 4 && hist.slice(-4).every(y=> y === x)) { viol.push({check: 'status-stuck', call: 'resolveCombat', round: r, n: callNo, detail: `P${pid} ${u.defId}#${u.uid} ${k}=${x} for 4 round ends`}); hist.length = 0; } timedHist.set(key, hist); }
        else timedHist.delete(key); }); }));
    touched = new Set();
    const sig = E.boardSignature(Pl); stalled = (sig === lastSig && E.noActionsLeft(Pl)) ? stalled + 1 : 0; lastSig = sig; if(stalled >= 2 && r >= E.STALL_DRAW_FROM_ROUND){ endWhy = 'stall'; break; }
    call('draw', evs=>{ engine.draw(Pl[1], 1, 'A', stats, evs); engine.draw(Pl[2], 1, 'B', stats, evs); });
  }
  const ruleVals = ['field', 'bossGimmick', 'boon'].filter(k=> typeof rules[k] === 'string' || (rules[k] && rules[k].id)).map(k=> k + '=' + (rules[k].id || rules[k]));
  return {viol, hash: h.toString(16), rounds: round, end: endWhy, types: seenTypes, keys: seenKeys, trig: seenTrig, ctr: seenCtr, trace,
    rules: Object.keys(rules).filter(k=> rules[k] && rules[k] !== 'none').sort().concat(ruleVals)};
}

// ---------- the log: event types logText has a line for ----------
function logHandled(){
  // 2026-12-19 (SWEEP1219): + the two gates before logText: pushLog drops triggerFired, renderLogLine drops waitTick (both by design, never a raw line)
  const src = lib().src; const names = Array.from(new Set((src.match(/^function ([A-Za-z0-9_]*[Ll]ogText)\(/gm) || []).map(s=> s.slice(9, -1)).concat(['pushLog', 'renderLogLine'])));
  const set = new Set(); names.forEach(n=>{ let body; try{ body = L.grab(n); }catch(e){ return; } (body.match(/'([A-Za-z0-9_]+)'/g) || []).forEach(s=> set.add(s.slice(1, -1))); });
  return set;
}

// ---------- shrinking ----------
function firstCheck(c, check){ try{ const r = playCase(c, {maxViol: 1}); const v = r.viol[0]; return v && (!check || v.check === check) ? v : null; }catch(e){ return {check: 'setup', detail: String(e.message)}; } }
function shrink(c, check){
  const v0 = firstCheck(c, check); if(!v0) return {c, v: null, steps: 0}; check = v0.check; let cur = JSON.parse(JSON.stringify(c)), steps = 0, v = v0;
  const tryIt = nc=>{ const nv = firstCheck(nc, check); if(nv && nv.check !== 'setup'){ cur = nc; v = nv; steps++; return true; } return false; };
  for(const k of ['mix', 'leaderA', 'leaderB']) if(cur[k]){ const nc = Object.assign({}, cur, {[k]: null}); tryIt(nc); }
  for(let pass = 0; pass < 3; pass++){ let moved = false;
    for(const side of ['deckA', 'deckB']){
      for(const id of Object.keys(cur[side])){ const d = Object.assign({}, cur[side]); delete d[id]; if(Object.keys(d).length && tryIt(Object.assign({}, cur, {[side]: d}))) moved = true; }
      for(const id of Object.keys(cur[side])) if(cur[side][id] > 1){ const d = Object.assign({}, cur[side], {[id]: 1}); if(tryIt(Object.assign({}, cur, {[side]: d}))) moved = true; } }
    if(!moved) break; }
  for(const k of ['levelA', 'levelB']) if(cur[k] > 1){ tryIt(Object.assign({}, cur, {[k]: 1})); }
  return {c: cur, v, steps};
}

// ---------- run / sum ----------
function runRange(seed, list, replay){
  const rows = [], agg = {types: {}, keys: {}, trig: {}, rules: {}, ctr: {}, games: 0, ms: 0, ends: {}}, done = [];
  for(const g of list){ const c = makeCase(seed, g), t0 = Date.now(); let r;
    try{ r = playCase(c, {maxViol: 1}); }catch(e){ r = {viol: [{check: 'setup', detail: String(e.message).slice(0, 200)}], hash: '', rounds: 0, end: 'setup', types: {}, keys: {}, trig: {}, rules: []}; }
    agg.games++; agg.ms += Date.now() - t0; agg.ends[r.end] = (agg.ends[r.end] || 0) + 1;
    ['types', 'keys', 'trig', 'ctr'].forEach(k=> Object.keys(r[k] || {}).forEach(x=>{ agg[k][x] = (agg[k][x] || 0) + 1; })); (r.rules || []).forEach(x=>{ agg.rules[x] = (agg.rules[x] || 0) + 1; });
    if(r.viol.length) rows.push({g, case: c, viol: r.viol, rounds: r.rounds}); else done.push([g, c, r.hash]); }
  if(replay){ for(let i = done.length - 1; i >= 0; i--){ const [g, c, h0] = done[i]; let h1 = ''; try{ h1 = playCase(c, {maxViol: 1}).hash; }catch(e){ h1 = 'throw ' + e.message; }
    if(h1 !== h0) rows.push({g, case: c, viol: [{check: 'nondet', detail: `${h0} -> ${h1}`}]}); } }
  return {rows, agg};
}
function mergeAgg(a, b){ a.games += b.games; a.ms += b.ms; ['types', 'keys', 'trig', 'rules', 'ends', 'ctr'].forEach(k=>{ a[k] = a[k] || {}; }); ['types', 'keys', 'trig', 'rules', 'ends', 'ctr'].forEach(k=> Object.keys(b[k] || {}).forEach(x=>{ a[k][x] = (a[k][x] || 0) + b[k][x]; })); return a; }
async function cmdRun(){
  const games = +arg('games', 200), seed = arg('seed', 'bugsweep1'), shard = +arg('shard', 0), of = +arg('of', 1), workers = Math.max(1, +arg('workers', 1)), out = arg('out', null), replay = !flag('no-replay');
  const mine = []; for(let g = shard; g < games; g += of) mine.push(g);
  let rows = [], agg = {types: {}, keys: {}, trig: {}, rules: {}, ctr: {}, games: 0, ms: 0, ends: {}};
  if(workers <= 1){ const r = runRange(seed, mine, replay); rows = r.rows; agg = r.agg; }
  else { const {Worker} = require('worker_threads'); const parts = Array.from({length: workers}, (_, i)=> mine.filter((_, j)=> j % workers === i));
    const res = await Promise.all(parts.map(list=> new Promise((ok, bad)=>{ const w = new Worker(__filename, {workerData: {seed, list, replay}, argv: ['__worker']}); w.on('message', ok); w.on('error', bad); })));
    res.forEach(r=>{ rows.push(...r.rows); mergeAgg(agg, r.agg); }); }
  // shrink each failure (one per check and first detail word, so a run full of one bug shrinks once)
  const shrunk = new Set();
  for(const row of rows){ const key = row.viol[0].check + ':' + String(row.viol[0].detail || '').split(/[ #=]/)[0];
    if(shrunk.has(key) || row.viol[0].check === 'nondet' || row.viol[0].check === 'setup' || flag('no-shrink')) continue; shrunk.add(key);
    try{ const s = shrink(row.case, row.viol[0].check); row.min = s.c; row.minViol = s.v; }catch(e){ row.min = null; } }
  const lines = rows.map(r=> JSON.stringify(Object.assign({kind: 'fail'}, r)));
  lines.push(JSON.stringify({kind: 'stats', shard, of, seed, agg}));
  if(out) fs.writeFileSync(out, lines.join('\n') + '\n'); else console.log(lines.join('\n'));
  console.error(`fuzz: ${agg.games} games, ${rows.length} failing, ${(agg.ms / Math.max(1, agg.games)).toFixed(0)} ms a game`);
}
function cmdSum(files){
  const rows = [], agg = {types: {}, keys: {}, trig: {}, rules: {}, ctr: {}, games: 0, ms: 0, ends: {}};
  files.forEach(f=> fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).forEach(s=>{ let o; try{ o = JSON.parse(s); }catch(e){ return; } if(o.kind === 'stats') mergeAgg(agg, o.agg); else if(o.kind === 'fail') rows.push(o); }));
  console.log(`games ${agg.games}, failing ${rows.length}, ${(agg.ms / Math.max(1, agg.games)).toFixed(0)} ms a game; ends ${JSON.stringify(agg.ends)}`);
  const by = {}; rows.forEach(r=>{ const v = r.viol[0], k = v.check + ' | ' + String(v.detail || '').replace(/#\d+/g, '#').replace(/\d+/g, 'N').slice(0, 90) + (v.call ? ' | ' + v.call : ''); (by[k] = by[k] || []).push(r); });
  Object.keys(by).sort((a, b)=> by[b].length - by[a].length).forEach(k=>{ const r = by[k][0], m = by[k].find(x=> x.min) || r;
    console.log(`${String(by[k].length).padStart(5)}  ${k}`);
    console.log(`       e.g. ${JSON.stringify(m.min || m.case)}`); if(r.viol[0].stack) console.log(`       at ${r.viol[0].stack}`); });
  const handled = logHandled(), noLog = Object.keys(agg.types).filter(t=>{ const b = t.split(':'); return !handled.has(b[0]) && !(b[1] && handled.has(b[1])); }).sort();
  console.log(`event types seen ${Object.keys(agg.types).length}; with no battle-log line (logText): ${noLog.length ? noLog.map(t=> t + ' x' + agg.types[t]).join(', ') : 'none'}`);
  const outDir = path.join(__dirname, 'out'); fs.mkdirSync(outDir, {recursive: true});
  const seen = {key: agg.keys, event: agg.types, rule: {}, trigger: {}, action: {}, counter: agg.ctr || {}, field: {}, gimmick: {}, boon: {}, status: {}};
  Object.keys(agg.rules).forEach(k=>{ const m = /^(field|bossGimmick|boon)=(.+)$/.exec(k); if(m) seen[{field: 'field', bossGimmick: 'gimmick', boon: 'boon'}[m[1]]][m[2]] = agg.rules[k]; else seen.rule[k] = agg.rules[k]; });
  Object.keys(agg.types).forEach(t=>{ const m = /^statusFx:(.+)$/.exec(t); if(m) seen.status[m[1]] = agg.types[t]; });
  Object.keys(agg.trig).forEach(k=>{ const [a, b] = k.split(':'); (a === 'on' ? seen.trigger : seen.action)[b] = agg.trig[k]; });
  fs.writeFileSync(path.join(outDir, 'seen.json'), JSON.stringify(seen));
}
function readCase(s){ return JSON.parse(fs.existsSync(s) ? fs.readFileSync(s, 'utf8') : s); }

if(require.main === module || (require('worker_threads').workerData && process.argv.includes('__worker'))){
  const wt = require('worker_threads');
  if(wt.workerData && !wt.isMainThread){ const r = runRange(wt.workerData.seed, wt.workerData.list, wt.workerData.replay); wt.parentPort.postMessage(r); }
  else {
    const cmd = argv[0];
    if(cmd === 'run') cmdRun().catch(e=>{ console.error(e); process.exit(1); });
    else if(cmd === 'sum') cmdSum(argv.slice(1).filter(a=> !a.startsWith('--')));
    else if(cmd === 'replay'){ const c = readCase(argv[1]); const r = playCase(c, {maxViol: +arg('max', 5), trace: flag('trace')});
      console.log(JSON.stringify({viol: r.viol, rounds: r.rounds, end: r.end, hash: r.hash, rules: r.rules}, null, 1));
      if(flag('trace') && r.trace) r.trace.forEach(t=> console.log(`#${t.n} r${t.round} ${t.call}: ` + t.evs.map(e=> JSON.stringify(e).slice(0, 220)).join('\n    '))); }
    else if(cmd === 'shrink'){ const s = shrink(readCase(argv[1]), arg('check', null)); console.log(JSON.stringify({steps: s.steps, viol: s.v, case: s.c})); }
    else { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(0, 35).join('\n')); }
  }
}
module.exports = {makeCase, playCase, shrink, checkState, logHandled};
