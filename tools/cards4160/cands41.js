// CARDS4160 (from BALROAD16's lift/cands.js): the cards first met on Maps 41-49 (cardObtainMap, the budget's map term) that the Maps 41-49
// curve fights lean on (deck or leader of a fight 20+ over target on the before rows), and whether each may be lifted: a creature, not the
// owner's, not already a road lift, in no Maps 0-40 content (lists incl. side maps, fight nodes, packs 1-3 extras, references 0-40, tutorial /
// starter configs, PRO 0-40) and in no series reference deck (a lift there lifts the reference player too).
//   node cands41.js <root> <before rows.jsonl> [minGap=20]  -> cands41.json + a table
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = process.argv[2], F = process.argv[3], MIN = +(process.argv[4] || 20);
const L = require(ROOT + '/tools/budget3/lib_2026_12_03.js'), ctx = L.load(), G = ctx.G, B = require(ROOT + '/tools/lib_bramble.js');
const cards = L.J('canonical/cards.json'), by = Object.fromEntries(cards.map(c=> [c.id, c]));
const MP = L.J('canonical/map-pools.json').maps;
const rows = fs.readFileSync(F, 'utf8').trim().split('\n').map(JSON.parse).filter(r=> r.curve && r.mapNo >= 41 && r.mapNo <= 49 && r.target != null);
const R = Object.fromEntries(rows.map(r=> [r.map + ':' + r.key, r]));
const mno = m=> Math.max(G.mapNumberOf(m.id) || 0, G.mapUnlockNumberOf(m.id) || 0);
const omap = id=> { const d = B.CARD_DEFS_BASELINE[id]; return d ? G.cardObtainMap(d) : null; };
// the cards each fight leans on: deck and leaders
const use = {};
for(const m of G.CONQUEST_MAPS){ const n = G.mapNumberOf(m.id); if(!(n >= 41 && n <= 49)) continue;
  for(const f of (G.roadCurveFights(m) || [])){ const r = R[m.id + ':' + f.key]; if(!r) continue; const gap = Math.round((r.win - r.target) * 10) / 10, l = G.skirmishLeadersOf(f, m.id) || [];
    const ids = new Set(Object.keys(f.deck || {}).concat(l));
    ids.forEach(id=> (use[id] = use[id] || []).push({code: r.code, k: (f.deck || {})[id] || 0, lead: l.includes(id), gap, role: r.role})); } }
const ids = Object.keys(use).filter(id=> { const m = omap(id); return m >= 41 && m <= 49; });
const found = o=>{ const s = JSON.stringify(o) || ''; return ids.filter(id=> s.includes('"' + id + '"')); };
const leak = {}; const add = (w, l)=> l.forEach(id=> (leak[id] = leak[id] || []).push(w));
for(const m of G.CONQUEST_MAPS){ const n = mno(m); if(n > 40) continue; m.nodes.forEach(nd=> add(`map ${n} ${nd.key}`, found(nd))); add(`list ${n} ${m.id}`, found(MP[m.id] || {})); }
const PX = L.J('canonical/pack-extras.json'); ['1', '2', '3'].forEach(k=> add('pack-extras ' + k, found(PX[k] || [])));
add('ref starter', found(G.WINRATE_REF_DECKS.starter)); for(let k = 1; k <= 40; k++) add('ref ' + k, found(G.WINRATE_REF_DECKS.road[k] || {}));
add('series ref 21-40', found(L.J('docs/balance/ref4160/series-ref-21-40.json')));
{ const src = fs.readFileSync(ROOT + '/arena_app.js', 'utf8'); for(const k of ['TUTORIAL_REWARD_IDS', 'STARTER_CFG_DEFAULT', 'TUTORIAL_CFG_DEFAULT']){ const a = src.indexOf('const ' + k + ' ='); if(a < 0) continue; const b = src.indexOf('\n};', a); const e = src.indexOf('\n', a); const txt = src.slice(a, k === 'TUTORIAL_REWARD_IDS' ? e : b + 3); ids.filter(id=> txt.includes("'" + id + "'") || txt.includes('"' + id + '"')).forEach(id=> add(k, [id])); } }
L.J('canonical/raids.json').forEach(r=> add('(raid) ' + r.id, found(r)));
L.J('canonical/raid-bosses.json').forEach(r=> add('(raid-boss) ' + r.id, found(r)));
const PRO = L.J('canonical/pro-skirmishes.json'); for(const [mid, e] of Object.entries(PRO.maps)){ const m = G.CONQUEST_MAPS.find(x=> x.id === mid); const n = m ? mno(m) : (e.map || 0); if(n <= 40){ const live = Object.assign({}, e); delete live.history; delete live.replaced; add('pro ' + mid, found(live)); } } // CARDS4160: live PRO decks only (history / replaced are records)
const out = [];
for(const id of ids){ const c = by[id]; if(!c) continue; const r = L.reading(ctx, c), u = use[id];
  const easy = u.filter(x=> x.gap >= MIN), low = u.filter(x=> x.gap < -8 + 0); // fights already near or under their band's floor
  out.push({id, name: c.name, rarity: c.rarity, a: c.attack, h: c.health, map: omap(id), owner: L.owned(ctx, c), road: L.roadLift(ctx, c), creature: L.creature(c), status: r.status, u: r.rows.map(x=> x.u1),
    leak: leak[id] || [], fights: u, easy: easy.length, lead: u.filter(x=> x.lead).map(x=> x.code)}); }
const hard = x=> x.leak.filter(w=> !w.startsWith('(raid'));
out.forEach(x=>{ x.ok = !!(x.creature && !x.owner && !x.road && !hard(x).length && x.easy); });
fs.writeFileSync((process.env.LIFT_DIR || '.') + '/cands41.json', JSON.stringify(out, null, 0));
out.sort((a, b)=> a.map - b.map || (a.id < b.id ? -1 : 1));
for(const x of out){
  console.log((x.ok ? 'LIFT ' : 'skip ') + String(x.map).padEnd(3) + x.id.padEnd(26), x.rarity.padEnd(9), (x.a + '/' + x.h).padEnd(6), 'u', x.u.join('/'), x.owner ? 'OWNER' : '', x.road ? 'ROADLIFT' : '', x.creature ? '' : 'NOTCREATURE', hard(x).slice(0, 2).join('; '),
    '|', x.fights.map(f=> f.code + (f.lead ? '*' : '') + 'x' + f.k + '(' + (f.gap > 0 ? '+' : '') + f.gap + ')').join(' ')); }
console.log(out.filter(x=> x.ok).length, 'liftable of', out.length);
