// GUESTDECK1: the best deck a real new player's collection makes for main Map N, and its win rates against Map N's fights, beside the
// Map reference and (Maps 1-3) the e2e guest's own deck, all with the road pilot (simulateReferenceFight: Smart CPU for you, the map's
// CPU level for the bramble, the Map reference's level, no leader, seeds seed0 + 37g).
//   node search.js <map> [iters=24] [searchGames=8] [measureGames=40]
const ROOT = '/home/claude/bramblewood-arena-game', fs = require('fs');
const B = require(ROOT + '/tools/lib_bramble.js'), G = B.G, E = require(ROOT + '/bramblewood-engine.js');
const R5 = require(ROOT + '/tools/opt/ref5_prog.js');
const N = +process.argv[2], ITERS = +(process.argv[3] || 24), SG = +(process.argv[4] || 8), MG = +(process.argv[5] || 40);
const defs = G.getCardDefs ? (G.resetOverlay && G.resetOverlay(), G.getCardDefs()) : B.CARD_DEFS_BASELINE;
const base = B.CARD_DEFS_BASELINE;
const mains = R5.mainMaps(G), m = mains[N];
const fights = m.nodes.filter(n=> n.deck && n.kind !== 'tutorial').map(n=>{ G.NODE_MAP_HINT.set(n, m.id); return n; });
// the collection: Map 0 = the tutorial's 20 (the e2e guest's); else the consensus of the 10 walks (held by >= 6, the middle player's copies)
const C = JSON.parse(fs.readFileSync('/tmp/guestdeck1/collections.json', 'utf8'));
let coll;
if(N === 0) coll = {'otter-kit':1,'fleetfootd':1,'river-carp':1,'pond-trout':1,'meadow-frog':1,'crossed-eyes':1,'duck-paddler':1,'burrow-rabbit':1,'farm-dog':1,'chipmunk-forager':1,'harvest-mouse':1,'sheep':1,'honey-bee':1,'silver-minnow':1,'rivergate-recruit':2,'shell-cracker':3,'otter-ferryman':1};
else { const cols = Object.values(C.guest[N]), K = cols.length, ids = new Set(cols.flatMap(c=> Object.keys(c))); coll = {};
  ids.forEach(id=>{ const k = cols.map(c=> c[id] || 0); if(k.filter(x=> x > 0).length * 2 > K){ k.sort((a, b)=> a - b); coll[id] = k[K / 2 - 1]; } }); }
const playable = id=>{ const c = defs[id] || base[id]; return c && !c.token && !c.test && !c.hallOfFame && !c.hero && c.cardType !== 'materia' && c.cardType !== 'equipment' && id !== 'wandering-traveller' && !(c.effects || {}).leader && !(c.archetypes || []).includes('Leader') && (c.attack != null || c.health != null); };
const cap = id=> Math.min(coll[id], G.maxCopiesForRarity((base[id] || {}).rarity));
const BAL = {}; try{ (JSON.parse(fs.readFileSync(ROOT + '/docs/balance/card-balance.json', 'utf8')).rows || []).forEach(r=> BAL[r.id] = r.winRate); }catch(e){}
const strength = id=> BAL[id] != null ? BAL[id] : 40;
const ids = Object.keys(coll).filter(playable).sort((a, b)=> strength(b) - strength(a) || (a < b ? -1 : 1));
const size = d=> Object.values(d).reduce((t, k)=> t + k, 0);
const fill = start=>{ const d = Object.assign({}, start || {}); for(const id of ids){ const room = 20 - size(d); if(room <= 0) break; const k = Math.min(cap(id) - (d[id] || 0), room); if(k > 0) d[id] = (d[id] || 0) + k; } return d; };
const sim = (node, deck, games, seed0)=> G.simulateReferenceFight(m.id, node, games, deck ? {seed0, deck} : {seed0});
const score = d=> fights.reduce((t, f)=> t + sim(f, d, SG, 4100).wins, 0);
const t0 = Date.now();
// starting decks (v2): the card-pass ranking fill, a stat-score fill, the e2e guest's deck and Map 1's best deck, each trimmed to the collection
const GUEST0 = {"otter-kit":1,"fleetfootd":1,"river-carp":1,"pond-trout":1,"meadow-frog":1,"crossed-eyes":1,"burrow-rabbit":1,"farm-dog":1,"chipmunk-forager":1,"harvest-mouse":1,"sheep":1,"silver-minnow":1,"rivergate-recruit":2,"shell-cracker":4,"otter-ferryman":1,"ferry-toll-frog":1};
const legalOf = d=>{ const o = {}; Object.entries(d || {}).forEach(([id, k])=>{ if(coll[id] && playable(id)){ const n = Math.min(k, cap(id)); if(n > 0) o[id] = n; } }); return size(o) < 20 ? fill(o) : o; };
const byStat = ids.slice().sort((a, b)=> (G.skirmishCardScore(base[b] || {}) - G.skirmishCardScore(base[a] || {})) || (a < b ? -1 : 1));
const statFill = ()=>{ const d = {}; for(const id of byStat){ const room = 20 - size(d); if(room <= 0) break; d[id] = Math.min(cap(id), room); } return d; };
let m1best = null; try{ m1best = JSON.parse(fs.readFileSync('/tmp/guestdeck1/map1.json', 'utf8')).deck; }catch(e){}
const starts = [['card-pass fill', fill()], ['stat fill', statFill()], ['guest deck', legalOf(GUEST0)]].concat(N > 1 && m1best ? [['map1 best', legalOf(m1best)]] : []).filter(([, d])=> size(d) === 20);
let deck = null, best = -1; const startScores = [];
for(const [name, d] of starts){ const s = score(d); startScores.push({name, score: s}); if(s > best){ best = s; deck = d; } }
const trail = [{it: 0, score: best, starts: startScores}];
const rnd = E.mulberry32(9000 + N);
for(let it = 1; it <= ITERS; it++){
  const cur = Object.keys(deck), out = cur[Math.floor(rnd() * cur.length)], pool = ids.filter(id=> (deck[id] || 0) < cap(id) && id !== out);
  if(!pool.length) break; const inn = pool[Math.floor(rnd() * Math.min(pool.length, 30))];
  const tr = Object.assign({}, deck), whole = rnd() < 0.5; const k = whole ? tr[out] : 1; tr[out] -= k; if(!tr[out]) delete tr[out];
  tr[inn] = (tr[inn] || 0) + Math.min(k, cap(inn) - (tr[inn] || 0)); const t = size(tr) < 20 ? fill(tr) : tr; if(size(t) !== 20) continue;
  const s = score(t); if(s > best){ best = s; deck = t; trail.push({it, score: s, out, inn}); }
}
const searchS = (Date.now() - t0) / 1000;
// measure: the best deck, the Map reference, the e2e guest's own deck (Maps 1-3: the deck it fought with)
const GUEST = {"otter-kit":1,"fleetfootd":1,"river-carp":1,"pond-trout":1,"meadow-frog":1,"crossed-eyes":1,"burrow-rabbit":1,"farm-dog":1,"chipmunk-forager":1,"harvest-mouse":1,"sheep":1,"silver-minnow":1,"rivergate-recruit":2,"shell-cracker":4,"otter-ferryman":1,"ferry-toll-frog":1};
const rows = fights.map(f=>{ const b = sim(f, deck, MG, 9100), r = sim(f, null, MG, 9100), g = N >= 1 && N <= 3 ? sim(f, GUEST, MG, 9100) : null;
  let tgt = null; try{ tgt = G.skirmishTargetBand ? G.skirmishTargetBand(m.id, f) : null; }catch(e){}
  return {key: f.key, name: f.name, kind: f.kind, best: Math.round(b.win * 1000) / 10, ref: Math.round(r.win * 1000) / 10, refStage: r.stage + ' ' + r.deckMap, guest: g && Math.round(g.win * 1000) / 10, target: tgt}; });
const res = {map: N, mapId: m.id, name: m.name, collection: coll, copies: size(coll), distinct: Object.keys(coll).length, deck, searchScore: best, searchGames: SG, iters: ITERS, trail, measureGames: MG, seed0: 9100, rows, searchS, totalS: (Date.now() - t0) / 1000, refDeck: G.referenceDeckFor(m.id, fights[0]).deck};
fs.writeFileSync(`/tmp/guestdeck1/map${N}.json`, JSON.stringify(res, null, 1));
console.log(`Map ${N} ${m.name}: collection ${res.copies} copies / ${res.distinct} cards; deck`, Object.entries(deck).map(([id, k])=> k + 'x ' + id).join(', '));
rows.forEach(r=> console.log(`  ${r.key} ${r.name} (${r.kind}): best ${r.best}%  ref ${r.ref}%  ${r.guest != null ? 'guest ' + r.guest + '%' : ''}  target ${r.target ? JSON.stringify(r.target) : '?'}`));
console.log(`  search ${searchS.toFixed(0)}s, total ${res.totalS.toFixed(0)}s`);
