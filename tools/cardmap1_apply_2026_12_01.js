#!/usr/bin/env node
// 2026-12-01 (package MAPORDER1-D; owner: CARDMAP1-1 a, -2 a, -3 a; the 12-01 00:13 boss rule): CARDMAP1's Maps 0-40 lists
// (docs/design/cardmap1-2026-11-30.json) into canonical/map-pools.json in the MAPORDER2 order, the rewards re-pointed to cards that stay on
// their map, and the boss rule on the road decks.
//   node tools/cardmap1_apply_2026_12_01.js lists [--apply]   MAP = own + carried (Map 0 keeps its starter cards), SPECIAL = CARDMAP1's
//        Specials + today's Specials first owned earlier (or not map-placed), side maps own + carried; the owner's picks file follows the lists;
//        skirmish-exclusive rewards (card source {kind:'map'}) move to the card's CARDMAP1 map; first-clear pack cards (SKIRMISH_FIRST_PACK_CARDS,
//        node.firstCard) re-pointed to a pack card of the map's own list. Maps not built yet (Frostfen 24, Deep Jungle 37-40) are reported only.
//   node tools/cardmap1_apply_2026_12_01.js flags | budget | prune | firstclear | decks | tiers [--apply]   the follow-up steps (see each block)
//   node tools/cardmap1_apply_2026_12_01.js boss [--apply]    a map's boss unit (its leaders, else showcase, else the strongest card) leaves the
//        map's earlier fights: each copy to the nearest same-cost card of the fight's pool (stat score).
// Record: docs/balance/maporder1d/apply-2026-12-01.json.
'use strict';
require('./lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); process.chdir(ROOT);
const CMD = process.argv[2], APPLY = process.argv.includes('--apply'), STAMP = '2026-12-01 (MAPORDER1-D)';
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const CARDS_F = 'canonical/cards.json', POOLS_F = 'canonical/map-pools.json', PICKS_F = 'canonical/map-picks.json', APP_F = 'arena_app.js';
const OUT = path.join(ROOT, 'docs', 'balance', 'maporder1d'); fs.mkdirSync(OUT, { recursive: true });
const REC_F = path.join(OUT, 'apply-2026-12-01.json'), rec = fs.existsSync(REC_F) ? JSON.parse(fs.readFileSync(REC_F, 'utf8')) : {};
const CM = J('docs/design/cardmap1-2026-11-30.json');
const uniq = a => [...new Set(a)];
const idsJ = a => '[' + a.map(x => JSON.stringify(x)).join(', ') + ']';
function writePools(d) { // tools/fold_map_pools.js's layout, with _changes
  const L = ['{', ' "_about": ' + JSON.stringify(d._about) + ',', ' "_changes": [', d._changes.map(c => '  ' + JSON.stringify(c)).join(',\n'), ' ],', ' "maps": {'];
  const ks = Object.keys(d.maps);
  ks.forEach((k, i) => { const m = d.maps[k], subs = Object.keys(m.submaps || {}); L.push('  ' + JSON.stringify(k) + ': {', '   "cards": ' + idsJ(m.cards) + ',');
    if (!subs.length) L.push('   "submaps": {},'); else { L.push('   "submaps": {'); subs.forEach((x, j) => L.push('    ' + JSON.stringify(x) + ': ' + idsJ(m.submaps[x]) + (j < subs.length - 1 ? ',' : ''))); L.push('   },'); }
    L.push('   "special": ' + idsJ(m.special || []), '  }' + (i < ks.length - 1 ? ',' : '')); });
  L.push(' }', '}'); fs.writeFileSync(path.join(ROOT, POOLS_F), L.join('\n') + '\n');
}
const writeCards = c => fs.writeFileSync(path.join(ROOT, CARDS_F), JSON.stringify(c, null, 2).replace(/[\u007f-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
const writePicks = d => { const L = ['{', ' "_about": ' + JSON.stringify(d._about) + ',', ' "maps": {'], ks = Object.keys(d.maps);
  ks.forEach((k, i) => L.push('  ' + JSON.stringify(k) + ': {"yes": ' + idsJ(d.maps[k].yes || []) + ', "no": ' + idsJ(d.maps[k].no || []) + '}' + (i < ks.length - 1 ? ',' : ''))); L.push(' }', '}');
  fs.writeFileSync(path.join(ROOT, PICKS_F), L.join('\n') + '\n'); };
const writeRec = () => fs.writeFileSync(REC_F, JSON.stringify(rec, null, 1) + '\n');

if (CMD === 'lists') {
  const LB = require('./lib_bramble.js'), G = LB.G, MAPS = LB.MAPS;
  const cards = J(CARDS_F), byId = Object.fromEntries(cards.map(c => [c.id, c])), pools = J(POOLS_F), P = pools.maps, picks = J(PICKS_F);
  let app = fs.readFileSync(path.join(ROOT, APP_F), 'utf8');
  const score = id => G.skirmishCardScore(byId[id] || {});
  const mapOf = id => MAPS.find(m => m.id === id);
  // CARDMAP1's homes: the first own / Special list of each card, main maps by number, a side map just after the map it opens from
  const main = [], home = {}, sides = {}, notBuilt = {};
  for (let n = 0; n <= 40; n++) { const e = CM[n]; main.push(e); if (!P[e.mapId]) { notBuilt[e.mapId] = { n, cards: e.cards, special: e.special }; continue; } }
  Object.entries(CM.sideMaps).filter(([, s]) => s.parent && s.cards).forEach(([k, s]) => { sides[k] = s; });
  const put = (id, h) => { if (!home[id] || h.n < home[id].n) home[id] = h; };
  main.forEach((e, n) => { if (!P[e.mapId]) return; e.cards.forEach(id => put(id, { n, map: e.mapId, tier: 'own' })); e.special.forEach(id => put(id, { n, map: e.mapId, tier: 'special' })); });
  Object.entries(sides).forEach(([k, s]) => { s.cards.forEach(id => put(id, { n: s.opensFromMap + 0.5, map: k, tier: 'side', parent: s.parent })); (s.special || []).forEach(id => put(id, { n: s.opensFromMap + 0.5, map: s.parent, tier: 'special' })); });
  const src = id => (byId[id] || {}).source || {};
  const mapPlaced = id => { const s = src(id), d = byId[id] || {}; return !!d.awaitingSource || s.kind === 'map' || s.kind === 'unsorted' || !s.kind || (s.kind === 'pack' && +s.tier >= 1 && +s.tier <= 10); };
  const isBaby = id => (byId[id] || {}).kind === 'baby';
  const isStarter = id => { const d = byId[id] || {}; return d.rarity === 'starter' || src(id).kind === 'base'; };
  const changes = [], log = [];
  // ---- 1. the lists ----
  main.forEach((e, n) => { const cur = P[e.mapId]; if (!cur) return;
    // Map 0 keeps its starter list (CARDMAP1 §3, Map 0); Baby cards (General drops, REWARD3) are on no CARDMAP1 list and stay where they are
    const keepStarters = cur.cards.filter(id => (n === 0 && isStarter(id)) || isBaby(id));
    const cards = uniq(keepStarters.concat(e.cards, e.carried));
    const keepSp = (cur.special || []).filter(id => !e.special.includes(id) && (!mapPlaced(id) || isStarter(id) || isBaby(id) || (home[id] && home[id].n < n)));
    const special = uniq(e.special.concat(keepSp)).filter(id => !cards.includes(id));
    const add = cards.filter(x => !cur.cards.includes(x)), rm = cur.cards.filter(x => !cards.includes(x));
    const sadd = special.filter(x => !(cur.special || []).includes(x)), srm = (cur.special || []).filter(x => !special.includes(x));
    if (add.length || rm.length || sadd.length || srm.length) changes.push(`${STAMP.slice(0, 10)} MAPORDER1-D CARDMAP1 ${e.mapId} (Map ${n}): MAP ${cur.cards.length} -> ${cards.length}${add.length ? ' +' + add.join(' +') : ''}${rm.length ? ' -' + rm.join(' -') : ''}${sadd.length || srm.length ? '; SPECIAL' + sadd.map(x => ' +' + x).join('') + srm.map(x => ' -' + x).join('') : ''}`);
    cur.cards = cards; cur.special = special; });
  Object.entries(sides).forEach(([k, s]) => { const par = P[s.parent]; if (!par || !par.submaps || !par.submaps[k]) return; const cur = par.submaps[k], list = uniq(s.cards.concat(s.carried, cur.filter(isBaby)));
    const add = list.filter(x => !cur.includes(x)), rm = cur.filter(x => !list.includes(x));
    if (add.length || rm.length) changes.push(`${STAMP.slice(0, 10)} MAPORDER1-D CARDMAP1 side ${k} (opens from Map ${s.opensFromMap}): ${cur.length} -> ${list.length}${add.length ? ' +' + add.join(' +') : ''}${rm.length ? ' -' + rm.join(' -') : ''}`);
    par.submaps[k] = list; (s.special || []).forEach(id => { if (!par.special.includes(id)) par.special.push(id); }); });
  // the lists a map's fights and rewards read: main MAP + SPECIAL, a side map its list + the parent's SPECIAL
  const subParent = {}; Object.entries(P).forEach(([top, e]) => Object.keys(e.submaps || {}).forEach(s => { subParent[s] = top; }));
  const listOf = loc => subParent[loc] ? (P[subParent[loc]].submaps[loc] || []).concat(P[subParent[loc]].special || []) : P[loc] ? P[loc].cards.concat(P[loc].special || []) : null;
  const inScope = loc => !!(listOf(loc)) && (main.some(e => e.mapId === loc && P[loc]) || !!sides[loc]);
  // ---- 2. skirmish-exclusive rewards ----
  const fightNodes = loc => ((mapOf(loc) || {}).nodes || []).filter(nd => nd.deck && Object.keys(nd.deck).length && !/tutorial|raid/.test(nd.kind || 'skirmish'));
  const tab = {}; const TAB_RE = /\/\* GD5-TABLE-START[\s\S]*?GD5-TABLE-END \*\//; (app.match(TAB_RE)[0]).replace(/'([a-z0-9]+):([^']+)':\s*'([^']+)',?([^\n]*)/g, (_, m, k, id, rest) => { tab[m + ':' + k] = { id, note: rest.trim() }; });
  const tab0 = Object.assign({}, tab);
  const firstCardOf = (loc, key) => { const nd = fightNodes(loc).find(x => x.key === key); return nd && nd.firstCard != null ? [].concat(nd.firstCard) : null; };
  const exclusiveAt = (loc, key) => cards.filter(c => (c.source || {}).kind === 'map' && c.source.id === loc && c.source.node === key && c.cardType !== 'equipment' && !c.easterEgg).map(c => c.id);
  const moves = [], lost = {}; // lost: loc -> [node keys that gave a card that left]
  const leavers = cards.filter(c => { const s = c.source || {}; return s.kind === 'map' && s.node && inScope(s.id) && c.cardType !== 'equipment' && !c.easterEgg && !listOf(s.id).includes(c.id); });
  // a fight whose card moves away is free for the incoming ones first
  // incoming: a reward card (source kind map) whose CARDMAP1 home is another in-scope map than its source
  const incoming = {}; cards.forEach(c => { const s = c.source || {}, h = home[c.id]; if (s.kind !== 'map' || !s.node || !h || c.cardType === 'equipment' || c.easterEgg) return;
    const loc = h.tier === 'side' ? h.map : h.map; if (s.id === loc || !inScope(loc)) return; if (listOf(s.id) && listOf(s.id).includes(c.id) && inScope(s.id) && (mapOf(s.id) && G.mapUnlockNumberOf(s.id) <= G.mapUnlockNumberOf(loc))) return; // its source map still lists it, earlier
    (incoming[loc] = incoming[loc] || []).push(c.id); });
  const taken = loc => new Set(cards.filter(c => (c.source || {}).kind === 'map' && c.source.id === loc && listOf(loc).includes(c.id)).map(c => c.source.node));
  Object.entries(incoming).forEach(([loc, ids]) => {
    const nodes = fightNodes(loc), tk = taken(loc), lostK = leavers.filter(c => c.source.id === loc && home[c.id] && home[c.id].map !== loc).map(c => c.source.node).filter(k => nodes.some(nd => nd.key === k));
    const free = nodes.filter(nd => !tk.has(nd.key)), freeNoPack = free.filter(nd => !tab[loc + ':' + nd.key] && !firstCardOf(loc, nd.key));
    const order = uniq(lostK.concat(freeNoPack.filter(nd => nd.kind !== 'boss').map(nd => nd.key), free.filter(nd => nd.kind !== 'boss').map(nd => nd.key), free.map(nd => nd.key)));
    // a fight whose kind's rarity cap holds the card first (an elite holds a Rare on Maps 6-9: roadRarityCap)
    const capOk = (id, key) => { const nd = nodes.find(x => x.key === key); return !!nd && G.roadRarityOk(byId[id].rarity, G.mapUnlockNumberOf(loc), nd.kind, loc); };
    ids.sort((a, b) => score(b) - score(a)).forEach(id => { const c = byId[id], fit = order.filter(k => capOk(id, k) && !tk.has(k)).concat(nodes.filter(nd => capOk(id, nd.key)).map(nd => nd.key).reverse());
      const key = fit[0] || order[0] || (nodes[nodes.length - 1] || {}).key;
      if (!key) { log.push(`no fight on ${loc} for ${id}`); return; }
      moves.push({ id, from: c.source.id + ':' + c.source.node, to: loc + ':' + key, why: 'CARDMAP1 lists it on ' + loc });
      c.creatorNote = (c.creatorNote ? c.creatorNote + ' ' : '') + `${STAMP}: source map ${c.source.id} ${c.source.node} -> ${loc} ${key} (CARDMAP1 lists it on ${loc}; owner CARDMAP1-1 a).`;
      c.source = Object.assign({}, c.source, { id: loc, node: key }); tk.add(key);
      if (tab[loc + ':' + key]) { log.push(`${loc}:${key} pays ${id} now; its first-clear pack card ${tab[loc + ':' + key].id} leaves the table (GD-5: one card a skirmish)`); delete tab[loc + ':' + key]; } }); });
  moves.forEach(m => { const loc = m.from.slice(0, m.from.indexOf(':')); if (inScope(loc)) (lost[loc] = lost[loc] || []).push(m.from.slice(loc.length + 1)); });
  // a leaver CARDMAP1 places nowhere on Maps 0-40: it keeps its source (no other map to give it); listed in the record
  const stranded = leavers.filter(c => !home[c.id] && c.source && listOf(c.source.id) && !listOf(c.source.id).includes(c.id)).map(c => c.id + ' (' + c.source.id + ':' + c.source.node + (notBuiltHome(c.id) ? ', waits for ' + notBuiltHome(c.id) : '') + ')');
  function notBuiltHome(id) { const e = Object.entries(notBuilt).find(([, v]) => v.cards.includes(id) || v.special.includes(id)); return e ? e[0] + ' (Map ' + e[1].n + ')' : ''; }
  // ---- 3. first-clear pack cards ----
  const isPack = id => { const s = src(id); return s.kind === 'pack' && +s.tier >= 1 && +s.tier <= 10; };
  const ownOf = loc => { const e = main.find(x => x.mapId === loc); return e ? e.cards : sides[loc] ? sides[loc].cards : []; };
  const usedPack = loc => new Set(Object.entries(tab).filter(([k]) => k.startsWith(loc + ':')).map(([, v]) => v.id).concat(...fightNodes(loc).map(nd => nd.firstCard != null ? [].concat(nd.firstCard) : [])));
  const nearestPack = (loc, old) => { const used = usedPack(loc); return ownOf(loc).filter(id => isPack(id) && !used.has(id) && byId[id] && !byId[id].token).sort((a, b) => Math.abs(score(a) - score(old)) - Math.abs(score(b) - score(old)) || (a < b ? -1 : 1))[0]; };
  const tabMoves = [];
  Object.keys(tab).forEach(k => { const [loc, key] = [k.slice(0, k.indexOf(':')), k.slice(k.indexOf(':') + 1)]; if (!inScope(loc)) return; const v = tab[k];
    if (listOf(loc).includes(v.id) && (!home[v.id] || home[v.id].map === loc || (home[v.id].n <= G.mapUnlockNumberOf(loc)))) return;
    const to = nearestPack(loc, v.id); tabMoves.push({ node: k, from: v.id, to: to || null });
    if (to) tab[k] = { id: to, note: `// ${STAMP}: was ${v.id}, off the map's CARDMAP1 list (GD-5: the nearest pack card of the list)` }; else delete tab[k]; });
  const fcMoves = []; // node.firstCard (a live node edit wins over the table)
  main.map(e => e.mapId).concat(Object.keys(sides)).filter(inScope).forEach(loc => fightNodes(loc).forEach(nd => { if (nd.firstCard == null) return; [].concat(nd.firstCard).forEach(id => { if (!listOf(loc).includes(id)) fcMoves.push({ node: loc + ':' + nd.key, from: id, to: nearestPack(loc, id) || null }); }); }));
  // a fight that lost its exclusive card and got none back: the nearest unused pack card of its map's own list on the table
  Object.entries(lost).forEach(([loc, keys]) => keys.forEach(key => { if (exclusiveAt(loc, key).some(id => listOf(loc).includes(id)) || tab[loc + ':' + key] || firstCardOf(loc, key)) return;
    const gone = moves.find(m => m.from === loc + ':' + key);
    const to = nearestPack(loc, gone ? gone.id : ''); if (to) { tab[loc + ':' + key] = { id: to, note: `// ${STAMP}: its exclusive card ${gone ? gone.id : ''} moved with CARDMAP1; the nearest pack card of the list` }; tabMoves.push({ node: loc + ':' + key, from: null, to }); } }));
  // ---- 4. the owner's picks follow the lists (a map's picks row holds a card when flagged Yes: cardMapListsOf) ----
  const pickChanges = [];
  Object.keys(picks.maps).forEach(loc => { if (!inScope(loc)) return; const list = subParent[loc] ? P[subParent[loc]].submaps[loc] : P[loc].cards, e = picks.maps[loc];
    const yes = list.slice(), no = (e.no || []).filter(id => !yes.includes(id)); if (JSON.stringify(yes) !== JSON.stringify(e.yes) || JSON.stringify(no) !== JSON.stringify(e.no || [])) pickChanges.push(loc); picks.maps[loc] = { yes, no }; });
  // ---- report and write ----
  // the table edited line by line (its comment-only lines kept)
  let tabSrc = app.match(TAB_RE)[0]; const tabLine = k => new RegExp(`^  '${k.replace(/[-:]/g, m => '\\' + m)}':[^\n]*\n`, 'm');
  Object.keys(tab0).forEach(k => { if (!tab[k]) tabSrc = tabSrc.replace(tabLine(k), ''); else if (tab[k] !== tab0[k]) tabSrc = tabSrc.replace(tabLine(k), `  '${k}': '${tab[k].id}', ${tab[k].note}\n`); });
  Object.keys(tab).filter(k => !tab0[k]).forEach(k => { tabSrc = tabSrc.replace('\n};\n/* GD5-TABLE-END */', `\n  '${k}': '${tab[k].id}', ${tab[k].note}\n};\n/* GD5-TABLE-END */`); });
  console.log(changes.join('\n')); console.log('\nexclusive rewards moved:', moves.length); moves.forEach(m => console.log('  ', m.id, m.from, '->', m.to));
  console.log('stranded (no CARDMAP1 map, source kept):', stranded.join(', ') || 'none');
  console.log('first-clear pack table:', tabMoves.map(t => `${t.node} ${t.from} -> ${t.to}`).join('; ')); console.log('node.firstCard off list:', JSON.stringify(fcMoves)); log.forEach(l => console.log('  ' + l));
  console.log('not built (lists wait):', Object.entries(notBuilt).map(([k, v]) => `${k} (Map ${v.n}): ${v.cards.concat(v.special).join(' ')}`).join(' | '));
  console.log('picks rows re-set:', pickChanges.join(' '));
  if (APPLY) {
    pools._changes = pools._changes.concat(changes); writePools(pools); writeCards(cards); writePicks(picks);
    app = app.replace(TAB_RE, tabSrc);
    fcMoves.forEach(f => { if (!f.to) return; const [loc, key] = [f.node.slice(0, f.node.indexOf(':')), f.node.slice(f.node.indexOf(':') + 1)];
      const re = new RegExp(`(\\{ ?key:\\s*"${key.replace(/-/g, '\\-')}",[^\\n]*?)firstCard:\\s*"${f.from}"`); if (!re.test(app)) throw new Error('no firstCard line ' + f.node);
      app = app.replace(re, `$1firstCard:"${f.to}" /* ${STAMP}: was ${f.from}, off the map's CARDMAP1 list */`); });
    fs.writeFileSync(path.join(ROOT, APP_F), app);
    rec.lists = { changes, rewardMoves: moves, stranded, firstPackTable: tabMoves, firstCard: fcMoves, notBuilt, picks: pickChanges, notes: log }; writeRec(); console.log('written');
  } else console.log('(dry run)');
}

if (CMD === 'boss') {
  const LB = require('./lib_bramble.js'), G = LB.G, D = LB.CARD_DEFS_BASELINE, LP = require('./lib_map_pools.js');
  const pools = J(POOLS_F); let app = fs.readFileSync(path.join(ROOT, APP_F), 'utf8');
  const score = id => G.skirmishCardScore(D[id] || {}), RANK = ['starter', 'common', 'uncommon', 'rare', 'veryrare', 'superrare', 'epic', 'heroic', 'unique', 'legendary', 'mythic'];
  const strongest = deck => Object.keys(deck).filter(id => D[id]).sort((a, b) => RANK.indexOf(D[b].rarity) - RANK.indexOf(D[a].rarity) || ((D[b].attack || 0) + (D[b].health || 0) * 0.5) - ((D[a].attack || 0) + (D[a].health || 0) * 0.5))[0];
  const bossUnit = (n, no) => n.leaders && n.leaders.length ? n.leaders.slice() : n.showcase && n.deck[n.showcase] ? [n.showcase] : [strongest(n.deck)].filter(Boolean);
  const lineRe = key => new RegExp(`^(\\s*\\{ ?key:\\s*"${key.replace(/-/g, '\\-')}",.*)$`, 'm');
  const rows = [], F3 = J('docs/design/field3-2026-12-01.json');
  for (let no = 0; no <= 40; no++) {
    const id = CM[no].mapId, m = LB.MAPS.find(x => x.id === id && !x.sub && !x.reserved); if (!m) continue;
    if (m.endless) { rows.push({ map: id, no, bossNode: null, unit: [], swaps: [], note: 'endless dungeon: its floors are dealt from its list' }); continue; }
    const fights = (m.nodes || []).filter(n => n.deck && Object.keys(n.deck).length && !/tutorial|raid/.test(n.kind || 'skirmish'));
    // the map's boss fight: FIELD3's boss node (docs/design/field3-2026-12-01.json, the hub's BOSSLVL1 list), else its last fight
    const fb = ((F3[no] || {}).boss || {}).node, bi = fights.findIndex(n => n.key === fb) >= 0 ? fights.findIndex(n => n.key === fb) : fights.length - 1; if (bi < 0) continue;
    const boss = fights[bi], unit = bossUnit(boss, no), pool = [...(LP.fightPool(pools, id, null) || [])];
    const row = { map: id, no, bossNode: boss.key, unit, swaps: [] };
    fights.slice(0, bi).forEach(n => unit.forEach(u => { const k = n.deck[u]; if (!k) return;
      const deck = Object.assign({}, n.deck); delete deck[u];
      const own = new Set(CM[no].cards.concat(CM[no].special)), dc = x => Math.abs((+D[x].cost || 0) - (+D[u].cost || 0));
      // same cost first (the rule), then the map's own cards (K14: a carried card holds one copy), then the nearest stat score; a cheaper or dearer card only when no same-cost one fits
      const cand = pool.filter(x => D[x] && x !== u && !unit.includes(x) && !D[x].token && !D[x].test && !(D[x].effects || {}).leader && D[x].cardType !== 'equipment' && D[x].kind !== 'baby'
        && G.roadRarityOk(D[x].rarity, no, n.kind || 'skirmish', id) && !(D[x].source && D[x].source.kind === 'map' && !(D[x].source.id === id && D[x].source.node === n.key))
        && (deck[x] || 0) < Math.min(4, G.maxCopiesForRarity(D[x].rarity)) && (deck[x] || Object.keys(deck).length < (n.kind === 'skirmish' || !n.kind ? 6 : 7)))
        .sort((a, b) => dc(a) - dc(b) || (own.has(b) ? 1 : 0) - (own.has(a) ? 1 : 0) || Math.abs(score(a) - score(u)) - Math.abs(score(b) - score(u)) || (a < b ? -1 : 1));
      // the copies fill the first candidate up to its copy cap, the rest the next (a 5-copy Common needs two cards)
      const got = {}; let left = k; for (const x of cand) { if (!left) break; const room = Math.min(4, G.maxCopiesForRarity(D[x].rarity)) - (deck[x] || 0); if (room <= 0 || (!deck[x] && Object.keys(deck).length >= (n.kind === 'skirmish' || !n.kind ? 6 : 7))) continue; const t = Math.min(room, left); deck[x] = (deck[x] || 0) + t; got[x] = t; left -= t; }
      const to = Object.keys(got).join(' + ') || null; row.swaps.push({ node: n.key, out: u + ' x' + k, to: left ? null : got, sameCost: !left && Object.keys(got).every(x => !dc(x)) });
      if (left) { Object.keys(got).forEach(x => { deck[x] -= got[x]; if (!deck[x]) delete deck[x]; }); deck[u] = k; return; } const was = JSON.stringify(n.deck); n.deck = deck;
      if (APPLY) { const mm = app.match(lineRe(n.key)); if (!mm) throw new Error('no line ' + n.key);
        const dk = JSON.stringify(Object.fromEntries(Object.keys(deck).sort().map(x => [x, deck[x]])));
        let line = mm[1].replace(/deck:\{[^}]*\}/, 'deck:' + dk + ` /* ${STAMP}: the boss unit ${u} (${boss.key}) leaves the map's earlier fights (owner 12-01 00:13), ${u} x${k} -> ${Object.entries(got).map(([x, t]) => x + ' x' + t).join(' + ')} (${Object.keys(got).some(dc) ? 'no same-cost card fits: the nearest cost' : 'the nearest same-cost card'} of the list); deck (was ${was}) */`);
        if (!(n.leaders || []).includes(u) && n.showcase === u) line = line.replace(/showcase:"[^"]*"/g, `showcase:"${Object.keys(got)[0]}"`);
        app = app.replace(mm[1], line); } }));
    rows.push(row);
  }
  const hit = rows.filter(r => r.swaps && r.swaps.length);
  rows.forEach(r => console.log(`Map ${r.no} ${r.map} boss ${r.bossNode} [${r.unit}]${r.swaps && r.swaps.length ? ': ' + r.swaps.map(s => `${s.node} ${s.out} -> ${s.to ? JSON.stringify(s.to) : 'NONE'}${s.to && !s.sameCost ? ' (other cost)' : ''}`).join('; ') : ''}`));
  console.log(hit.length, 'of', rows.filter(r => r.bossNode).length, 'bosses were in an earlier fight');
  if (APPLY) { fs.writeFileSync(path.join(ROOT, APP_F), app); rec.boss = rec.boss || { passes: [] }; if (!rec.boss.passes) rec.boss = { passes: [] }; rec.boss.passes.push({ rows: hit, hit: hit.map(r => 'Map ' + r.no + ' ' + r.map) }); writeRec(); console.log('written'); }
}

if (CMD === 'flags') {
  // the `unattainable` data flags after the lists change (LIST1's rule: tools/list1/fold_picks_2026_11_13.js), then card-obtain-maps.json
  const LMP = require('./lib_map_pools.js'), LB = require('./lib_bramble.js'), BD = LB.CARD_DEFS_BASELINE, G = LB.G;
  const cards = J(CARDS_F), listed = new Set(); Object.values(J(POOLS_F).maps).forEach(e => (e.cards || []).concat(e.special || [], ...Object.values(e.submaps || {})).forEach(id => listed.add(id)));
  const clear = cards.filter(c => c.unattainable && c.source && c.source.kind && !c.awaitingSource && !(c.source.kind === 'pack' && ![11, 99].includes(+c.source.tier) && !(c.source.map && listed.has(c.id))) && BD[c.id] && !LMP.isOutOfPlay(G, BD[c.id])).map(c => c.id);
  const set = cards.filter(c => !c.unattainable && !c.pool && !c.token && !c.test && !c.hero && !c.easterEgg && !['materia', 'spell', 'equipment'].includes(c.cardType) && BD[c.id] && LMP.isOutOfPlay(G, BD[c.id])).map(c => c.id);
  console.log('unattainable cleared:', clear.join(' ') || '-', '\nset:', set.join(' ') || '-');
  if (APPLY) { const by = Object.fromEntries(cards.map(c => [c.id, c])); clear.forEach(id => { delete by[id].unattainable; }); set.forEach(id => { by[id].unattainable = true; });
    if (clear.length || set.length) writeCards(cards); require('child_process').execFileSync(process.execPath, ['tools/forge_curve_2026_10_19.js', 'maps'], { cwd: ROOT, stdio: 'inherit' });
    rec.flags = { cleared: clear, set }; writeRec(); }
}

if (CMD === 'focus') {
  // MAP_FOCUS_SKILLS and MAP_SPECIAL_SKILL_NAMES (the owner's 11-22 sheet) were keyed by the old map numbers: each row follows its map id to its MAPORDER2 number
  const OLD = ['m1', 'mf', 'mb', 'mc', 'm2', 'mw', 'm8', 'mu', 'm4', 'mk', 'm7', 'm10', 'mh', 'mr', 'm5', 'ml', 'mt', 'm6', 'md', 'm3', 'm11']; // MO1_OLD_CHAIN's Maps 0-20
  const G = require('./lib_bramble.js').G; let app = fs.readFileSync(path.join(ROOT, APP_F), 'utf8');
  const rekey = (name, val) => { const re = new RegExp(`(const ${name} = )(\\{[^;\\n]*?\\})(;)`); const m = app.match(re); if (!m) throw new Error('no ' + name);
    const o = Function('return ' + m[2])(), out = {}; Object.keys(o).forEach(k => { const n = G.mapNumberOf(OLD[+k]); if (n == null) throw new Error('no map ' + OLD[+k]); out[n] = o[k]; });
    const body = '{' + Object.keys(out).sort((a, b) => a - b).map(k => `${k}: ${JSON.stringify(out[k]).replace(/"/g, "'").replace(/','/g, "', '")}`).join(', ') + '}';
    console.log(name, Object.keys(o).map(k => `${k}->${G.mapNumberOf(OLD[+k])}`).join(' ')); app = app.replace(re, `$1${val(body)}$3`); };
  rekey('MAP_SPECIAL_SKILL_NAMES', b => b);
  rekey('MAP_FOCUS_SKILLS', b => b);
  app = app.replace(/(const MAP_FOCUS_SKILLS = \{[^;\n]*?\};)/, `$1 // ${STAMP}: rows keyed by the MAPORDER2 numbers (each row follows its map id; was the old 0-20 order)`);
  if (APPLY) { fs.writeFileSync(path.join(ROOT, APP_F), app); console.log('written'); }
}

if (CMD === 'budget') {
  // listed cards the CARDMAP1 lists put over budget at their new obtain map (canonical/card-obtain-maps.json moved earlier): no stat change here
  // (MAPORDER1-D is lists only); they wait for the owner's re-fit step, as SKIR1's / SKIR3's did (tools/lib_map_pools.js loadPending)
  const cp = require('child_process'), SC = require('./skill_costs.js'), cards = J(CARDS_F), LP = require('./lib_map_pools.js');
  const om0 = JSON.parse(cp.execFileSync('git', ['show', '35df4b8e4:canonical/card-obtain-maps.json'] /* the obtain maps before MAPORDER1-D */, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 })).maps || {}, om1 = J('canonical/card-obtain-maps.json').maps || {};
  const SCN = SC.make(J('canonical/skill-costs.json')), lvOf = SC.levelOf;
  const band = c => c.attack != null && c.health != null && (c.attack || c.health) && !c.easterEgg && !['materia', 'spell', 'equipment'].includes(c.cardType) && !c.hatchInto && !c.worldBoss && !c.awaitingSource;
  const live = cards.filter(c => !c.token && !c.test && !c.hallOfFame && !c.baseId && !c.field && !c.pool && band(c));
  const over = c => !(SCN.budget(c, { level: 1 }).ok && SCN.budget(c, { level: lvOf(c) }).ok);
  const edited = c => /\(MAPORDER1-D\): NEWCARDS3-1 a/.test(c.creatorNote || ''); // the Great Skua's NEWCARDS3 line, priced at Map 5 by its design, reads at Map 0 as a Pack 1 extra
  const rows = live.filter(c => ((om0[c.id] || 0) !== (om1[c.id] || 0) || edited(c)) && over(c) && LP.budgetHold(c.id) !== 'unplaced').map(c => ({ id: c.id, name: c.name, rarity: c.rarity, stats: c.attack + '/' + c.health, map: om1[c.id] || 0, was: om0[c.id] || 0 }));
  rows.forEach(r => console.log(`${r.id} ${r.stats} (${r.rarity}) obtain map ${r.was} -> ${r.map}`)); console.log(rows.length, 'cards over at their new map');
  if (APPLY) fs.writeFileSync(path.join(OUT, 'pending-budget-2026-12-01.json'), JSON.stringify({ about: 'MAPORDER1-D (2026-12-01): listed cards CARDMAP1\'s lists put over budget at their new obtain map; no stat change in this package (lists only), they wait for the re-fit step (MAPORDER1-D part 2 / the owner). tools/cardmap1_apply_2026_12_01.js budget', cards: rows }, null, 1) + '\n');
}

if (CMD === 'decks') {
  // after tools/listfix3/decks_2026_11_11.js swap (LF3_STAMP, the legal fills on Maps 0-20): every road fight of Maps 0-40 and their side maps still
  // fielding a card off its new pool swaps those copies to the pool's nearest card (in the deck first, same cost, the map's own cards, stat score),
  // inside the fight's rarity cap and copy caps, never another fight's reward or the map's boss unit before its boss (DATAFIX5's rule; the road
  // re-tune MAPORDER1-F re-fits the decks to the curve)
  const LB = require('./lib_bramble.js'), G = LB.G, D = LB.CARD_DEFS_BASELINE, LP = require('./lib_map_pools.js');
  const pools = J(POOLS_F), F3 = J('docs/design/field3-2026-12-01.json'); let app = fs.readFileSync(path.join(ROOT, APP_F), 'utf8');
  const score = id => G.skirmishCardScore(D[id] || {}), lineRe = key => new RegExp(`^(\\s*\\{ ?key:\\s*"${key.replace(/-/g, '\\-')}",.*)$`, 'm');
  const scope = new Set(); for (let no = 0; no <= 40; no++) scope.add(CM[no].mapId);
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
      const off = Object.keys(n.deck).filter(id => !inPool(id)); if (!off.length) return;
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
        let line = mm[1].replace(/deck:\{[^}]*\}/, 'deck:' + dk + ` /* ${STAMP}: ${off.join(', ')} off the map's CARDMAP1 list, the copies to the list's nearest card ${JSON.stringify(got)} (MAPORDER1-F re-tunes); deck (was ${was}) */`);
        off.forEach(id => { if (!(n.leaders || []).includes(id) && n.showcase === id) line = line.replace(/showcase:"[^"]*"/g, `showcase:"${Object.keys(got).sort((a, b) => got[b] - got[a])[0]}"`); });
        app = app.replace(mm[1], line); } });
  });
  rows.forEach(r => console.log(`${r.node.padEnd(9)} ${r.map} (${r.no}) ${r.out.join(', ')} -> ${JSON.stringify(r.to)}${Object.keys(r.left).length ? ' | LEFT ' + JSON.stringify(r.left) : ''}`));
  console.log(rows.length, 'fights;', rows.filter(r => Object.keys(r.left).length).length, 'with copies left');
  if (APPLY) { fs.writeFileSync(path.join(ROOT, APP_F), app); rec.decks = rows; writeRec(); console.log('written'); }
}

if (CMD === 'prune') {
  // a SPECIAL entry CARDMAP1 does not name, map-placed, that no fight of the map (or its side maps) fields or leads, leaves the list
  // (SPECIAL holds the cards a fight loads: canonical/map-pools.json _about)
  const LB = require('./lib_bramble.js'), pools = J(POOLS_F), cards = J(CARDS_F), byId = Object.fromEntries(cards.map(c => [c.id, c])), out = [];
  const src = id => (byId[id] || {}).source || {}, mapPlaced = id => { const s = src(id), d = byId[id] || {}; return d.rarity !== 'starter' && d.kind !== 'baby' && (s.kind === 'map' || (s.kind === 'pack' && +s.tier >= 1 && +s.tier <= 10)); };
  for (let no = 0; no <= 40; no++) { const id = CM[no].mapId, e = pools.maps[id]; if (!e) continue;
    const ms = LB.MAPS.filter(m => m.id === id || m.parent === id), fielded = new Set(); ms.forEach(m => (m.nodes || []).forEach(n => { Object.keys(n.deck || {}).forEach(x => fielded.add(x)); (n.leaders || []).forEach(x => fielded.add(x)); if (n.showcase) fielded.add(n.showcase); }));
    const drop = (e.special || []).filter(x => !CM[no].special.includes(x) && mapPlaced(x) && !fielded.has(x) && !(src(x).id === id || ms.some(m => m.id === src(x).id)));
    if (drop.length) { out.push(`${STAMP.slice(0, 10)} MAPORDER1-D prune ${id} (Map ${no}) SPECIAL -${drop.join(' -')}: no fight of the map fields it and CARDMAP1 does not list it`); e.special = e.special.filter(x => !drop.includes(x)); } }
  console.log(out.join('\n') || 'nothing to prune');
  if (APPLY && out.length) { pools._changes = pools._changes.concat(out); writePools(pools); rec.prune = out; writeRec(); }
}

if (CMD === 'firstclear') {
  // RW3 (GD2-4): every main-map skirmish pays something on its first clear. A promoted map's skirmishes (MAPORDER1-B) that pay nothing get the nearest
  // unused pack card of the map's own CARDMAP1 list (SKIRMISH_FIRST_PACK_CARDS: it stays a pack card, packs unchanged), else the season's pack and
  // the faction pack in turn (SKIRMISH_FIRST_PACKS, RW3's rule: Maps 0-5 bronze, 6-10 silver, 11+ gold)
  const LB = require('./lib_bramble.js'), G = LB.G, cards = J(CARDS_F), byId = Object.fromEntries(cards.map(c => [c.id, c])), pools = J(POOLS_F);
  let app = fs.readFileSync(path.join(ROOT, APP_F), 'utf8');
  const tab = {}; app.slice(app.indexOf('const SKIRMISH_FIRST_PACK_CARDS = {'), app.indexOf('/* GD5-TABLE-END */')).replace(/'([^']+)': '([^']+)'/g, (m, k, v) => { tab[k] = v; });
  const packTab = app.slice(app.indexOf('const SKIRMISH_FIRST_PACKS = {'), app.indexOf('/* RW3-PACKS-END */'));
  const score = id => G.skirmishCardScore(byId[id] || {}), season = n => n <= 5 ? 'bronze' : n <= 10 ? 'silver' : 'gold';
  const addTab = [], addPacks = []; let alt = 0;
  G.CONQUEST_MAPS.filter(m => !m.sub && !m.reserved).forEach(m => { const no = G.mapNumberOf(m.id); if (no == null || no > 40) return;
    const own = ((CM[no] || {}).mapId === m.id ? CM[no].cards : []).filter(id => { const s = (byId[id] || {}).source || {}; return s.kind === 'pack' && +s.tier >= 1 && +s.tier <= 10 && (pools.maps[m.id].cards || []).includes(id); });
    const used = new Set(Object.entries(tab).filter(([k]) => k.startsWith(m.id + ':')).map(([, v]) => v));
    m.nodes.filter(n => (n.kind || 'skirmish') === 'skirmish' && !n.tower && !n.virtual).forEach(n => {
      const excl = cards.some(c => c.source && c.source.kind === 'map' && c.source.id === m.id && c.source.node === n.key && !c.easterEgg && !c.awaitingSource);
      if (excl || tab[m.id + ':' + n.key] || n.firstPack || n.firstFactionPack || (n.rewardTokens || []).length || packTab.includes(`'${m.id}:${n.key}'`)) return;
      const inDeck = own.filter(id => !used.has(id) && n.deck && n.deck[id]), pick = (inDeck.length ? inDeck : own.filter(id => !used.has(id))).sort((a, b) => score(a) - score(b) || (a < b ? -1 : 1))[0];
      if (pick) { used.add(pick); tab[m.id + ':' + n.key] = pick; addTab.push(`  '${m.id}:${n.key}': '${pick}', // ${STAMP}: a promoted map's skirmish paid nothing (RW3 GD2-4): a pack card of its CARDMAP1 list`); }
      else addPacks.push(`  '${m.id}:${n.key}': ${(alt++ % 2 === 0) ? `{kind:'free', id:'${season(no)}'}` : `{kind:'faction', id:'mine'}`}, // ${STAMP}: no pack card of the list left (RW3 GD2-4)`); }); });
  console.log('pack cards:', addTab.length, '\n' + addTab.join('\n'), '\npacks:', addPacks.length);
  if (APPLY) { if (addTab.length) app = app.replace('\n};\n/* GD5-TABLE-END */', '\n' + addTab.join('\n') + '\n};\n/* GD5-TABLE-END */');
    if (addPacks.length) app = app.replace(/(const SKIRMISH_FIRST_PACKS = \{\n)([\s\S]*?)(\};\n\/\* RW3-PACKS-END \*\/)/, (m0, a, b, c) => a + (b.trim() ? b.replace(/\n*$/, '\n') : '') + addPacks.join('\n') + '\n' + c);
    fs.writeFileSync(path.join(ROOT, APP_F), app); rec.firstClear = { packCards: addTab.length, packs: addPacks.length }; writeRec(); console.log('written'); }
}


if (CMD === 'tiers') {
  // RW5's record on a basic-pack card (source.map / source.tier: the map that first lists it, Pack 1 Maps 0-6, 2 7-13, 3 14-20, 4 later; a side map
  // counts from the map that unlocks it) follows the new lists. Data only: since PACK1 the packs read the lists (basicPackTierOf), not these fields.
  const LB = require('./lib_bramble.js'), G = LB.G, cards = J(CARDS_F), out = [];
  const tierOf = n => n <= 6 ? 1 : n <= 13 ? 2 : n <= 20 ? 3 : 4;
  cards.forEach(c => { const s = c.source || {}; if (s.kind !== 'pack' || !(+s.tier >= 1 && +s.tier <= 4) || !s.map || c.pool || c.token || c.test) return;
    // only a record whose tier no longer matches its own map's number (the reorder moved the map); the rest stay as written
    const at = G.mapUnlockNumberOf(s.map); if (at != null && tierOf(at) === +s.tier) return;
    const f = G.cardFirstMapList(LB.CARD_DEFS_BASELINE[c.id] || c); if (!f) return; const t = tierOf(f.n);
    if (s.map === f.loc && +s.tier === t) return; out.push(`${c.id}: ${s.map} tier ${s.tier} -> ${f.loc} tier ${t}`);
    c.source = Object.assign({}, s, { map: f.loc, tier: t }); });
  console.log(out.join('\n') || 'none', '\n' + out.length, 'cards');
  if (APPLY && out.length) { writeCards(cards); rec.tiers = out; writeRec(); }
}

if (CMD === 'fold2') {
  // 2026-12-01 (owner 07:48 "All a"): NEWCARDS3-1/2/3, SKILLVAR1-3 and PACKS2 folded into the same lists, in that order:
  //   1. the 9 magical cards (docs/design/skillvar1-2026-12-01.md §3) -> their natural replacements: each takes the old card's list places, source
  //      (its slot), deck copies, leader and showcase spots, Map reference and PRO decks; the old card leaves play like CHANGE1's Puddle Changeling
  //   2. NEWCARDS3 (docs/design/newcards3-2026-11-30.json): its 13 cards appended (awaitingSource; no art: the card's icon shows), the Great Skua edit;
  //      a card whose skill is not built yet (Wound, Crack, Excavate) waits off the lists for its engine build
  //   3. PACKS2 (docs/design/packs2-2026-12-01.json): skirmish exclusives (source {map, node}), pack cards (source pack), map-only Specials
  //      (SPECIAL tier, won from a fight of the map), pack-only extras (canonical/pack-extras.json); the pack ranges are PACK_SCHEDULE in arena_app.js
  const LB = require('./lib_bramble.js'), G = LB.G, D = LB.CARD_DEFS_BASELINE, cp = require('child_process'), crypto = require('crypto');
  const cards = J(CARDS_F), byId = Object.fromEntries(cards.map(c => [c.id, c])), pools = J(POOLS_F), P = pools.maps, picks = J(PICKS_F);
  const NC = J('docs/design/newcards3-2026-11-30.json'), PK = J('docs/design/packs2-2026-12-01.json'), F3 = J('docs/design/field3-2026-12-01.json');
  const EXF = 'canonical/pack-extras.json', EX = J(EXF), PROF = 'canonical/pro-skirmishes.json', PRO = J(PROF);
  let app = fs.readFileSync(path.join(ROOT, APP_F), 'utf8'); const log = [], changes = [];
  const note = (c, t) => { c.creatorNote = (c.creatorNote ? c.creatorNote + ' ' : '') + `${STAMP}: ${t}`; };
  const lineRe = key => new RegExp(`^(\\s*\\{ ?key:\\s*"${key.replace(/-/g, '\\-')}",.*)$`, 'm');
  const mapOf = id => LB.MAPS.find(m => m.id === id), capOf = id => Math.min(4, G.maxCopiesForRarity((byId[id] || {}).rarity || 'common'));
  const SIDE = { '4': 'mg', '7': 'ms', '9': 'mz', '32': 'mx' }, locOf = k => /s$/.test(k) ? SIDE[k.slice(0, -1)] : /^m/.test(k) ? k : CM[+k].mapId;
  const built = loc => !!(P[loc] || Object.values(P).some(e => (e.submaps || {})[loc]));
  const subParent = {}; Object.entries(P).forEach(([t, e]) => Object.keys(e.submaps || {}).forEach(s => { subParent[s] = t; }));
  const fights = loc => ((mapOf(loc) || {}).nodes || []).filter(n => n.deck && Object.keys(n.deck).length && !/tutorial|raid/.test(n.kind || 'skirmish'));
  const unlockNo = loc => G.mapUnlockNumberOf(loc);
  // ---- 1. magical -> natural ----
  const MAGIC = { 'tide-spirit': 'leafy-sea-dragon', 'selkie-wavebinder': 'reef-manta-glider', 'rimefire-salamander': 'cinder-stoker', 'ashbone-ghoul': 'grave-grin-hyena', 'cinder-skeleton': 'scree-goat',
    'phoenix-fledgling': 'secretary-bird-stomper', 'the-contradiction': 'giant-tube-worm', 'salamander-pyromancer': 'komodo-warlord', 'yeti-chieftain': 'okapi' };
  const swapIn = (arr, o, n) => { const i = arr.indexOf(o); if (i < 0) return arr; const out = arr.slice(); if (out.includes(n)) out.splice(i, 1); else out[i] = n; return out; };
  const swapDeck = (d, o, n) => { if (!d || !d[o]) return null; const e = Object.assign({}, d), k = e[o]; delete e[o]; e[n] = Math.min(capOf(n), (e[n] || 0) + k); let left = (d[n] || 0) + k - e[n];
    for (const x of Object.keys(e).sort((a, b) => e[a] - e[b])) { if (!left) break; const room = capOf(x) - e[x]; if (room > 0) { const t = Math.min(room, left); e[x] += t; left -= t; } } return e; };
  Object.entries(MAGIC).forEach(([o, n]) => { const co = byId[o], cn = byId[n]; if (!co || !cn) { log.push('magic: missing ' + o + ' / ' + n); return; }
    let placed = false;
    Object.entries(P).forEach(([t, e]) => { ['cards', 'special'].forEach(k => { if ((e[k] || []).includes(o)) { e[k] = swapIn(e[k], o, n); placed = true; changes.push(`${STAMP.slice(0, 10)} MAPORDER1-D SKILLVAR1-3 ${t} ${k}: ${o} -> ${n} (no magical creatures on Maps 0-40, owner 12-01 00:18)`); } });
      Object.keys(e.submaps || {}).forEach(s => { if (e.submaps[s].includes(o)) { e.submaps[s] = swapIn(e.submaps[s], o, n); placed = true; changes.push(`${STAMP.slice(0, 10)} MAPORDER1-D SKILLVAR1-3 ${s}: ${o} -> ${n}`); } }); });
    Object.values(picks.maps).forEach(e => { e.yes = swapIn(e.yes || [], o, n); e.no = (e.no || []).filter(x => x !== o); });
    const so = co.source || {};
    if (placed && (so.kind === 'map' || so.kind === 'pack')) { cn.source = Object.assign({}, so); delete cn.awaitingSource; delete cn.unattainable; note(cn, `takes ${co.name}'s slot (SKILLVAR1-3 a, owner 12-01 07:48: no magical creatures on Maps 0-40); source ${JSON.stringify(so)}.`); }
    else if (placed && !so.kind) note(cn, `takes ${co.name}'s list places (SKILLVAR1-3 a); no source yet, as ${co.name}.`);
    if (placed || o === 'selkie-wavebinder') { co.source = { kind: 'pack', tier: 1 }; co.unattainable = true; note(co, `a magical creature, replaced by ${cn.name} on Maps 0-40 (SKILLVAR1-3 a, owner 12-01 00:18 / 07:48); on no list, unattainable like the Puddle Changeling; stats unchanged.`); }
    if (!placed) log.push(`magic: ${o} is on no built list (${o === 'selkie-wavebinder' ? 'PACKS2 keeps it out of the packs' : 'its map is not built'}); ${n} waits with it`);
    LB.MAPS.forEach(m => (m.nodes || []).forEach(nd => { const hit = (nd.deck || {})[o] || (nd.leaders || []).includes(o) || nd.showcase === o; if (!hit) return;
      const mm = app.match(lineRe(nd.key)); if (!mm) { log.push('magic: no line ' + nd.key); return; } let line = mm[1]; const was = JSON.stringify(nd.deck || {});
      const d2 = swapDeck(nd.deck, o, n); if (d2) { nd.deck = d2; line = line.replace(/deck:\{[^}]*\}/, 'deck:' + JSON.stringify(d2) + ` /* ${STAMP}: ${o} -> ${n} (SKILLVAR1-3 a: no magical creatures on Maps 0-40), copy for copy; deck (was ${was}) */`); }
      line = line.replace(new RegExp(`leaders:\\[([^\\]]*)"${o}"`), `leaders:[$1"${n}"`).replace(new RegExp(`showcase:"${o}"`, 'g'), `showcase:"${n}"`);
      app = app.replace(mm[1], line); log.push(`magic deck ${m.id}:${nd.key} ${o} -> ${n}`); }));
    const wm = app.match(/const WINRATE_REF_DECKS = (\{.*\});\n/), W = JSON.parse(wm[1]); let wHit = false; Object.keys(W.road).forEach(k => { const d2 = swapDeck(W.road[k], o, n); if (d2) { W.road[k] = d2; wHit = true; } }); if (wHit) app = app.replace(wm[1], JSON.stringify(W));
    Object.values(PRO.maps || {}).forEach(ent => ['pro', 'bpro', 'wpro'].forEach(kind => (ent[kind] || []).forEach(x => { const d2 = swapDeck(x.deck, o, n); if (d2) { x.deck = d2; if (Array.isArray(x.leaders)) x.leaders = x.leaders.map(l => l === o ? n : l); x.maporder1d = `${STAMP}: ${o} -> ${n} (SKILLVAR1-3 a), copy for copy; not re-searched`; } })));
  });
  const SWAP = id => MAGIC[id] && byId[MAGIC[id]] ? MAGIC[id] : id;
  // ---- 2. NEWCARDS3 ----
  const UNBUILT = ['wound', 'crack', 'excavate'], unbuilt = e => Object.keys(e || {}).filter(k => UNBUILT.includes(k));
  const maxNid = Math.max(...cards.map(c => c.numericId || 0)); const addedIds = [];
  NC.cards.forEach(s => { if (byId[s.id]) { log.push('newcards3: ' + s.id + ' exists'); return; } if (unbuilt(s.effects).length) { log.push(`newcards3: ${s.id} waits for the ${unbuilt(s.effects).join(' / ')} build (not appended)`); return; } if (cards.some(c => c.numericId === s.numericId)) throw new Error('numericId clash ' + s.numericId);
    const c = Object.assign({}, s, { uuid: crypto.randomUUID(), awaitingSource: true, unattainable: true });
    c.creatorNote = (s.creatorNote || '').replace(/proposal only\. /, '') + ` ${STAMP}: added (NEWCARDS3-1 a, owner 12-01 07:48); no art yet: the card shows its icon.` + (unbuilt(s.effects).length ? ` Waits off the lists until ${unbuilt(s.effects).join(' / ')} is built (NEWCARDS3-2 a: Wound is Wither's no-healing part, a small build).` : '');
    cards.push(c); byId[c.id] = c; addedIds.push(c.id); });
  if (maxNid >= Math.min(...NC.cards.map(s => s.numericId))) log.push('newcards3: numericIds sit below the max ' + maxNid);
  NC.edits.forEach(ed => { const c = byId[ed.id]; if (!c) return; const u = unbuilt(ed.set.effects); if (u.length) { log.push(`newcards3: ${ed.id} edit waits (${u.join(', ')} not built)`); note(c, `NEWCARDS3 edit (${JSON.stringify(ed.set.effects)}) waits for the ${u.join(' / ')} build.`); return; }
    Object.assign(c, JSON.parse(JSON.stringify(ed.set))); note(c, `NEWCARDS3-1 a (owner 12-01 07:48): ${Object.keys(ed.set).join(', ')} set (was ${JSON.stringify(ed.was)}).`); });
  // ---- 3. PACKS2 roles ----
  const role = {}; // id -> {kind, loc | pack}
  Object.entries(PK.skirmish).forEach(([k, ids]) => ids.forEach(id => { role[SWAP(id)] = { kind: 'skirmish', loc: locOf(k) }; }));
  Object.entries(PK.mapOnly).forEach(([k, ids]) => ids.forEach(id => { role[SWAP(id)] = { kind: 'special', loc: locOf(k) }; }));
  Object.entries(PK.packs).forEach(([n, p]) => { p.cards.forEach(id => { role[SWAP(id)] = { kind: 'pack', pack: +n }; }); });
  const isPackSrc = s => s && s.kind === 'pack' && +s.tier >= 1 && +s.tier <= 10;
  const firstLoc = id => { for (let no = 0; no <= 40; no++) { const e = P[CM[no].mapId]; if (e && (e.cards.includes(id) || e.special.includes(id))) return CM[no].mapId; } const s = Object.keys(subParent).find(x => P[subParent[x]].submaps[x].includes(id)); return s || null; };
  const tab = {}; const TAB_RE = /\/\* GD5-TABLE-START[\s\S]*?GD5-TABLE-END \*\//; (app.match(TAB_RE)[0]).replace(/'([a-z0-9]+):([^']+)':\s*'([^']+)'/g, (_, m, k, id) => { tab[m + ':' + k] = id; });
  const tabDrop = new Set(), moves = [];
  const exclusiveOn = (loc, key) => cards.filter(c => c.source && c.source.kind === 'map' && c.source.id === loc && c.source.node === key && !c.easterEgg && c.cardType !== 'equipment').map(c => c.id);
  // demotions first (a reward PACKS2 makes a pack card frees its fight), then the exclusives, then the Specials
  Object.entries(role).filter(([, r]) => r.kind === 'pack').forEach(([id, r]) => { const c = byId[id]; if (!c) return; const s = c.source || {}; const loc = firstLoc(id); if (!loc || !built(loc)) return;
    if (s.kind === 'map' || !s.kind || c.awaitingSource) { const was = JSON.stringify(s); c.source = { kind: 'pack', tier: r.pack, map: loc }; delete c.awaitingSource; delete c.unattainable; note(c, `PACKS2 (owner 12-01 07:48): a Pack ${r.pack} card (was ${was}).`); moves.push(`${id}: ${was} -> pack ${r.pack}`); } });
  Object.entries(role).filter(([, r]) => r.kind === 'skirmish').forEach(([id, r]) => { const c = byId[id]; if (!c || !built(r.loc) || !mapOf(r.loc)) return; const s = c.source || {};
    if (s.kind === 'map' && s.id === r.loc && fights(r.loc).some(n => n.key === s.node)) return;
    if (unbuilt(c.effects).length) return;
    const fl = fights(r.loc), no = unlockNo(r.loc), capOk = n => G.roadRarityOk(c.rarity, no, n.kind || 'skirmish', r.loc), free = n => !exclusiveOn(r.loc, n.key).length;
    const sk = fl.filter(n => (n.kind || 'skirmish') === 'skirmish');
    const pick = [sk.filter(n => free(n) && capOk(n) && n.deck[id]), sk.filter(n => free(n) && capOk(n)), sk.filter(n => capOk(n) && exclusiveOn(r.loc, n.key).length < 2), fl.filter(n => free(n) && capOk(n)), fl.filter(capOk), fl].find(a => a.length);
    if (!pick) { log.push('packs2: no fight on ' + r.loc + ' for ' + id); return; } const nd = pick[0], was = JSON.stringify(s);
    c.source = { kind: 'map', id: r.loc, node: nd.key }; delete c.awaitingSource; delete c.unattainable; note(c, `PACKS2 (owner 12-01 07:48): ${r.loc} ${nd.key}'s skirmish-exclusive card (was ${was}).`); moves.push(`${id}: ${was} -> ${r.loc}:${nd.key}`);
    if (tab[r.loc + ':' + nd.key]) tabDrop.add(r.loc + ':' + nd.key); Object.keys(tab).filter(k => tab[k] === id).forEach(k => tabDrop.add(k)); });
  const SPECIAL_WAIT = [];
  Object.entries(role).filter(([, r]) => r.kind === 'special').forEach(([id, r]) => { const c = byId[id]; if (!c || !built(r.loc)) return; const top = subParent[r.loc] || r.loc;
    if (unbuilt(c.effects).length) { SPECIAL_WAIT.push(id); return; }
    if (!P[top].special.includes(id) && !(P[top].cards.includes(id))) { P[top].special.push(id); changes.push(`${STAMP.slice(0, 10)} MAPORDER1-D PACKS2 ${top} SPECIAL +${id} (map-only)`); }
    const s = c.source || {}; if (s.kind === 'map' && s.node && (s.id === r.loc || s.id === top)) return;
    const fl = fights(r.loc), withIt = fl.filter(n => n.deck[id]), fb = ((F3[unlockNo(r.loc)] || {}).boss || {}).node, nd = withIt[withIt.length - 1] || fl.find(n => n.key === fb) || fl[fl.length - 1];
    if (!nd) return; const was = JSON.stringify(s); c.source = { kind: 'map', id: r.loc, node: nd.key }; delete c.awaitingSource; delete c.unattainable;
    note(c, `PACKS2 (owner 12-01 07:48): map-only, won from ${r.loc} ${nd.key} (was ${was}).`); moves.push(`${id}: ${was} -> special ${r.loc}:${nd.key}`); Object.keys(tab).filter(k => tab[k] === id).forEach(k => tabDrop.add(k)); });
  // a pack card on the first-clear table must be a pack card still
  Object.keys(tab).forEach(k => { const c = byId[tab[k]]; if (!c || !isPackSrc(c.source)) tabDrop.add(k); });
  let tabSrc = app.match(TAB_RE)[0]; tabDrop.forEach(k => { tabSrc = tabSrc.replace(new RegExp(`^  '${k.replace(/[-:]/g, m => '\\' + m)}':[^\n]*\n`, 'm'), ''); }); app = app.replace(TAB_RE, tabSrc);
  // pack-only extras
  const newEx = {}; Object.entries(PK.packs).forEach(([n, p]) => { newEx[n] = p.extras.filter(id => byId[id] && !Object.values(MAGIC).includes(id) || (Object.values(MAGIC).includes(id) && !firstLoc(id))).filter(id => !MAGIC[id]); });
  Object.entries(newEx).forEach(([n, ids]) => ids.forEach(id => { const c = byId[id]; const s = c.source || {}; if (!isPackSrc(s)) { const was = JSON.stringify(s); c.source = { kind: 'pack', tier: +n }; note(c, `PACKS2: a Pack ${n} pack-only extra (was ${was}).`); } delete c.awaitingSource; delete c.unattainable; }));
  ['1', '2', '3', '4', '5'].forEach(n => { EX[n] = newEx[n] || []; });
  EX._about = EX._about.replace('(Pack 1 Maps 0-6, Pack 2 Maps 7-13, Pack 3 Maps 14-20, Pack 4 Maps 21-27;', "(PACK_SCHEDULE in arena_app.js, PACKS2: Pack 1 Maps 0-6, 2 7-12, 3 13-20, 4 21-31, 5 32-40;") + ` ${STAMP}: Packs 1-5 hold PACKS2's pack-only extras (docs/design/packs2-2026-12-01.json, owner 12-01 07:48).`;
  // the NEWCARDS3 Specials on built maps (the Serval; Wound / Excavate cards wait), the Great Skua is a Pack 1 extra above
  console.log(log.join('\n')); console.log('moves', moves.length); moves.forEach(m => console.log('  ' + m)); console.log('first-clear table entries dropped:', [...tabDrop].join(' '));
  console.log('Specials waiting for an engine build:', SPECIAL_WAIT.join(' ') || '-', '| new cards:', addedIds.join(' '));
  if (APPLY) { pools._changes = pools._changes.concat(changes); writePools(pools); writeCards(cards); writePicks(picks); fs.writeFileSync(path.join(ROOT, APP_F), app);
    fs.writeFileSync(path.join(ROOT, EXF), '{\n' + Object.keys(EX).map(k => ` ${JSON.stringify(k)}: ${k === '_about' ? JSON.stringify(EX[k]) : idsJ(EX[k])}`).join(',\n') + '\n}\n'); fs.writeFileSync(path.join(ROOT, PROF), JSON.stringify(PRO, null, 1) + '\n');
    rec.fold2 = { magic: MAGIC, log, moves, tabDrop: [...tabDrop], specialWait: SPECIAL_WAIT, newCards: addedIds, changes }; writeRec(); console.log('written'); }
}

if (CMD === 'skirnodes') {
  // RW3 rule 5 (GD2-3): every main map has a skirmish-exclusive card on a skirmish. A built map whose PACKS2 exclusives all sit on elites / bosses moves its
  // lowest-rarity one that the road's skirmish cap allows to a skirmish with no exclusive (its deck holding the card first); that fight's first-clear pack card leaves the table
  const LB = require('./lib_bramble.js'), G = LB.G, cards = J(CARDS_F), byId = Object.fromEntries(cards.map(c => [c.id, c])), PK = J('docs/design/packs2-2026-12-01.json');
  let app = fs.readFileSync(path.join(ROOT, APP_F), 'utf8'); const TAB_RE = /\/\* GD5-TABLE-START[\s\S]*?GD5-TABLE-END \*\//, out = [];
  const RANK = ['starter', 'common', 'uncommon', 'rare', 'veryrare', 'superrare', 'epic', 'heroic', 'unique', 'legendary', 'mythic'];
  for (let no = 0; no <= 40; no++) { const loc = CM[no].mapId, m = LB.MAPS.find(x => x.id === loc && !x.sub && !x.reserved); if (!m) continue;
    const sk = (m.nodes || []).filter(n => (n.kind || 'skirmish') === 'skirmish' && !n.tower && !n.virtual && n.deck && Object.keys(n.deck).length);
    const excl = key => cards.filter(c => c.source && c.source.kind === 'map' && c.source.id === loc && c.source.node === key && !c.easterEgg && !c.awaitingSource);
    if (!sk.length || sk.some(n => excl(n.key).length)) continue;
    const mine = (PK.skirmish[String(no)] || []).map(id => byId[id]).filter(c => c && c.source && c.source.kind === 'map' && c.source.id === loc).sort((a, b) => RANK.indexOf(a.rarity) - RANK.indexOf(b.rarity));
    let done = false;
    for (const c of mine) { const fit = sk.filter(n => G.roadRarityOk(c.rarity, no, 'skirmish', loc)); if (!fit.length) continue; const nd = fit.find(n => n.deck[c.id]) || fit[fit.length - 1];
      out.push(`${c.id}: ${loc} ${c.source.node} -> ${nd.key}`); c.creatorNote += ` ${STAMP}: PACKS2 exclusive moved ${c.source.node} -> ${nd.key}, so ${loc} has one on a skirmish (RW3 GD2-3).`; c.source = Object.assign({}, c.source, { node: nd.key });
      app = app.replace(TAB_RE, t => t.replace(new RegExp(`^  '${loc}:${nd.key.replace(/-/g, '\\-')}':[^\\n]*\\n`, 'm'), '')); done = true; break; }
    if (!done) out.push(`${loc} (Map ${no}): no PACKS2 exclusive fits a skirmish (rarity cap)`); }
  console.log(out.join('\n') || 'none');
  if (APPLY) { writeCards(cards); fs.writeFileSync(path.join(ROOT, APP_F), app); rec.skirNodes = out; writeRec(); }
}
