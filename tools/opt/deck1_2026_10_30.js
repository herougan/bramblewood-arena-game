#!/usr/bin/env node
// 2026-10-30 (package DECK1, step 4 of the owner's balancing plan, docs/action-items.md "10-28 21:40": "Several hard optimised decks per map
// with different focuses; at most 6 different cards, at most 4 copies each. Each map has a range: high-cost cards, cost generators, normal
// creatures; maps differ (high average cost, metal ...). We have to think each map through." / "it's easier to make a bad deck than a good
// deck"): the map's PRO decks, rebuilt under the 6/4 rule with a named focus each.
//
//   node tools/opt/deck1_2026_10_30.js plan [--maps 0-20]      per map: its list, the held shortlist, its facts and the focuses -> docs/balance/deck1-2026-10-30.json (plan)
//   node tools/opt/deck1_2026_10_30.js run --map mb [--force]  the focused search (tools/bench/bench.js deck) -> docs/balance/deck1/bench-deck-mapNN-<id>-2026-10-30.json
//   node tools/opt/deck1_2026_10_30.js apply [--dry]           canonical/pro-skirmishes.json: the decks become each map's `pro`, the previous ones go to `history`
//   node tools/opt/deck1_2026_10_30.js check                   every PRO deck: the 6/4 rule, 20 cards, the caps, the map rule (exit 1 on a problem)
//
// The pool of a map ("from that map's current list, plus the cards a player can hold by then, per the existing PRO rules"):
//   - the anchor: the map's current list (canonical/map-pools.json: a main map's MAP tier, a side map's own SUBMAP list; no SPECIAL since PROLIST 2026-11-22), within
//     the map's rarity cap, no faction cards (the PRO rules: deckopt mapTruePools' rule). A deck holds at least ANCHOR_MIN (10) of its 20
//     copies from it, so every PRO deck is the map's deck.
//   - the held shortlist: cards a player holds by then under the map-true rule (earlier main maps' lists, the plan's owned cards, open side
//     maps' lists; a side map's parent list), at most HELD_THEME (6) by deckopt's phase-2 relatedness to the map and HELD_STRONG (6) by the
//     measured contribution per copy (docs/balance/bench-contrib-global-2026-10-30-final.json, after RECOST1). A card that is only in a road
//     fight's deck (a card THEME3 cut from the list; the road decks wait for BAL7-3) is not in the pool.
//   - the focuses ("think each map through"): from what the pool supports (tools/bench/deck.js focusesFor), in this priority: the map's
//     resource (stone / metal costs), cost generators + payoff (economy), high cost (big), a swarm of the cheapest cards, the list's main skill
//     family; at most 3, then `open` (the strongest deck at least 6 copies from the focused ones).
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..', '..');
const O = require('./deckopt.js'), P = require('./pro_skirmishes.js'), T3 = require('../bench/deck.js');
const DATE = '2026-10-30', PLAN = path.join(ROOT, 'docs', 'balance', 'deck1-' + DATE + '.json'), OUTDIR = path.join(ROOT, 'docs', 'balance', 'deck1');
const PRO_FILE = path.join(ROOT, 'canonical', 'pro-skirmishes.json'), CONTRIB = path.join(ROOT, 'docs', 'balance', 'bench-contrib-global-2026-10-30-final.json');
const RULE = { maxUnique: 6, maxCopies: 4, size: 20 }, ANCHOR_MIN = 10, HELD_THEME = 6, HELD_STRONG = 6, MAX_FOCUS = 3, BUDGET = 12000, FINAL = 24, LEVEL = 1;
const HARD_GAP = 0.15;
const PRIORITY = ['stone/metal', 'economy', 'big', 'swarm']; // then the first skill family

const TOP = +process.env.BR_PRO_MAXMAP || 20; // 2026-12-31 (BALROAD18): the maps past 20 that hold PRO decks are rebuilt with BR_PRO_MAXMAP=60 (tools/balroad18/probake.js); 20 everywhere else
function mapsUpTo20(gm, want) {
  const G = gm.G;
  return G.CONQUEST_MAPS.filter(m => !m.reserved && !m.endless && m.id !== 'mtut' && G.mapNumberOf(m.id) != null && G.mapNumberOf(m.id) <= TOP)
    .filter(m => !m.sub || !G.mapUnlockNumberOf || !(G.mapUnlockNumberOf(m.id) > TOP)) // 2026-11-19 (TESTFIX6): RAIDGATE's mjd codes as Map 10 but opens at Map 21
    .filter(m => !want || want.has(G.mapNumberOf(m.id)))
    .filter(m => !m.sub || ownSubList(gm, m)) // a side map with its own list
    .sort((a, b) => G.mapNumberOf(a.id) - G.mapNumberOf(b.id) || (a.sub ? 1 : 0) - (b.sub ? 1 : 0) || (a.id < b.id ? -1 : 1));
}
function ownSubList(gm, m) { const pe = gm.pools[m.parent] || {}, l = (pe.submaps || {})[m.id]; return Array.isArray(l) ? l : l && l.cards || null; }
// 2026-11-02 (BAL10): --map/--maps also take map ids (e.g. --map mo), so one side map can be re-planned / re-applied without touching its
// parent (the Old Bramble shares Map 0's number with m1)
function selectMaps(gm, spec) { if (spec != null && /[a-z]/i.test(String(spec))) { const ids = new Set(String(spec).split(',')); return mapsUpTo20(gm, null).filter(m => ids.has(m.id)); } return mapsUpTo20(gm, mapRange(spec)); }
function mapRange(spec) { if (spec == null) return null; const out = new Set(); String(spec).split(',').forEach(p => { const m = /^(\d+)-(\d+)$/.exec(p); if (m) { for (let i = +m[1]; i <= +m[2]; i++) out.add(i); } else out.add(+p); }); return out; }
const uniq = a => [...new Set(a)];

// the DECK1 pool rule: the anchor (the map's list) and what a player holds by then, both under the map-true rule
// 2026-11-22 (package PROLIST, owner 09:56: "Do not use cards not in the map list."): the anchor is the list alone (no SPECIAL tier) and the
// map rule is deckopt's listOnly one (mapTruePools opt.listOnly: a SPECIAL-tier card or a card only in a road fight's deck is in a deck only
// when a player holds it by then); bpro2 / wpro / skir1 / skwk take their pools from here
function deck1Pools(gm, map) {
  const G = gm.G, mt = O.mapTruePools(gm, map, { listOnly: true }, 'map-true'), pe = gm.pools[map.sub ? map.parent : map.id] || {};
  const list = map.sub ? ownSubList(gm, map) : (pe.cards || []);
  const anchorAll = uniq(list).filter(id => O.deckable(gm, id));
  const anchor = anchorAll.filter(id => !mt.rule(id)).sort();
  // held: the map-true pool less the anchor (owned by then, earlier main maps' lists, open side maps and, for a side map, its parent's list),
  // at the map's own rarity cap; a card that is the map's only through a road fight's deck or its SPECIAL tier is not in it
  // 2026-11-02 (BAL11): not a cut card (on no list: out of play, BAL9 JJ24's rule; tools/lib_map_pools.js isOutOfPlay), so a re-run leaves
  // none for tools/bal9/decks_2026_11_02.js cuts to swap
  const LPx = require('../lib_map_pools.js'), outOfPlay = id => { try { return !!(gm.D[id] && LPx.isOutOfPlay(gm.G, gm.D[id])); } catch (e) { return false; } };
  const held = mt.p1.filter(id => !anchor.includes(id) && !outOfPlay(id)).sort();
  const fightOnly = uniq([].concat(...O.fightsOf(map).map(n => Object.keys(n.deck)))).filter(id => O.deckable(gm, id) && /road fight's deck/.test(mt.rule(id) || '')).sort();
  return { mt, list, anchor, anchorDropped: anchorAll.filter(id => mt.rule(id)).map(id => id + ': ' + mt.rule(id)), held, fightOnly, rule: mt.rule, cap: mt.cap, mapNo: mt.mapNo };
}
function deck1Problems(gm, map, deck, pools) {
  const p = pools || deck1Pools(gm, map), out = [];
  const ids = Object.keys(deck).filter(id => deck[id] > 0);
  if (ids.length > RULE.maxUnique) out.push(`${ids.length} different cards (at most ${RULE.maxUnique})`);
  ids.forEach(id => { if (deck[id] > RULE.maxCopies) out.push(`${id} x${deck[id]} (at most ${RULE.maxCopies})`); const w = p.rule(id); if (w) out.push(id + ': ' + w); });
  return out;
}
function loadContrib() { try { const j = JSON.parse(fs.readFileSync(CONTRIB, 'utf8')), m = {}; j.cards.forEach(c => { m[c.id] = c.perCopy; }); return m; } catch (e) { return {}; } }

// ---------------------------------------------------------------- plan: the pool, the facts and the focuses of each map
function planMap(gm, map, rules, contrib) {
  const G = gm.G, p = deck1Pools(gm, map), D = gm.D;
  // the held shortlist: relatedness (deckopt phase 2's rules, over the held cards only) and strength (contribution per copy)
  const pseudo = { mapNo: p.mapNo, core: p.anchor, p1: p.anchor, rule: id => p.held.includes(id) ? null : 'not held by then' };
  // a map whose whole list is over its fights' rarity cap (the Old Bramble: THEME3 Q7 gave it "advanced cards, as if it was Map 21", its
  // fights are still Common) has no anchor: it gets twice the held shortlist and no anchor rule (reported as an owner call)
  const wide = p.anchor.length ? 1 : 2, pseudoCore = p.anchor.length ? p.anchor : p.list.filter(id => O.deckable(gm, id));
  pseudo.core = pseudoCore;
  let theme = []; try { theme = O.candidatesFor(gm, map, pseudo, rules).list.map(r => r.id).slice(0, HELD_THEME * wide); } catch (e) { theme = []; }
  const strong = p.held.filter(id => !theme.includes(id)).sort((a, b) => ((contrib[b] != null ? contrib[b] : -1) - (contrib[a] != null ? contrib[a] : -1)) || (a < b ? -1 : 1)).slice(0, HELD_STRONG * wide);
  const pool = uniq(p.anchor.concat(theme, strong)).sort();
  const all = T3.focusesFor(gm, pool, rules, null), have = id => all.find(f => f.id === id);
  // the focuses must be reachable from the anchor too: a focus that only the held cards carry is the held cards' deck, not the map's
  // and must be fillable under the 4-copy rule (economy 6 copies needs 2+ makers, big 8 needs 2+ costly cards, swarm 14 needs 4+ cheap cards)
  const anchorSet = new Set(p.anchor), room = f => f.cards.reduce((t, id) => t + Math.min(RULE.maxCopies, O.capOf(gm, id)), 0);
  const fit = f => f && f.cards && (!p.anchor.length || f.cards.some(id => anchorSet.has(id))) && room(f) >= f.need;
  const chosen = PRIORITY.map(have).filter(fit); const fam = all.filter(f => /^family:/.test(f.id) && fit(f));
  const focuses = chosen.concat(fam).slice(0, MAX_FOCUS).map(f => f.id).concat(['open']);
  const at = id => T3.attrs(gm, id), A = (p.anchor.length ? p.anchor : pool).map(at), costs = A.map(a => a.cost);
  const facts = { listSize: p.list.length, anchor: p.anchor.length, cost: { min: Math.min(...costs), max: Math.max(...costs), avg: Math.round(costs.reduce((t, c) => t + c, 0) / costs.length * 100) / 100,
    curve: costs.reduce((m, c) => (m[c] = (m[c] || 0) + 1, m), {}) }, generators: A.filter(a => a.gen).map(a => a.id), stoneMetal: A.filter(a => a.stone || a.metal).map(a => a.id + (a.metal ? ' (metal ' + a.metal + ')' : ' (stone ' + a.stone + ')')),
    families: all.filter(f => /^family:/.test(f.id)).map(f => f.id.replace('family:', '') + ' ' + f.cards.length), high: A.filter(a => a.cost >= Math.max(2, Math.max(...costs) - 1)).map(a => a.id) };
  return { id: map.id, num: G.mapNumberOf(map.id), side: map.sub ? map.parent : null, name: map.name, opens: G.mapUnlockNumberOf ? G.mapUnlockNumberOf(map.id) : null, cap: p.cap,
    anchor: p.anchor, anchorMin: p.anchor.length ? ANCHOR_MIN : 0, anchorDropped: p.anchorDropped, heldTheme: theme, heldStrong: strong, pool, fightOnly: p.fightOnly, focuses, focusesAvailable: all.map(f => f.id), facts };
}
function readPlan() { return fs.existsSync(PLAN) ? JSON.parse(fs.readFileSync(PLAN, 'utf8')) : { about: null, maps: {} }; }
function writePlan(j) { fs.writeFileSync(PLAN, JSON.stringify(j, null, 1) + '\n'); }
const ABOUT = 'Package DECK1 (2026-10-30, owner step 4): per map the pool (anchor = its list (no SPECIAL since PROLIST 2026-11-22); the held shortlist), its facts, the focuses searched, the decks found and their PRO ids. tools/opt/deck1_2026_10_30.js; report docs/balance/deck1-2026-10-30.md.';

function outFileOf(gm, map) { return path.join(OUTDIR, `bench-deck-map${String(gm.G.mapNumberOf(map.id)).padStart(2, '0')}-${map.id}-${DATE}.json`); }

async function main(argv) {
  const cmd = argv[0], a = argv.slice(1), opt = {};
  while (a.length) { const k = a.shift(); if (k === '--maps' || k === '--map') opt.maps = a.shift(); else if (k === '--force') opt.force = true; else if (k === '--dry') opt.dry = true; else if (k === '--budget') opt.budget = +a.shift(); else throw new Error('unknown option ' + k); }
  const gm = O.loadGame(ROOT), G = gm.G, rules = O.loadRules(ROOT);
  if (cmd === 'plan') {
    const j = readPlan(), contrib = loadContrib(); j.about = ABOUT; j.rule = Object.assign({}, RULE, { anchorMin: ANCHOR_MIN, heldTheme: HELD_THEME, heldStrong: HELD_STRONG, level: LEVEL, budget: BUDGET, finalGames: FINAL });
    for (const m of selectMaps(gm, opt.maps)) { const old = j.maps[m.id] || {}; j.maps[m.id] = Object.assign(planMap(gm, m, rules, contrib), old.result ? { result: old.result } : {});
      const x = j.maps[m.id]; console.log(`${x.side ? '  side' : 'Map'} ${x.num} ${x.id} ${x.name}: anchor ${x.anchor.length}, pool ${x.pool.length}, cost ${x.facts.cost.min}-${x.facts.cost.max} (avg ${x.facts.cost.avg}), gens ${x.facts.generators.length}, s/m ${x.facts.stoneMetal.length}; focuses ${x.focuses.join(', ')}`); }
    writePlan(j); console.log('-> ' + path.relative(ROOT, PLAN)); return;
  }
  if (cmd === 'run') {
    const j = readPlan(); if (!opt.maps) throw new Error('run --map <id or number>');
    const maps = /^\d+$/.test(opt.maps) ? mapsUpTo20(gm, mapRange(opt.maps)) : [G.CONQUEST_MAPS.find(m => m.id === opt.maps)];
    for (const m of maps) { const x = j.maps[m.id]; if (!x) throw new Error('no plan for ' + m.id + ' (run plan first)'); const f = outFileOf(gm, m);
      if (fs.existsSync(f) && !opt.force) { console.log(m.id + ': done (' + path.relative(ROOT, f) + '); --force re-runs'); continue; }
      await T3.main({ map: m.id, mode: 'map-true', pool: x.pool, anchor: x.anchor.length ? x.anchor : null, anchorMin: x.anchorMin, focus: x.focuses, level: LEVEL, budget: opt.budget || BUDGET, finalGames: FINAL,
        maxUnique: RULE.maxUnique, maxCopies: RULE.maxCopies, size: RULE.size, seed: 'deck1', workers: 2, out: OUTDIR, tag: DATE }); }
    return;
  }
  if (cmd === 'apply') return apply(gm, opt);
  if (cmd === 'check') { const p = checkAll(gm); p.forEach(x => console.log('problem: ' + x)); console.log(p.length ? p.length + ' problem(s)' : 'ok'); if (p.length) process.exitCode = 1; return; }
  console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 10).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
}

// ---------------------------------------------------------------- apply: the decks become the map's PRO decks
function apply(gm, opt) {
  const G = gm.G, j = readPlan(), file = JSON.parse(fs.readFileSync(PRO_FILE, 'utf8')), ren = P.renamedIds(gm), invalid = [];
  for (const m of selectMaps(gm, opt.maps)) {
    const f = outFileOf(gm, m); if (!fs.existsSync(f)) { console.log(m.id + ': no run yet'); continue; }
    const res = JSON.parse(fs.readFileSync(f, 'utf8')), x = j.maps[m.id], pools = deck1Pools(gm, m), field = P.averageField(gm, m);
    const old = file.maps[m.id] || null;
    // the previous decks, checked against the DECK1 rule (the map's current list + held, 6/4) and kept under `history`
    const isD1 = e => e.source && e.source.mode === 'deck1'; // a re-apply replaces DECK1's own decks without filing them in history
    const prevPro = old ? (old.pro || []).filter(e => !isD1(e)) : [], prevB = old ? (old.bpro || []) : [];
    prevPro.concat(prevB).forEach(e => { const d = P.renameDeck(e.deck, ren), probs = deck1Problems(gm, m, d, pools), listProbs = probs.filter(s => !/different cards|\(at most \d+\)$/.test(s));
      invalid.push({ map: m.id, id: e.id, kind: /BPRO/.test(e.id) ? 'bpro' : 'pro', cards: Object.keys(d).length, over64: probs.length > listProbs.length, offList: listProbs }); });
    // "hard" decks only: a focus whose best deck scores under max(50%, the map's best - 15 points) is left out (kept in the run file and
    // reported: that focus does not make a hard deck from this map's cards); at least the best 2, at most 4
    const best = res.decks[0].score, floor = Math.max(0.5, best - HARD_GAP);
    const decks = res.decks.filter((d, i) => i < 2 || d.score >= floor).slice(0, 4), prefix = P.proPrefix(gm, m);
    if (x) x.leftOut = res.decks.filter(d => !decks.includes(d)).map(d => ({ focus: d.focus, score: d.score, why: `under ${Math.round(floor * 1000) / 10}%` }));
    const pro = decks.map((d, i) => { const id = `${prefix}-PRO-${i + 1}`, deck = Object.fromEntries(Object.keys(d.deck).sort().map(k => [k, d.deck[k]]));
      return { id, name: id, focus: d.focus, labels: d.labels, level: LEVEL, leaders: P.leadersFor(gm, m, deck), deck,
        source: { file: path.relative(ROOT, f), mode: 'deck1', tool: res.tool, reproduce: res.reproduce, score: d.score, ci: d.ci, avgLumber: d.avgLumber, generated: res.generated }, h2h: null,
        later: [] }; });
    const entry = old ? JSON.parse(JSON.stringify(old)) : { map: G.mapNumberOf(m.id), side: m.sub ? m.parent : undefined, name: m.name, field: Object.assign({}, field, { summary: P.fieldSummary(gm, field) }), pro: [], bpro: [], replaced: [], skipped: [], notes: [] };
    entry.history = (entry.history || []).concat(prevPro.length ? [{ package: 'DECK1', on: DATE, why: 'replaced by the DECK1 decks (owner step 4: 6 different cards, 4 copies, a focus each)', pro: prevPro }] : []);
    entry.pro = pro; entry.notes = (entry.notes || []).filter(s => !/^DECK1: /.test(s)).concat(['DECK1: ' + pro.length + ' focused decks (' + pro.map(p => p.id + ' ' + p.focus).join(', ') + '); the previous PRO decks are under history']);
    file.maps[m.id] = entry;
    if (x) x.result = { file: path.relative(ROOT, f), pro: pro.map(p => ({ id: p.id, focus: p.focus, labels: p.labels, score: p.source.score, ci: p.source.ci, deck: p.deck, leaders: p.leaders })) };
    console.log(`${m.id}: ${pro.map(p => p.id + ' ' + p.focus + ' ' + p.source.score).join('; ')}`);
  }
  const order = Object.keys(file.maps).sort((a, b) => file.maps[a].map - file.maps[b].map || (file.maps[a].side ? 1 : 0) - (file.maps[b].side ? 1 : 0) || (a < b ? -1 : 1)), maps2 = {}; order.forEach(k => { maps2[k] = file.maps[k]; }); file.maps = maps2;
  file.updated = DATE; file.deck1 = { rule: Object.assign({}, RULE, { anchorMin: ANCHOR_MIN }), tool: 'tools/opt/deck1_2026_10_30.js', note: 'PRO decks of Maps 0-20 and their side maps with their own list rebuilt by DECK1 (owner step 4); BPRO decks unchanged (decision DECK1-2).' };
  // 2026-11-02 (BAL10): a re-apply of some maps keeps the other maps' invalidOld rows
  const doneIds = new Set(selectMaps(gm, opt.maps).map(m => m.id)); j.invalidOld = (j.invalidOld || []).filter(v => !doneIds.has(v.map)).concat(invalid);
  if (opt.dry) { console.log(JSON.stringify(invalid.filter(v => v.offList.length), null, 1)); return; }
  fs.writeFileSync(PRO_FILE, JSON.stringify(file, null, 1) + '\n'); writePlan(j); console.log('-> ' + path.relative(ROOT, PRO_FILE) + ' (rebuild the game to bake it in)');
}
// every PRO deck (the `pro` lists of Maps 0-20 and their side maps): 20 cards, the rarity and top-rank caps, the 6/4 rule, the DECK1 pool rule
function checkAll(gm) {
  const G = gm.G, file = JSON.parse(fs.readFileSync(PRO_FILE, 'utf8')), out = [];
  Object.keys(file.maps).forEach(id => { const ent = file.maps[id], m = G.CONQUEST_MAPS.find(x => x.id === id); if (!m) { out.push(id + ': no such map'); return; }
    if (G.mapNumberOf(id) > 20) return; const pools = deck1Pools(gm, m);
    (ent.pro || []).forEach(e => { P.deckProblems(gm, e.deck, e.leaders).concat(deck1Problems(gm, m, e.deck, pools)).forEach(p => out.push(`${e.id}: ${p}`));
      if (!e.focus) out.push(e.id + ': no focus'); });
    (ent.bpro || []).forEach(e => P.deckProblems(gm, e.deck, e.leaders).concat(O.mapRuleProblems(gm, m, e.deck, 'bpro')).forEach(p => out.push(`${e.id}: ${p}`))); });
  return out;
}
module.exports = { deck1Pools, deck1Problems, planMap, checkAll, mapsUpTo20, RULE, ANCHOR_MIN };
if (require.main === module) main(process.argv.slice(2)).catch(e => { console.error(e && e.stack || e); process.exit(1); });
