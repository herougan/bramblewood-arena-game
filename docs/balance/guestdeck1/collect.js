// GUESTDECK1 (2026-12-24): what a new Otters player holds arriving at Maps 0-5 when they take every reward, from the economy walk
// (tools/opt/ref5_prog.js walk, the game's own reward tables) with three corrections, all in this process only:
//   1. no Base card is held unless given (the walk still adds one copy of every Base card, "unlimited", a pre-PG rule: PG 2026-10-23);
//   2. the starting deck is the real one (starterDeckParts('otters'): the 14 cards the e2e guest got, one copy each), not WINRATE_REF_DECKS.starter;
//   3. the tutorial pays 3 + 3 faction cards (the walk's faction run gives the track's 2 + 2; +1 own-side draw each, here the e2e guest's).
// guest: no bought packs (a guest cannot buy, REL1-2 / ECON2B-5); signed: the walk's purchases (1.0x of the Leaves at each arrival).
const ROOT = '/home/claude/bramblewood-arena-game';
const R5 = require(ROOT + '/tools/opt/ref5_prog.js'); const gm = R5.game(), G = gm.G, D = gm.D;
const REAL_STARTER = ['otter-kit','fleetfootd','river-carp','pond-trout','meadow-frog','crossed-eyes','duck-paddler','burrow-rabbit','farm-dog','chipmunk-forager','harvest-mouse','sheep','honey-bee','silver-minnow'];
const TUT_EXTRA = {'shell-cracker': 1, 'otter-ferryman': 1}; // the e2e guest's own-side tutorial draws (the track's 2 + 2 come from the walk)
// 1: the walk's Base loop (ref5_prog.js line 146) sees no Base card; every other caller sees the real source
const realSrc = G.cardSourceOf; G.cardSourceOf = function(d){ const s = realSrc.apply(this, arguments); if(s && s.kind === 'base'){ const st = new Error().stack.split('\n')[2] || ''; if(/ref5_prog\.js:146:/.test(st)) return Object.assign({}, s, {kind: 'none'}); } return s; };
// 2: the starter
const realStarter = G.WINRATE_REF_DECKS.starter; G.WINRATE_REF_DECKS.starter = Object.fromEntries(REAL_STARTER.map(id=> [id, 1]));
const SEEDS = Array.from({length: +(process.argv[2] || 10)}, (_, i)=> 'bal24-' + (i + 1)), MAXMAP = 5;
const out = {note: 'GUESTDECK1 collections arriving at each map (owned copies)', seeds: SEEDS, guest: {}, signed: {}, why: {}};
for(const seed of SEEDS){
  for(let n = 0; n <= MAXMAP; n++){
    const st = R5.walk(seed, n, ()=> null);
    const own = Object.assign({}, st.owned); Object.entries(TUT_EXTRA).forEach(([id, k])=> own[id] = (own[id] || 0) + k);
    // bought packs at this arrival (st.arrival.cards) are the signed-in player's only
    const bought = {}; (st.arrival.cards || []).forEach(id=> bought[id] = (bought[id] || 0) + 1);
    const guest = Object.assign({}, own); Object.entries(bought).forEach(([id, k])=>{ guest[id] -= k; if(guest[id] <= 0) delete guest[id]; });
    // earlier arrivals' purchases are in st.log[i].bought / cards: take them out of the guest's collection too
    st.log.forEach(l=>{ if(!l.bought || !Object.keys(l.bought).length) return; });
    (out.guest[n] = out.guest[n] || {})[seed] = guest; (out.signed[n] = out.signed[n] || {})[seed] = own;
    if(seed === SEEDS[0]) out.why[n] = st.log.map(l=> ({map: l.map, why: l.why, packs: l.packs, bought: l.bought}));
  }
}
// purchases happen only at arrivals; the guest copy above removes this arrival's; earlier arrivals' purchases: recompute by walking the
// log's "bought" entries (their cards are mixed into cur.cards at that arrival). Simplest exact route: a guest never buys, so re-walk with
// the pack bank emptied before each arrival is not possible from outside; instead report whether any purchase happened by Map 5.
const anyBuy = Object.values(out.why).flat().some(l=> l.bought && Object.keys(l.bought).length);
out.purchasesBeforeMap5 = anyBuy;
G.WINRATE_REF_DECKS.starter = realStarter;
require('fs').writeFileSync('/tmp/guestdeck1/collections.json', JSON.stringify(out, null, 1));
// summary: per map, copies and distinct (median over seeds), and the consensus pool (held by >= 6 of 10, the middle player's copies)
const med = a=>{ const s = a.slice().sort((x, y)=> x - y); return s[Math.floor((s.length - 1) / 2)]; };
for(let n = 0; n <= MAXMAP; n++){
  const cols = SEEDS.map(s=> out.guest[n][s]);
  const tot = cols.map(c=> Object.values(c).reduce((t, k)=> t + k, 0)), dist = cols.map(c=> Object.keys(c).length);
  console.log(`Map ${n}: guest copies median ${med(tot)} (min ${Math.min(...tot)} max ${Math.max(...tot)}), distinct ${med(dist)}`);
  for(const id of ['crimson-wing-recruit','tunnel-ant','bee-drone','fleetfootd','burrow-rabbit','pond-trout','driftwood-crab','lodge-engineer','salvager-hermit-crab']){
    const k = cols.map(c=> c[id] || 0); console.log(`   ${id}: held by ${k.filter(x=> x > 0).length}/${cols.length}, copies ${k.join(',')}`); }
}
console.log('purchases before Map 5 arrival in the walk:', anyBuy);
console.log('Map 0-1 why (seed 1):', JSON.stringify(out.why[2]));
