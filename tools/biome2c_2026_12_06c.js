// 2026-12-06 (BIOME2-C, copy of biome2b_2026_12_05c.js): the fights named in argv ('map key' pairs, from the lists the card moves left off-pool) are rebuilt; BIOME2-B's note was: repair the decks the first swap pass left outside the fight's pool / K14 / usage line: rebuild only the
// illegal fights of the six maps that lost a card, by the SKIR1 deck rules (lib_fight), nearest cost and stat score, least-used cards first.
'use strict';
const fs = require('fs'), L = require('./skir1/lib_fight_2026_11_11.js'), G = L.G, D = L.D;
const STAMP = '2026-12-06 (BIOME2-C)', SET = new Set(fs.readFileSync(process.argv[2], 'utf8').trim().split('\n'));
let app = fs.readFileSync('arena_app.js', 'utf8');
const score = id => G.skirmishCardScore(D[id]);
for (const mid of [...new Set([...SET].map(s => s.split(' ')[0]))]) {
  const m = G.CONQUEST_MAPS.find(x => x.id === mid), fights = L.fightsOf(m);
  const use = {}; fights.forEach(n => Object.keys(n.deck).forEach(id => { use[id] = (use[id] || 0) + 1; }));
  const cap = L.ucapOf(m);
  for (const n of fights) {
    if (!SET.has(mid + ' ' + n.key)) continue; const f = L.fight(m, n); if (f.legal(n.deck)) continue; const S0 = f.S;
    const old = n.deck, deck = {}, removed = [];
    for (const [id, k] of Object.entries(old)) {
      if (!f.pool.includes(id)) { removed.push(id, ...Array(k - 1).fill(id)); use[id]--; continue; }
      const lim = f.U && !f.U.has(id) && !f.L0.includes(id) ? Math.min(k, f.carriedMax, f.cap(id)) : Math.min(k, f.cap(id));
      deck[id] = lim; for (let i = lim; i < k; i++) removed.push(id);
    }
    const banned = new Set(); let guard = 0; if (process.env.DBG) console.log(n.key, "start", JSON.stringify(deck), removed.join());
    while (L.size(deck) < S0 && guard++ < 200) {
      const ref = removed[0] || Object.keys(old)[0];
      const c = f.pool.filter(x => !banned.has(x) && (deck[x] || 0) < f.cap(x) && (deck[x] || Object.keys(deck).length < f.dMax) && !(f.U && !f.U.has(x) && !f.L0.includes(x) && ((deck[x] || 0) >= f.carriedMax || nonU(deck, f) >= 6)))
        .sort((a, b) => ((use[a] || 0) >= cap) - ((use[b] || 0) >= cap) || Math.abs((+D[a].cost || 0) - (+D[ref].cost || 0)) - Math.abs((+D[b].cost || 0) - (+D[ref].cost || 0)) || Math.abs(score(a) - score(ref)) - Math.abs(score(b) - score(ref)) || (a < b ? -1 : 1));
      if (!c.length) { // types full: drop the lowest-scored carried (non-unique) type that is not kept, then refill
        const drop = Object.keys(deck).filter(x => f.U && !f.U.has(x) && !f.L0.includes(x) && !f.keep.has(x)).sort((a, b) => score(a) - score(b))[0];
        if (!drop) { if (process.env.DBG) console.log("  no drop", JSON.stringify(deck)); break; } for (let i = 0; i < deck[drop]; i++) removed.push(drop); delete deck[drop]; banned.add(drop); use[drop]--; continue; }
      const x = c[0]; if (process.env.DBG) console.log("  add", x, L.size(deck), S0); if (!deck[x]) use[x] = (use[x] || 0) + 1; deck[x] = (deck[x] || 0) + 1; removed.shift();
    }
    function nonU(d, f) { let t = 0; Object.entries(d).forEach(([id, k]) => { if (!f.U.has(id) && !f.L0.includes(id)) t += k; }); return t; }
    const sorted = Object.fromEntries(Object.keys(deck).sort().map(x => [x, deck[x]]));
    const re = new RegExp(`( *\\{ key:"${n.key.replace(/-/g, '\\-')}"[^\\n]*?)deck:\\{[^}]*\\}( /\\*[^\\n]*?\\*/)?`);
    const was = JSON.stringify(old);
    if (!re.test(app)) throw new Error('no line ' + mid + ':' + n.key);
    const mm = re.exec(app); const s = app.indexOf(mm[0]); // the first match may be on another map: find within this map's block
    const bs = app.indexOf(`  { id:"${mid}"`), be = app.indexOf('\n  { id:"', bs + 5); const blk = app.slice(bs, be < 0 ? app.length : be);
    const r2 = re.exec(blk); if (!r2) throw new Error('no node in block ' + mid + ':' + n.key);
    const nb = blk.replace(r2[0], () => r2[1] + 'deck:' + JSON.stringify(sorted) + ` /* ${STAMP}: repaired to the fight's pool / K14 / usage line (was ${was.replace(/"/g, '')}) */`);
    app = app.slice(0, bs) + nb + app.slice(be < 0 ? app.length : be);
    console.log(mid, n.key, f.legal(sorted) ? 'ok' : 'STILL: ' + f.problems(sorted).join('; '));
  }
}
fs.writeFileSync('arena_app.js', app);
