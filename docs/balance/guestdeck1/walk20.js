// GUESTDECK1: which of the Map reference decks' cards (Maps 1-21) a real player holds arriving there (10 walks, Base not unlimited, real starter)
const ROOT = '/home/claude/bramblewood-arena-game';
const R5 = require(ROOT + '/tools/opt/ref5_prog.js'); const gm = R5.game(), G = gm.G;
const realSrc = G.cardSourceOf; G.cardSourceOf = function(d){ const s = realSrc.apply(this, arguments); if(s && s.kind === 'base'){ const st = new Error().stack.split('\n')[2] || ''; if(/ref5_prog\.js:146:/.test(st)) return Object.assign({}, s, {kind: 'none'}); } return s; };
const REAL = ['otter-kit','fleetfootd','river-carp','pond-trout','meadow-frog','crossed-eyes','duck-paddler','burrow-rabbit','farm-dog','chipmunk-forager','harvest-mouse','sheep','honey-bee','silver-minnow'];
const refRoad = JSON.parse(JSON.stringify(G.WINRATE_REF_DECKS.road)); G.WINRATE_REF_DECKS.starter = Object.fromEntries(REAL.map(id=> [id, 1]));
const K = 10, maps = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 20];
const per = {}; for(let k = 1; k <= K; k++){ R5.walk('bal24-' + k, 20, ()=> null, {arrive: (i, st)=>{ if(!maps.includes(i)) return; (per[i] = per[i] || []).push(Object.assign({}, st.owned)); }}); }
for(const i of maps){ const ref = refRoad[i] || refRoad[Object.keys(refRoad).map(Number).filter(x=> x <= i).pop()]; const cols = per[i];
  let heldMed = 0; const parts = Object.entries(ref).map(([id, n])=>{ const k = cols.map(c=> Math.min(n, c[id] || 0)).sort((a, b)=> a - b); heldMed += k[K / 2 - 1]; return `${id} ${n}->${k[K / 2 - 1]}`; });
  console.log(`Map ${i}: ref copies a middle player holds ${heldMed}/20 | ${parts.join(', ')}`); }
