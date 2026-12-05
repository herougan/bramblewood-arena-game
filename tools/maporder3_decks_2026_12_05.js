#!/usr/bin/env node
// 2026-12-05 (package MAPORDER3, owner 12-05 12:06): after the road reorder, every Maps 0-40 fight (and side fights) that fields a card off its map's list
// OR a rarity over the road's cap at its new number swaps those copies to the list's nearest card (the MAPORDER1-D `decks` rule, tools/cardmap1_apply_2026_12_01.js,
// plus the rarity cap). Dry run: node tools/maporder3_decks_2026_12_05.js ; write: ... --apply
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); process.chdir(ROOT);
const APPLY = process.argv.includes('--apply'), STAMP = '2026-12-05 (MAPORDER3)';
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const POOLS_F = 'canonical/map-pools.json', APP_F = 'arena_app.js';
const CM = J('docs/design/cardmap1-2026-11-30.json'); const rec = {}, writeRec = () => {};
{
  // after tools/listfix3/decks_2026_11_11.js swap (LF3_STAMP, the legal fills on Maps 0-20): every road fight of Maps 0-40 and their side maps still
  // fielding a card off its new pool swaps those copies to the pool's nearest card (in the deck first, same cost, the map's own cards, stat score),
  // inside the fight's rarity cap and copy caps, never another fight's reward or the map's boss unit before its boss (DATAFIX5's rule; the road
  // re-tune MAPORDER1-F re-fits the decks to the curve)
  const LB = require('./lib_bramble.js'), G = LB.G, D = LB.CARD_DEFS_BASELINE, LP = require('./lib_map_pools.js');
  const pools = J(POOLS_F), F3 = J('docs/design/field3-2026-12-01.json'); let app = fs.readFileSync(path.join(ROOT, APP_F), 'utf8');
  const score = id => G.skirmishCardScore(D[id] || {}), lineRe = key => new RegExp(`^(\\s*\\{ ?key:\\s*"${key.replace(/-/g, '\\-')}",.*)$`, 'm');
  const scope = new Set(); ['mb', 'mp', 'mc', 'mw', 'm8', 'mu', 'mh', 'mr', 'mo', 'mk', 'm2', 'm7', 'mj', 'ml'].forEach(id => scope.add(id)); // only the maps the reorder moved (Maps 3-16)
  const rows = [];
  LB.MAPS.filter(m => !m.reserved && !m.endless && !m.tower && m.id !== 'mtut' && scope.has(m.sub ? m.parent : m.id)).forEach(m => {
    const no = G.mapNumberOf(m.sub ? m.parent : m.id), at = m.sub ? (G.mapUnlockNumberOf(m.id) || no) : no, pool = LP.fightPool(pools, m.id, m.sub ? m.parent : null) || new Set();
    const cmEntry = m.sub ? (CM.sideMaps[m.id] || {}) : CM[no] || {}, own = new Set((cmEntry.cards || []).concat(cmEntry.special || []));
    const fights = (m.nodes || []).filter(n => n.deck && Object.keys(n.deck).length && !/tutorial|raid/.test(n.kind || 'skirmish'));
    const fb = !m.sub && ((F3[no] || {}).boss || {}).node, bi = m.sub ? -1 : (fights.findIndex(n => n.key === fb) >= 0 ? fights.findIndex(n => n.key === fb) : fights.length - 1);
    const boss = bi >= 0 ? fights[bi] : null, unit = boss ? (boss.leaders && boss.leaders.length ? boss.leaders : boss.showcase && boss.deck[boss.showcase] ? [boss.showcase] : []) : [];
    fights.forEach((n, i) => {
      const exclusive = G.nodeRewardCardIds ? (() => { try { return G.nodeRewardCardIds(m.id, n.key) || []; } catch (e) { return []; } })() : [];
      const inPool = id => pool.has(id) || exclusive.includes(id) || (n.leaders || []).includes(id);
      const off = Object.keys(n.deck).filter(id => !inPool(id) || (!(n.leaders || []).includes(id) && D[id] && !G.roadRarityOk(D[id].rarity, at, n.kind || 'skirmish', m.id))); if (!off.length) return;
      const deck = Object.assign({}, n.deck), was = JSON.stringify(n.deck), got = {}, left = {};
      off.forEach(id => { let k = deck[id]; delete deck[id];
        const cand = [...pool].filter(x => D[x] && !off.includes(x) && !D[x].token && !D[x].test && !D[x].hero && !(D[x].effects || {}).leader && D[x].cardType !== 'equipment' && D[x].cardType !== 'materia'
          && G.roadRarityOk(D[x].rarity, at, n.kind || 'skirmish', m.id) && !(D[x].source && D[x].source.kind === 'map' && D[x].source.node && !(D[x].source.id === m.id && D[x].source.node === n.key))
          && !(i < bi && unit.includes(x)) && !(boss && n !== boss && i < bi && x === (boss.showcase || '')))
          .sort((a, b) => (deck[b] ? 1 : 0) - (deck[a] ? 1 : 0) || Math.abs((+D[a].cost || 0) - (+D[id] && 0 || (+(D[id] || {}).cost || 0))) - Math.abs((+D[b].cost || 0) - (+(D[id] || {}).cost || 0)) || (own.has(b) ? 1 : 0) - (own.has(a) ? 1 : 0) || Math.abs(score(a) - score(id)) - Math.abs(score(b) - score(id)) || (a < b ? -1 : 1));
        const maxDiff = (n.kind || 'skirmish') === 'skirmish' ? 6 : Math.max(7, Object.keys(n.deck).length);
        for (const x of cand) { if (!k) break; const room = Math.min(4, G.maxCopiesForRarity(D[x].rarity)) - (deck[x] || 0); if (room <= 0 || (!deck[x] && Object.keys(deck).length >= maxDiff)) continue; const t = Math.min(room, k); deck[x] = (deck[x] || 0) + t; got[x] = (got[x] || 0) + t; k -= t; }
        if (k) left[id] = k; });
      const row = { map: m.id, no: at, node: n.key, out: off.map(id => id + ' x' + n.deck[id]), to: got, left };
      rows.push(row); if (Object.keys(left).length) return; // no fill: the deck stays as it is (listed)
      n.deck = deck;
      if (APPLY) { const mm = app.match(lineRe(n.key)); if (!mm) { row.left = { line: 'not found' }; return; }
        const dk = JSON.stringify(Object.fromEntries(Object.keys(deck).sort().map(x => [x, deck[x]])));
        let line = mm[1].replace(/deck:\{[^}]*\}/, 'deck:' + dk + ` /* ${STAMP}: ${off.join(', ')} off the map's list or over its rarity cap, the copies to the list's nearest card ${JSON.stringify(got)} (the road re-tune follows); deck (was ${was}) */`);
        off.forEach(id => { if (!(n.leaders || []).includes(id) && n.showcase === id) line = line.replace(/showcase:"[^"]*"/g, `showcase:"${Object.keys(got).sort((a, b) => got[b] - got[a])[0]}"`); });
        app = app.replace(mm[1], line); } });
  });
  rows.forEach(r => console.log(`${r.node.padEnd(9)} ${r.map} (${r.no}) ${r.out.join(', ')} -> ${JSON.stringify(r.to)}${Object.keys(r.left).length ? ' | LEFT ' + JSON.stringify(r.left) : ''}`));
  console.log(rows.length, 'fights;', rows.filter(r => Object.keys(r.left).length).length, 'with copies left');
  if (APPLY) { fs.writeFileSync(path.join(ROOT, APP_F), app); console.log('written'); }
}
