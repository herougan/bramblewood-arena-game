#!/usr/bin/env node
// 2026-12-02 (package BIOAUDIT1-apply; owner 12-02 00:27 "Each map ... should contain as much as possible, animals that represent that area ...
// a good distribution when thinking skills wise", standing order): docs/design/bioaudit1-2026-12-02.json into the game. Steps, in this order
// (each reads the files the step before wrote, so run them one by one):
//   node tools/bioaudit1_apply_2026_12_02.js swaps  [--apply]  the 21 swaps: `out` -> `in` on the map's list tier that holds it (and the owner's
//        picks row); a node reward (`out` source {kind:'map'}) re-pointed to `in` (it leaves the pack-only extras: a skirmish reward is never a pack
//        card; Owl Fletcher Pack 2 -> its Map 26 reward, Tardigrade Pack 1 -> Map 28); a first-clear pack card (GD5 table) `out` -> `in`; a card
//        with no source gets {kind:'pack'} at its map's pack (PACK_SCHEDULE); the map's road decks (and its side maps' when `out` sat on SPECIAL)
//        swap `out` copy for copy to `in`, else the list's nearest card (cost, then stat score), never another fight's reward or the map's boss
//        unit before its boss; leaders / showcase follow; the map's PRO decks copy for copy.
//   node tools/bioaudit1_apply_2026_12_02.js skills [--apply]  the 33 skill fixes (one key per skill), then each card's levelBonus by the LVL10 generator
//   node tools/bioaudit1_apply_2026_12_02.js flags  [--apply]  an `out` card that lost its reward and is still listed becomes a pack card of its
//        first list; `unattainable` flags (LIST1's rule); canonical/card-obtain-maps.json (tools/forge_curve_2026_10_19.js maps)
//   node tools/bioaudit1_apply_2026_12_02.js refit  [--apply]  every touched card fitted to its map's budget at Level 1 and its own level: skills
//        first (the priciest growable skill one step down, else the second skill to Level 2), then stats in the card's Attack : Health shape
//   node tools/bioaudit1_apply_2026_12_02.js decks  [--apply]  Maps 0-20 road decks back inside tests/skir1's deck rules (pool, copy caps, K14,
//        5-6/7 different cards, a card in at most half the map's fights, two-card families apart, the boss unit out of earlier fights), the
//        ROADFIX8-1 a fights grown toward 20 from their list, and an explicit leader card out of its own deck where the deck can spare it
//        (owner 12-01 22:43)
//   node tools/bioaudit1_apply_2026_12_02.js focus  [--apply]  MAP_FOCUS_SKILLS from SKILLDIST1's runs: per map, the skills its run brings in that
//        the map's own cards carry at Level 1, most carriers first
// Record: docs/balance/bioaudit1/apply-2026-12-02.json.
'use strict';
require('./lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'); process.chdir(ROOT);
const CMD = process.argv[2], APPLY = process.argv.includes('--apply'), STAMP = process.env.PKG_STAMP || '2026-12-02 (BIOAUDIT1)'; // 2026-12-02 (NEWCARDS4): PKG_STAMP + BA_JSON + BA_REC let the same steps apply NEWCARDS4's swaps
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const CARDS_F = 'canonical/cards.json', POOLS_F = 'canonical/map-pools.json', PICKS_F = 'canonical/map-picks.json', APP_F = 'arena_app.js', EX_F = 'canonical/pack-extras.json', PRO_F = 'canonical/pro-skirmishes.json';
const OUT = path.join(ROOT, 'docs', 'balance', 'bioaudit1'); fs.mkdirSync(OUT, { recursive: true });
const REC_F = path.join(OUT, process.env.BA_REC || 'apply-2026-12-02.json'), rec = fs.existsSync(REC_F) ? JSON.parse(fs.readFileSync(REC_F, 'utf8')) : {};
const writeRec = () => fs.writeFileSync(REC_F, JSON.stringify(rec, null, 1) + '\n');
const BA = J(process.env.BA_JSON || 'docs/design/bioaudit1-2026-12-02.json'); (BA.swaps || []).forEach(s => { s.why = s.why || s.whyOut; if (s.mapId) s.map = s.mapId; });
const idsJ = a => '[' + a.map(x => JSON.stringify(x)).join(', ') + ']';
// tools/cardmap1_apply_2026_12_01.js's writers (the files' own layouts)
function writePools(d) {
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
const writeEx = EX => fs.writeFileSync(path.join(ROOT, EX_F), '{\n' + Object.keys(EX).map(k => ` ${JSON.stringify(k)}: ${k === '_about' ? JSON.stringify(EX[k]) : idsJ(EX[k])}`).join(',\n') + '\n}\n');
const note = (c, t) => { c.creatorNote = (c.creatorNote ? c.creatorNote + ' ' : '') + `${STAMP}: ${t}`; };
const S = o => JSON.stringify(o || {});
const packOf = n => n <= 6 ? 1 : n <= 12 ? 2 : n <= 20 ? 3 : n <= 31 ? 4 : 5; // PACK_SCHEDULE (PACKS2): Pack 1 Maps 0-6, 2 7-12, 3 13-20, 4 21-31, 5 32-40
const lineRe = key => new RegExp(`^(\\s*\\{ ?key:\\s*"${key.replace(/-/g, '\\-')}",.*)$`, 'm');
const sortDeck = d => Object.fromEntries(Object.keys(d).sort().map(x => [x, d[x]]));
const TAB_RE = /\/\* GD5-TABLE-START[\s\S]*?GD5-TABLE-END \*\//;

if (CMD === 'swaps') {
  const LB = require('./lib_bramble.js'), G = LB.G, LP = require('./lib_map_pools.js');
  const cards = J(CARDS_F), byId = Object.fromEntries(cards.map(c => [c.id, c])), pools = J(POOLS_F), P = pools.maps, picks = J(PICKS_F), EX = J(EX_F), PRO = J(PRO_F);
  const F3 = J('docs/design/field3-2026-12-01.json');
  let app = fs.readFileSync(path.join(ROOT, APP_F), 'utf8'); const changes = [], log = [], deckRows = [], orphans = [];
  const capOf = id => Math.min(4, G.maxCopiesForRarity((byId[id] || {}).rarity || 'common'));
  const score = id => G.skirmishCardScore(byId[id] || {});
  const swapIn = (arr, o, n) => { const i = arr.indexOf(o); if (i < 0) return arr; const out = arr.slice(); if (out.includes(n)) out.splice(i, 1); else out[i] = n; return out; };
  const rewardOf = id => { const s = (byId[id] || {}).source || {}; return s.kind === 'map' && s.node ? s.id + ':' + s.node : null; };
  const extraPack = id => Object.keys(EX).filter(k => k !== '_about' && (EX[k] || []).includes(id));
  // ---- 1. lists, picks, sources ----
  BA.swaps.forEach(s => { const e = P[s.map], o = byId[s.out], n = byId[s.in], no = G.mapNumberOf(s.map); if (!e || !o || !n) { log.push('missing ' + JSON.stringify(s)); return; }
    const tiers = [];
    ['cards', 'special'].forEach(k => { if ((e[k] || []).includes(s.out)) { e[k] = swapIn(e[k], s.out, s.in); tiers.push(k); } });
    Object.keys(e.submaps || {}).forEach(k => { if (e.submaps[k].includes(s.out)) { e.submaps[k] = swapIn(e.submaps[k], s.out, s.in); tiers.push(k); } });
    if (!tiers.length) { log.push(`${s.map}: ${s.out} is on none of its lists`); return; }
    s._tiers = tiers;
    changes.push(`${STAMP.slice(0, 10)} ${STAMP.slice(12, -1)} ${s.map} (Map ${no}) ${tiers.join('/')}: ${s.out} -> ${s.in} (biome fit; docs/design/bioaudit1-2026-12-02.md)`);
    Object.entries(picks.maps).forEach(([loc, pk]) => { if (loc === s.map || (e.submaps || {})[loc]) { pk.yes = swapIn(pk.yes || [], s.out, s.in); pk.no = (pk.no || []).filter(x => x !== s.in); } });
    const so = o.source || {}, sn0 = JSON.stringify(n.source || null);
    if (so.kind === 'map' && so.node && (so.id === s.map || (e.submaps || {})[so.id])) { // the node reward goes to the incoming card
      n.source = { kind: 'map', id: so.id, node: so.node };
      const ex = extraPack(s.in); ex.forEach(k => { EX[k] = EX[k].filter(x => x !== s.in); });
      note(n, `takes ${o.name}'s place on ${s.map} (Map ${no}) and its reward ${so.id} ${so.node} (biome fit, BIOAUDIT1 ${s.why.slice(0, 0)}owner 12-02 00:27 standing order); source was ${sn0}${ex.length ? '; leaves the Pack ' + ex.join('/') + ' extras (a skirmish reward is never a pack card)' : ''}.`);
      orphans.push(s.out);
    } else if (!n.source || !n.source.kind || n.awaitingSource) {
      n.source = { kind: 'pack', tier: packOf(no), map: s.map };
      note(n, `takes ${o.name}'s place on ${s.map} (Map ${no}) (biome fit, BIOAUDIT1, owner 12-02 00:27 standing order); a Pack ${packOf(no)} card of that list (source was ${sn0}).`);
    } else {
      if (n.source.kind === 'pack' && +n.source.tier >= 1 && +n.source.tier <= 10) n.source = Object.assign({}, n.source, { tier: packOf(no), map: s.map });
      note(n, `takes ${o.name}'s place on ${s.map} (Map ${no}) (biome fit, BIOAUDIT1, owner 12-02 00:27 standing order)${S(n.source) !== sn0 ? '; source record ' + sn0 + ' -> ' + JSON.stringify(n.source) : ''}.`);
    }
    delete n.awaitingSource; delete n.unattainable;
    note(o, `leaves ${s.map} (Map ${no}) ${tiers.join('/')} for ${n.name} (BIOAUDIT1 biome fit: ${s.why.split('.')[0]}).`);
  });
  // Owl Fletcher and Tardigrade leave their early pack-bonus slots whatever their new source (bioaudit1 md, apply notes)
  ['owl-fletcher', 'tardigrade'].forEach(id => extraPack(id).forEach(k => { EX[k] = EX[k].filter(x => x !== id); log.push(`${id} leaves the Pack ${k} extras`); }));
  // ---- 2. the first-clear pack table (GD5): an outgoing pack card -> the incoming one (a pack card still); an entry that is now a reward leaves ----
  let tabSrc = app.match(TAB_RE)[0]; const tabMoves = [];
  BA.swaps.forEach(s => { if (!s._tiers) return; const re = new RegExp(`^(  '${s.map}:[^']+':\\s*)'${s.out}',([^\\n]*)$`, 'mg');
    tabSrc = tabSrc.replace(re, (m0, a, rest) => { if (rewardOf(s.in)) { tabMoves.push(`${a.trim()} ${s.out} dropped (${s.in} is a reward now)`); return `${a}'${s.out}',${rest}`; }
      tabMoves.push(`${a.trim()} ${s.out} -> ${s.in}`); return `${a}'${s.in}', // ${STAMP}: was ${s.out}, off the list (biome swap)${rest.replace(/^\s*\/\/\s*/, ' ')}`; }); });
  cards.filter(c => rewardOf(c.id)).forEach(c => { const re = new RegExp(`^  '[^']+':\\s*'${c.id}',[^\\n]*\\n`, 'mg'); if (re.test(tabSrc)) { tabMoves.push(`${c.id} leaves the table (a reward now)`); tabSrc = tabSrc.replace(re, ''); } });
  app = app.replace(TAB_RE, tabSrc);
  // ---- 3. road decks ----
  const swapMap = {}; BA.swaps.forEach(s => { if (s._tiers) (swapMap[s.map] = swapMap[s.map] || []).push(s); });
  const RANK = ['starter', 'common', 'uncommon', 'rare', 'veryrare', 'superrare', 'epic', 'heroic', 'unique', 'legendary', 'mythic'];
  Object.entries(swapMap).forEach(([top, list]) => {
    const no = G.mapNumberOf(top), ms = LB.MAPS.filter(m => m.id === top || (m.sub && m.parent === top));
    ms.forEach(m => {
      const fights = (m.nodes || []).filter(n => n.deck && Object.keys(n.deck).length && !/tutorial|raid/.test(n.kind || 'skirmish'));
      const at = m.sub ? (G.mapUnlockNumberOf(m.id) || no) : no, pool = LP.fightPool(pools, m.id, m.sub ? top : null) || new Set();
      const fb = !m.sub && ((F3[no] || {}).boss || {}).node, bi = m.sub ? -1 : (fights.findIndex(n => n.key === fb) >= 0 ? fights.findIndex(n => n.key === fb) : fights.length - 1);
      const boss = bi >= 0 ? fights[bi] : null, unit = boss ? (boss.leaders && boss.leaders.length ? boss.leaders : boss.showcase && boss.deck[boss.showcase] ? [boss.showcase] : []) : [];
      fights.forEach((n, i) => { list.forEach(s => {
        if (m.sub && !s._tiers.includes('special') && !s._tiers.includes(m.id)) return; // a side map reads its own list + the parent's SPECIAL
        const k0 = n.deck[s.out], lead = (n.leaders || []).includes(s.out), show = n.showcase === s.out; if (!k0 && !lead && !show) return;
        const mm = app.match(lineRe(n.key)); if (!mm) { log.push('no line ' + n.key); return; } let line = mm[1];
        const ok = x => byId[x] && x !== s.out && pool.has(x) && !byId[x].token && !byId[x].test && !(byId[x].effects || {}).leader && byId[x].cardType !== 'equipment' && byId[x].kind !== 'baby'
          && G.roadRarityOk(byId[x].rarity, at, n.kind || 'skirmish', m.id) && !(rewardOf(x) && rewardOf(x) !== m.id + ':' + n.key) && !(i < bi && unit.includes(x));
        let got = {};
        if (k0) { const deck = Object.assign({}, n.deck), was = JSON.stringify(n.deck); delete deck[s.out]; let left = k0;
          const maxDiff = (n.kind || 'skirmish') === 'skirmish' ? 6 : Math.max(7, Object.keys(n.deck).length), dc = x => Math.abs((+byId[x].cost || 0) - (+byId[s.out].cost || 0));
          const cand = [...pool].filter(ok).sort((a, b) => (b === s.in) - (a === s.in) || dc(a) - dc(b) || (deck[b] ? 1 : 0) - (deck[a] ? 1 : 0) || Math.abs(score(a) - score(s.out)) - Math.abs(score(b) - score(s.out)) || (a < b ? -1 : 1));
          for (const x of cand) { if (!left) break; const room = capOf(x) - (deck[x] || 0); if (room <= 0 || (!deck[x] && Object.keys(deck).length >= maxDiff)) continue; const t = Math.min(room, left); deck[x] = (deck[x] || 0) + t; got[x] = t; left -= t; }
          if (left) { log.push(`${m.id}:${n.key}: ${s.out} x${k0}, ${left} copies found no card (kept)`); return; }
          n.deck = deck; line = line.replace(/deck:\{[^}]*\}/, 'deck:' + JSON.stringify(sortDeck(deck)) + ` /* ${STAMP}: ${s.out} off the map's list (biome swap), x${k0} -> ${Object.entries(got).map(([x, t]) => x + ' x' + t).join(' + ')}; deck (was ${was}) */`); }
        if (lead) line = line.replace(new RegExp(`(leaders:\\[[^\\]]*)"${s.out}"`), `$1"${s.in}"`);
        if (show) { const to = k0 ? Object.keys(got).sort((a, b) => got[b] - got[a])[0] : s.in; line = line.replace(new RegExp(`showcase:"${s.out}"`, 'g'), `showcase:"${to}"`); }
        app = app.replace(mm[1], line); deckRows.push({ node: m.id + ':' + n.key, out: s.out + (k0 ? ' x' + k0 : ''), to: got, leader: lead || undefined, showcase: show || undefined }); }); });
    });
    // the map's PRO / BPRO / WPRO decks (lists only): copy for copy
    const ent = (PRO.maps || {})[top]; if (ent) ['pro', 'bpro', 'wpro'].forEach(kind => (ent[kind] || []).forEach(x => list.forEach(s => { if (!(x.deck || {})[s.out]) return;
      const d = Object.assign({}, x.deck), k = d[s.out]; delete d[s.out]; d[s.in] = Math.min(capOf(s.in), (d[s.in] || 0) + k); let left = (x.deck[s.in] || 0) + k - d[s.in];
      for (const y of Object.keys(d).sort((a, b) => d[a] - d[b])) { if (!left) break; const r = capOf(y) - d[y]; if (r > 0) { const t = Math.min(r, left); d[y] += t; left -= t; } }
      x.deck = d; if (Array.isArray(x.leaders)) x.leaders = x.leaders.map(l => l === s.out ? s.in : l); x.bioaudit1 = `${STAMP}: ${s.out} -> ${s.in} (biome swap), copy for copy; not re-searched`; log.push(`PRO ${top} ${x.id}: ${s.out} -> ${s.in}`); })));
  });
  console.log(changes.join('\n')); log.forEach(l => console.log('  ' + l)); console.log('GD5 table:', tabMoves.join('; ') || '-');
  deckRows.forEach(r => console.log(`  deck ${r.node}: ${r.out} -> ${JSON.stringify(r.to)}${r.leader ? ' (leader)' : ''}${r.showcase ? ' (showcase)' : ''}`)); console.log('rewards re-pointed away from:', orphans.join(' '));
  if (APPLY) { pools._changes = pools._changes.concat(changes); writePools(pools); writeCards(cards); writePicks(picks); writeEx(EX); fs.writeFileSync(path.join(ROOT, APP_F), app); fs.writeFileSync(path.join(ROOT, PRO_F), JSON.stringify(PRO, null, 1) + '\n');
    rec.swaps = { changes, tabMoves, decks: deckRows, orphans, log }; writeRec(); console.log('written'); } else console.log('(dry run)');
}

// ---- skills: the bare-key value a skill takes when added (the form the cards already use) ----
const BARE = { speed: { kind: 'swift' } };
function addVal(cards, k) { if (BARE[k]) return JSON.parse(JSON.stringify(BARE[k])); const seen = {}; cards.forEach(c => { const v = (c.effects || {})[k]; if (v != null) { const s = JSON.stringify(v); seen[s] = (seen[s] || 0) + 1; } });
  const top = Object.entries(seen).sort((a, b) => b[1] - a[1])[0]; return top ? JSON.parse(top[0]) : true; }
const setNum = (v, x) => v && typeof v === 'object' && typeof v.v === 'number' ? Object.assign({}, v, { v: x }) : x;
const numOf = v => typeof v === 'number' ? v : v && typeof v === 'object' && typeof v.v === 'number' ? v.v : v ? 1 : 0;

// the LVL10 generator's growth for one card (tools/skillvar1_apply_2026_12_01.js refitLevels, the same rule)
let GEN = null, STYLE = null;
function refitLevels(cards, c) {
  const SC = require('./skill_costs.js'); GEN = GEN || require('./lvl10/gen_2026_11_18.js');
  if (!GEN.eligible(c)) return false;
  const probe = Object.assign({}, c, { levelSkills: c.levelSkills || {} });
  if (!STYLE) STYLE = GEN.assignStyles(cards.filter(GEN.eligible).map(GEN.analyse));
  const a = GEN.analyse(probe); let r = GEN.realize(a, STYLE(a));
  const T = SC.make(J('canonical/skill-costs.json')), b = GEN.baseLevel(probe), over = lb => { const r1 = T.budgetAt(Object.assign({}, probe, { levelBonus: lb }), Math.max(1, b), b), f1 = r1.x1 / r1.N, g1 = r1.x2 / r1.N2;
    for (let L = Math.max(2, b + 1); L <= 10; L++) { const x = T.budgetAt(Object.assign({}, probe, { levelBonus: lb }), L, b), x0 = T.budgetAt(Object.assign({}, probe, { levelBonus: {} }), L, b); if (x0.x1 > x0.N + 0.01) continue; if (x.x1 > Math.max(x.N, x.N * f1) + 0.01 || x.x2 > Math.max(x.N2, x.N2 * g1) + 0.01) return true; } return false; };
  if (over(r.levelBonus)) { const rA = GEN.realize(a, 'A'); if (!over(rA.levelBonus)) r = rA; }
  c.levelBonus = r.levelBonus; return true;
}

if (CMD === 'skills') {
  const cards = J(CARDS_F), byId = Object.fromEntries(cards.map(c => [c.id, c])), rows = [];
  BA.skillFixes.forEach(f => { const c = byId[f.card]; if (!c) { rows.push({ id: f.card, what: 'not in cards.json' }); return; }
    const was = S(c.effects), fx = Object.assign({}, c.effects || {});
    f.remove.forEach(r => { const [k, nS] = r.split(' '); if (!(k in fx)) { rows.push({ id: f.card, what: 'no ' + k + ' to remove' }); return; } if (nS == null) { delete fx[k]; return; } const v = numOf(fx[k]) - +nS; if (v <= 0) delete fx[k]; else fx[k] = setNum(fx[k], v); });
    f.add.forEach(a => { const [k, nS] = a.split(' '); fx[k] = nS == null ? addVal(cards, k) : setNum(fx[k], +nS); });
    c.effects = fx; refitLevels(cards, c);
    note(c, `BIOAUDIT1 skill spread (owner 12-02 00:27 standing order): ${f.add.map(x => '+' + x).concat(f.remove.map(x => '-' + x)).join(', ')} (was ${was}): ${f.why.split('.')[0]}; levelBonus re-fit (LVL10 generator).`);
    rows.push({ id: f.card, was, now: S(c.effects) }); });
  rows.forEach(r => console.log(`${r.id}: ${r.what || r.was + ' -> ' + r.now}`));
  if (APPLY) { writeCards(cards); rec.skills = rows; writeRec(); console.log('written'); }
}

if (CMD === 'flags') {
  // an outgoing card whose reward went to the incoming card: a pack card of its first list (the game's cardFirstMapList), else out of play
  const LMP = require('./lib_map_pools.js'), LB = require('./lib_bramble.js'), BD = LB.CARD_DEFS_BASELINE, G = LB.G;
  const cards = J(CARDS_F), byId = Object.fromEntries(cards.map(c => [c.id, c])), out = [];
  ((rec.swaps || {}).orphans || []).forEach(id => { const c = byId[id], s = c.source || {}; if (s.kind !== 'map') return;
    const taken = cards.some(x => x.id !== id && x.source && x.source.kind === 'map' && x.source.id === s.id && x.source.node === s.node); if (!taken) return;
    let f = null; try { f = G.cardFirstMapList(Object.assign({}, BD[id], { source: { kind: 'pack', tier: 1 } })); } catch (e) {}
    const was = JSON.stringify(s);
    if (f && f.loc && f.n != null && f.n <= 40) { c.source = { kind: 'pack', tier: packOf(f.n), map: f.loc }; note(c, `its reward ${s.id} ${s.node} went to the card that took its place (BIOAUDIT1); a Pack ${packOf(f.n)} card of its first list ${f.loc} (Map ${f.n}) now (source was ${was}).`); out.push(`${id}: ${was} -> pack ${packOf(f.n)} (${f.loc}, Map ${f.n})`); }
    else { c.source = { kind: 'pack', tier: 1 }; c.unattainable = true; note(c, `its reward ${s.id} ${s.node} went to the card that took its place (BIOAUDIT1); on no built list: out of play, waits for a later run (source was ${was}).`); out.push(`${id}: ${was} -> out of play`); } });
  if (out.length) writeCards(cards);
  console.log(out.join('\n') || 'no orphaned rewards');
  // LIST1's unattainable rule (tools/cardmap1_apply_2026_12_01.js flags), on the fresh files
  const r2 = cp.execFileSync(process.execPath, ['-e', `
    const fs=require('fs'),path=require('path');process.chdir(${JSON.stringify(ROOT)});const LMP=require('./tools/lib_map_pools.js'),LB=require('./tools/lib_bramble.js'),BD=LB.CARD_DEFS_BASELINE,G=LB.G;
    const cards=JSON.parse(fs.readFileSync('canonical/cards.json','utf8')),listed=new Set();Object.values(JSON.parse(fs.readFileSync('canonical/map-pools.json','utf8')).maps).forEach(e=>(e.cards||[]).concat(e.special||[],...Object.values(e.submaps||{})).forEach(id=>listed.add(id)));
    const clear=cards.filter(c=>c.unattainable&&c.source&&c.source.kind&&!c.awaitingSource&&!(c.source.kind==='pack'&&![11,99].includes(+c.source.tier)&&!(c.source.map&&listed.has(c.id)))&&BD[c.id]&&!LMP.isOutOfPlay(G,BD[c.id])).map(c=>c.id);
    const set=cards.filter(c=>!c.unattainable&&!c.pool&&!c.token&&!c.test&&!c.hero&&!c.easterEgg&&!['materia','spell','equipment'].includes(c.cardType)&&BD[c.id]&&LMP.isOutOfPlay(G,BD[c.id])).map(c=>c.id);
    process.stdout.write(JSON.stringify({clear,set}));`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] });
  const fl = JSON.parse(r2); console.log('unattainable cleared:', fl.clear.join(' ') || '-', '\nset:', fl.set.join(' ') || '-');
  if (APPLY) { const c2 = J(CARDS_F), by = Object.fromEntries(c2.map(c => [c.id, c])); fl.clear.forEach(id => { delete by[id].unattainable; }); fl.set.forEach(id => { by[id].unattainable = true; });
    if (fl.clear.length || fl.set.length) writeCards(c2); cp.execFileSync(process.execPath, ['tools/forge_curve_2026_10_19.js', 'maps'], { cwd: ROOT, stdio: 'inherit' });
    rec.flags = { orphans: out, cleared: fl.clear, set: fl.set }; writeRec(); console.log('written'); }
  else if (out.length) console.log('(dry run: the orphan sources above were written; re-run with --apply for the flags)');
}

if (CMD === 'refit') {
  const SC = require('./skill_costs.js'), SCN = SC.make(J('canonical/skill-costs.json')), lvOf = SC.levelOf, BB = require('../bramblewood-budget.js'), LIGHT = new Set(BB.TWO_SKILL_LIGHT || []);
  const LP = require('./lib_map_pools.js');
  const fits = c => SCN.budget(c, { level: 1 }).ok && SCN.budget(c, { level: lvOf(c) }).ok;
  const pct = c => { const b = SCN.budget(c, { level: 1 }); return Math.round(1000 * Math.max(b.x1 / b.N, b.x2 / b.N2)) / 10; };
  const cards = J(CARDS_F), byId = Object.fromEntries(cards.map(c => [c.id, c]));
  const ids = [...new Set(BA.skillFixes.map(f => f.card).concat(BA.swaps.map(s => s.in), BA.swaps.map(s => s.out)))].filter(id => byId[id]);
  const out = [];
  ids.forEach(id => { const c = byId[id], hold = LP.budgetHold(id); if (hold === 'unplaced') { out.push({ id, what: 'unplaced (out of play): not checked', pct: pct(c) }); return; }
    const was = { a: c.attack, h: c.health, pct: pct(c) }, steps = [];
    for (let guard = 0; guard < 40 && !fits(c); guard++) {
      const parts = (SCN.budget(c, { level: 1 }).parts || []).filter(p => p[0] === 'skill' && !LIGHT.has(p[1])).sort((x, y) => y[2] - x[2]);
      let done = false;
      for (const p of parts) { const k = p[1], v = (c.effects || {})[k];
        const dn = typeof v === 'number' && v > 1 ? v - 1 : (v && typeof v === 'object' && typeof v.v === 'number' && v.v > 1) ? Object.assign({}, v, { v: v.v - 1 }) : null;
        if (dn == null) continue; c.effects = Object.assign({}, c.effects, { [k]: dn }); steps.push(`${k} ${typeof v === 'number' ? v : v.v} -> ${typeof dn === 'number' ? dn : dn.v}`); done = true; break; }
      if (done) continue;
      // 2. a skill leaves Level 1 for Level 2: the skill BIOAUDIT1 added first (the card keeps its own line; a Level 2 skill still counts as a carrier), else the cheapest second skill
      const counted = Object.keys(c.effects || {}).filter(k => !LIGHT.has(k) && !(BB.PARAMS || []).includes(k));
      const added = ((BA.skillFixes.find(f => f.card === id) || {}).add || []).map(a => a.split(' ')[0]).filter(k => k in (c.effects || {}) && !LIGHT.has(k));
      if (added.length || (counted.length >= 2 && parts.length >= 2)) { const k = added[0] || parts[parts.length - 1][1]; if (k in (c.effects || {})) { const fx = Object.assign({}, c.effects), val = fx[k]; delete fx[k]; c.effects = fx;
        c.levelSkills = Object.assign({}, c.levelSkills || {}); c.levelSkills['2'] = Object.assign({}, c.levelSkills['2'] || {}, { [k]: val }); steps.push(`${k} to Level 2`); continue; } }
      const r = was.a / Math.max(1, was.h), A0 = c.attack, H0 = c.health; let best = null;
      for (let da = 0; da <= A0; da++) for (let dh = 0; dh < H0; dh++) { if (!da && !dh) continue; if (A0 >= 1 && A0 - da < 1) continue;
        c.attack = A0 - da; c.health = H0 - dh; if (!fits(c)) continue; const f = pct(c) / 100, dev = Math.abs(c.attack / c.health - r) / Math.max(r, 0.1), cost = (1 - f) + 0.5 * dev + (f < 0.85 ? 1 : 0);
        if (!best || cost < best.cost) best = { da, dh, cost }; }
      c.attack = A0; c.health = H0;
      if (!best) break;
      c.attack -= best.da; c.health -= best.dh; for (let k = 0; k < best.da; k++) steps.push('Attack -1'); for (let k = 0; k < best.dh; k++) steps.push('Health -1'); }
    if (!steps.length) { out.push({ id, what: 'fits', pct: was.pct }); return; }
    refitLevels(cards, c);
    const sum = steps.reduce((m, s) => { m[s] = (m[s] || 0) + 1; return m; }, {}), txt = Object.keys(sum).map(s => sum[s] > 1 ? `${s} x${sum[s]}` : s).join(', ');
    note(c, `re-fit to its map's budget after the BIOAUDIT1 swaps / skill fixes (skills first, then stats): ${txt}; ${was.a}/${was.h} -> ${c.attack}/${c.health}, ${was.pct}% -> ${pct(c)}%; levelBonus re-fit.`);
    out.push({ id, what: txt, stats: was.a + '/' + was.h !== c.attack + '/' + c.health ? `${was.a}/${was.h} -> ${c.attack}/${c.health}` : undefined, pct: was.pct + ' -> ' + pct(c), fits: fits(c) }); });
  out.forEach(r => console.log(`${r.id}: ${r.what}${r.stats ? ' (' + r.stats + ')' : ''} ${r.pct}${r.fits === false ? ' STILL OVER' : ''}`));
  if (APPLY) { writeCards(cards); rec.refit = out; writeRec(); console.log('written'); }
}

if (CMD === 'decks') {
  // tests/skir1-2026-11-11.js's rules, fixed in place on every Maps 0-20 road fight (the tools/skir1/lib_fight_2026_11_11.js fight model)
  require(path.join(ROOT, 'tools', 'side2', 'holds_2026_11_13.js')).patch();
  const L = require('./skir1/lib_fight_2026_11_11.js'), G = L.G, D = L.D, M = L.M;
  const UT = {}; J('canonical/unit-themes.json').units.forEach(u => { UT[u.id] = u; }); const AT = {}; J('canonical/animal-tags.json').cards.forEach(t => { AT[t.id] = t; });
  const family = id => (UT[id] || {}).animalGroup || (AT[id] || {}).group || (D[id] || {}).animal || id;
  const F3 = J('docs/design/field3-2026-12-01.json'), S3SLACK = (() => { try { return J('docs/balance/skir3/slack-2026-11-12.json').maps || {}; } catch (e) { return {}; } })();
  const GROW = new Set(['18-7', '15-7', '2-A-6', '0-B-3', '15-6', '13-4', '2-A-5', '5-6', '15-3']); // ROADFIX8-1 a (owner 12-01): codes 19-7, 3-7, 6-6, 12-3, 3-6, 11-4, 6-5, 7-6, 3-3
  const OPEN = new Set(['0-B-3', '2-A-6', '14-A-5']); // tests/skir1 SIDE2_OPEN: their pool / K14 lines are not checked
  const K14_OK = { '6-3': { 'constrictor-coil': 2 } }, KEEP_MINS = L.KEEP_MIN || {};
  const score = id => G.skirmishCardScore(D[id] || {}), size = L.size;
  let app = fs.readFileSync(path.join(ROOT, APP_F), 'utf8'); const rows = [];
  for (const m of L.maps()) {
    const fl = L.fightsOf(m), F = fl.map(n => L.fight(m, n)), no = G.mapNumberOf(m.id);
    const fb = !m.sub && ((F3[no] || {}).boss || {}).node, bi = m.sub ? -1 : (fl.findIndex(n => n.key === fb) >= 0 ? fl.findIndex(n => n.key === fb) : fl.length - 1);
    const boss = bi >= 0 ? fl[bi] : null; let unit = []; if (boss) { G.NODE_MAP_HINT.set(boss, m.id); try { unit = G.skirmishLeadersOf(boss, m.id) || []; } catch (e) {} }
    const ucap = L.ucapOf(m) + ((S3SLACK[m.id] || {}).extra || 0), avail = [...new Set([].concat(...F.map(f => f.pool)))];
    const fam = {}; avail.forEach(id => { fam[family(id)] = (fam[family(id)] || 0) + 1; });
    const decks = fl.map(n => Object.assign({}, n.deck)), was = decks.map(d => JSON.stringify(d)), why = fl.map(() => new Set());
    const use = id => decks.reduce((t, d, i) => t + (d[id] && !F[i].keep.has(id) ? 1 : 0), 0);
    const cap = (i, id) => Math.max(F[i].cap(id), (K14_OK[fl[i].key] || {})[id] || 0);
    const unique = (i, id) => !F[i].U || F[i].U.has(id) || F[i].L0.includes(id);
    const nonU = (i, d) => Object.entries(d).filter(([id]) => !unique(i, id)).reduce((t, [, k]) => t + k, 0);
    const famClash = (i, d, id) => fam[family(id)] === 2 && Object.keys(d).some(x => x !== id && family(x) === family(id));
    const leadOut = i => (Array.isArray(fl[i].leaders) ? fl[i].leaders : []);
    // may this fight take one more copy of id?
    const canAdd = (i, d, id) => { const f = F[i]; if (!f.pool.includes(id) && !OPEN.has(fl[i].key)) return false; if ((d[id] || 0) >= cap(i, id)) return false;
      if (!d[id] && Object.keys(d).length >= f.dMax) return false; if (!d[id] && !RELAX && use(id) >= ucap && !f.keep.has(id)) return false;
      if (!d[id] && famClash(i, d, id)) return false; if (i < bi && unit.includes(id)) return false; if (leadOut(i).includes(id) && !d[id]) return false;
      if (!d[id] && !f.explicit && !leadOk(i, Object.assign({}, d, { [id]: 1 }))) return false;
      if (!unique(i, id) && ((d[id] || 0) + 1 > f.carriedMax + ((K14_OK[fl[i].key] || {})[id] ? 1 : 0) || nonU(i, d) + 1 > 6)) return false; return true; };
    // k copies into the fight: cards in the deck first, then the nearest in cost to `like`, then stat score (strongest first when growing)
    let RELAX = false;
    const fill = (i, d, k, like, grow, ex) => { while (k > 0) { const ids = (OPEN.has(fl[i].key) ? [...new Set(F[i].pool.concat(Object.keys(d)))] : F[i].pool).filter(id => id !== ex && canAdd(i, d, id));
        if (!ids.length) return k; const c0 = like ? +(D[like] || {}).cost || 0 : 0;
        const room = x => Math.min(k, (unique(i, x) ? cap(i, x) : F[i].carriedMax) - (d[x] || 0));
        // the deck's own cards first (fewest new cards), a map-unique card before a carried one, the card with room for the copies, then the nearest
        // in cost and stat score to the card going out ("nearest in cost/power"; a power-first order measured worse on the road: 65 within 10 against 73)
        ids.sort((a, b) => (d[b] ? 1 : 0) - (d[a] ? 1 : 0) || (unique(i, b) ? 1 : 0) - (unique(i, a) ? 1 : 0) || (d[a] || d[b] ? 0 : room(b) - room(a)) || (grow ? score(b) - score(a) : Math.abs((+D[a].cost || 0) - c0) - Math.abs((+D[b].cost || 0) - c0) || Math.abs(score(a) - score(like)) - Math.abs(score(b) - score(like))) || (a < b ? -1 : 1));
        d[ids[0]] = (d[ids[0]] || 0) + 1; k--; } return 0; };
    const take = (i, d, id, k, w) => { const t = Math.min(k, d[id] || 0); d[id] -= t; if (!d[id]) delete d[id]; why[i].add(w); return t; };
    // k copies of id out, the same number in (rolled back when they find no place); then the whole card out as a second try (frees a slot)
    const restore = (d, snap) => { Object.keys(d).forEach(x => delete d[x]); Object.assign(d, snap); };
    const swapOut = (i, d, id, k, w, freeLeader) => { const minKeep = freeLeader ? 0 : F[i].keep.get(id) || 0, tries = [k]; if ((d[id] || 0) > k && !minKeep) tries.push(d[id]);
      for (const kk of tries) { if ((d[id] || 0) - kk < minKeep) continue; const snap = Object.assign({}, d), ws = new Set(why[i]); take(i, d, id, kk, w);
        if (!fill(i, d, kk, id, false, kk === k ? null : id) && leadOk(i, d)) return true; restore(d, snap); why[i] = ws; }
      // last resort for a hard rule (pool, cap, K14, family): the spread line may give (the spread pass then moves the card out of a fight that does not need it)
      if (!RELAX && !/in more than/.test(w)) { RELAX = true; try { return swapOut(i, d, id, k, w); } finally { RELAX = false; } }
      return false; };
    // a fight with no explicit leaders keeps the leader the game picks from its deck (nodeShowcaseId)
    const leadOk = (i, d) => F[i].explicit || JSON.stringify(F[i].leadOf(d)) === JSON.stringify(F[i].L0);
    fl.forEach((n, i) => { const f = F[i], d = decks[i];
      // first, so the rule passes below see the result. owner 12-01 22:43: an explicit leader card out of its own deck when the copies find a place (3 copies + the leader stay fine now and then)
      // (a leader card kept only as a leader: not a first-clear card, not the showcase; tests/skir1 checks the leader list, not its copies in the deck)
      const fc = new Set(((G.nodeFirstClearCardIds || G.nodeRewardCardIds)(m.id, n.key)) || []);
      leadOut(i).filter(id => d[id] && !fc.has(id) && n.showcase !== id && !(KEEP_MINS[n.key] || {})[id]).forEach(id => swapOut(i, d, id, d[id], `its leader ${id} out of its deck (owner 12-01 22:43)`, true));
    });
    for (let pass = 0; pass < 3; pass++) {
      fl.forEach((n, i) => { const f = F[i], d = decks[i]; if (OPEN.has(n.key)) return;
        // pool, caps, K14
        Object.keys(d).forEach(id => { if (!f.pool.includes(id) && !f.keep.has(id)) swapOut(i, d, id, d[id], 'off the pool: ' + id); });
        Object.keys(d).forEach(id => { if (d[id] > cap(i, id)) swapOut(i, d, id, d[id] - cap(i, id), 'over the copy cap: ' + id); });
        if (f.U) { Object.keys(d).filter(id => !unique(i, id)).forEach(id => { const mx = f.carriedMax + ((K14_OK[n.key] || {})[id] ? 1 : 0), keepK = f.keep.get(id) || 0; if (d[id] > Math.max(mx, keepK)) swapOut(i, d, id, d[id] - Math.max(mx, keepK), 'K14: ' + id); });
          let guard = 0; while (nonU(i, d) > 6 && guard++ < 20) { const ids = Object.keys(d).filter(x => !unique(i, x) && !f.keep.has(x)).sort((a, b) => score(a) - score(b)); if (!ids.some(id => swapOut(i, d, id, 1, 'K14 total: ' + id))) break; } }
        // the boss unit before its boss
        if (i < bi) unit.filter(u => d[u] && !f.keep.has(u)).forEach(u => swapOut(i, d, u, d[u], 'boss unit ' + u + ' before its boss'));
        // two-card families apart
        Object.keys(d).forEach(id => { if (!d[id] || fam[family(id)] !== 2) return; const mate = Object.keys(d).find(x => x !== id && family(x) === family(id)); if (!mate) return;
          const drop = f.keep.has(id) ? mate : f.keep.has(mate) ? id : (d[id] <= d[mate] ? id : mate); if (f.keep.has(drop)) return; swapOut(i, d, drop, d[drop], 'two-card family: ' + drop); });
      });
      // a card in at most ucap fights (kept ones aside): it leaves the fights holding the fewest copies
      avail.concat(...decks.map(Object.keys)).filter((x, j, a) => a.indexOf(x) === j).forEach(id => { let over = use(id) - ucap; if (over <= 0) return;
        const at = decks.map((d, i) => i).filter(i => decks[i][id] && !F[i].keep.has(id) && !OPEN.has(fl[i].key)).sort((a, b) => decks[a][id] - decks[b][id]);
        for (const i of at) { if (over <= 0) break; if (swapOut(i, decks[i], id, decks[i][id], `in more than ${ucap} fights: ${id}`)) over--; } });
    }
    // each mix kind the map's pools hold shown up to tests/skir1's minimum: one copy of an unshown card of that kind in place of a spare copy
    const MIN = { cost1: 4, cost0: 3, wait1: 4, wait0: 3, lumber: 2, plain: 2, status: 2 }, use0 = new Set();
    Object.keys(MIN).forEach(k => { const shown = () => new Set([].concat(...decks.map(Object.keys))), has = id => !!M.kinds(D[id])[k];
      const need = () => Math.min(MIN[k], avail.filter(has).length) - [...shown()].filter(has).length;
      avail.filter(id => has(id) && !shown().has(id)).sort((a, b) => score(b) - score(a)).forEach(id => { if (need() <= 0) return;
        for (let i = 0; i < fl.length; i++) { const d = decks[i]; if (OPEN.has(fl[i].key) || !F[i].pool.includes(id)) continue;
          const sole = x => decks.filter(dd => dd[x]).length === 1, kindsOf = x => Object.keys(MIN).filter(q => M.kinds(D[x])[q]); // a card shown nowhere else leaves only when it takes no kind under its minimum
          const spare = Object.keys(d).filter(x => !F[i].keep.has(x) && (d[x] >= 2 || !sole(x) || !kindsOf(x).some(q => [...shown()].filter(y => M.kinds(D[y])[q]).length <= Math.min(MIN[q], avail.filter(z => M.kinds(D[z])[q]).length)))).sort((a, b) => d[b] - d[a]);
          let done = false; for (const x of spare) { const snap = Object.assign({}, d); d[x]--; if (!d[x]) delete d[x]; if (canAdd(i, d, id)) { d[id] = 1; if (leadOk(i, d) && Object.keys(d).length <= F[i].dMax) { why[i].add(`mix: one ${k} card shown (${id} for a copy of ${x})`); use0.add(id); done = true; break; } } restore(d, snap); }
          if (done) break; } }); });
    // the three fights whose 11-11 leader came back onto the list with the swaps (tests/skir1 "its leaders are kept"): that leader pinned again
    const PIN = { '3-2': 'razorbill', '4-3': 'lions-mane-jelly', '4-5': 'lions-mane-jelly' }, pinned = {};
    fl.forEach((n, i) => { const id = PIN[n.key], d = decks[i]; if (!id || !F[i].pool.includes(id) || F[i].explicit) return;
      if (!d[id]) { const x = Object.keys(d).filter(y => !F[i].keep.has(y) && d[y] >= 2).sort((a, b) => d[b] - d[a])[0]; if (!x) return; d[x]--; d[id] = 1; why[i].add(`one ${id} for a copy of ${x}`); }
      pinned[n.key] = id; why[i].add(`its 11-11 Auto showcase leader ${id} pinned again (back on the list with the biome swap)`); });
    fl.forEach((n, i) => { const f = F[i], d = decks[i];
      // ROADFIX8-1 a: grow toward 20 from the list (the strongest legal copies first)
      if (GROW.has(n.key) && size(d) < 20) { const s0 = size(d), left = fill(i, d, 20 - s0, null, true); why[i].add(`ROADFIX8-1 a: grown ${s0} -> ${size(d)} cards from its list${left ? ' (no legal copy left for ' + left + ' more)' : ''}`); }
      if (JSON.stringify(d) === was[i] || JSON.stringify(sortDeck(d)) === JSON.stringify(sortDeck(JSON.parse(was[i])))) return;
      const mm = app.match(lineRe(n.key)); if (!mm) { rows.push({ node: n.key, err: 'no line' }); return; }
      let line = mm[1].replace(/deck:\{[^}]*\}/, 'deck:' + JSON.stringify(sortDeck(d)) + ` /* ${STAMP}: tests/skir1 deck rules again after the RELPREP1 re-tune and the biome swaps (${[...why[i]].join('; ')}); deck (was ${was[i]}) */`);
      if (pinned[n.key]) line = /showcase:"/.test(line) ? line.replace(/showcase:"[^"]*"/, `showcase:"${pinned[n.key]}" /* ${STAMP}: its Auto showcase leader, pinned again */`) : line.replace(/(kind:"[^"]*",)/, `$1 showcase:"${pinned[n.key]}" /* ${STAMP}: its Auto showcase leader, pinned again (the 11-11 leader, back on the list) */,`);
      app = app.replace(mm[1], line); rows.push({ map: m.id, node: n.key, why: [...why[i]], was: JSON.parse(was[i]), now: sortDeck(d), size: size(JSON.parse(was[i])) + ' -> ' + size(d) }); });
  }
  rows.forEach(r => console.log(`${r.node} ${r.map || ''} ${r.size || ''}: ${(r.why || [r.err]).join('; ')}`)); console.log(rows.length, 'fights changed');
  if (APPLY) { fs.writeFileSync(path.join(ROOT, APP_F), app); rec.decks = rows; writeRec(); console.log('written'); }
}

if (CMD === 'focus') {
  // MAP_FOCUS_SKILLS (the Map cards window's red chips and the Skills by map table): per map (0-40), the skill keys of SKILLDIST1's run for that map
  // (families[].members[run] and runs21to40, docs/design/skilldist1-2026-11-30.json) that the map's own cards carry at Level 1, most carriers first;
  // light flags out. Was the 11-18 per-map table re-keyed to the new numbers (BIOAUDIT1 §3 "Also noticed").
  const LB = require('./lib_bramble.js'), G = LB.G, D = LB.CARD_DEFS_BASELINE, SD = J('docs/design/skilldist1-2026-11-30.json'), pools = J(POOLS_F);
  const runOf = n => Object.entries(SD.runs).filter(([k]) => k !== 'Kit').find(([, r]) => { const [a, b] = String(r).split('-').map(Number); return n >= a && n <= (b == null || isNaN(b) ? a : b); });
  const names = {}; SD.families.forEach(f => Object.entries(f.members || {}).forEach(([run, arr]) => (arr || []).forEach(x => { (names[run] = names[run] || []).push(String(x)); })));
  (SD.runs21to40 || []).forEach(r => (r.forms || []).forEach(x => { (names[r.run] = names[r.run] || []).push(String(x)); }));
  const LIGHT = new Set(['flying', 'tide', 'diurnal', 'nocturnal', 'recoil', 'slow', 'leader', 'hatchling', 'triggers', 'dry', 'keenSense', 'darksight']);
  // the game's chip keys: Swift is 'swift', a fire Arrow is 'fireArrow' (TESTFIX7); Level 1 skills only
  const keysOf = d => { const e = d.effects || {}; return Object.keys(e).filter(k => !LIGHT.has(k) && e[k] != null && e[k] !== false).map(k => k === 'speed' && e[k] && e[k].kind === 'swift' ? 'swift' : k === 'arrow' && e[k] && e[k].type === 'fire' ? 'fireArrow' : k); };
  let codexName = null; try { codexName = G.codexSkillName; } catch (e) {}
  const nm = k => { try { return String((codexName && codexName(k)) || ({ swift: 'Swift', fireArrow: 'Arrow (Flaming)', sweep: 'Cleave', regen: 'Regenerate', sap: 'Leech', strangle: 'Constrict', poison: 'Venomous', speed: 'Swift', crabClaws: 'Crab Claws' })[k] || k); } catch (e) { return k; } };
  const low = s => String(s).toLowerCase().replace(/[^a-z]/g, '');
  const firstOf = {}, mapIds = {}; for (let n = 0; n <= 40; n++) { const m = G.CONQUEST_MAPS.find(x => !x.sub && !x.reserved && G.mapNumberOf(x.id) === n); if (!m || !pools.maps[m.id]) continue; mapIds[n] = m.id;
    const e = pools.maps[m.id]; e.cards.concat(e.special || []).forEach(id => { if (firstOf[id] == null) firstOf[id] = n; }); }
  const out = {}, seen = new Set();
  for (let n = 0; n <= 40; n++) { if (!mapIds[n]) continue;
    const rr = runOf(n), run = n === 0 ? 'Kit' : rr && rr[0], texts = (names[run] || []).map(low).join(' | ');
    const own = Object.keys(firstOf).filter(id => firstOf[id] === n && D[id]), cnt = {};
    own.forEach(id => keysOf(D[id]).forEach(k => { cnt[k] = (cnt[k] || 0) + 1; }));
    const inRun = Object.keys(cnt).filter(k => { const a = low(nm(k)), b = low(k); return (a.length > 2 && texts.includes(a)) || (b.length > 3 && texts.includes(b)); });
    // the skills new on this map first, then (to 3 chips) the run's other skills these cards carry, most carriers first
    const byCnt = (a, b) => cnt[b] - cnt[a] || (a < b ? -1 : 1), fresh = inRun.filter(k => !seen.has(k)).sort(byCnt), pick = fresh.concat(inRun.filter(k => !fresh.includes(k)).sort(byCnt).slice(0, Math.max(0, 3 - fresh.length))).slice(0, 5);
    Object.keys(cnt).forEach(k => seen.add(k));
    if (pick.length) out[n] = pick; }
  let app = fs.readFileSync(path.join(ROOT, APP_F), 'utf8');
  const body = '{' + Object.keys(out).sort((a, b) => a - b).map(k => `${k}: [${out[k].map(x => `'${x}'`).join(', ')}]`).join(', ') + '}';
  console.log(body);
  if (APPLY) { app = app.replace(/(const MAP_FOCUS_SKILLS = \{[^;\n]*?\};) \/\/ 2026-12-02 \(BIOAUDIT1\):.*? \/\/ /, '$1 // ');
    app = app.replace(/(const MAP_FOCUS_SKILLS = )(\{[^;\n]*?\})(;)( \/\/ )/, `$1${body}$3 // ${STAMP}: re-derived from SKILLDIST1's runs (docs/design/skilldist1-2026-11-30.json): per map the run's skills its own cards bring in at Level 1, topped up to 3 with the run's other skills they carry, most carriers first (tools/bioaudit1_apply_2026_12_02.js focus); was the 11-18 table re-keyed$4`);
    fs.writeFileSync(path.join(ROOT, APP_F), app); rec.focus = out; writeRec(); console.log('written'); }
}

if (CMD === 'keeptable') {
  // a card whose Level table carries an owner-pinned step keeps its pre-package table when that table still fits at every level:
  // Yeti (Wild Yak) Daunt 3 at L4 / 4 at L10 (DAUNT2, owner 11-24 23:21 "same N"; tests/daunt2) after its Guardian -> Bulwark fix
  const KEEP = ['yeti'], SC = require('./skill_costs.js'), T = SC.make(J('canonical/skill-costs.json')), GEN2 = require('./lvl10/gen_2026_11_18.js');
  const old = JSON.parse(cp.execFileSync('git', ['show', 'f9965424d:' + CARDS_F], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 27 })), cards = J(CARDS_F), out = [];
  KEEP.forEach(id => { const c = cards.find(x => x.id === id), o = old.find(x => x.id === id); if (!c || !o || S(c.levelBonus) === S(o.levelBonus)) return;
    const b = GEN2.baseLevel(c); let okAll = true; for (let L = 1; L <= 10; L++) { const x = T.budgetAt(Object.assign({}, c, { levelBonus: o.levelBonus }), L, b); if (x.x1 > x.N + 0.01 || x.x2 > x.N2 + 0.01) okAll = false; }
    if (!okAll) { out.push(id + ': the old table goes over at some level, re-fit kept'); return; }
    c.levelBonus = o.levelBonus; note(c, 'its Level table keeps the Daunt steps (DAUNT2 "same N"); the old table fits at every level with Bulwark 1.'); out.push(id + ': pre-package levelBonus kept'); });
  console.log(out.join('\n') || 'nothing'); if (APPLY && out.length) { writeCards(cards); rec.keepTable = out; writeRec(); }
}

if (CMD === 'tune') {
  // one curve round inside tests/skir1's rules (the coordinator: "if within-10 drops by more than 5 ... one curve round on the fights that moved,
  // keep only if the gap closes by 2+"): each Maps 0-20 fight that moved 5+ points from --base and now sits off its band further from target
  // tries whole-card swaps of one card of its deck for a weaker (too hard) or stronger (too easy) legal card of its pool, measured at 60 games on
  // the tune seeds (7300); the best that closes the gap by 4+ there is written to docs/balance/<fixes>.jsonl (skirmish_pass apply's format).
  //   node tools/bioaudit1_apply_2026_12_02.js tune --base=post1202r --from=post1202b --fixes=bioaudit1-curve [shard nshards]
  require(path.join(ROOT, 'tools', 'side2', 'holds_2026_11_13.js')).patch();
  const L = require('./skir1/lib_fight_2026_11_11.js'), G = L.G, D = L.D, opt = k => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : null; };
  const nums = process.argv.slice(3).filter(x => /^\d+$/.test(x)).map(Number), SH = nums[0] || 0, NSH = nums[1] || 1;
  const rd = t => fs.readFileSync(path.join(ROOT, 'docs', 'balance', `skirmish-pass-${t}.jsonl`), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
  const B0 = {}; rd(opt('base')).forEach(r => { B0[r.map + ':' + r.key] = r; }); const NOW = {}; rd(opt('from')).forEach(r => { NOW[r.map + ':' + r.key] = r; });
  const OUTF = path.join(ROOT, 'docs', 'balance', opt('fixes') + '.jsonl'), done = new Set(fs.existsSync(OUTF) ? fs.readFileSync(OUTF, 'utf8').split('\n').filter(Boolean).map(l => { const r = JSON.parse(l); return r.map + ':' + r.key; }) : []);
  const UT = {}; J('canonical/unit-themes.json').units.forEach(u => { UT[u.id] = u; }); const AT = {}; J('canonical/animal-tags.json').cards.forEach(t => { AT[t.id] = t; });
  const family = id => (UT[id] || {}).animalGroup || (AT[id] || {}).group || (D[id] || {}).animal || id;
  const S3SLACK = (() => { try { return J('docs/balance/skir3/slack-2026-11-12.json').maps || {}; } catch (e) { return {}; } })(), F3 = J('docs/design/field3-2026-12-01.json');
  const score = id => G.skirmishCardScore(D[id] || {}), measure = (m, n, deck, games, seed) => { const nn = Object.assign({}, n, { deck }); G.NODE_MAP_HINT.set(nn, m.id); const r = G.simulateReferenceFight(m.id, nn, games, { seed0: seed }); return Math.round(r.wins / games * 1000) / 10; };
  let idx = 0;
  for (const m of L.maps()) {
    const fl = L.fightsOf(m), F = fl.map(n => L.fight(m, n)), ucap = L.ucapOf(m) + ((S3SLACK[m.id] || {}).extra || 0), avail = [...new Set([].concat(...F.map(f => f.pool)))];
    const fam = {}; avail.forEach(id => { fam[family(id)] = (fam[family(id)] || 0) + 1; });
    const no = G.mapNumberOf(m.id), fb = !m.sub && ((F3[no] || {}).boss || {}).node, bi = m.sub ? -1 : (fl.findIndex(n => n.key === fb) >= 0 ? fl.findIndex(n => n.key === fb) : fl.length - 1);
    let unit = []; if (bi >= 0) { G.NODE_MAP_HINT.set(fl[bi], m.id); try { unit = G.skirmishLeadersOf(fl[bi], m.id) || []; } catch (e) {} }
    fl.forEach((n, i) => { const k0 = m.id + ':' + n.key, a = B0[k0], r = NOW[k0]; if (!a || !r || r.target == null || !r.curve) return;
      const gA = Math.abs(a.win - a.target), gR = Math.abs(r.win - r.target); if (!(Math.abs(r.win - a.win) >= 5 && gR > gA && (r.win < r.lo || r.win > r.hi))) return;
      if (idx++ % NSH !== SH || done.has(k0)) return;
      const f = F[i], d0 = n.deck, easy = r.win > r.target, use = id => fl.reduce((t, x, j) => t + (j !== i && x.deck[id] && !F[j].keep.has(id) ? 1 : 0), 0);
      const legal = d => { if (f.problems(d).some(p => !/showcase leader/.test(p))) return false; if (Object.keys(d).some(id => !f.keep.has(id) && !d0[id] && use(id) + 1 > ucap)) return false;
        const by = {}; Object.keys(d).filter(id => fam[family(id)] === 2).forEach(id => { (by[family(id)] = by[family(id)] || []).push(id); }); if (Object.values(by).some(p => p.length > 1 && !p.every(id => f.keep.has(id)))) return false;
        if (i < bi && unit.some(u => d[u] && !f.keep.has(u))) return false; return f.explicit || JSON.stringify(f.leadOf(d)) === JSON.stringify(f.L0); };
      const vars = [];
      Object.keys(d0).filter(x => !f.keep.has(x)).forEach(x => { const ys = f.pool.filter(y => y !== x && (easy ? score(y) > score(x) : score(y) < score(x))).sort((p, q) => easy ? score(q) - score(p) : score(p) - score(q));
        let got = 0; for (const y of ys) { if (got >= 2) break; const d = Object.assign({}, d0), kx = d[x]; delete d[x]; const cy = Math.min(4, G.maxCopiesForRarity(D[y].rarity)), add = Math.min(kx, cy - (d[y] || 0)); if (add <= 0) continue; d[y] = (d[y] || 0) + add;
          let left = kx - add; for (const z of Object.keys(d).sort((p, q) => easy ? score(q) - score(p) : score(p) - score(q))) { if (!left) break; const rz = Math.min(4, G.maxCopiesForRarity(D[z].rarity)) - d[z]; if (rz > 0) { const t = Math.min(rz, left); d[z] += t; left -= t; } }
          if (left || !legal(d)) continue; vars.push({ out: x, inn: y, deck: d }); got++; } });
      if (!vars.length) { console.log(n.key, 'no legal move'); return; }
      const base = measure(m, n, d0, 60, 7300); let best = null;
      vars.forEach(v => { v.win = measure(m, n, v.deck, 60, 7300); if (!best || Math.abs(v.win - r.target) < Math.abs(best.win - r.target)) best = v; });
      const ok = Math.abs(best.win - r.target) <= Math.abs(base - r.target) - 4;
      console.log(n.key, `t${r.target} now ${r.win} (tune ${base}) best ${best.out} -> ${best.inn}: ${best.win}${ok ? ' TRY' : ''}`);
      if (ok) fs.appendFileSync(OUTF, JSON.stringify({ map: m.id, key: n.key, code: r.code, deck: sortDeck(best.deck), before: r.win, tune: [base, best.win], target: r.target,
        note: `${STAMP}: one curve round after the skir1 deck rules (a whole-card swap inside the rules, ${best.out} -> ${best.inn}), target ${r.target}: ${r.win} (post1202b)` }) + '\n'); });
  }
}
