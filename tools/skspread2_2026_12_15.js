#!/usr/bin/env node
// Package SKSPREAD2 (2026-12-15, decision SKSPREAD2-1 a; owner 12-14 23:12: "Skirmishes - as much as possible, new skills appear in different maps,
// otherwise the player is plagued with >1 tutorial msges in the first skirmish of the map. DEFINITELY show 1 in the first map. Then maybe spread them out
// in the map."). Per map of 0-40 (tools/skspread1_2026_12_06.js analyse): its counted premieres, the map's fights in road order (step, index).
// Target: the first fight debuts exactly 1; no later fight more than 1 (2 when the map has more premieres than later fights; never over 2).
// The plan searches the debut order of the premieres over the fights (first skill, then the rest in their present order, each fight's debuts in
// order), repairs each fight's deck (a card whose premieres are not all seen by then leaves, a debut with no carrier gets one; replacements by
// stat distance from the pool, inside tests/skir1's deck rules) and keeps the plan with the fewest changed copies.
//   node tools/skspread2_2026_12_15.js [--map N] [--write]     (--write: the lines of arena_app.js, dated, with "deck (was ...)")
'use strict';
require('./lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const S = require('./skspread1_2026_12_06.js'), L = require('./skir1/lib_fight_2026_11_11.js'), G = L.G, D = L.D;
const ROOT = path.join(__dirname, '..'), APP = path.join(ROOT, 'arena_app.js');
const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; }, WRITE = process.argv.includes('--write'), ONLY = arg('--map');
const score = id => G.skirmishCardScore(D[id]) , dist = (a, b) => Math.abs(G.skirmishCardScore(a) - G.skirmishCardScore(b)) * 2 + 2 * Math.abs((a.cost || 0) - (b.cost || 0)) + Math.abs((a.wait || 0) - (b.wait || 0)) * 0.5 + (a.rarity === b.rarity ? 0 : 1); // the game's card score (attack, health, skills over cost and wait): a swap should keep a deck's strength
const S3EXTRA = id => { try { return ((JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/balance/skir3/slack-2026-11-12.json'), 'utf8')).maps || {})[id] || {}).extra || 0; } catch (e) { return 0; } }; // the test's usage line also adds SKIR3's extra
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')), UT = {}, AT = {};
J('canonical/unit-themes.json').units.forEach(u => { UT[u.id] = u; }); J('canonical/animal-tags.json').cards.forEach(t => { AT[t.id] = t; });
const family = id => (UT[id] || {}).animalGroup || (AT[id] || {}).group || (D[id] || {}).animal || id; // tests/skir1's two-card family rule
const WHY = {}, DBG = { n: 0, m: 0 };
const srt = d => JSON.stringify(Object.fromEntries(Object.keys(d).sort().map(k => [k, d[k]])));

// 2026-12-15 (road check): Map 9's Cave Flitter (Sap + Sonar, one card) stays in 8-3, where the two skills debut together: the fight's win rate 89.9 -> 99.2 without it,
// and no legal swap brings it back (the cap-1 plan separates them with the Echo Screecher)
const FORCE = { m4: { illuminate: 0, sap: 2, sonar: 2 } };
function planMap(o, kit, mapObj, cap, slack, firstN) {
  const P = o.premieres, shownSk = new Set(o.premieres.filter(f => o.debut[f])), keys = o.fights.map(f => f[0]); // a premiere no fight shows yet (Draw, Brood ...) still holds its cards back
  const nodes = keys.map(k => mapObj.nodes.find(n => n.key === k)), F = nodes.map(n => L.fight(mapObj, n));
  const cp = id => (kit[id] || []).filter(f => P.includes(f));
  const cur = P.map(f => keys.indexOf(o.debut[f])), ucap = L.ucapOf(mapObj) + S3EXTRA(mapObj.id) + slack;
  // a showcase may change (SKSPREAD2 drops the showcase exceptions); a first-clear card, a leader and the test floors stay
  const hard = F.map((f, i) => { const h = new Set(f.L0); ((G.nodeFirstClearCardIds || G.nodeRewardCardIds)(mapObj.id, keys[i]) || []).forEach(id => h.add(id)); Object.keys(L.KEEP_MIN[keys[i]] || {}).forEach(id => h.add(id)); return h; });
  const avail = [...new Set([].concat(...F.map(f => f.pool)))], fam = {}; avail.forEach(id => { fam[family(id)] = (fam[family(id)] || 0) + 1; });
  // a two-card family never shares a fight (kept cards aside); a named leader sits in its deck 3+ times or not at all (SKLEAD1, tests/lead)
  const extra = (d, f, n) => { const out = [], by = {}; Object.keys(d).filter(id => fam[family(id)] === 2).forEach(id => { (by[family(id)] = by[family(id)] || []).push(id); });
    Object.values(by).filter(p => p.length > 1 && !p.every(id => f.keep.has(id))).forEach(p => out.push('family ' + p.join('+'))); (f.L0.length ? f.L0 : (n.leaders || [])).forEach(id => { if (d[id] > 0 && d[id] < 3) out.push('leader ' + id + ' x' + d[id]); }); return out; };
  const base = F.map((f, i) => new Set(f.problems(nodes[i].deck).concat(extra(nodes[i].deck, f, nodes[i]))));
  const best = { cost: Infinity }, orderP = P.map((f, i) => i).sort((a, b) => cur[a] - cur[b]);
  const subsets = (arr, k) => k === 0 ? [[]] : arr.flatMap((x, i) => subsets(arr.slice(i + 1), k - 1).map(r => [x, ...r]));
  function* assigns(firstSet) {
    const rest = orderP.filter(i => !firstSet.includes(i)), n = keys.length, out = new Array(P.length).fill(0);
    function* go(j, used) { if (j === rest.length) { yield out.slice(); return; }
      for (let f = 1; f < n; f++) { if ((used[f] || 0) >= cap) continue; out[rest[j]] = f; used[f] = (used[f] || 0) + 1; yield* go(j + 1, used); used[f]--; } }
    yield* go(0, {});
  }
  const why = m => { WHY[m] = (WHY[m] || 0) + 1; };
  for (const firstSet of subsets(orderP.filter(i => shownSk.has(P[i])), firstN)) for (const as of (process.env.SKS_FIRST && !firstSet.some(i => P[i] === process.env.SKS_FIRST) ? [] : assigns(firstSet))) {
    if (FORCE[mapObj.id] && !Object.entries(FORCE[mapObj.id]).every(([k, i]) => as[P.indexOf(k)] === i)) continue;
    if (process.env.SKS_AS && !process.env.SKS_AS.split(',').every(e => as[P.indexOf(e.split(':')[0])] === +e.split(':')[1])) continue;
    const cum = []; const seen = new Set(); keys.forEach((k, i) => { P.forEach((f, j) => { if (as[j] === i) seen.add(f); }); cum.push(new Set(seen)); });
    let ok = true; const decks = [], shows = [], uc = {};
    for (let i = 0; i < keys.length && ok; i++) {
      const f = F[i], old = nodes[i].deck, d = Object.assign({}, old), A = cum[i], debuts = P.filter((s, j) => as[j] === i);
      const okCard = id => cp(id).every(s => A.has(s)), sc = nodes[i].showcase;
      const free = [];
      Object.keys(d).forEach(id => { if (!okCard(id)) { if (hard[i].has(id)) { why(keys[i] + ' keeps ' + id + ' (' + cp(id) + ')'); ok = false; return; } free.push(...Array(d[id]).fill(id)); delete d[id]; } });
      if (!ok) break;
      // a card may join when it brings no problem the fight's present deck did not have (size, the kept showcase and a thin variety are settled at the end)
      const fine = (t, c) => f.problems(t).concat(extra(t, f, nodes[i])).every(m => base[i].has(m) || /cards, not|different cards|kept card/.test(m));
      const usedBy = c => keys.reduce((t, k, j) => t + (j === i ? 0 : ((j < i ? decks[j] : nodes[j].deck)[c] ? 1 : 0)), 0);
      const thin = () => Object.keys(d).length < f.dMin;
      const cands = id => f.pool.filter(c => okCard(c) && (d[c] || 0) < f.cap(c) && (d[c] || usedBy(c) < ucap)).sort((a, b) => (dist(D[a], D[id]) + 1.5 * usedBy(a) - (thin() && !d[a] ? 6 : 0)) - (dist(D[b], D[id]) + 1.5 * usedBy(b) - (thin() && !d[b] ? 6 : 0)) || (a < b ? -1 : 1));
      // put: up to `k` copies of the nearest fitting card in the removed copy's place (a block, so the deck keeps its few different cards)
      const put = (refId, wantSkill, k = 1) => {
        const cs = cands(refId).filter(c => (!wantSkill || cp(c).includes(wantSkill))).map((c, j) => [c, j + 3 * Math.max(0, k - (f.cap(c) - (d[c] || 0))) + (d[c] ? 0 : 1.5)]).sort((a, b) => a[1] - b[1]).map(e => e[0]);
        for (let want = k; want >= 1; want--) for (const c of cs) { if (!d[c] && Object.keys(d).length >= f.dMax) continue;
          const m = Math.min(want, f.cap(c) - (d[c] || 0)); if (m < want) continue; const t = Object.assign({}, d, { [c]: (d[c] || 0) + m }); if (!fine(t, c)) continue; d[c] = t[c]; return m; }
        if (process.env.SKS_DBG && DBG.m++ < 8) console.log('   put fail', keys[i], 'ref', refId, 'want', wantSkill || '-', 'distinct', Object.keys(d).length, 'dMax', f.dMax, cs.map(c => c + ':' + (Object.keys(d).length >= f.dMax && !d[c] ? 'dmax' : f.problems(Object.assign({}, d, { [c]: (d[c] || 0) + 1 })).filter(m => !base[i].has(m) && !/cards, not|different cards|kept card/.test(m)).join('/'))).join(' '));
        return 0; };
      for (const s of debuts.filter(s => shownSk.has(s) && !Object.keys(d).some(id => cp(id).includes(s)))) {
        let ref = free[0]; if (ref == null) ref = Object.keys(d).filter(x => !hard[i].has(x) && x !== sc && !cp(x).length).sort((a, b) => Object.keys(d).length >= f.dMax ? d[a] - d[b] : d[b] - d[a])[0];
        if (ref == null) { why(`${keys[i]} no card to give up for ${s}`); ok = false; break; }
        if (free.length) free.shift(); else { d[ref]--; if (!d[ref]) delete d[ref]; }
        { const m = put(ref, s, 1); if (!m) { why(`${keys[i]} no carrier of ${s}`); ok = false; break; } }
      }
      if (!ok) break;
      // variety first when the deck is thin, else the nearest
      for (let j = 0; j < free.length && ok;) { let k = 1; while (free[j + k] === free[j]) k++; let left = k; while (left > 0) { const m = put(free[j], null, left); if (!m) { why(`${keys[i]} no card to replace ${free[j]}`); ok = false; break; } left -= m; } j += k; }
      if (!ok) break;
      let p = f.problems(d).concat(extra(d, f, nodes[i])).filter(m => !/kept card/.test(m) || !(sc && new RegExp('kept card ' + sc + ' ').test(m)) ); p = p.filter(m => !base[i].has(m)); if (p.length) { why(`${keys[i]} ${p.join('; ')}`); ok = false; break; }
      let show = sc; if (sc && old[sc] && !d[sc]) show = Object.keys(d).sort((a, b) => dist(D[a], D[sc]) - dist(D[b], D[sc]) || (a < b ? -1 : 1))[0];
      decks.push(d); shows.push(show); Object.keys(d).forEach(id => { if (!f.keep.has(id) || id === sc) uc[id] = (uc[id] || 0) + 1; });
    }
    if (!ok) continue;
    if (Object.values(uc).some(k => k > ucap)) { why('usage over ' + ucap + ': ' + Object.entries(uc).filter(e => e[1] > ucap).map(e => e[0])); continue; }
    const dS = keys.reduce((t, k, i) => t + Math.abs(Object.keys(decks[i]).reduce((u, id) => u + decks[i][id] * score(id), 0) - Object.keys(nodes[i].deck).reduce((u, id) => u + nodes[i].deck[id] * score(id), 0)), 0);
    const cost = keys.reduce((t, k, i) => t + copiesChanged(nodes[i].deck, decks[i]), 0) + dS * 0.3; // copies changed, and how far the fights' strength moved
    const tie = as.reduce((t, f, j) => t + Math.abs(f - cur[j]), 0);
    if (cost + tie / 100 < best.cost) Object.assign(best, { cost: cost + tie / 100, as, decks, shows, keys, P, firstN });
  }
  return best.cost < Infinity ? best : null;
}
const copiesChanged = (a, b) => { let t = 0; new Set([...Object.keys(a), ...Object.keys(b)]).forEach(id => { t += Math.max(0, (a[id] || 0) - (b[id] || 0)); }); return t; };

function run() {
  const r = S.analyse(), kit = r.kit, res = [];
  r.maps.filter(o => ONLY == null || o.map === +ONLY).forEach(o => {
    const mapObj = G.CONQUEST_MAPS.find(m => m.id === o.id), P = o.premieres.filter(f => o.debut[f]), keys = o.fights.map(f => f[0]);
    const by = {}; P.forEach(f => (by[o.debut[f]] = by[o.debut[f]] || []).push(f));
    const counts = keys.map(k => (by[k] || []).length), cap = P.length > keys.length - 1 ? 2 : 1;
    const good = P.length === 0 || (counts[0] === 1 && counts.slice(1).every(c => c <= cap));
    if (good) { res.push({ map: o.map, id: o.id, status: 'ok', counts }); return; }
    const cap0 = P.length > keys.length - 1 ? 2 : 1; let pl = null, slack = 0;
    for (const fn of [1, 0, 2, 3, 4, 5]) { if (fn > P.length) break; for (const [c, sl] of [[cap0, 0], [cap0, 1], [cap0, 2], [2, 0], [2, 1], [2, 2]]) { if (process.env.SKS_CAP && +process.env.SKS_CAP !== c) continue; if (c === cap0 && cap0 === 2 && false) continue; if (FORCE[mapObj.id] && c !== 2) continue; const q = planMap(o, kit, mapObj, c, sl, fn); if (q) { q.cap = c; q.slack = sl; q.total = q.cost + 4 * sl + (c > cap0 ? 8 : 0); if (!pl || q.total < pl.total) pl = q; } } if (pl) break; } // the cheapest over the usage slack (4 a fight over the line) and a second skill in a fight (8)
    if (pl && pl.cost < 0.5) pl.slack = 0;
    res.push({ map: o.map, id: o.id, status: pl ? 'plan' : 'none', counts, P, plan: pl, why: Object.entries(WHY).sort((a, b) => b[1] - a[1]).slice(0, +(process.env.SKS_N || 4)) }); Object.keys(WHY).forEach(k => delete WHY[k]);
  });
  return res;
}
module.exports = { run };
// --write: the fight lines of arena_app.js (dated, with "deck (was ...)"), the SKDESIGN1 record's `show` of a changed showcase, the usage slack file
function write(res) {
  let src = fs.readFileSync(APP, 'utf8'); const recF = path.join(ROOT, 'docs', 'design', 'skdesign1-2026-12-02.json'), rec = JSON.parse(fs.readFileSync(recF, 'utf8')), slack = {}, planOut = {};
  const fightRec = key => { for (const mm of Object.values(rec.maps)) if ((mm.fights || {})[key]) return mm.fights[key]; return null; };
  res.filter(x => x.status === 'plan' && x.plan.cost >= 0.5).forEach(x => {
    const pl = x.plan, mapObj = G.CONQUEST_MAPS.find(m => m.id === x.id); if (pl.slack) slack[x.id] = { extra: pl.slack, why: `Map ${x.map}: SKSPREAD2 (2026-12-15) put a skill's debut in each fight of its own and a card over the usage line (${pl.slack} more)` };
    pl.keys.forEach((k, i) => { const n = mapObj.nodes.find(q => q.key === k), old = n.deck, nw = pl.decks[i], show = pl.shows[i];
      if (srt(old) === srt(nw) && show === n.showcase) return;
      const re = new RegExp('(\\{ ?key:\\s*"' + k.replace(/-/g, '\\-') + '",[^\\n]*?deck:)\\{[^}]*\\}'), line = src.match(new RegExp('^.*\\{ ?key:\\s*"' + k.replace(/-/g, '\\-') + '",.*$', 'mg')) || [];
      if (line.length !== 1 || !re.test(src)) throw new Error('fight line of ' + k + ': ' + line.length);
      const deb = pl.P.filter((s, j) => pl.as[j] === i && x.P.includes(s)), why = `${deb.length ? 'debuts ' + deb.join(' + ') : 'no new skill'} here (the map's first fight shows one new skill, the rest one a fight)`;
      let ln = line[0].replace(re, (_, a) => a + srt(nw) + ` /* 2026-12-15 (SKSPREAD2, SKSPREAD2-1 a): ${why}; deck (was ${srt(old)})${show !== n.showcase ? '; showcase ' + show + ' (was ' + n.showcase + ')' : ''} */`);
      if (show !== n.showcase) { const sm = ln.match(/(?<![\w-])showcase:"[^"]*"/g) || []; if (sm.length !== 1) throw new Error('showcase of ' + k + ': ' + sm.length); ln = ln.replace(sm[0], 'showcase:"' + show + '"'); const fr = fightRec(k); if (fr) { fr.show = show; fr.sks2 = '2026-12-15 (SKSPREAD2): show follows the deck (was ' + n.showcase + ')'; } }
      src = src.replace(line[0], () => ln); planOut[k] = { map: x.map, was: old, now: nw, showcase: [n.showcase, show] };
    });
  });
  fs.writeFileSync(APP, src); fs.writeFileSync(recF, JSON.stringify(rec, null, 1) + '\n');
  fs.mkdirSync(path.join(ROOT, 'docs/balance/skspread2'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/balance/skspread2/plan-2026-12-15.json'), JSON.stringify(planOut, null, 1) + '\n');
  fs.writeFileSync(path.join(ROOT, 'docs/balance/skspread2/slack-2026-12-15.json'), JSON.stringify({ about: 'SKSPREAD2 (2026-12-15): maps whose fights hold a card over tests/skir1 usage line so that a skill debuts in a fight of its own; extra = fights over the line (tools/skspread2_2026_12_15.js)', maps: slack }, null, 1) + '\n');
  console.log('written', Object.keys(planOut).length, 'fights,', Object.keys(slack).length, 'slack maps');
}
if (require.main === module) {
  const res = run();
  res.forEach(x => {
    if (x.status === 'ok') { console.log(`Map ${x.map} ok ${x.counts.join('')}`); return; }
    if (x.status === 'none') { console.log(`Map ${x.map} (${x.id}) NO PLAN, debuts per fight ${x.counts.join('')} (${x.P}) ${JSON.stringify(x.why)}`); return; }
    const pl = x.plan, mapObj = G.CONQUEST_MAPS.find(m => m.id === x.id);
    console.log(`Map ${x.map} (${x.id}) cost ${pl.cost.toFixed(2)} cap ${pl.cap}${pl.slack ? ' +usage slack ' + pl.slack : ''} first ${pl.firstN}: ${pl.P.map((s, j) => s + '->' + pl.keys[pl.as[j]]).join(' ')} (was ${x.counts.join('')})`);
    pl.keys.forEach((k, i) => { const n = mapObj.nodes.find(q => q.key === k), old = n.deck, nw = pl.decks[i]; if (pl.cost >= 0.5 && (srt(old) !== srt(nw) || pl.shows[i] !== n.showcase)) console.log('   ', k, 'out', JSON.stringify(Object.fromEntries(Object.entries(old).map(([id, c]) => [id, c - (nw[id] || 0)]).filter(e => e[1] > 0))), 'in', JSON.stringify(Object.fromEntries(Object.entries(nw).map(([id, c]) => [id, c - (old[id] || 0)]).filter(e => e[1] > 0))), pl.shows[i] !== n.showcase ? 'show ' + n.showcase + ' -> ' + pl.shows[i] : ''); });
  });
  if (WRITE) write(res);
}
