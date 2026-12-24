#!/usr/bin/env node
// 2026-12-25 (package PUZZLE-CORE, owner 12-25 03:12: "Finish the puzzles too."): canonical/puzzles.json and bramblewood-puzzle.js.
//   1. the registry against the placement of record (docs/design/spread1-puzzles-2026-12-25.json) and its rules: 43, Map 0 none, at most 2 a map
//      (only 20 / 40), no kind on neighbouring maps, the firsts one at a time (Look closer 1, Paths 2, Who goes there? 3, Next round 4, Drill 6),
//      today's map numbers, each after-fight a real fight of its map;
//   2. rewards: pool cards (no other source gives them, or the puzzle itself), natural animals, once each, skills premiered and rarity revealed by
//      the map, a null reward says why;
//   3. each kind's content is real: Look closer glints fit 44 px targets on the map art (256 x 144) at 390 and 1366; Who goes there? names from the
//      map's lists by the ramp; Paths layouts solve with the stored answer at par and never start solved; Next round boards play one round on the
//      engine (open mode) to the same answer on every seed; Drill decks of 20 legal list cards against a fight of the map;
//   4. the save: merge idempotent, either order the same, never lower, hostile input safe (__proto__, constructor, junk); the reward pays once;
//      the Codex rows give no spoilers; open from the road's progress; the stars of each kind;
//   5. texts: every key in the TEXT table and in the 12 packs; the build loads the module (assemble_arena.py).
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const J = f=> JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const PZ = require(path.join(ROOT, 'bramblewood-puzzle.js'));
const B = require(path.join(ROOT, 'tools/lib_bramble.js')), G = B.G;
const H = require(path.join(ROOT, 'tests/lib/harness.js'));
const { TEXT } = require(path.join(ROOT, 'bramblewood-texts.js'));
const DATA = J('canonical/puzzles.json'), PLACE = J('docs/design/spread1-puzzles-2026-12-25.json').puzzles;
const CARDS = J('canonical/cards.json'), BYC = {}; CARDS.forEach(c=> BYC[c.id] = c);
const POOLS = J('canonical/map-pools.json').maps, LAYOUT = J('canonical/map-layouts.json').maps, MF = J('canonical/map-fields.json').maps;
let fails = 0; const ok = (c, m)=>{ if(!c){ fails++; console.log('FAIL', m); } else console.log('ok', m); };
const P = DATA.puzzles, KINDS = ['look', 'who', 'paths', 'next', 'drill'];
const mapOf = id=> G.CONQUEST_MAPS.find(m=> m.id === id);
const numOf = id=>{ const m = mapOf(id); if(!m) return null; try{ return m.sub ? G.mapUnlockNumberOf(id) : G.mapNumberOf(id); }catch(e){ return G.mapNumberOf(id); } };
const fightKeys = id=> (mapOf(id) || {nodes: []}).nodes.filter(n=> n.kind !== 'tutorial' && n.kind !== 'raidboss').map(n=> n.key);
const mainIds = G.CONQUEST_MAPS.filter(m=> !m.sub && G.mapNumberOf(m.id) != null).map(m=> m.id);
const listUpTo = n=> new Set(mainIds.filter(id=> G.mapNumberOf(id) <= n).flatMap(id=> (POOLS[id] || {}).cards || []));
const short = a=> a.slice(0, 6).join('; ') + (a.length > 6 ? ' ...' : '');

// ---- 1. the registry
ok(P.length === 43 && PZ.list().length === 43, '43 World 1 puzzles in the file and the module (' + P.length + ')');
ok(new Set(P.map(p=> p.id)).size === 43 && P.every(p=> /^w1-[a-z0-9]{1,8}-(look|who|paths|next|drill)$/.test(p.id) && p.id === 'w1-' + p.mapId + '-' + p.kind), 'ids unique, w1-<map>-<kind>');
const unplaced = PLACE.filter(pl=> !P.some(p=> p.mapId === pl.id && p.kind === pl.kind && p.map === pl.map && !!p.side === !!pl.side)).map(pl=> pl.name + ' ' + pl.kind);
ok(!unplaced.length && P.length === PLACE.length, 'each puzzle is a placement of record, same map, kind and number' + (unplaced.length ? ': ' + unplaced.join(', ') : ''));
const offMap = P.filter(p=> numOf(p.mapId) !== p.map).map(p=> p.id + ' ' + p.map + '/' + numOf(p.mapId));
ok(!offMap.length, 'every puzzle sits at its map\'s number today' + (offMap.length ? ': ' + offMap.join(', ') : ''));
const main = P.filter(p=> !p.side), per = {}; main.forEach(p=> per[p.map] = (per[p.map] || 0) + 1);
ok(!per[0], 'Map 0 holds none');
ok(Object.keys(per).every(n=> per[n] <= 2 && (per[n] < 2 || n === '20' || n === '40')), 'at most 2 a map, only the finales 20 and 40 hold 2');
const near = []; KINDS.forEach(k=>{ const at = main.filter(p=> p.kind === k).map(p=> p.map).sort((a, b)=> a - b); at.forEach((n, i)=>{ if(i && n - at[i - 1] <= 1) near.push(k + ' ' + at[i - 1] + '/' + n); }); });
ok(!near.length, 'no kind on neighbouring maps' + (near.length ? ': ' + near.join(', ') : ''));
const firsts = Object.fromEntries(KINDS.map(k=> [k, Math.min(...main.filter(p=> p.kind === k).map(p=> p.map))]));
ok(firsts.look === 1 && firsts.paths === 2 && firsts.who === 3 && firsts.next === 4 && firsts.drill === 6, 'firsts one at a time: Look closer 1, Paths 2, Who goes there? 3, Next round 4, Drill 6 (' + JSON.stringify(firsts) + ')');
const badAfter = P.filter(p=> !p.after || !fightKeys(p.mapId).includes(p.after)).map(p=> p.id + ' ' + p.after);
ok(!badAfter.length, 'each puzzle opens on a real fight of its map' + (badAfter.length ? ': ' + badAfter.join(', ') : ''));
ok(P.every(p=> KINDS.includes(p.kind) && DATA.kinds[p.kind] && Array.isArray(p.teaches) && p.teaches.length), 'each puzzle names its kind and what it teaches');

// ---- 2. rewards
const py = `import json,sys;sys.path.insert(0,'tools');sys.path.insert(0,'tools/hub')
import mapcards_skills as S, skdist2_premieres as PR
c=json.load(open('canonical/cards.json',encoding='utf-8'));k=S.kit_of('.',c);ids=set(json.loads(sys.argv[1]))
print(json.dumps({'kit':{i:sorted(k[i]) for i in ids if i in k},'prem':PR.premieres()['families']}))`; // tools/hub/mapcards_skills.py, tools/skdist2_premieres.py
const rewards = P.filter(p=> p.reward).map(p=> p.reward);
const KP = JSON.parse(execFileSync('python3', ['-I', '-c', py, JSON.stringify(rewards)], { cwd: ROOT, maxBuffer: 1 << 28 }).toString());
const LIGHT = new Set(['flying', 'tide', 'diurnal', 'nocturnal', 'crepuscular', 'dry', 'heat', 'frostbite', 'mountainClimber', 'keenSense', 'darksight', 'purblind', 'slow', 'recoil', 'fragile', 'feeble', 'heavyMetal', 'hatchling']); // as tools/spread1/spread_2026_12_25.js
const NOT_ANIMAL = new Set(['Elemental', 'Undead', 'Plant', 'Fungi', 'Dragon']);
ok(new Set(rewards).size === rewards.length, 'no reward card twice (' + rewards.length + ' cards)');
const notPool = rewards.filter(id=>{ const d = BYC[id]; return !d || d.pool || !(G.isUnattainable(d) || (d.source && d.source.kind === 'puzzle')); });
ok(!notPool.length, 'every reward is a pool card: no fight, pack or other source gives it (or the puzzle itself)' + (notPool.length ? ': ' + notPool.join(', ') : ''));
// a Dragon-tagged card whose animal is a real one counts (PUZZLE1-3 kept the Tunnel Wyrm: a giant worm, animal "worm", species tag Dragon)
const realAnimal = d=> !NOT_ANIMAL.has((d.species || ['Elemental'])[0]) || ((d.species || [])[0] === 'Dragon' && /^[a-z -]+$/.test(d.animal || '') && !/dragon|wyvern|drake/.test(d.animal));
const notAnimal = rewards.filter(id=> !BYC[id] || !realAnimal(BYC[id]) || BYC[id].easterEgg || BYC[id].token || BYC[id].test);
ok(!notAnimal.length, 'every reward is a natural animal' + (notAnimal.length ? ': ' + notAnimal.join(', ') : ''));
const early = P.filter(p=> p.reward).map(p=> [p, (KP.kit[p.reward] || []).filter(f=> KP.prem[f] != null && KP.prem[f] > p.map && !LIGHT.has(f))]).filter(([, e])=> e.length).map(([p, e])=> p.id + ' ' + e.join('+'));
ok(!early.length, 'each reward\'s skills premiere on or before its map' + (early.length ? ': ' + early.join(', ') : ''));
const unrev = P.filter(p=> p.reward && G.rarityIntroMap(BYC[p.reward].rarity) > p.map).map(p=> p.id + ' ' + BYC[p.reward].rarity);
ok(!unrev.length, 'each reward\'s rarity is revealed by its map' + (unrev.length ? ': ' + unrev.join(', ') : ''));
ok(P.every(p=> p.reward ? p.rewardRarity === BYC[p.reward].rarity : p.rewardRarity === null && typeof p.rewardNote === 'string' && p.rewardNote.length > 20), 'the rarity rim matches; a puzzle without a card says why (' + P.filter(p=> !p.reward).map(p=> p.id).join(', ') + ')');

// ---- 3. content
const pngSize = f=>{ const b = fs.readFileSync(path.join(ROOT, f)); return b.toString('ascii', 12, 16) === 'IHDR' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; };
const SPOTS = {}; (()=>{ const a = B.src.indexOf('const FEATURE_SPOTS = ['), s = B.src.slice(a, B.src.indexOf('\n];', a)); s.split('\n').forEach(l=>{ const q = l.match(/pos:\{x:\s*([\d.]+),\s*y:\s*([\d.]+)\}/), n = l.match(/mapNumber:(\d+)/); if(q && n) (SPOTS[n[1]] = SPOTS[n[1]] || []).push({k: 'spot', x: +q[1], y: +q[2]}); }); })();
// Look closer
const look = P.filter(p=> p.kind === 'look'), lookBad = [];
look.forEach(p=>{ const c = p.content, finds = c.glints.filter(g=> !g.decoy).length, sz = fs.existsSync(path.join(ROOT, c.art)) ? pngSize(c.art) : null;
  if(!sz || sz[0] * 9 !== sz[1] * 16) lookBad.push(p.id + ' art ' + c.art + ' ' + sz);
  if(p.map <= 10 ? finds !== 3 : (finds < 4 || finds > 5)) lookBad.push(p.id + ' ' + finds + ' finds');
  if(c.glints.length > 7) lookBad.push(p.id + ' ' + c.glints.length + ' glints');
  c.glints.forEach((g, i)=>{ if(g.card ? !(BYC[g.card] && fs.existsSync(path.join(ROOT, 'art/cards/' + g.card + '.png'))) : !(g.label && TEXT[g.label] && g.icon)) lookBad.push(p.id + ' glint ' + i + ' sprite'); });
  const obst = Object.entries(LAYOUT[p.mapId] || {}).filter(([, v])=> Number.isFinite(v.x)).map(([k, v])=> ({k, x: v.x, y: v.y})).concat(p.side ? [] : (SPOTS[p.map] || []));
  PZ.lookFit(c.glints, obst).forEach(s=> lookBad.push(p.id + ' ' + s)); });
ok(!lookBad.length, `Look closer (${look.length}): 3 finds on Maps 1-10, 4-5 after; sprites real; every 44 px target clear of edges, fights, spots and the other glints at 390 x 460 and 920 x 518 on 16:9 map art` + (lookBad.length ? ': ' + short(lookBad) : ''));
// Who goes there?
const who = P.filter(p=> p.kind === 'who'), whoBad = [];
who.forEach(p=>{ const c = p.content, a = BYC[c.answer], tribe = id=> ((BYC[id] || {}).species || ['-'])[0], others = c.names.filter(id=> id !== c.answer), lists = listUpTo(p.map);
  if(c.answer !== p.reward) whoBad.push(p.id + ' answer is not the reward');
  if(!a || !a.flavor || !fs.existsSync(path.join(ROOT, 'art/cards/' + c.answer + '.png'))) whoBad.push(p.id + ' answer lacks art or words');
  if(c.names.filter(id=> id === c.answer).length !== 1 || c.names.length !== (p.map <= 20 ? 4 : 6)) whoBad.push(p.id + ' ' + c.names.length + ' names');
  if(new Set(c.names.map(id=> (BYC[id] || {}).name)).size !== c.names.length) whoBad.push(p.id + ' a name twice');
  others.forEach(id=>{ if(!BYC[id] || !lists.has(id)) whoBad.push(p.id + ' ' + id + ' is not on World 1\'s lists by Map ' + p.map); });
  if(p.map <= 10 && others.some(id=> tribe(id) === tribe(c.answer))) whoBad.push(p.id + ' Maps 1-10 decoys are other tribes');
  if(p.map > 10 && others.filter(id=> !(c.mimic && id === c.mimic.card)).some(id=> tribe(id) !== tribe(c.answer))) whoBad.push(p.id + ' later decoys share the tribe');
  if(!(p.map <= 10 ? others.some(id=> (POOLS[p.mapId].cards || []).includes(id)) : true)) whoBad.push(p.id + ' no decoy from the map\'s own list');
  if(JSON.stringify(c.clues) !== JSON.stringify(['closeup', 'words', 'skills'])) whoBad.push(p.id + ' clues');
  [c.crop].concat(c.mimic ? [c.mimic.crop] : []).forEach(cr=>{ if(!(cr.x >= 0 && cr.x <= 100 && cr.y >= 0 && cr.y <= 100 && cr.zoom >= 250 && cr.zoom <= 700)) whoBad.push(p.id + ' crop'); });
  if(c.mimic && !c.names.includes(c.mimic.card)) whoBad.push(p.id + ' the mimic is not a name'); });
ok(!whoBad.length, `Who goes there? (${who.length}): the reward is the answer (art, its words); 4 names to Map 20, 6 after, from World 1's lists by that map; other tribes on Maps 1-10, the same tribe after` + (whoBad.length ? ': ' + short(whoBad) : ''));
// Paths
const paths = P.filter(p=> p.kind === 'paths'), pathBad = [], X = PZ.paths;
paths.forEach(p=>{ const c = p.content, t = c.tiles.join(' '), start = X.startRots(c);
  if(!/^([ILTXBO#SG][0-3] ?)+$/.test(t)) pathBad.push(p.id + ' tiles');
  if(c.tiles.length !== c.h || c.tiles.some(r=> r.trim().split(/\s+/).length !== c.w)) pathBad.push(p.id + ' size');
  if(!['water', 'light', 'rails', 'ice'].includes(c.skin)) pathBad.push(p.id + ' skin');
  if(X.solved(c, start)) pathBad.push(p.id + ' starts solved');
  if(!X.solved(c, X.applyTurns(c, c.solution))) pathBad.push(p.id + ' the stored answer does not solve it');
  if(X.tapsTo(c, c.solution) !== c.par || c.par < 4) pathBad.push(p.id + ' par ' + c.par + ' / ' + X.tapsTo(c, c.solution));
  if(p.map <= 10 ? (c.w > 5 || c.h > 5 || /[BO]/.test(t)) : p.map <= 20 ? (c.w !== 5 || !/#/.test(t) || !/T/.test(t)) : (c.w !== 6 || c.h !== 6 || !/B/.test(t))) pathBad.push(p.id + ' off the ramp');
  const r0 = X.tap(c, start, 0, 0), g = X.grid(c); if(X.turnable(g[0][0].t) === (r0[0][0] === start[0][0])) pathBad.push(p.id + ' a tap');
  // one tap more than the answer on a tile breaks or keeps it; the solve is the flow's, not the stored answer's
  const sol = X.applyTurns(c, c.solution); if(X.flow(c, sol).reached !== X.flow(c, sol).goals) pathBad.push(p.id + ' flow'); });
ok(!pathBad.length, `Paths (${paths.length}): the stored answer solves each at par (${paths.map(p=> p.content.par).join(', ')} taps), none starts solved, sizes by the ramp (4-5 to Map 10, 5x5 with rocks and tees to 20, 6x6 with bridges after), taps turn only turnable tiles` + (pathBad.length ? ': ' + short(pathBad) : ''));
// Next round: one round on the engine from the frozen board (the game's open board), the same answer on six seeds
function round1(b, seed){
  const defs = H.loadCardDefs(), ev = [], stats = {}, eng = H.Engine.makeSimEngine(defs, H.seededRng(seed), {recordEvents: true, battleMode: 'open'});
  const PL = {1: eng.newPlayer(1, {}), 2: eng.newPlayer(2, {})}, hq = b.hq || {};
  [['A', 1], ['B', 2]].forEach(([s, pid])=>{ const h = hq[s] || {}; PL[pid].hq.hp = PL[pid].hq.maxHp = h.hp || 30; if(h.shield) PL[pid].hq.shield = h.shield; });
  const find = (pid, u)=> H.boardCards(PL[pid]).find(x=> x.defId === u.id && x.slot === u.slot);
  [['A', 1], ['B', 2]].forEach(([s, pid])=> (b[s] || []).slice().sort((x, y)=> Math.abs(x.slot) - Math.abs(y.slot) || x.slot - y.slot).forEach(u=>{
    if(!eng.debugSpawnCard(PL, H.sideOf, pid, u.id, u.slot, stats, ev)) throw new Error('place ' + u.id); const c = find(pid, u);
    if(u.hp != null) c.hp = u.hp; if(u.wait != null) c.wait = u.wait; Object.assign(c, u.st || {}); }));
  const setup = ev.filter(e=> !['play', 'ready'].includes(e.type)).map(e=> e.type); ev.length = 0;
  eng.setSuddenDeath(false, 1);
  [['A', 1], ['B', 2]].forEach(([s, pid])=> ((b.plays || {})[s] || []).forEach(u=>{ if(!eng.debugSpawnCard(PL, H.sideOf, pid, u.id, u.slot, stats, ev)) throw new Error('play ' + u.id); }));
  eng.resolveCombat(PL, H.sideOf, stats, ev, 2);
  const units = s=> (b[s] || []).concat(((b.plays || {})[s]) || []).map(u=>{ const c = find(s === 'A' ? 1 : 2, u); return {ref: s + ':' + u.slot, hp: c ? c.hp : 0, before: u.hp != null ? u.hp : (BYC[u.id] || {}).health}; });
  return {setup, hq: {A: PL[1].hq.hp, B: PL[2].hq.hp}, A: units('A'), B: units('B')};
}
function answerOf(p){ const b = p.content.board, a = p.content.ask;
  if(b.event && b.event.kind === 'lightning'){ // the strike and its chain through Wet neighbours (bramblewood-engine.js wetChainFrom); PUZZLE4 plays the storm itself
    const side = b[b.event.side], wet = u=> u && u.st && u.st.water > 0, at = sl=> side.find(u=> u.slot === sl), hit = new Set([b.event.slot]), q = [b.event.slot];
    if(!wet(at(b.event.slot))) return {err: 'the struck unit is not Wet'};
    while(q.length){ const s = q.shift(); [s - 1, s + 1].forEach(n=>{ if(!hit.has(n) && wet(at(n))){ hit.add(n); q.push(n); } }); }
    return {answer: [...hit].sort((x, y)=> x - y).map(sl=> b.event.side + ':' + sl), wetLeft: side.filter(u=> wet(u) && !hit.has(u.slot)).length, all: side.length}; }
  const outs = [1, 2, 3, 4, 5, 6].map(s=> round1(b, s)), sig = outs.map(o=> JSON.stringify([o.hq, o.A, o.B]));
  const o = outs[0]; let answer;
  if(a.type === 'units') answer = o[a.side].filter(u=> a.what === 'standing' ? u.hp > 0 : u.hp < u.before).map(u=> u.ref);
  if(a.type === 'number') answer = [String(30 - o.hq[a.side])];
  if(a.type === 'one'){ const [x, y] = a.choices.filter(c=> c !== 'tie').map(r=> o[r[0]].find(u=> u.ref === r)); answer = [x.hp > y.hp ? x.ref : y.hp > x.hp ? y.ref : 'tie']; }
  return {answer, same: sig.every(s=> s === sig[0]), setup: o.setup}; }
const next = P.filter(p=> p.kind === 'next'), nextBad = [], nextAns = [];
next.forEach(p=>{ const c = p.content, b = c.board, all = ['A', 'B'].flatMap(s=> (b[s] || []).concat(((b.plays || {})[s]) || []));
  all.forEach(u=>{ if(!BYC[u.id] || !listUpTo(p.map).has(u.id) && u.id !== p.reward && !BYC[u.id].unattainable) nextBad.push(p.id + ' ' + u.id + ' is not a World 1 list card by Map ' + p.map); });
  let r; try{ r = answerOf(p); }catch(e){ nextBad.push(p.id + ' ' + e.message); return; }
  if(r.err) return nextBad.push(p.id + ' ' + r.err);
  if(r.same === false) nextBad.push(p.id + ' the answer moves with the seed');
  if(r.setup && r.setup.length) nextBad.push(p.id + ' the frozen board fires on setup: ' + r.setup.join(','));
  if(!r.answer || !r.answer.length) nextBad.push(p.id + ' no answer');
  if(c.ask.type === 'number' && !c.ask.choices.map(String).includes(r.answer[0])) nextBad.push(p.id + ' the answer ' + r.answer[0] + ' is not a choice');
  if(r.wetLeft === 0 || (r.all && r.answer.length >= r.all)) nextBad.push(p.id + ' the chain is not a gotcha');
  nextAns.push(p.id.slice(3) + ' ' + r.answer.join('+')); });
ok(!nextBad.length, `Next round (${next.length}): World 1 list cards; one engine round from each frozen board gives the same answer on 6 seeds (${nextAns.join(', ')}); a number answer is one of the choices` + (nextBad.length ? ': ' + short(nextBad) : ''));
// Drill
const DECK = Number((B.src.match(/^const DECK_SIZE = (\d+);/m) || [])[1]) || 20;
const drill = P.filter(p=> p.kind === 'drill'), drillBad = [];
drill.forEach(p=>{ const c = p.content, f = mapOf(p.mapId).nodes.find(n=> n.key === c.foe), lists = listUpTo(p.map), total = Object.values(c.deck).reduce((a, b)=> a + b, 0);
  if(!f) return drillBad.push(p.id + ' no fight ' + c.foe);
  if(JSON.stringify(c.fields) !== JSON.stringify(((MF[p.mapId].fights || {})[c.foe] || {}).fields || [])) drillBad.push(p.id + ' fields');
  if(total !== DECK) drillBad.push(p.id + ' ' + total + ' cards');
  Object.entries(c.deck).forEach(([id, n])=>{ const d = BYC[id]; if(!d || d.pool || d.test || d.token || !lists.has(id)) drillBad.push(p.id + ' ' + id + ' not a list card by Map ' + p.map);
    else if(n > G.maxCopiesForRarity(d.rarity)) drillBad.push(p.id + ' ' + id + ' x' + n + ' over its rarity\'s copies'); });
  if(!c.deck[c.keep]) drillBad.push(p.id + ' keep ' + c.keep + ' not in the deck');
  if(c.cpu !== (p.map <= 10 ? 1 : 2) || !(c.byRound >= 6 && c.byRound <= 12) || c.level !== 'ref' || !Number.isInteger(c.seed)) drillBad.push(p.id + ' cpu / round / level / seed'); });
ok(!drillBad.length, `Drill (${drill.length}): a set deck of ${DECK} World 1 list cards (copies by rarity) against a fight of the map with that fight's fields; keep-alive card in the deck; CPU 1 to Map 10, 2 after` + (drillBad.length ? ': ' + short(drillBad) : ''));

// ---- 4. the save, the reward, the Codex, open, stars
const pa = byIdOf('w1-mb-paths'), sol = PZ.paths.applyTurns(pa.content, pa.content.solution);
function byIdOf(id){ return PZ.byId(id); }
const sA = PZ.newSave(), r1 = PZ.record(sA, 'w1-mb-paths', {rots: sol, taps: pa.content.par}, 1000), r2 = PZ.record(sA, 'w1-mb-paths', {rots: sol, taps: 99}, 2000);
ok(r1.solved && r1.first && r1.stars === 3 && r1.reward === 'minnow-skitter' && !r2.first && r2.reward === null && sA.s['w1-mb-paths'].stars === 3 && sA.s['w1-mb-paths'].at === 1000, 'the first solve pays its card once; a worse try keeps the best stars and the first time');
ok(PZ.claim(sA, 'w1-mb-paths') === null && PZ.owed(sA).length === 0, 'a paid card is never claimed again');
const sB = PZ.parse({v: 1, s: {'w1-mq-who': {stars: 2, at: 50}}, found: {}, paid: []});
ok(PZ.owed(sB).join() === 'w1-mq-who' && PZ.claim(sB, 'w1-mq-who') === 'abbey-goose' && PZ.claim(sB, 'w1-mq-who') === null, 'a card solved but not paid (an older save) is owed, then claimed once');
const rNo = PZ.record(PZ.newSave(), 'w1-mf-look', {found: [0, 1, 2]}, 5); ok(rNo.solved && rNo.reward === null, 'a puzzle without a card pays none');
const a = JSON.stringify(PZ.norm(sA)), b = JSON.stringify({v: 1, s: {'w1-mb-paths': {stars: 1, at: 500}, 'w1-mf-look': {stars: 2, at: 900}}, found: {'w1-mc-look': [2, 0]}, paid: ['w1-mb-paths']});
const ab = PZ.merge(a, b), ba = PZ.merge(b, a), M = PZ.parse(ab);
ok(PZ.merge(a, a) === a && PZ.merge(ab, b) === ab && PZ.merge(ab, a) === ab, 'merge is idempotent: mine again, or theirs again, changes nothing (the same string back)');
ok(JSON.stringify(PZ.parse(ab)) === JSON.stringify(PZ.parse(ba)), 'merge gives the same save in either order');
ok(M.s['w1-mb-paths'].stars === 3 && M.s['w1-mb-paths'].at === 500 && M.s['w1-mf-look'].stars === 2 && M.found['w1-mc-look'].join() === '0,2' && M.paid.join() === 'w1-mb-paths', 'merge never lowers: best stars, the earlier first solve, finds and paid joined');
ok(PZ.merge(a, '{') === a && PZ.merge(a, null) === a && PZ.merge(a, '[1,2]') === a && PZ.merge(a, '"x"') === a && PZ.merge('{', b) === b && PZ.merge(null, b) === b, 'theirs unreadable: mine as stored; mine missing or unreadable: theirs as sent');
const hostile = ['{"__proto__":{"polluted":1},"s":{"__proto__":{"stars":3},"constructor":{"stars":3},"hasOwnProperty":{"stars":3},"w1-mf-look":{"stars":"9","at":-5},"w1-zz-nope":{"stars":3}}}',
  '{"s":[1,2],"found":{"w1-mf-look":[0,0,1,99,-1,"2",1.5,null],"__proto__":[1]},"paid":["w1-mb-paths",{"x":1},"__proto__","constructor",5,"w1-mb-paths"]}',
  '{"v":"x","s":{"w1-mq-who":null,"w1-mu-who":{"stars":-3},"w1-mk-who":{"stars":1e309}}}', JSON.stringify({s: Object.fromEntries(Array.from({length: 500}, (_, i)=> ['w1-x' + i + '-look', {stars: 3}]))})];
let polluted = false, shapeOk = true;
hostile.forEach(h=>{ const m = PZ.parse(PZ.merge(a, h)), m2 = PZ.parse(PZ.merge(h, a)); if(({}).polluted !== undefined || ({}).stars !== undefined || Object.prototype.hasOwnProperty.call(Object.prototype, 'polluted')) polluted = true;
  [m, m2].forEach(x=>{ if(Object.keys(x.s).some(k=> !/^w1-[a-z0-9]{1,8}-(look|who|paths|next|drill)$/.test(k)) || Object.values(x.s).some(e=> !(e.stars >= 1 && e.stars <= 3)) || (x.found['w1-mf-look'] && x.found['w1-mf-look'].join() !== '0,1') || x.paid.some(id=> typeof id !== 'string' || !id.startsWith('w1-'))) shapeOk = false; }); });
ok(!polluted && shapeOk, 'hostile saves (__proto__, constructor, junk numbers, wrong shapes, unknown and stray ids) pollute nothing and leave a clean shape');
ok(PZ.mergeKeys[PZ.KEY] === PZ.merge && PZ.KEY === 'bramblewood_puzzles_v1', 'one synced key with its merge (' + PZ.KEY + ')');
// the Codex rows: no spoilers
const allAfter = P.map(p=> p.mapId + ':' + p.after), answers = who.map(p=> p.content.answer), rewardIds = P.filter(p=> p.reward).map(p=> p.reward);
const leak = (rows, allow)=>{ const s = JSON.stringify(rows); return answers.concat(rewardIds).filter(id=> !(allow || []).includes(id) && s.includes('"' + id + '"')).concat(/"(content|glints|names|answer|solution|board|deck)"/.test(s) ? ['content'] : []); };
const c0 = PZ.codex(PZ.newSave(), []), c1 = PZ.codex(PZ.newSave(), allAfter);
ok(c0.length === 43 && c0.every(r=> r.state === 'locked' && r.title === null && r.reward === null) && !leak(c0).length, 'the Codex before any clear: 43 locked rows, no titles, no cards, no content');
ok(c1.every(r=> r.state === 'open' && r.title) && !leak(c1).length && c1.filter(r=> r.kind === 'look').every(r=> r.left && r.left.found === 0 && r.left.of >= 3), 'open rows show the title and what is left (finds of n), never the answer, the glints or the card');
const sC = PZ.newSave(); PZ.record(sC, 'w1-mq-who', {answer: 'abbey-goose', clues: 1}, 7); PZ.find(sC, 'w1-mc-look', 1); const c2 = PZ.codex(sC, allAfter), rq = c2.find(r=> r.id === 'w1-mq-who');
ok(rq.state === 'solved' && rq.stars === 3 && rq.reward === 'abbey-goose' && !leak(c2, ['abbey-goose']).length && c2.find(r=> r.id === 'w1-mc-look').left.found === 1, 'a solved row shows its stars and the card it paid; nothing else gives a card away');
// open from the road's progress
const q = PZ.byId('w1-mq-who');
ok(!PZ.isOpen(q, []) && PZ.isOpen(q, ['mq:' + q.after]) && PZ.isOpen(q, new Set(['mq:' + q.after])) && PZ.isOpen(q, (m, k)=> m === 'mq' && k === q.after) && !PZ.isOpen(q, ['mq:1-A-1']), 'a puzzle opens on its after-fight\'s first clear (progress as a list, a Set or a function)');
ok(PZ.openIds([]).length === 0 && PZ.openIds(allAfter).length === 43, 'nothing open before the road, all 43 after every after-fight');
// stars
const L1 = PZ.byId('w1-m8-look'), finds = L1.content.glints.map((g, i)=> g.decoy ? -1 : i).filter(i=> i >= 0);
const st = [PZ.score(L1, {found: finds}).stars, PZ.score(L1, {found: finds, decoys: 1}).stars, PZ.score(L1, {found: finds.slice(1)}).solved,
  PZ.score(q, {answer: 'abbey-goose', clues: 1}).stars, PZ.score(q, {answer: 'abbey-goose', clues: 2}).stars, PZ.score(q, {answer: 'abbey-goose', clues: 3, wrong: 2}).stars, PZ.score(q, {answer: 'bloodworm', clues: 1}).solved,
  PZ.score(pa, {rots: sol, taps: pa.content.par}).stars, PZ.score(pa, {rots: sol, taps: 2 * pa.content.par}).stars, PZ.score(pa, {rots: sol, taps: 99}).stars, PZ.score(pa, {rots: PZ.paths.startRots(pa.content), taps: 1}).solved,
  PZ.score('w1-mt-next', {picks: ['B:1', 'B:0'], answer: ['B:0', 'B:1'], tries: 1}).stars, PZ.score('w1-mt-next', {picks: ['B:0'], answer: ['B:0', 'B:1'], tries: 1}).solved, PZ.score('w1-mt-next', {picks: [], answer: [], tries: 1}).solved,
  PZ.score('w1-mw-drill', {won: true, round: 8, alive: ['mudpuppy']}).stars, PZ.score('w1-mw-drill', {won: true, round: 12, alive: []}).stars, PZ.score('w1-mw-drill', {won: false, round: 5, alive: ['mudpuppy']}).stars];
ok(JSON.stringify(st) === JSON.stringify([3, 2, false, 3, 2, 1, false, 3, 2, 1, false, 3, false, false, 3, 1, 0]), 'stars: Look closer every find (a decoy -1), Who goes there? by clues and wrong names, Paths by taps against par, Next round the engine\'s set by tries, Drill win / by round / keep alive (' + st.join(',') + ')');
const cn = PZ.counts(sC); ok(cn.solved === 1 && cn.kinds.who.three === 1 && cn.finds === 1 && cn.total === 43, 'counts for the junior achievements: solved, three-star by kind, finds');

// ---- 5. texts and the build
const LANGS = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'], packs = Object.fromEntries(LANGS.map(l=> [l, J('lang/' + l + '.json')]));
const keys = new Set(P.flatMap(p=> [p.title, p.line, p.tip].concat(p.kind === 'look' ? p.content.glints.filter(g=> g.label).map(g=> g.label) : [])).concat(KINDS.flatMap(k=> [DATA.kinds[k].name, DATA.kinds[k].how])));
const noText = [...keys].filter(k=> !TEXT[k]), noPack = [...keys].filter(k=> TEXT[k] && LANGS.some(l=> !packs[l][TEXT[k]])).map(k=> k);
ok(keys.size === 163 && !noText.length && !noPack.length, `${keys.size} puzzle texts (titles, lines, tips, kinds, find labels) in the TEXT table and all 12 packs` + (noText.length || noPack.length ? ': ' + noText.concat(noPack).slice(0, 8).join(', ') : ''));
const asm = fs.readFileSync(path.join(ROOT, 'assemble_arena.py'), 'utf8');
ok(/var __PUZZLES__ = " \+ _page_json\("canonical\/puzzles\.json"/.test(asm) && asm.includes('"bramblewood-puzzle.js"'), 'the build loads canonical/puzzles.json as __PUZZLES__ and bramblewood-puzzle.js (assemble_arena.py)');
console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
