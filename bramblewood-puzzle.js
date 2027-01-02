// 2026-12-25 (package PUZZLE-CORE; design docs/design/puzzle1-2026-12-16.md, PUZZLE1-1..4; API docs/design/puzzle-core-2026-12-25.md): World 1's
// 43 puzzles, DOM-free: the registry (canonical/puzzles.json), which are open from the road's progress, the solve and stars of each of the five
// kinds, the Paths tile flow, one synced save key with its merge (the SYNC3 pattern), the reward paid once, and the Codex list without spoilers.
// The page loads it at the end of the app script with __PUZZLES__ (assemble_arena.py); nothing here reads a clock, Math.random or the DOM.
(function(root){
'use strict';
let D = typeof __PUZZLES__ !== 'undefined' ? __PUZZLES__ // eslint-disable-line no-undef
  : (()=>{ try{ return typeof require === 'function' ? require(require('path').join(__dirname, 'canonical', 'puzzles.json')) : null; }catch(e){ return null; } })(); // no file yet: an empty registry (its first writer, tools/puzzle/build_2026_12_25.js, loads this for the Paths flow)

const KEY = 'bramblewood_puzzles_v1', KINDS = ['look', 'who', 'paths', 'next', 'drill'];
const ID = /^w1-[a-z0-9]{1,8}-(look|who|paths|next|drill|fight|rocks)$/; // a puzzle id: never a prototype name, so a save's keys are safe to index
const isObj = o=> !!o && typeof o === 'object' && !Array.isArray(o);
const own = (o, k)=> isObj(o) && Object.prototype.hasOwnProperty.call(o, k);
const num = x=> Math.max(0, Math.floor(Number(x) || 0));
const uniqSorted = a=> [...new Set(a)].sort((x, y)=> x < y ? -1 : x > y ? 1 : 0);

// ---- the registry: the road's order (map number, then the side map), then the kind's order. setData(d) takes the data later (a page that loads
// canonical/puzzles.json on first use instead of inline __PUZZLES__)
let LIST = [], BY = new Map(), ROCKS = [] /* 2027-01-02, PUZZLE3: move the rocks (d.rocks) */, FIGHTS = []; // FIGHTS (2027-01-01, COLLECT1B): the puzzle fights (d.fights), a list of their own: the 43 keep their counts and places
function setData(d){ D = d; LIST = (d && Array.isArray(d.puzzles) ? d.puzzles : []).slice().sort((a, b)=> a.map - b.map || (a.side ? 1 : 0) - (b.side ? 1 : 0) || KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind));
  FIGHTS = (d && Array.isArray(d.fights) ? d.fights : []).slice().sort((a, b)=> a.map - b.map);
  ROCKS = (d && Array.isArray(d.rocks) ? d.rocks : []).slice().sort((a, b)=> a.map - b.map);
  BY = new Map(LIST.concat(FIGHTS, ROCKS).map(p=> [p.id, p])); return LIST.length; }
setData(D);
const byId = id=> BY.get(id) || null;
const list = ()=> LIST.slice();
const fights = ()=> FIGHTS.slice();
const rocks = ()=> ROCKS.slice();
const forMap = mapId=> LIST.concat(FIGHTS, ROCKS).filter(p=> p.mapId === mapId);
const pz = x=> typeof x === 'string' ? byId(x) : x;

// ---- open: a puzzle opens on its after-fight's first clear (`after`, a fight key of its map; null: with the map's first visit).
// completed: the road save's list of "mapId:nodeKey" (conquest progress `completed`), a Set of them, or a function (mapId, key) -> bool.
function clearedFn(completed){
  if(typeof completed === 'function') return completed;
  const s = completed instanceof Set ? completed : new Set(Array.isArray(completed) ? completed : []);
  return (mapId, key)=> s.has(mapId + ':' + key);
}
function isOpen(p, completed, visited){ p = pz(p); if(!p) return false; const done = clearedFn(completed);
  return p.after ? !!done(p.mapId, p.after) : (typeof visited === 'function' ? !!visited(p.mapId) : true); }
const openIds = (completed, visited)=> LIST.filter(p=> isOpen(p, completed, visited)).map(p=> p.id);

// ---- Paths: tiles are two characters, a letter and the start's quarter turns clockwise (0-3). Sides N 0, E 1, S 2, W 3.
// I straight, L corner, T tee, X joint (all four meet), B bridge (two channels cross, unjoined), O one-way (in at N, out at S at turn 0),
// # rock, S source (opens S at 0), G goal (opens N at 0). S, G, # are fixed; X and B look the same at every turn.
const CH = {I: [[0, 2]], L: [[0, 1]], T: [[1, 2, 3]], X: [[0, 1, 2, 3]], B: [[0, 2], [1, 3]], O: [[0, 2]], S: [[2]], G: [[0]], '#': []};
const PERIOD = {I: 2, L: 4, T: 4, X: 1, B: 2, O: 4, S: 1, G: 1, '#': 1};
const FIXED = new Set(['S', 'G', '#', 'X', 'B']);
const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
function grid(layout){ return layout.tiles.map(row=> row.trim().split(/\s+/).map(t=> ({t: t[0], r: Number(t[1]) || 0}))); }
function startRots(layout){ return grid(layout).map(row=> row.map(c=> c.r)); }
function channels(t, r){ return (CH[t] || []).map(ch=> ch.map(s=> (s + r) % 4)); }
const turnable = t=> !FIXED.has(t);
// The flow: from every source, through every channel whose side meets an open side of the next tile; a one-way tile only lets it in at its
// first side and out at its second. Returns the wet cells ("r,c"), the goals reached and how many goals there are.
function flow(layout, rots){
  const g = grid(layout), h = g.length, w = g[0].length, wet = new Set(), cells = new Set(), q = [];
  const rotOf = (r, c)=> FIXED.has(g[r][c].t) ? g[r][c].r : num((rots[r] || [])[c]) % 4;
  let goals = 0;
  g.forEach((row, r)=> row.forEach((c, k)=>{ if(c.t === 'G') goals++; if(c.t === 'S'){ wet.add(r + ',' + k + ',0'); cells.add(r + ',' + k); q.push([r, k, channels('S', c.r)[0]]); } }));
  while(q.length){ const [r, c, outs] = q.shift();
    outs.forEach(d=>{ const nr = r + DR[d], nc = c + DC[d]; if(nr < 0 || nc < 0 || nr >= h || nc >= w) return;
      const t = g[nr][nc].t, rot = rotOf(nr, nc), back = (d + 2) % 4, chs = channels(t, rot);
      const i = chs.findIndex(ch=> ch.includes(back)); if(i < 0) return;
      if(t === 'O' && chs[i][0] !== back) return; // a one-way tile: in at its first side only
      const k = nr + ',' + nc + ',' + i; if(wet.has(k)) return; wet.add(k); cells.add(nr + ',' + nc);
      if(t !== 'G') q.push([nr, nc, t === 'O' ? [chs[i][1]] : chs[i].filter(s=> s !== back)]); }); }
  let reached = 0; g.forEach((row, r)=> row.forEach((c, k)=>{ if(c.t === 'G' && cells.has(r + ',' + k)) reached++; }));
  return {wet: [...cells].sort(), reached, goals};
}
const pathsSolved = (layout, rots)=>{ const f = flow(layout, rots); return f.goals > 0 && f.reached === f.goals; };
// one tap turns a tile a quarter clockwise (a fixed tile does not turn); returns new rotations
function tap(layout, rots, r, c){ const g = grid(layout), out = rots.map(row=> row.slice()); if(g[r] && g[r][c] && turnable(g[r][c].t)) out[r][c] = (num(out[r][c]) + 1) % 4; return out; }
// the fewest taps from the start to the stored answer (`solution`: [row, col, turns] of the tiles it turns), a tile's own symmetry counted
function tapsTo(layout, target){ const g = grid(layout); let n = 0;
  (target || []).forEach(([r, c, t])=>{ const x = g[r] && g[r][c]; if(!x || !turnable(x.t)) return; n += ((t - x.r) % PERIOD[x.t] + PERIOD[x.t]) % PERIOD[x.t]; });
  return n; }
function applyTurns(layout, target){ const rots = startRots(layout); (target || []).forEach(([r, c, t])=>{ if(rots[r] && c < rots[r].length) rots[r][c] = num(t) % 4; }); return rots; }

// ---- Look closer: does each glint's 44 px target fit? glints and obstacles (fights, spots: {k, x, y}) in % of the map canvas; views: the canvas
// sizes to check with their fight button size (default the phone's 390 x 460 with 52 px fights and the desktop's 920 x 518 with 64 px).
// Returns the problems (none = fits): a target within 28 px of an edge, on a fight or spot, or on another glint.
const VIEWS = [{w: 390, h: 460, node: 52}, {w: 920, h: 518, node: 64}];
function lookFit(glints, obstacles, views){ const out = [];
  (views || VIEWS).forEach(V=>{ const px = g=> [g.x * V.w / 100, g.y * V.h / 100];
    (glints || []).forEach((g, i)=>{ const [x, y] = px(g);
      if(x < 28 || y < 28 || x > V.w - 28 || y > V.h - 28) out.push(`${V.w}: glint ${i} (${g.x},${g.y}) near the edge`);
      (obstacles || []).forEach(o=>{ const [ox, oy] = px(o); if(Math.hypot(x - ox, y - oy) < V.node / 2 + 24) out.push(`${V.w}: glint ${i} (${g.x},${g.y}) on ${o.k} (${o.x},${o.y})`); });
      glints.forEach((h, j)=>{ if(j <= i) return; const [hx, hy] = px(h); if(Math.hypot(x - hx, y - hy) < 48) out.push(`${V.w}: glints ${i} and ${j} overlap`); }); }); });
  return out; }

// ---- Next round: the answer is the engine's, never stored. makeEngine(seed, rules) returns a fresh engine: bramblewood-engine.js
// makeSimEngine(card defs, seeded rnd(seed), {recordEvents: true, battleMode: 'open', rules}). The board is set as a saved state, then one round
// plays as the match loop plays it: roundStart (round 2 unless the board says), the round's plays, resolveCombat. A storm board (event: the field and
// the slot it strikes) plays seeds 1-64 and keeps those whose strike lands on that slot. Returns {answer: [refs "A:0" or a number as a string],
// same: every kept seed agrees, setup: events the board fired while it was set (a saved state fires none), seeds} or null.
const SIDE = {A: 1, B: 2}, sideOf = id=> id === 1 ? 'A' : 'B', unitsOf = pl=> ['left', 'center', 'right'].flatMap(k=> (pl.row && pl.row[k]) || []);
function nextRound(b, makeEngine, seed, rules){
  const eng = makeEngine(seed, rules), ev = [], stats = {}, PL = {1: eng.newPlayer(1, {}), 2: eng.newPlayer(2, {})}, round = b.round || 2, ref = {}, hp0 = {};
  ['A', 'B'].forEach(s=>{ const h = (b.hq || {})[s] || {}, q = PL[SIDE[s]].hq; q.hp = q.maxHp = h.hp || 30; if(h.shield) q.shield = h.shield; });
  const put = (s, u, board)=>{ if(!eng.debugSpawnCard(PL, sideOf, SIDE[s], u.id, u.slot, stats, ev)) throw new Error('no room for ' + u.id + ' at ' + s + ':' + u.slot);
    const c = unitsOf(PL[SIDE[s]]).find(x=> x.defId === u.id && x.slot === u.slot);
    if(board){ if(u.hp != null) c.hp = u.hp; if(u.wait != null) c.wait = u.wait; Object.assign(c, u.st || {}); }
    ref[c.uid] = s + ':' + u.slot; hp0[s + ':' + u.slot] = c.hp; };
  ['A', 'B'].forEach(s=> (b[s] || []).slice().sort((x, y)=> Math.abs(x.slot) - Math.abs(y.slot) || x.slot - y.slot).forEach(u=> put(s, u, true)));
  const setup = ev.filter(e=> e.type !== 'play' && e.type !== 'ready').map(e=> e.type); ev.length = 0;
  const hq0 = {A: PL[1].hq.hp, B: PL[2].hq.hp};
  eng.setSuddenDeath(false, 1); eng.roundStart(PL, round, sideOf, stats, ev);
  ['A', 'B'].forEach(s=> ((b.plays || {})[s] || []).forEach(u=> put(s, u, false)));
  eng.resolveCombat(PL, sideOf, stats, ev, round % 2 === 0 ? 1 : 2);
  const now = {}; [1, 2].forEach(pid=> unitsOf(PL[pid]).forEach(c=>{ if(ref[c.uid] && c.hp > 0) now[ref[c.uid]] = c.hp; }));
  const strike = ev.filter(e=> e.type === 'fieldTick' && e.field === 'thunderHit').map(e=> ({side: e.side, ref: ref[e.uid]}));
  const shocked = strike.map(x=> x.ref).concat(ev.filter(e=> e.kind === 'wetChain').flatMap(e=> (e.uids || []).map(u=> ref[u])));
  return {setup, strike, shocked, hq: {A: hq0.A - PL[1].hq.hp, B: hq0.B - PL[2].hq.hp}, hp0, now};
}
function nextAnswer(p, makeEngine){
  p = pz(p); if(!p || p.kind !== 'next') return null; const b = p.content.board, a = p.content.ask, e = b.event, outs = [], seeds = [];
  for(let seed = 1; seed <= (e ? 64 : 6) && outs.length < 6; seed++){ const o = nextRound(b, makeEngine, seed, e ? Object.assign({}, b.rules, {[e.field]: 1}) : (b.rules || {}));
    if(e && !o.strike.some(x=> x.side === e.side && x.ref === e.side + ':' + e.slot)) continue; outs.push(o); seeds.push(seed); }
  if(!outs.length) return null;
  const read = o=>{ const refs = Object.keys(o.hp0).filter(r=> r[0] === a.side).sort();
    if(a.type === 'number') return [String(o.hq[a.side])];
    if(a.type === 'one'){ const [x, y] = a.choices.filter(c=> c !== 'tie'), hx = o.now[x] || 0, hy = o.now[y] || 0; return [hx > hy ? x : hy > hx ? y : 'tie']; }
    if(a.what === 'standing') return refs.filter(r=> o.now[r] > 0);
    if(a.what === 'shocked') return refs.filter(r=> o.shocked.includes(r));
    return refs.filter(r=> (o.now[r] || 0) < o.hp0[r]); };
  const ans = outs.map(read), key = ans.map(x=> JSON.stringify(x));
  return {answer: ans[0], same: key.every(k=> k === key[0]), setup: outs[0].setup, seeds};
}

// ---- Puzzle fights (2027-01-01, package COLLECT1B, design docs/design/collect1-2026-12-06.md B; owner 2026-12-06 03:04 "Collectathon challenges, puzzles etc.").
// content: {board: {A: [{id, slot, hp?, wait?}], B: [...]}, hq: {A, B: bramble Health}, hand: [card id], lumber, rules, seed, goal: {type: 'win' | 'survive', round},
//   keep?: the Health of the third star,
//   cards: {id: {attack, health, wait, cost, effects}}, solution: [a round's play: [hand place, slot] or null], par: its plays, lines, trap: the obvious first try}
// The cards are frozen copies ('<id>~pz'), so a retune on the road never changes a puzzle. The enemy holds nothing and plays nothing: what you see is all there is.
const PZ = '~pz';
function fightDefs(p, defs){ const out = {}, c = (pz(p) || {}).content || {}; Object.keys(c.cards || {}).forEach(id=>{ const d = defs[id] || {}; // '~' keeps the card's name, art and records findable
  out[id + PZ] = Object.assign({}, d, {levelBonus: undefined, levelSkills: undefined}, c.cards[id], {id: id + PZ, derivedFrom: id, locked: false}); }); return out; }
function fightNew(p, eng, stats, events){
  p = pz(p); const c = p.content, sideOf = id=> id === 1 ? 'A' : 'B', hq = c.hq, P = {1: eng.newPlayer(1, {}, {id: 'castle', health: hq.A}), 2: eng.newPlayer(2, {}, {id: 'castle', health: hq.B})};
  [1, 2].forEach(pid=>{ P[pid].loopCards = []; const s = sideOf(pid); // no free bees when the cards run out
    (c.board[s] || []).slice().sort((x, y)=> Math.abs(x.slot) - Math.abs(y.slot) || x.slot - y.slot).forEach(u=>{
      if(!eng.debugSpawnCard(P, sideOf, pid, u.id + PZ, u.slot, stats, events)) throw new Error('no room for ' + u.id + ' at ' + s + ':' + u.slot);
      const b = unitsOf(P[pid]).find(x=> x.slot === u.slot); if(u.hp != null) b.hp = u.hp; if(u.wait != null) b.wait = u.wait; }); });
  P[1].hand = []; P[1].deck = c.hand.slice().reverse().map(id=> id + PZ); eng.draw(P[1], c.hand.length, 'A', stats, events); P[1].lumber = c.lumber || 0;
  return P; }
// after a round's fight: 'won', 'lost' or null (play on)
function fightState(p, P, round){ const g = pz(p).content.goal, mine = P[1].hq.hp > 0, foe = P[2].hq.hp > 0;
  if(!mine) return 'lost'; if(!foe) return 'won'; return round < g.round ? null : g.type === 'survive' ? 'won' : 'lost'; }
const fightWhole = (p, P)=>{ const c = pz(p).content; return P[1].hq.hp >= (c.keep != null ? c.keep : c.hq.A); }; // the third star: no damage, or for a 'survive' the most Health the best line keeps
// plays a line: moves[round - 1] = [hand place at the start, slot] or null. o: {seed, auto: the CPU plays your seat}
function fightPlay(p, makeEngine, moves, o){
  p = pz(p); o = o || {}; const c = p.content, eng = makeEngine(o.seed || c.seed, c.rules || {}), st = {}, ev = [], sideOf = id=> id === 1 ? 'A' : 'B', P = fightNew(p, eng, st, ev), uids = P[1].hand.map(h=> h.uid);
  const setup = ev.filter(e=> !['play', 'ready', 'draw'].includes(e.type)).map(e=> e.type); ev.length = 0; let plays = 0, bad = false, state = null, round = 0, options = null;
  while(!state){ round++; [1, 2].forEach(x=>{ P[x].playedThisTurn = false; P[x].discardUsedThisTurn = false; });
    eng.setSuddenDeath(false, 1); if(round > 1) eng.roundStart(P, round, sideOf, st, ev);
    if(!o.auto && round === moves.length + 1){ const seen = new Set(); options = [null]; P[1].hand.forEach(h=>{ if(seen.has(h.defId) || !eng.canPlay(P[1], h.defId, h.uid)) return; seen.add(h.defId); // what this round allows (fightSearch)
      eng.legalSlots(P[1], h.defId).forEach(sl=> options.push([uids.indexOf(h.uid), sl])); }); return {state: 'open', round, options, plays, bad, setup}; }
    if(o.auto){ const n = P[1].hand.length; eng.aiTakeTurn(P, sideOf, 1, st, ev); plays += Math.max(0, n - P[1].hand.length); }
    else if(moves[round - 1]){ if(eng.placeCard(P, sideOf, 1, uids[moves[round - 1][0]], moves[round - 1][1], st, ev)) plays++; else bad = true; }
    eng.aiTakeTurn(P, sideOf, 2, st, ev); eng.resolveCombat(P, sideOf, st, ev, round % 2 === 0 ? 1 : 2); state = fightState(p, P, round); }
  return {state, round, plays, bad, setup, whole: fightWhole(p, P), hp: {A: P[1].hq.hp, B: P[2].hq.hp}}; }
// every line there is (a round is one card into one slot, or a pass): {lines: played to the end, wins: [[move, ...]], par: the fewest plays that win}
function fightSearch(p, makeEngine, o){ const wins = []; let lines = 0, par = Infinity; const max = (o && o.max) || 20000;
  const go = moves=>{ if(lines >= max) return; const r = fightPlay(p, makeEngine, moves, o); if(r.state !== 'open'){ lines++; if(r.state === 'won'){ wins.push({moves, plays: r.plays, whole: r.whole, round: r.round}); par = Math.min(par, r.plays); } return; }
    r.options.forEach(m=> go(moves.concat([m]))); };
  go([]); return {lines, wins, par: wins.length ? par : 0, full: lines < max}; }

// ---- Move the rocks (2027-01-02, package PUZZLE3, owner 02:48: "moving rocks around so that ... something more interesting than a ball, can find the exit ... go to
// point A to take something, then go to a different point B to 'exit'"). content.rows: one string a row: # cliff, . ground, o a stone (pushed one place, never two, never
// pulled), ~ a ditch (only a stone goes in; then it is ground), @ the creature, A a thing to take, B the way out (shut until the thing is taken; a stone never lies on A or B).
// 2027-01-02 (PUZZLE4): j a jelly (pushed once, it slides until something stops it), ^ flaming spikes (never walked on; a stone or jelly that rolls over them puts them out).
// A state is {at, st: stones, je: jellies, dry: ditches filled, out: spikes put out, got, n: pushes}; all places are row * width + column. Directions 0 up, 1 right, 2 down, 3 left.
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function rkBoard(p){ const rows = (pz(p) || p).content.rows, w = rows[0].length, h = rows.length, t = rows.join(''), all = k=> [...t].map((c, i)=> c === k ? i : -1).filter(i=> i >= 0);
  return {w, h, t, wall: new Set(all('#')), ditch: new Set(all('~')), fire: new Set(all('^')), a: t.indexOf('A'), b: t.indexOf('B'), start: {at: t.indexOf('@'), st: all('o'), je: all('j'), dry: [], out: [], got: !t.includes('A'), n: 0}}; }
function rkNext(L, i, d){ if(!DIRS[d]) return -1; const x = i % L.w + DIRS[d][0], y = Math.floor(i / L.w) + DIRS[d][1]; return x < 0 || y < 0 || x >= L.w || y >= L.h ? -1 : y * L.w + x; }
const rkHot = (L, s, i)=> L.fire.has(i) && !s.out.includes(i);
function rkMove(L, s, d){ // the state after one step, or null when it cannot be taken
  const to = rkNext(L, s.at, d), open = i=> i >= 0 && !L.wall.has(i), wet = i=> L.ditch.has(i) && !s.dry.includes(i), full = i=> s.st.includes(i) || s.je.includes(i); if(!open(to) || wet(to) || rkHot(L, s, to)) return null;
  if(!full(to)) return {at: to, st: s.st, je: s.je, dry: s.dry, out: s.out, got: s.got || to === L.a, n: s.n};
  const jelly = s.je.includes(to), put = []; let end = to, sink = false;
  do { const on = rkNext(L, end, d); if(!open(on) || full(on) || on === L.a || on === L.b) break; end = on; sink = wet(on); if(rkHot(L, s, on)) put.push(on); } while(jelly && !sink);
  if(end === to) return null;
  const sort = a=> a.sort((x, y)=> x - y), go = a=> sort(a.filter(i=> i !== to).concat(sink ? [] : [end]));
  return {at: to, st: jelly ? s.st : go(s.st), je: jelly ? go(s.je) : s.je, dry: sink ? sort(s.dry.concat([end])) : s.dry, out: put.length ? sort(s.out.concat(put)) : s.out, got: s.got || to === L.a, n: s.n + 1, from: to, end, put}; } // from, end, put: what the page draws
const rkDone = (L, s)=> s.at === L.b && s.got;
const rkKey = s=> s.at + '|' + s.st + '|' + s.je + '|' + s.dry + '|' + s.out + '|' + (s.got ? 1 : 0);
// the best way out from a state: the fewest pushes, then the fewest steps: {path: [direction], pushes, seen} or null when there is none (a dead end)
function rkSolve(L, s, max){ let now = [[Object.assign({}, s, {n: 0}), null]], seen = new Map(), next = [];
  while(now.length){ for(let i = 0; i < now.length; i++){ const e = now[i], k = rkKey(e[0]); if(seen.has(k)) continue; seen.set(k, e); if(seen.size > (max || 400000)) return null;
      if(rkDone(L, e[0])){ const path = []; for(let x = e; x[1]; x = x[1]) path.unshift(x[2]); return {path, pushes: e[0].n, seen: seen.size}; }
      for(let d = 0; d < 4; d++){ const t = rkMove(L, e[0], d); if(t && !seen.has(rkKey(t))) (t.n > e[0].n ? next : now).push([t, e, d]); } }
    now = next; next = []; }
  return null; }
function rkPlay(L, moves){ return moves.reduce((s, d)=> s && rkMove(L, s, d), L.start); } // null: a move that cannot be taken (an odd save)

// ---- the solve and the stars of each kind (1-3 when solved, 0 when not). Stars are pride only: the card pays on the first solve.
//   look  {found: [glint index], decoys: taps on a decoy}: every find; 3 stars, one less a decoy tapped (1 at least)
//   who   {answer: card id, clues: clues shown 1-3, wrong: wrong names}: the right name; 4 - clues - wrong (1 at least)
//   paths {rots: rotations, taps}: the flow reaches every goal; 3 at par or under, 2 within twice par, else 1
//   next  {picks: [ref], answer: [ref] (the engine's, PUZZLE4 re-derives it), tries}: the same set; 3 on the first try, 2 on the second, else 1
//   fight {won, plays: cards played, whole: your bramble not hurt}: the goal met; one star, one at par plays, one with a whole bramble (3 = perfect)
//   rocks {won, pushes}: out; 3 stars at the fewest pushes, 2 within two more, else 1
//   drill {won, round, alive: [card id]}: a win; one star, one for a win by `content.byRound`, one with `content.keep` alive
function score(p, res){
  p = pz(p); res = isObj(res) ? res : {}; if(!p) return {solved: false, stars: 0};
  const c = p.content || {}, out = (solved, stars)=> ({solved: !!solved, stars: solved ? Math.max(1, Math.min(3, stars)) : 0});
  if(p.kind === 'look'){ const finds = (c.glints || []).map((g, i)=> g.decoy ? -1 : i).filter(i=> i >= 0), got = new Set((Array.isArray(res.found) ? res.found : []).map(Number));
    return out(finds.every(i=> got.has(i)), 3 - num(res.decoys)); }
  if(p.kind === 'who') return out(res.answer === c.answer, 4 - Math.max(1, num(res.clues)) - num(res.wrong));
  if(p.kind === 'paths'){ const ok = Array.isArray(res.rots) && pathsSolved(c, res.rots), t = num(res.taps), par = num(c.par) || 1; return out(ok, t <= par ? 3 : t <= 2 * par ? 2 : 1); }
  if(p.kind === 'next'){ const a = new Set((res.answer || []).map(String)), b = new Set((res.picks || []).map(String));
    return out(a.size > 0 && a.size === b.size && [...a].every(x=> b.has(x)), 4 - Math.max(1, num(res.tries))); }
  if(p.kind === 'fight') return out(!!res.won, 1 + (num(res.plays) > 0 && num(res.plays) <= num(c.par) ? 1 : 0) + (res.whole ? 1 : 0)); // COLLECT1B: won; with the fewest plays; with your bramble whole
  if(p.kind === 'rocks'){ const n = num(res.pushes), par = num(c.par); return out(!!res.won, n <= par ? 3 : n <= par + 2 ? 2 : 1); } // PUZZLE3: the fewest pushes, two more, or any way out
  if(p.kind === 'drill'){ const alive = Array.isArray(res.alive) ? res.alive : [];
    return out(!!res.won, 1 + (num(res.round) > 0 && num(res.round) <= num(c.byRound) ? 1 : 0) + (c.keep && alive.includes(c.keep) ? 1 : 0)); }
  return {solved: false, stars: 0};
}

// ---- the save (KEY): {v, s: {id: {stars 1-3, at: first solve ms}}, found: {id: [glint index]} (Look closer finds so far), paid: [ids],
// kept: [map id] (2027-01-02, PUZZLE3: a map whose puzzles were all found; it stays when a later package adds a puzzle there)}
function newSave(){ return {v: 1, s: {}, found: {}, paid: [], kept: []}; }
function norm(o){
  const z = newSave(); if(!isObj(o)) return z;
  if(isObj(o.s)) Object.keys(o.s).sort().forEach(id=>{ const e = o.s[id]; if(!ID.test(id) || !own(o.s, id) || !isObj(e)) return; const st = Math.min(3, num(e.stars)); if(st > 0) z.s[id] = {stars: st, at: num(e.at)}; });
  if(isObj(o.found)) Object.keys(o.found).sort().forEach(id=>{ if(!ID.test(id) || !own(o.found, id) || !Array.isArray(o.found[id])) return;
    const p = byId(id), n = p && p.content && Array.isArray(p.content.glints) ? p.content.glints.length : 12;
    const f = uniqSorted(o.found[id].filter(i=> Number.isInteger(i) && i >= 0 && i < n)).sort((a, b)=> a - b); if(f.length) z.found[id] = f; });
  z.paid = uniqSorted((Array.isArray(o.paid) ? o.paid : []).filter(id=> typeof id === 'string' && ID.test(id)));
  z.kept = uniqSorted((Array.isArray(o.kept) ? o.kept : []).filter(id=> typeof id === 'string' && /^m[a-z0-9]{1,6}$/.test(id)));
  return z;
}
function parse(x){ let o = null; try{ o = typeof x === 'string' ? JSON.parse(x) : x; }catch(e){ o = null; } return norm(o); }
const readable = x=>{ if(x == null) return false; try{ return isObj(typeof x === 'string' ? JSON.parse(x) : x); }catch(e){ return false; } };
// Two devices' saves: stars the larger, the first solve the earlier, finds and paid ids joined. Theirs unreadable: mine stays; mine missing or
// unreadable: theirs as sent; nothing gained: mine exactly as stored (no write, no push). The result is the same in either order.
function mergeObj(A, B){ const z = newSave();
  uniqSorted(Object.keys(A.s).concat(Object.keys(B.s))).forEach(id=>{ const a = A.s[id], b = B.s[id];
    z.s[id] = !a ? b : !b ? a : {stars: Math.max(a.stars, b.stars), at: a.at && b.at ? Math.min(a.at, b.at) : a.at || b.at}; });
  uniqSorted(Object.keys(A.found).concat(Object.keys(B.found))).forEach(id=>{ z.found[id] = uniqSorted((A.found[id] || []).concat(B.found[id] || [])).sort((x, y)=> x - y); });
  z.paid = uniqSorted(A.paid.concat(B.paid)); z.kept = uniqSorted(A.kept.concat(B.kept)); return z; }
function merge(a, b){
  if(!readable(b)) return a != null ? a : b;
  if(!readable(a)) return b;
  const A = parse(a), r = JSON.stringify(mergeObj(A, parse(b)));
  return r === JSON.stringify(A) ? a : r;
}
// A Look closer find (kept across visits): adds it; returns the finds so far
function find(save, id, i){ const p = byId(id); if(!p || p.kind !== 'look') return []; const n = (p.content.glints || []).length; i = Number(i);
  if(!Number.isInteger(i) || i < 0 || i >= n) return save.found[id] || [];
  save.found[id] = uniqSorted((save.found[id] || []).concat([i])).sort((x, y)=> x - y); return save.found[id]; }
// A finished attempt: keeps the best stars and the first solve's time. Returns {solved, stars, first, better, reward}:
// reward is the card to pay now (the first solve of a puzzle with a card, not paid before), and it is marked paid here, so it pays once.
function record(save, id, res, at){
  const p = byId(id), sc = score(p, res); if(!p || !sc.solved) return Object.assign({first: false, better: false, reward: null}, sc);
  const was = save.s[id], first = !was; save.s[id] = {stars: Math.max(sc.stars, was ? was.stars : 0), at: was && was.at ? was.at : num(at)};
  let reward = null; if(p.reward && !save.paid.includes(id)){ reward = p.reward; save.paid = uniqSorted(save.paid.concat([id])); }
  return Object.assign({first, better: !first && sc.stars > was.stars, reward}, sc);
}

// ---- 2027-01-02 (PUZZLE3): the collection. A map's puzzles of the built kinds: found and how many; keep() marks the maps now full and returns the new ones.
function ofMap(save, mapId, kinds){ const all = forMap(mapId).filter(p=> kinds.includes(p.kind)); return {found: all.filter(p=> save.s[p.id]).length, of: all.length}; }
function keep(save, kinds){ const fresh = uniqSorted([...BY.values()].map(p=> p.mapId)).filter(id=>{ const c = ofMap(save, id, kinds); return c.of && c.found === c.of && !save.kept.includes(id); });
  if(fresh.length) save.kept = uniqSorted(save.kept.concat(fresh)); return fresh; }

// ---- counts for the junior achievements (JUNIOR1): solved and three-star by kind, finds, the World 1 total
function counts(save){ const out = {solved: 0, total: LIST.length, finds: 0, kinds: {}};
  KINDS.forEach(k=> out.kinds[k] = {solved: 0, three: 0, total: LIST.filter(p=> p.kind === k).length});
  LIST.forEach(p=>{ const e = save.s[p.id]; if(e){ out.solved++; out.kinds[p.kind].solved++; if(e.stars >= 3) out.kinds[p.kind].three++; } });
  Object.keys(save.found).forEach(id=>{ const p = byId(id); if(p) out.finds += save.found[id].filter(i=> !(p.content.glints[i] || {}).decoy).length; });
  return out; }

// ---- the Codex "Puzzles" page: by map, what state each is in and what is left. No spoilers: never the answer, the content, the place
// of a glint, or the reward card before it is paid (only its rarity rim).
const codexFights = (save, completed, visited)=> codex(save, completed, visited, FIGHTS);
const codexRocks = (save, completed, visited)=> codex(save, completed, visited, ROCKS);
function codex(save, completed, visited, of){
  return (of || LIST).map(p=>{ const e = save.s[p.id], open = isOpen(p, completed, visited), state = e ? 'solved' : open ? 'open' : 'locked';
    const row = {id: p.id, map: p.map, mapId: p.mapId, side: !!p.side, kind: p.kind, state, stars: e ? e.stars : 0, title: state === 'locked' ? null : p.title, reward: null, rarity: p.rewardRarity || null};
    if(p.kind === 'look'){ const n = p.content.glints.filter(g=> !g.decoy).length, f = (save.found[p.id] || []).filter(i=> !(p.content.glints[i] || {}).decoy).length; row.left = {found: f, of: n}; }
    if(p.reward && save.paid.includes(p.id)) row.reward = p.reward;
    return row; });
}

const api = {KEY, KINDS, rocks, rock: {board: rkBoard, move: rkMove, next: rkNext, done: rkDone, solve: rkSolve, play: rkPlay, key: rkKey, hot: rkHot}, fights, fight: {PZ, defs: fightDefs, start: fightNew, state: fightState, whole: fightWhole, play: fightPlay, search: fightSearch}, get DATA(){ return D; }, setData, list, byId, forMap, isOpen, openIds, lookFit, nextAnswer, score, newSave, parse, norm, merge, find, record, ofMap, keep, counts, codex, codexFights, codexRocks,
  paths: {grid, startRots, channels, flow, solved: pathsSolved, tap, tapsTo, applyTurns, turnable, PERIOD}, mergeKeys: {[KEY]: merge}};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodPuzzle = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
