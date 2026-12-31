#!/usr/bin/env node
// Skirmish rough balance pass (2026-10-18, package SKB, owner 15:56: "Have you done a card balance pass for all cards, then a
// skirmish rough balancing pass. as long it's not auto winnable or always loseable.").
//
// Plays every Conquest fight the way the game builds it today, not the way the older tools approximated it:
//   - the enemy bramble from arena_app.js itself (skirmishCastle: the map's castle and its passive, its level by kind, Map 0's base
//     bramble, Health = the bramble's own (hqHp only lowers it), the Shield by rule (ruleShieldOf) or the node's shieldOverride);
//   - the fight's rules from fightRules (day / night, Mist, Tide, wind, darkness, volcano, terrain) and its leaders / leader grants;
//   - the enemy deck at its road level (levelledEnemyDeck: Lv 2 from Map 5, +1 every 5 maps, bosses +1), endless-dungeon floors'
//     +4% a floor;
//   - aiAim on, the CPU at its real level (cpuAiLevelForNode: Map 21+ Smartest, Map 5+ elite / boss Smart, else Basic), your seat
//     at Smart, as simulateSkirmishVsDeck(…, {level}) does in the skirmish editor.
// The functions are read out of arena_app.js (by tools/lib_bramble.js), so a rule change there is measured here without a copy to keep
// in step. Since 2026-10-19 (W2) one fight is simulateReferenceFight in arena_app.js itself: the skirmish editor's "This map, new-player
// win rate" panel plays the very same games (the same seeds, 9100 + 37g), so the panel's 30 games are this tool's first 30.
//
// Your deck is the reference deck for that point of the road (arena_app.js referenceDeckFor / WINRATE_REF_DECKS,
// docs/winrate-reference-decks-2026-10-19.md):
//   Map 0                 the Otter starter (+ tutorial rewards)
//   Map N (1-24)          the Road deck built for Map N by `decks` from Base + every earlier main map's rewards (no packs); a side map
//                         plays its parent's deck; past the last built map, the last deck
// A come-back-later fight uses the deck of the map it counts as (nodeMapNumber: T-2/T-3/T-4 = 1/8/18, the Old Bramble = 17).
// (The 2026-10-18 pass used the curve's Mid-road deck on Maps 10-17 and its Strong deck, with pack cards and a Map 19 reward in it,
// on Maps 18-24.) Your cards play at referencePlayerLevel(map): the road CPU's own skirmish level (Lv 1 to Map 4, Lv 2 from Map 5,
// +1 every 5 maps) inside the Forge's level gates (the 2026-10-18 pass: Lv 1 everywhere). Your bramble is the plain 30 Health castle.
//
//   node tools/skirmish_pass.js decks [--from=1] [--to=24] [--keep]   (--keep, 2026-10-19 CB: the map's current deck is a candidate too)
//        builds the Road decks for those maps (each starts from the one before) and
//        writes them into arena_app.js (WINRATE_REF_DECKS) and docs/balance/skirmish-pass-decks.json (the report); rebuild index.html after
//        (2026-12-03, ROAD50) --pool=walk: from the cards the BAL24 players hold there (packs, rewards, faction track; see walkPoolAt);
//        --out=<file>: the decks go to that record only, arena_app.js untouched (Maps 25-50: tools/road50/ref_decks.sh)
//        (2026-12-14, BALROAD3) --repair: keep each map's current deck and swap only the cards a player cannot hold there (see buildRoadDeck)
//   node tools/skirmish_pass.js measure [games=40] [shard nshards] [--tag=before] [--only=a,b] [--seed=K] [--ref=ref2]   (PREF: a reference set)
//        appends one JSON line per fight to docs/balance/skirmish-pass-<tag>.jsonl (resumable; delete a fight's line to re-measure
//        it). Seeds 9100 + 37g, or K + 37g with --seed (the pass's "fresh seeds" check used 5100).
//   node tools/skirmish_pass.js tune [games=40] [--from=before] [--only=a,b] [--seed=7300] [--fixes=skirmish-pass-fixes] [shard nshards]
//        for each outlier (> 92% or < 12%) in the --from file tries, in order: CPU deck moves of up to 2 copies (swap / more copies /
//        add / remove, inside the road's rarity cap and the map's theme, a fight's namesake kept), then a shieldOverride, then a lower
//        bramble Health; appends to docs/balance/<fixes>.jsonl
//   node tools/skirmish_pass.js order [games] [--from=after] [--fixes=skirmish-pass-order]
//        the same tune for an elite / boss that the stage deck beats more often than its map's skirmishes (ceiling: their mean - 5)
//   node tools/skirmish_pass.js curve [games=60] [--from=r2-before] [--fixes=road-curve-fixes] [--main]   (2026-10-19, R2) tunes each fight
//        outside its road-curve green band (arena_app.js skirmishTargetBand) toward its target: deck moves, then Shield, then Health
//   node tools/skirmish_pass.js snapshot [--out=road-curve-nodes-after]   every fight's deck / overrides / bramble to docs/balance/<out>.json
//   (measure --main: Maps 0-24's own fights only; each measured row carries its curve target, band and green / easy / hard)
//   node tools/skirmish_pass.js apply [--fixes=skirmish-pass-fixes]   writes those fixes into arena_app.js
//   node tools/skirmish_pass.js list           prints the fights and their stage decks
// The 2026-10-18 pass: docs/skirmish-pass-2026-10-18.md; its rounds are in docs/balance/skirmish-pass-tune-log.jsonl.
// Babel Spire floors are not covered (their decks are rated, levelled to 11-20 and rebuilt at load; tune them with TOWER_* instead).
'use strict';
require('./lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const E = require(path.join(ROOT, 'bramblewood-engine.js'));
const APP = path.join(ROOT, 'arena_app.js');
const NL = require(path.join(ROOT, 'tools', 'road50', 'no_levels.js')); // 2026-12-04 (ROAD53): no per-fight Enemy level on the road
const src = fs.readFileSync(APP, 'utf8');
const argv = process.argv.slice(2), CMD = argv[0] || 'list';
const nums = argv.filter(a=> /^\d+$/.test(a)).map(Number);
const N = nums[0] || 40, SHARD = nums[1] || 0, NSH = nums[2] || 1;
const opt = (k, d)=>{ const a = argv.find(x=> x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const ONLY = opt('only', '').split(',').filter(Boolean);
const LO = 0.12, HI = 0.92; // the pass's band: not always losable, not auto-winnable
const KEEP_CURRENT = argv.includes('--keep'); // decks: the map's current deck is a candidate (2026-10-19, package CB)
const SEED_REC = opt('seed-rec', '') ? JSON.parse(fs.readFileSync(path.resolve(ROOT, opt('seed-rec')), 'utf8')) : null; // GUESTDECK2: decks --seed-rec=<record.json>
const REPAIR = argv.includes('--repair'); // decks: swap only the cards not held there (2026-12-14, BALROAD3)
// 2026-12-15 (BALROAD5): --refresh=a,b (with --repair) re-picks those cards' slots as if stale, the card a candidate; --repair-games=N games a fight (24)
const REFRESH = new Set((opt('refresh', '') || '').split(',').filter(Boolean)), REPAIR_GAMES = +opt('repair-games', 24);
const TUNE_SEED = +opt('seed', 7300);
// tune's trials play other seeds than measure's (9100), so a fix isn't fitted to the seeds it is reported on

// ---- the game's own functions, read out of arena_app.js by tools/lib_bramble.js (2026-10-19, W2: this file had its own copy of the
// reader; one copy now, and it carries the map win-rate panel's reference player, so this tool and the panel play the same fight)
const B = require('./lib_bramble.js'), G = B.G, CARD_DEFS_BASELINE = B.CARD_DEFS_BASELINE, CHARACTER_DEFS = B.CHARACTER_DEFS;
const MAPS = G.CONQUEST_MAPS;
// 2026-10-25 (package PREF, REF-2): --ref=<set> plays a reference set from docs/balance/ref/ (baked into arena_app.js REF_DECK_SETS by
// tools/opt/ref_decks.js) instead of the map's reference deck: `measure 40 --ref=ref2 --tag=ref2`. 'map' (the default) is the usual deck.
const RP = require(path.join(ROOT, 'tools', 'opt', 'ref_pool.js')); // BAL6: per-map reference sets
const REF_ARG = argv.some(a=> a === '--ref' || a.startsWith('--ref=')); // 2026-12-18 (REF4160): any --ref, --ref=map too, turns the series reference off
const REF_SET = (()=>{ const v = opt('ref', null) || (argv.includes('--ref') ? argv[argv.indexOf('--ref') + 1] : null); if(!v || v === 'map') return null;
  if(v === 'fave') return v; // 2026-12-18 (package EVAL2): the Fave set, 8 decks a map (tools/eval2/fave_decks.js measureFight; --bite adds the field bite)
  if(!G.REF_DECK_SETS[v] && !RP.toolSetIds(ROOT).includes(v)) throw new Error('--ref: no reference set ' + v + ' (known: ' + G.refSetIds().concat(RP.toolSetIds(ROOT)).join(', ') + ')'); return v; })();
// 2026-10-27 (package BAL6, K17): a per-map set (docs/balance/ref/ref-pool.json, "decks" by map) is not baked into the game; its map's deck goes
// in as the trial deck, which plays at the Map reference's level (referencePlayerLevel)
const REF_TOOL_SET = REF_SET && REF_SET !== 'fave' && !G.REF_DECK_SETS[REF_SET] ? RP.loadSet(ROOT, REF_SET) : null;

// ---- the fights
const mains = MAPS.filter(m=> !m.sub);
const DUNGEON_FLOORS = [1, 10, 25, 50]; // endless dungeons: two plain floors and two Kings (every 10th floor is a mini-boss)
function fights(){
  const out = [];
  for(const m of MAPS){
    if(m.reserved || m.tower) continue;
    const no = G.mapNumberOf(m.id); if(no == null) continue;
    const sibs = MAPS.filter(x=> x.sub && x.parent === m.parent && !x.endless);
    m.nodes.forEach((n, i)=>{
      if(!n.deck || !Object.keys(n.deck).length) return;
      const k = n.kind || 'skirmish'; if(k === 'tutorial' || k === 'raidboss') return;
      if(m.endless && !DUNGEON_FLOORS.includes(n.floor)) return;
      const code = n.code || (m.sub ? `${no}-${String.fromCharCode(65 + Math.max(0, sibs.indexOf(m)))}-${i+1}` : `${no}-${i+1}`);
      const stageMap = G.nodeMapNumber(n);
      // 2026-12-16 (BALROAD10, owner 12-16 22:50: the road is Maps 0-40): unlock = the map number it opens after (a side map can open later than
      // its parent), so tools/ci/road_summary.js splits rows into Maps 0-20 and 21-40 the way --maxmap counts them
      const unlock = G.mapUnlockNumberOf ? (G.mapUnlockNumberOf(m.id) || 0) : 0;
      out.push({map: m.id, mapNo: no, unlock, side: !!m.sub, endless: !!m.endless, mapName: m.name, key: n.key, code, kind: k, name: n.name || n.key, stageMap, m, n});
    });
  }
  return out;
}
// The stage deck (2026-10-19, W2): the game's referenceDeckFor (arena_app.js), the same one the skirmish editor's win-rate panel plays.
const stageOf = f=>{ const r = G.referenceDeckFor(f.map, f.n); return r.stage === 'starter' ? 'starter' : 'road ' + r.deckMap; };
// ---- decks
// The Road decks: built the way tools/difficulty_curve.js builds Mid-road and Strong, from what the game says you own
// arriving at that map (expectedPlayerDeck's pool: Base + every earlier map's rewards, no packs): cards ranked by their measured
// win rate (docs/balance/card-balance.json), Lumber makers in when the deck has 2+ Lumber cards, then a hill-climb that keeps a
// one-card swap only if the deck wins more across that map's own fights. (expectedPlayerDeck's own top 20 by stat score is all
// 0-Lumber chaff, 0% from Map 5 on, so it doesn't stand in for a player.) A trial deck plays at that map's reference card level.
// 2026-10-19 (W2): the decks live in arena_app.js (WINRATE_REF_DECKS, read by the panel and by measure / tune here); `decks` writes them
// there and keeps docs/balance/skirmish-pass-decks.json as the report (pool size, score on the map's own fights, card names).
const DECKS_FILE = path.join(ROOT, 'docs', 'balance', 'skirmish-pass-decks.json');
const stageDeck = f=>{ const r = G.referenceDeckFor(f.map, f.n); return {stage: r.stage, deck: r.deck, deckMap: r.deckMap, level: r.level}; };
const BAL = {}; try{ (JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/balance/card-balance.json'), 'utf8')).rows || []).forEach(r=> BAL[r.id] = r.winRate); }catch(e){}
// 2026-10-19 (package TH): the pool cards placed by the thematic pass are live now but not in the card pass's report yet: their own
// measures (package AN's pool report, the GI examples' tune) on the same yardstick
try{ JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/balance/card-pool-2026-10-19.json'), 'utf8')).forEach(r=>{ if(BAL[r.id] == null) BAL[r.id] = r.winRate; }); }catch(e){}
try{ JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/balance/thematic-gi-tune-2026-10-19.json'), 'utf8')).forEach(r=>{ if(BAL[r.id] == null) BAL[r.id] = r.winRate; }); }catch(e){}
const DCAP = {devlegendary:1, devancient:1, eventlegendary:1, legendary:1, mythic:1, ancient:1, unique:1, questunique:1, epic:2, heroic:2, veryrare:3, superrare:3, rare:4, uncommon:5};
const playableCard = c=> c && !c.token && !c.test && !c.hallOfFame && !c.hero && c.cardType !== 'materia' && c.cardType !== 'equipment' && c.id !== 'wandering-traveller' && c.id !== 'missingno' && !(c.effects||{}).leader && !(c.archetypes||[]).includes('Leader') && !(c.source && c.source.kind === 'secret');
const isLumberMaker = id=>{ const e = (CARD_DEFS_BASELINE[id]||{}).effects || {}; return !!(e.onSpawnGold || e.onReadyGold || e.bounty || (e.triggers||[]).some(t=> t && (t.do === 'gainGold' || t.do === 'gainLumber' || (t.do === 'gain' && (t.resource||'lumber') === 'lumber')))); };
// 2026-12-03 (package ROAD50 phase 2a; coordinator 12-03: the Maps 25-50 decks "from the cards a player could hold by each map: their map lists,
// rewards, packs and faction track"): decks --pool=walk takes the cards at least 6 of the 10 BAL24 players hold arriving at the map
// (tools/opt/ref5_prog.js walk, seeds bal24-1 .. bal24-10: the game's own economy, packs opened by rollPackCards, the Otters' faction track), each up
// to the copies the middle player owns (Base and starter cards unlimited). The default (--pool=road) stays Maps 0-24's: Base + earlier maps' rewards.
// 2026-12-24 (GUESTDECK2, decision GUESTDECK1-1): the walk is the PG one (ref5_prog walk {pg: true}: no Base card unless given, the real starting
// deck and the tutorial's faction cards, reward cards at a mid player's rank), so a copy counts once; --walk=legacy is ROAD50's pre-PG walk
// (Maps 25-50's records of 2026-12-03 / 12-17); --side=hummingbirds walks the other faction
const POOL_KIND = opt('pool', 'road'), WALK_K = 10, walkPools = {}, WALK_PG = opt('walk', 'pg') !== 'legacy', WALK_SIDE = opt('side', 'otters');
function walkPoolAt(mapNo){
  if(walkPools[mapNo]) return walkPools[mapNo];
  const R5 = require('./opt/ref5_prog.js'), copies = {};
  for(let k = 1; k <= WALK_K; k++){ const st = R5.walk('bal24-' + k, mapNo, ()=> null, {pg: WALK_PG, side: WALK_SIDE}); Object.keys(st.owned).forEach(id=> (copies[id] = copies[id] || []).push(st.unlimited.has(id) ? 99 : st.owned[id])); }
  const out = {}; Object.keys(copies).filter(id=> copies[id].length * 2 > WALK_K).forEach(id=>{ const c = copies[id].concat(Array(WALK_K - copies[id].length).fill(0)).sort((a, b)=> a - b); out[id] = c[WALK_K / 2 - 1]; });
  return walkPools[mapNo] = out;
}
function ownedAt(mapNo){ // expectedPlayerDeck's pool arriving at main map mapNo
  if(POOL_KIND === 'walk'){ G.resetOverlay(); const defs = G.getCardDefs(); return Object.keys(walkPoolAt(mapNo)).filter(id=> CARD_DEFS_BASELINE[id] && playableCard(defs[id])); } // ROAD50
  const owned = new Set(); G.resetOverlay(); const defs = G.getCardDefs();
  Object.keys(defs).forEach(id=>{ const d = defs[id]; if(playableCard(d) && (G.cardSourceOf ? G.cardSourceOf(d).kind : 'base') === 'base') owned.add(id); });
  for(const m of mains.slice(0, mapNo)) m.nodes.forEach(n=> G.nodeRewardCardIds(m.id, n.key).forEach(id=> owned.add(id)));
  return [...owned].filter(id=> playableCard(defs[id]));
}
function buildRoadDeck(mapNo, fightsOfMap, seed, prev){
  const strength = id=> BAL[id] != null ? BAL[id] : 40 + power(id) * 2;
  const ids = ownedAt(mapNo).sort((a, b)=> strength(b) - strength(a) || (a < b ? -1 : 1));
  // ROAD50 (2026-12-03): --pool=walk, the copies held; and the game's copy ladder (maxCopiesForRarity: a Rare 3, a Very Rare 2), which DCAP above
  // predates (Maps 1-24's decks hold 4 of some Rares, e.g. Otter Centurion)
  // GUESTDECK2 (2026-12-24): with the PG walk the copies held and the game's ladder decide (PG-1: 5 Commons), not the old 4-copy cap
  const cap = id=> Math.min(POOL_KIND === 'walk' && WALK_PG ? 5 : 4, DCAP[CARD_DEFS_BASELINE[id].rarity] || 10, G.maxCopiesForRarity(CARD_DEFS_BASELINE[id].rarity), POOL_KIND === 'walk' ? walkPoolAt(mapNo)[id] || 0 : 4);
  const fill = start=>{ const deck = Object.assign({}, start||{}); let n = deckSize(deck); for(const id of ids){ if(deck[id]) continue; const k = Math.min(cap(id), 20 - n); if(k <= 0) break; deck[id] = k; n += k; } return deck; };
  // 2026-12-14 (BALROAD3): --repair keeps the map's current deck and replaces only the cards a player cannot hold there, copy for copy,
  // each by the owned card (of the 12 strongest not in the deck) that scores best on the map's fights at 24 games a fight; a card under its
  // copy cap leaves the rest to fill(). SKPREM1 made the Common Starfish and the Peregrine Falcon Map 23 / 24 pack cards; a deck that is more
  // than half stale (MAPS2's re-key left Map 9 a late map's deck) is built anew below.
  const cur0 = REPAIR && G.WINRATE_REF_DECKS.road[mapNo] ? Object.assign({}, G.WINRATE_REF_DECKS.road[mapNo]) : null, own0 = new Set(ids), staleOf = d=> Object.keys(d).filter(id=> !own0.has(id) || REFRESH.has(id));
  if(cur0 && staleOf(cur0).reduce((t, id)=> t + cur0[id], 0) <= 10){
    const sc24 = d=> fightsOfMap.reduce((t, f)=> t + measure(f, null, REPAIR_GAMES, 4100, d).win, 0), swaps = []; let d0 = cur0, s0 = null;
    for(const out of staleOf(cur0).sort((a, b)=> cur0[b] - cur0[a] || (a < b ? -1 : 1))){ const base = Object.assign({}, d0); delete base[out]; let bst = null;
      for(const inn of new Set([...ids.filter(id=> !base[id]).slice(0, 12), ...(REFRESH.has(out) && own0.has(out) ? [out] : [])])){ const t = fill(Object.assign({}, base, {[inn]: Math.min(cur0[out], cap(inn))})), sc = sc24(t); if(!bst || sc > bst.sc) bst = {sc, t, inn}; }
      d0 = bst.t; s0 = bst.sc; swaps.push(`${out} x${cur0[out]} -> ${bst.inn} x${bst.t[bst.inn]}`); }
    return {pool: ids.length, score: s0 == null ? null : Math.round(s0 / fightsOfMap.length * 10) / 10, repaired: swaps, cards: Object.entries(d0).map(([id, n])=> ({id, name: CARD_DEFS_BASELINE[id].name, n}))};
  }
  let deck = fill();
  if(Object.keys(deck).filter(id=> (CARD_DEFS_BASELINE[id].cost||0) >= 2).length >= 2){ const lum = ids.filter(isLumberMaker).slice(0, 2); deck = fill(Object.fromEntries(lum.map(id=> [id, Math.min(3, cap(id))]))); }
  const score = d=> fightsOfMap.reduce((t, f)=> t + measure(f, null, 12, 4100, d).win, 0);
  let best = score(deck); if(prev){ const p = Object.fromEntries(prev.cards.map(c=> [c.id, c.n])), held = POOL_KIND !== 'walk' || Object.entries(p).every(([id, k])=> ids.includes(id) && k <= cap(id)); /* ROAD50: --pool=walk, only a deck the player holds */
    const ps = held ? score(p) : -1; if(ps > best){ best = ps; deck = p; } } /* the pool only grows, so last map's deck is a candidate */
  // 2026-10-19 (package CB, --keep): the map's current deck is a candidate too (when every card of it is still owned there), so a rebuild
  // after a card pass keeps a deck unless the search finds a better one, instead of reshuffling every map
  // 2026-12-24 (GUESTDECK2): --seed-rec=<record> (decks) makes that record's deck for this map the current one (a second pass on GitHub, whose shards
  // build maps apart: each map then meets its own and the map before's first-pass decks, as the one-after-another build does)
  const curDeck = SEED_REC && SEED_REC.road && SEED_REC.road[mapNo] ? Object.fromEntries(SEED_REC.road[mapNo].cards.map(c=> [c.id, c.n])) : KEEP_CURRENT ? G.WINRATE_REF_DECKS.road[mapNo] : null;
  if(curDeck){ const cur = Object.assign({}, curDeck), own = new Set(ids);
    if(Object.keys(cur).every(id=> own.has(id) && cur[id] <= cap(id)) && deckSize(cur) === 20){ const cs = score(cur); if(cs >= best){ best = cs; deck = cur; } } }
  const rnd = E.mulberry32(seed), top = ids.slice(0, 40);
  for(let it = 0; it < 40; it++){
    const cur = Object.keys(deck), out = cur[Math.floor(rnd() * cur.length)];
    const inn = top.filter(id=> !deck[id])[Math.floor(rnd() * Math.min(25, top.length))]; if(!inn) continue;
    const trial = Object.assign({}, deck), k = trial[out]; delete trial[out]; trial[inn] = Math.min(k, cap(inn));
    const filled = deckSize(trial) < 20 ? fill(trial) : trial;
    const sc = score(filled); if(sc > best){ best = sc; deck = filled; }
  }
  return {pool: ids.length, score: Math.round(best / fightsOfMap.length * 10) / 10, cards: Object.entries(deck).map(([id, n])=> ({id, name: CARD_DEFS_BASELINE[id].name, n}))};
}

// ---- one fight, as startConquestMatch builds it, played by the game's own simulateReferenceFight (2026-10-19, W2: the same function
// as the skirmish editor's win-rate panel; it also gives the fight its leader grants, which this tool's copy had commented out)
function measure(f, node, games, seed0, deckOverride){
  node = node || f.n; G.NODE_MAP_HINT.set(node, f.map);
  if(REF_SET === 'fave' && !deckOverride) return require('./eval2/fave_decks.js').measureFight(G, f, node, games, seed0 || 9100, {bite: argv.includes('--bite')}); // EVAL2
  // 2026-12-18 (package REF4160, SERIES1-1): a fight whose reference map sits in a road series (arena_app.js ROAD_CURVE_SERIES, Map 41+) plays the
  // series reference, the fixed best decks of the series before (tools/ref4160/series_ref.js measureFight), unless --ref names a set (--ref=map: the map's own deck)
  if(!deckOverride && !REF_ARG && G.roadCurveSeries){ const S = G.roadCurveSeries(G.referenceDeckFor(f.map, node).mapNo);
    if(S && S.ref) return require('./ref4160/series_ref.js').measureFight(G, f, node, games, seed0 || 9100, `docs/balance/ref4160/series-ref-${S.ref}.json`); }
  if(!deckOverride && REF_TOOL_SET) deckOverride = RP.deckFor(REF_TOOL_SET, G.referenceDeckFor(f.map, node).mapNo); // BAL6: a per-map set
  const r = G.simulateReferenceFight(f.map, node, games, {seed0: seed0 || 9100, deck: deckOverride || null, refSet: REF_SET}); // BAL6: with a deck in hand the game ignores refSet (referenceFightSetup), so a per-map set plays its deck // PREF: --ref=ref2 plays that reference set
  return {win: Math.round(r.wins / games * 1000) / 10, loss: Math.round(r.losses / games * 1000) / 10, rounds: r.avgRounds == null ? null : Math.round(r.avgRounds * 10) / 10,
    hpLost: Math.round(r.hpLost * 1000) / 10, cpu: r.cpu, stage: r.stage === 'road' ? 'road ' + r.deckMap : r.stage, level: r.level, hp: r.hp, shield: r.shield, overridden: r.overridden};
}
const verdict = w=> w > HI * 100 ? 'easy' : w < LO * 100 ? 'hard' : 'ok';
// 2026-12-04 (ROAD53): the hqHp (bramble units, before BRAMBLE_SCALE) that plays Health h, so a Health search is in the game's own scale
const hqHpPlaying = h=> Math.round(h / G.BRAMBLE_SCALE);

// ---- fixes: CPU deck tweak, then shieldOverride, then bramble Health
const typesOf = id=> [...((CARD_DEFS_BASELINE[id]||{}).archetypes||[]), ...((CARD_DEFS_BASELINE[id]||{}).species||[])];
const power = id=> G.skirmishCardScore(CARD_DEFS_BASELINE[id] || {});
const KEEP = new Set(['dromedary']); // the owner's new card walks in a Glass Dunes skirmish (tests/decisions-2026-10-18.js 8)
const RARE_UP = new Set(['epic','heroic','unique','questunique','legendary','mythic','ancient','devlegendary','devancient','eventlegendary']);
// How strong a card is: its measured win rate from the card pass (docs/balance/card-balance.json), else the stat score.
const strengthOf = id=> BAL[id] != null ? BAL[id] : 40 + power(id) * 2;
const MAP_BIOME = (()=>{ try{ return eval('(' + src.slice(src.indexOf('const MAP_BIOME_OF = ') + 'const MAP_BIOME_OF = '.length, src.indexOf('};', src.indexOf('const MAP_BIOME_OF = ')) + 1) + ')'); }catch(e){ return {}; } })();
const mainOf = m=> m.sub ? MAPS.find(x=> x.id === m.parent) : m;
// The cards a fight may take in, keeping the theme: the cards of this map's own fights (and its parent's / side maps'), the cards of
// same-biome maps two either side of it, and cards of the map's three main types from maps two back to one ahead. All within the
// road's rarity cap for the map the fight is on (tests/road-rarity-2026-10-16.js); never a token.
function themedPool(f){
  const m = f.m, main = mainOf(m), i = mains.indexOf(main), tally = {};
  const family = MAPS.filter(mm=> !mm.reserved && !mm.tower && (mm === m || mm === main || (mm.sub && mm.parent === main.id)));
  family.forEach(mm=> mm.nodes.forEach(x=> Object.entries(x.deck||{}).forEach(([id, c])=> typesOf(id).forEach(t=> tally[t] = (tally[t]||0) + c))));
  const top = new Set(Object.entries(tally).filter(([t])=> !['Structure','Leader','Bird','Beast','Mammal'].includes(t)).sort((a,b)=> b[1]-a[1]).slice(0, 3).map(([t])=> t));
  const near = (mm, lo, hi)=>{ const j = mains.indexOf(mainOf(mm)); return j >= i - lo && j <= i + hi; };
  const cardsOf = list=> list.flatMap(mm=> mm.nodes.filter(x=> x.kind !== 'raidboss' && x.kind !== 'tutorial').flatMap(x=> Object.keys(x.deck||{})));
  const own = cardsOf(family);
  const biome = MAP_BIOME[m.id] || MAP_BIOME[main.id];
  const sameBiome = cardsOf(MAPS.filter(mm=> !mm.reserved && !mm.tower && biome && (MAP_BIOME[mm.id] || MAP_BIOME[mainOf(mm).id]) === biome && near(mm, 2, 2)));
  const typed = cardsOf(MAPS.filter(mm=> !mm.reserved && !mm.tower && near(mm, 2, 1))).filter(id=> typesOf(id).some(t=> top.has(t)));
  return [...new Set([...own, ...sameBiome, ...typed])]
    .filter(id=> CARD_DEFS_BASELINE[id] && !CARD_DEFS_BASELINE[id].token && G.roadRarityOk(CARD_DEFS_BASELINE[id].rarity, f.mapNo, f.kind)) // the cap counts the map the fight is on
    .filter(id=> !TH || !TH.offThemeFor(f.map, f.n, id)) // 2026-10-19 (package TH): never a card off the map's theme (tools/thematic_pass_2026_10_19.js THEMES)
    .filter(id=> !KEEP_LEADERS || !otherFightsReward(f, id)) // 2026-10-24 (package DF3, --keep-leaders): never another fight's own reward card (11-1 took 11-A-4's Wound Reaver)
    .filter(id=> !POOL_ONLY || mapPoolOf(f).has(id) || (f.n.deck || {})[id]); // 2026-10-24 (package BAL3, --pool): the map's own pool
}
// 2026-10-19 (package TH, the thematic pass): the map identities, so the tuner's moves stay on theme (the R2 retune had brought in e.g.
// Badger Berserkers on nine maps and Pelican Divers in every Gannet Cliffs fight)
let TH = null; try{ TH = require('./thematic_pass_2026_10_19.js'); }catch(e){ console.log('no thematic pass:', e.message); }
const deckSize = d=> Object.values(d).reduce((a, b)=> a + b, 0);
// 2026-10-24 (package DF3, DF-4's retune of Maps 7, 11 and 14): --keep-leaders keeps a fight's leaders (skirmishLeadersOf: its showcase or
// the Auto pick) in its deck, since a fight pays the leader it is led by and the battle rating counts it double (the 10-19 R2 moves took
// 11-2's own Eagle-Owl Quartermaster out of 11-2), and keeps other fights' reward cards out of the pool.
const KEEP_LEADERS = argv.includes('--keep-leaders');
// 2026-10-25 (package PRO3, EN8-10's road check: "the smallest change first: swap a card or drop a copy ... Keep first-clear cards and deck
// sizes"): --keep-first keeps a fight's own first-clear cards (nodeFirstClearCardIds, e.g. 8-1's Quarry Mole, RP3) in its deck, and
// --keep-size takes only moves that leave the deck's card count as it was (swaps; no add, no remove).
const KEEP_FIRST = argv.includes('--keep-first'), KEEP_SIZE = argv.includes('--keep-size');
// 2026-11-05 (package BAL16, IDEA-EARLY-5): a fight built around a two-card combo (docs/balance/bal16/decks-plan-2026-11-05.json `combos`)
// keeps both combo cards like its first-clear cards, so a retune does not take the combo apart
const BAL16_COMBOS = (()=>{ try{ return JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'balance', 'bal16', 'decks-plan-2026-11-05.json'), 'utf8')).combos || {}; }catch(e){ return {}; } })();
// 2026-12-16 (BALROAD7): lib_bramble has no nodeFirstClearCardIds, so this read only the exclusive cards (nodeRewardCardIds): the first clear's
// pack card (the node's firstCard, else SKIRMISH_FIRST_PACK_CARDS; arena_app.js nodeFirstPackCardIds) is kept too (6-2's Raft Spider)
const FIRST_PACK = (()=>{ const i = src.indexOf('const SKIRMISH_FIRST_PACK_CARDS = {'), out = {}; if(i < 0) return out;
  src.slice(i, src.indexOf('\n};', i)).replace(/'([^']+:[^']+)': *'([a-z0-9-]+)'/g, (m, k, id)=>{ out[k] = id; return m; }); return out; })();
const firstClearOf = f=>{ if(f._first) return f._first; let ids = []; try{ ids = (G.nodeFirstClearCardIds || G.nodeRewardCardIds)(f.map, f.key) || []; }catch(e){} if(BAL16_COMBOS[f.key]) ids = ids.concat(Object.keys(BAL16_COMBOS[f.key].cards));
  ids = ids.concat([].concat(f.n.firstCard != null ? f.n.firstCard : FIRST_PACK[f.map + ':' + f.key] || []).filter(x=> typeof x === 'string')); return (f._first = new Set(ids)); };
const keptLeader = (f, id)=>{ if(KEEP_FIRST && firstClearOf(f).has(id)) return true; if(!KEEP_LEADERS) return false; try{ return G.skirmishLeadersOf(f.n, f.map).includes(id); }catch(e){ return false; } };
const otherFightsReward = (f, id)=>{ const s = (CARD_DEFS_BASELINE[id] || {}).source; return !!(s && s.kind === 'map' && s.node && !(s.id === f.map && s.node === f.key)); };
// Candidate moves of up to two copies, most promising first. A fight's namesake (Epic and up, or its showcase card) is never taken out.
// Too easy: the deck's weakest card makes way for a stronger themed one, or the strongest card it has gets more copies, or (under 20
// cards) a strong themed card is added. Too hard: the strongest card makes way for a weaker one from the map's own fights, or loses
// copies.
function deckMoves(f, deck, easy){
  const defs = CARD_DEFS_BASELINE, cap = id=> Math.min(4, G.maxCopiesForRarity(defs[id].rarity));
  const ids = Object.keys(deck).filter(id=> defs[id]).sort((a, b)=> strengthOf(b) - strengthOf(a));
  const movable = ids.filter(id=> !RARE_UP.has(defs[id].rarity) && id !== f.n.showcase && !keptLeader(f, id) && !KEEP.has(id));
  const pool = themedPool(f).filter(id=> !RARE_UP.has(defs[id].rarity) || deck[id]);
  const moves = [];
  if(easy){
    const weak = movable.slice(-2).reverse();
    const strong = pool.filter(id=> (deck[id]||0) < cap(id) && !weak.includes(id)).sort((a, b)=> strengthOf(b) - strengthOf(a)).slice(0, 3);
    strong.forEach(inn=> weak.forEach(out=> moves.push({type:'swap', out, inn, k: Math.min(2, deck[out], cap(inn) - (deck[inn]||0))})));
    ids.filter(id=> deck[id] < cap(id)).slice(0, 2).forEach(inn=> weak.filter(out=> out !== inn).slice(0, 1).forEach(out=> moves.push({type:'more', out, inn, k: Math.min(2, deck[out], cap(inn) - deck[inn])})));
    // a small deck runs dry (the CPU gets no loop cards on the road), so a deck under 16 cards grows first
    const adds = deckSize(deck) <= 18 ? strong.slice(0, 2).concat(ids.filter(id=> deck[id] < cap(id)).slice(0, 1)).map(inn=> ({type:'add', inn, k: Math.min(2, cap(inn) - (deck[inn]||0))})) : [];
    if(deckSize(deck) < 16) moves.unshift(...adds); else moves.push(...adds);
  } else {
    const strongest = movable.slice(0, 2);
    const ownIds = new Set(MAPS.filter(mm=> mm === f.m || mm === mainOf(f.m) || (mm.sub && mm.parent === mainOf(f.m).id)).flatMap(mm=> mm.nodes.flatMap(x=> Object.keys(x.deck||{}))));
    const weak = pool.filter(id=> ownIds.has(id) && !strongest.includes(id) && (deck[id]||0) < cap(id)).sort((a, b)=> strengthOf(a) - strengthOf(b)).slice(0, 3);
    weak.forEach(inn=> strongest.forEach(out=> moves.push({type:'swap', out, inn, k: Math.min(2, deck[out], cap(inn) - (deck[inn]||0))})));
    if(deckSize(deck) > 8) strongest.forEach(out=> moves.push({type:'remove', out, k: Math.min(2, deck[out])}));
  }
  return moves.filter(mv=> mv.k > 0);
}
// Maps 21-40: a quarter or more of a skirmish deck is Rare or better (tests/road-rarity-2026-10-16.js)
const rareStep = id=> ['common','uncommon','starter','quest'].indexOf(CARD_DEFS_BASELINE[id].rarity || 'common') < 0;
function rareQuarterOk(f, deck, was){ if(f.mapNo < 21 || f.mapNo > 40 || f.kind !== 'skirmish' || f.endless) return true;
  const share = d=>{ const tot = deckSize(d), r = Object.entries(d).reduce((a, [id, k])=> a + (rareStep(id) ? k : 0), 0); return tot > 0 ? r / tot : 0; };
  // 2026-10-24 (package BAL3): a deck already under a quarter may move if its Rare share does not fall (was: no move at all, so 21-1 .. 24-3
  // could not be tuned)
  return share(deck) >= 0.25 || (was != null && share(deck) >= share(was) - 1e-9); }
// 2026-10-24 (package BAL3, BAL2-3: "deck moves within each map's pool / theme / copy limits / 5-7 distinct cards"):
//   --pool      a card coming in is from the fight's map pool (canonical/map-pools.json: the main map's MAP + SPECIAL tiers, a submap fight's
//               own SUBMAP tier too), or already in the deck;
//   --distinct  a skirmish keeps 5-6 different cards (7 only where it already has 7: "a 7 is rare, and only with a clear leader"); an elite or
//               boss at most max(8, its count) and at least min(5, its count) (SK, SK-3; elites are not covered by the 5-7 rule).
const POOL_ONLY = argv.includes('--pool'), DISTINCT = argv.includes('--distinct');
const MAP_POOLS = (()=>{ try{ return JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'map-pools.json'), 'utf8')).maps || {}; }catch(e){ return {}; } })();
const NORM_POOL = (()=>{ try{ return require('./lib_map_pools.js').normalizeEntry; }catch(e){ return x=> x; } })();
function mapPoolOf(f){ if(f._pool) return f._pool; const main = f.m.sub ? f.m.parent : f.m.id, e = NORM_POOL(MAP_POOLS[main] || {});
  return (f._pool = new Set([...(e.cards || []), ...(f.m.sub ? ((e.submaps || {})[f.m.id] || []) : []), ...(e.special || [])])); }
// 2026-11-02 (package BAL10): --strict, for a retune after BAL9's cut-card rule and BAL7's K14 rule: a card coming in must be on the fight's
// own list (tools/lib_map_pools.js fightPool: a side map's SUBMAP + SPECIAL, not its parent's MAP tier, which --pool allows), and a move may
// not add a K14 problem (tools/bal7_k14_decks_2026_10_28.js violations: a card not unique to the map at most 1 copy, 6 such copies in all)
const STRICT = argv.includes('--strict');
let K14T = null; const k14Count = (f, deck)=>{ K14T = K14T || require('./bal7_k14_decks_2026_10_28.js'); return K14T.violations(f, deck).length; };
function strictPoolOf(f){ if(f._spool) return f._spool; const LPm = require('./lib_map_pools.js'); return (f._spool = LPm.fightPool({maps: MAP_POOLS}, f.map, f.m.sub ? f.m.parent : null) || new Set()); }
function distinctOk(f, deck, was){ if(!DISTINCT) return true; const n = Object.keys(deck).length, n0 = Object.keys(was).length;
  if(f.kind === 'skirmish') return n >= Math.min(5, n0) && n <= (n0 >= 7 ? n0 : 6); // a deck over 7 may only shrink
  return n >= Math.min(5, n0) && n <= Math.max(8, n0); }
function applyMove(deck, mv){
  const d = Object.assign({}, deck), k = mv.k || 1;
  if(mv.out){ d[mv.out] -= k; if(d[mv.out] <= 0) delete d[mv.out]; }
  if(mv.inn) d[mv.inn] = (d[mv.inn]||0) + k;
  return d;
}
// a little margin, so a fix doesn't sit on the edge; `top` lowers the ceiling (the `order` pass: an elite or boss under its map's skirmishes)
let TOP = HI * 100 - 4;
const inBand = w=> w >= LO * 100 + 3 && w <= TOP;
function tune(f, before, top){
  TOP = top != null ? top : HI * 100 - 4;
  const easy = before.win > TOP, trail = [];
  let node = f.n, cur = measure(f, null, N, TUNE_SEED); trail.push({what: "start", win: cur.win}); // the same seeds as every trial below
  const tryNode = (nn, what)=>{ const r = measure(f, nn, N, TUNE_SEED); trail.push({what, win: r.win}); return r; };
  // 1. CPU deck: up to four (too easy) or three (too hard) moves, each kept only if it moves the win rate the right way
  for(let step = 0; step < (easy ? 4 : 3) && !inBand(cur.win); step++){
    let best = null;
    for(const mv of deckMoves(f, node.deck, easy).slice(0, 7)){
      const nd = applyMove(node.deck, mv); if(!rareQuarterOk(f, nd)) continue; const nn = Object.assign({}, node, {deck: nd}); const r = tryNode(nn, mv);
      const gain = easy ? cur.win - r.win : r.win - cur.win;
      const over = easy ? r.win < (TOP < HI * 100 - 4 ? Math.max(LO * 100 + 3, TOP - 25) : 50) : r.win > 65; // a light touch: don't swing a fight to the far side of the road's curve
      if(gain > 2 && !over && (!best || Math.abs(r.win - (easy ? 80 : 30)) < Math.abs(best.r.win - (easy ? 80 : 30)))) best = {mv, nn, r};
      if(best && inBand(best.r.win)) break;
    }
    if(!best) break; node = best.nn; cur = best.r; (node._moves = (node._moves || []).concat([best.mv]));
  }
  const moves = node._moves || [];
  // 2. Shield: an override searched between 0 and the rule x 4 (at least 40)
  let shield = null;
  if(!inBand(cur.win) && (easy || cur.shield > 0)){
    const rule = G.ruleShieldOf(node), base = cur.shield;
    let lo = easy ? base + 1 : 0, hi = easy ? Math.max(60, rule * 5, base + 40) : Math.max(0, base - 1), best = null;
    for(let it = 0; it < 7 && lo <= hi; it++){
      const s = Math.floor((lo + hi) / 2), nn = Object.assign({}, node, {shieldOverride: s}); const r = tryNode(nn, {shield: s});
      if(inBand(r.win) && (!best || Math.abs(s - base) < Math.abs(best.s - base))) best = {s, r, nn};
      if(r.win > TOP) lo = s + 1; else if(r.win < LO * 100 + 3) hi = s - 1; else { if(easy) hi = s - 1; else lo = s + 1; } // in band: look for a lighter touch
    }
    if(!best && !easy){ const nn = Object.assign({}, node, {shieldOverride: 0}); const r = tryNode(nn, {shield: 0}); best = {s: 0, r, nn}; }
    if(best && (inBand(best.r.win) || !easy)){ node = best.nn; cur = best.r; shield = best.s; }
  }
  // 3. Health (only lower: hqHp can't raise a bramble past its own Health)
  // 2026-12-04 (ROAD53): h is the Health the fight plays (cur.hp, at BRAMBLE_SCALE); hqHp is written in bramble units (the game halves it
  // again in skirmishCastle). Was: hqHp searched up to cur.hp - 1, so every cut played under half the bramble's Health
  let hqHp = null;
  if(!inBand(cur.win) && !easy){
    let lo = 3, hi = cur.hp - 1, best = null;
    for(let it = 0; it < 6 && lo <= hi; it++){
      const h = Math.floor((lo + hi) / 2), v = hqHpPlaying(h), nn = Object.assign({}, node, {hqHp: v}); const r = tryNode(nn, {hqHp: v});
      if(inBand(r.win) && (!best || h > best.h)) best = {h, v, r, nn};
      if(r.win < LO * 100 + 3) hi = h - 1; else lo = h + 1;
    }
    if(best){ node = best.nn; cur = best.r; hqHp = best.v; }
  }
  return {moves, deck: moves.length ? node.deck : null, shieldOverride: shield, hqHp, after: cur, trail};
}

// ---- the road curve (2026-10-19, package R2; owner 20:39: "The balance should be such that the constructed deck wins in the green zone
// for every map it's in. Maybe if there are 10 skirmishes, it starts at 90%, and drops to 60%. Then at the boss fight, <50%."). The
// target and its green band are the game's own (arena_app.js roadCurveTarget / skirmishTargetBand, the win-rate panel's colours): 90%
// for a map's first fight down to 60% before its boss, elites on the line, a mini-boss that isn't the map's last fight 50%, the
// boss fight 40% (green 30-49%; Map 0's 45%), green ±8 points.
// 2026-10-24 (package BAL3): a challenge skirmish (node.challenge, DF3) aims at its road-curve target minus CHALLENGE_DROP, band +/- 8 (owner
// call DF3-1, "By default yes"), as tools/df3_boons_2026_10_24.js does; the game's skirmishTargetBand gives the plain curve.
const CHALLENGE_DROP = 0.10;
// 2026-12-03 (package ROAD50): the game's ROAD_CURVE_TOL and the line's 5% floor (ROAD_CURVE_LINE.floor), not copies; from Map 21 the line itself falls
// with the map number (arena_app.js roadCurveLine: Map 50 first skirmish 30%, last 20%, mini-boss 18%, boss 12%)
const fightBand = f=>{ const b = G.skirmishTargetBand(f.map, f.n); if(!f.n.challenge || !b.curve) return b; const F = G.ROAD_CURVE_LINE.floor, t = Math.max(F, b.t - CHALLENGE_DROP);
  return Object.assign({}, b, {t, lo: Math.max(F, t - G.ROAD_CURVE_TOL), hi: t + G.ROAD_CURVE_TOL, role: 'challenge', curveT: b.t}); };
const bandOf = (f, win)=>{ const b = fightBand(f), pc = x=> Math.round(x * 1000) / 10;
  return {target: pc(b.t), lo: pc(b.lo), hi: pc(b.hi), role: b.role, curve: !!b.curve, pos: b.pos || null, of: b.of || null,
    green: win == null ? null : win > b.hi * 100 + 1e-9 ? 'easy' : win < b.lo * 100 - 1e-9 ? 'hard' : 'green'}; };
// One fight toward its curve target: CPU deck moves first (each of up to 2 copies, inside the map's theme and the road's rarity cap,
// a fight's Epic+ namesake / showcase card kept; deckMoves above) while the fight is more than 6 points off, then the Shield
// (shieldOverride, searched between 0 and the rule x 5 / +40), then (too hard with no Shield left) a lower bramble Health, then a
// second, shorter round of deck moves if it is still outside its band. Trials play N games on the tune seeds (TUNE_SEED + 37g).
// The curve's moves: too easy, deckMoves' own (a weak card makes way for a stronger themed one, more copies of the strongest, adds);
// too hard, every movable card in turn (strongest first, not only the top two: the card that walls this deck is often not the one with
// the best card-pass score) gives up to 2 copies to the weakest card of the map's own fights, then the top two lose copies.
function curveMoves(f, deck, easy){
  const defs = CARD_DEFS_BASELINE, cap = id=> Math.min(4, G.maxCopiesForRarity(defs[id].rarity));
  if(easy){ // + a small deck (the Quiet Summit's 12-13 card flocks) grows with any of the six strongest themed cards, not only the top three
    const base = deckMoves(f, deck, true).slice(0, 8);
    // + (2026-10-19, R2 round 4) the map's own cards that the deck lacks, by stat score, swapped in for its most-copied cards: the
    // card pass ranks the Quiet Summit's birds over its goats, but a flock of birds there barely scratches your bramble (21-3: 100%
    // with birds, 70% with Map 22's goat deck), so the trials get to try the map's other half too
    const fam = new Set(MAPS.filter(mm=> mm === f.m || mm === mainOf(f.m) || (mm.sub && mm.parent === mainOf(f.m).id)).flatMap(mm=> mm.nodes.filter(x=> x.kind !== 'raidboss').flatMap(x=> Object.keys(x.deck||{}))));
    const pool = themedPool(f), ownNew = pool.filter(id=> fam.has(id) && !deck[id] && !RARE_UP.has(defs[id].rarity)).sort((a, b)=> power(b) - power(a)).slice(0, 4);
    const most = Object.keys(deck).filter(id=> defs[id] && !RARE_UP.has(defs[id].rarity) && id !== f.n.showcase && !keptLeader(f, id) && !KEEP.has(id)).sort((a, b)=> deck[b] - deck[a] || strengthOf(b) - strengthOf(a)).slice(0, 2);
    const own = ownNew.flatMap(inn=> most.map(out=> ({type:'swap', out, inn, k: Math.min(2, deck[out], cap(inn))})));
    if(deckSize(deck) >= 20) return base.slice(0, 6).concat(own).filter(mv=> mv.k > 0).slice(0, 14);
    const seen = new Set(base.filter(m=> m.type === 'add').map(m=> m.inn));
    const extra = pool.filter(id=> !RARE_UP.has(defs[id].rarity) && (deck[id]||0) < cap(id) && !seen.has(id)).sort((a, b)=> strengthOf(b) - strengthOf(a)).slice(0, 6)
      .map(inn=> ({type:'add', inn, k: Math.min(2, cap(inn) - (deck[inn]||0), 20 - deckSize(deck))}));
    const ownAdd = ownNew.map(inn=> ({type:'add', inn, k: Math.min(2, cap(inn), 20 - deckSize(deck))}));
    return base.slice(0, 6).concat(ownAdd, own, extra).filter(mv=> mv.k > 0).slice(0, 16); }
  const ids = Object.keys(deck).filter(id=> defs[id]).sort((a, b)=> strengthOf(b) - strengthOf(a));
  const movable = ids.filter(id=> !RARE_UP.has(defs[id].rarity) && id !== f.n.showcase && !keptLeader(f, id) && !KEEP.has(id));
  const ownIds = new Set(MAPS.filter(mm=> mm === f.m || mm === mainOf(f.m) || (mm.sub && mm.parent === mainOf(f.m).id)).flatMap(mm=> mm.nodes.flatMap(x=> Object.keys(x.deck||{}))));
  const pool = themedPool(f).filter(id=> !RARE_UP.has(defs[id].rarity) && ownIds.has(id)).sort((a, b)=> strengthOf(a) - strengthOf(b));
  const moves = [];
  movable.slice(0, 7).forEach(out=>{ const inn = pool.find(id=> id !== out && (deck[id]||0) < cap(id)); if(inn) moves.push({type:'swap', out, inn, k: Math.min(2, deck[out], cap(inn) - (deck[inn]||0))}); });
  if(deckSize(deck) > 12) movable.slice(0, 2).forEach(out=> moves.push({type:'remove', out, k: Math.min(2, deck[out])}));
  if(WIDE){ // 2026-10-19 (BF3, --wide): a too-hard fight also tries the 2nd and 3rd weakest own-map cards in, and the third strongest out
    const ins = pool.filter(id=> (deck[id]||0) < cap(id)).slice(1, 3);
    movable.slice(0, 5).forEach(out=> ins.forEach(inn=>{ if(inn !== out) moves.push({type:'swap', out, inn, k: Math.min(2, deck[out], cap(inn) - (deck[inn]||0))}); }));
    if(deckSize(deck) > 12 && movable[2]) moves.push({type:'remove', out: movable[2], k: Math.min(2, deck[movable[2]], deckSize(deck) - 12)});
    return moves.filter(mv=> mv.k > 0).slice(0, 20); }
  return moves.filter(mv=> mv.k > 0).slice(0, 9);
}
const SHIELD_CAP = +opt('shieldcap', 0); // --shieldcap=K: an easy fight's Shield goes no higher than the rule x K (at least 40); round 2 used 4
// 2026-10-19 (package LV, the level curve): --rule starts every fight from its bramble on the rule (no shieldOverride, no hqHp), so the
// level curves and the deck carry the difficulty; --shieldx=K then caps a Shield override at the rule x K (2: "none over ~2x the rule"),
// and a lower Health goes no further than --hpfloor (a share of the bramble's own Health, 0.6)
const WIDE = argv.includes('--wide'); // 2026-10-19 (BF3): a wider deck search for the fights still off the curve (round 3)
const DECKS_ONLY = argv.includes('--decks-only'); // 2026-10-19 (BF3): deck moves only (the enemy's level is the owner's schedule)
let SK1m = null; const SK1 = ()=> SK1m || (SK1m = require('./road50/skir1_rules.js')); // 2026-12-03 (ROAD50): skir1's deck rules checked before a curve move is taken
let SKSm = null; const SKS = ()=> SKSm || (SKSm = require('./skspread1_2026_12_06.js')); // 2026-12-15 (BALROAD6): and SKSPREAD2's new-skill spread (okDeck)
const LEVELS = argv.includes('--levels'); // 2026-12-03 (ROAD50): the Enemy level first, then the Shield, then the deck (curveTune)
// 2026-12-04 (ROAD53; owner BAL2-1 "use our agreed philosophy and schedule, not my balancing"): --levels wrote per-fight Enemy levels; it is refused
if(LEVELS){ console.error('--levels: per-fight Enemy levels are off the road (BAL2-1, ROAD53); tune with the Shield and the deck'); process.exit(2); }
const RULE_START = argv.includes('--rule'), SHIELD_X = +opt('shieldx', 0), HP_FLOOR = +opt('hpfloor', 0), HP_UP = argv.includes('--hpup');
const stripRule = n=>{ const c = Object.assign({}, n); delete c.shieldOverride; delete c.hqHp; return c; };
function curveTune(f, band, steps){
  const want = band.t * 100, lo = band.lo * 100, hi = band.hi * 100, AIM = Math.min(4, (hi - lo) / 2 - 1), trail = [];
  const off = w=> Math.abs(w - want), good = w=> off(w) <= AIM && w >= lo && w <= hi;
  // progress: the gap to the target, plus (10 points a whole bramble) how much your bramble is hurt, so a fight stuck at 100% (or 0%)
  // still has a way down (up): a move that makes the CPU hit harder counts before it costs you a game
  const P = (r, easy)=> off(r.win) + 10 * (easy ? 1 - r.hpLost / 100 : r.hpLost / 100);
  const T = (nn, what)=>{ const r = measure(f, nn, N, TUNE_SEED); trail.push({what, win: r.win}); return r; };
  let node = RULE_START ? stripRule(f.n) : f.n, cur = T(node, 'start'); const moves = [];
  const deckRound = (maxSteps, coarse)=>{
    for(let step = 0; step < maxSteps && (coarse ? off(cur.win) > 6 : !good(cur.win)); step++){
      const easy = cur.win > want; let best = null;
      for(let mv of curveMoves(f, node.deck, easy)){
        if(f.code === '18-A-9' && mv.inn === 'quicksand-queen') continue; // 2026-10-19 (BF3): one Queen leads her own fight (tests/pale-desert-2026-10-19.js 3)
        if(mv.inn && TH && TH.offThemeFor(f.map, f.n, mv.inn)) continue; // 2026-10-19 (TH): "more copies" of a capped card (Gannet Cliffs' Pelican Divers) too
        if(POOL_ONLY && mv.inn && !node.deck[mv.inn] && !mapPoolOf(f).has(mv.inn)) continue; // BAL3 --pool
        if(STRICT && mv.inn && !node.deck[mv.inn] && !strictPoolOf(f).has(mv.inn)) continue; // BAL10 --strict: the fight's own list only
        let nd = applyMove(node.deck, mv);
        // BAL3 --distinct: a part swap that would add a different card becomes a whole swap (every copy of the card going out; the card coming
        // in takes as many as its copy cap allows)
        if(DISTINCT && mv.type === 'swap' && nd[mv.out] && !distinctOk(f, nd, f.n.deck)){ const have = node.deck[mv.out], capIn = Math.min(4, G.maxCopiesForRarity(CARD_DEFS_BASELINE[mv.inn].rarity));
          const k = Math.min(have, capIn - (node.deck[mv.inn] || 0)); if(k <= 0) continue; mv = Object.assign({}, mv, {k: have, whole: true, kIn: k});
          nd = Object.assign({}, node.deck); delete nd[mv.out]; nd[mv.inn] = (nd[mv.inn] || 0) + k; }
        if(!rareQuarterOk(f, nd, node.deck) || deckSize(nd) < Math.min(12, deckSize(node.deck))) continue; // never shrink a deck under 12 (a smaller one stays its size)
        if(KEEP_SIZE && deckSize(nd) !== deckSize(node.deck)) continue; // PRO3 --keep-size
        if(!distinctOk(f, nd, f.n.deck)) continue; // BAL3 --distinct (against the fight's deck as it was)
        if(f.n.rules && f.n.rules.boon && E.selfishBoonCount && !E.selfishBoonCount(CARD_DEFS_BASELINE, nd, f.n.rules.boon).on) continue; // BAL3: a challenge deck keeps its selfish boon on (DF3)
        if(Object.entries(nd).some(([id, k])=> k > G.maxCopiesForRarity(CARD_DEFS_BASELINE[id].rarity))) continue; // the copy ladder (BAL2)
        if(STRICT && k14Count(f, nd) > k14Count(f, node.deck)) continue; // BAL10 --strict: BAL7's K14 rule may not get worse
        if(!SK1().ok(f.map, f.key, nd, node.deck) || !SKS().okDeck(f.map, f.key, nd)) continue; // 2026-12-03 (ROAD50): no new break of tests/skir1's deck rules (tools/road50/skir1_rules.js); BALROAD6: nor of SKSPREAD2's
        const nn = Object.assign({}, node, {deck: nd}), r = T(nn, mv);
        if(!best || P(r, easy) < P(best.r, easy)) best = {mv, nn, r};
        if(good(best.r.win)) break;
      }
      if(!best || P(best.r, easy) > P(cur, easy) - 2) break; // each move must close the gap by 2+ points (a saturated fight: by your bramble's damage, P)
      node = best.nn; cur = best.r; moves.push(best.mv);
    }
  };
  let shield = null, hqHp = null;
  const shieldRound = ()=>{
    if(DECKS_ONLY) return; // 2026-10-19 (BF3, owner 16:22): honest levers only, no Shield above the rule
    if(f.map === 'mpd') return; // 2026-10-19 (BF3): the Pale Desert keeps the bramble by rule (tests/pale-desert-2026-10-19.js 3)
    if(good(cur.win)) return;
    const base = cur.shield, easy = cur.win > want, rule = G.ruleShieldOf(node);
    if(!easy && base <= 0) return;
    let a = easy ? base + 1 : 0, b = easy ? (SHIELD_X ? Math.max(base, Math.round(rule * SHIELD_X)) : SHIELD_CAP ? Math.max(base, 40, rule * SHIELD_CAP) : Math.max(40, rule * 5, base + 40)) : base - 1, best = null;
    for(let it = 0; it < 8 && a <= b; it++){
      const sv = Math.floor((a + b) / 2), nn = Object.assign({}, node, {shieldOverride: sv}), r = T(nn, {shield: sv});
      if(!best || off(r.win) < off(best.r.win) || (off(r.win) === off(best.r.win) && Math.abs(sv - base) < Math.abs(best.sv - base))) best = {sv, r, nn};
      if(r.win > want) a = sv + 1; else b = sv - 1;
    }
    if(best && off(best.r.win) < off(cur.win) - 1){ node = best.nn; cur = best.r; shield = best.sv; }
  };
  const hpRound = ()=>{
    if(DECKS_ONLY) return;
    if(good(cur.win) || cur.win > want || cur.shield > 0) return;
    // 2026-12-04 (ROAD53): h is the played Health (cur.hp is at BRAMBLE_SCALE), written as the hqHp that plays it (hqHpPlaying); the
    // --hpfloor share is of the played Health. Was: hqHp searched up to cur.hp - 1, so ROAD50's cuts played at 20-47% of the bramble
    let a = HP_FLOOR ? Math.max(3, Math.round(cur.hp * HP_FLOOR)) : 3, b = cur.hp - 1, best = null;
    for(let it = 0; it < 6 && a <= b; it++){
      const h = Math.floor((a + b) / 2), v = hqHpPlaying(h), nn = Object.assign({}, node, {hqHp: v}), r = T(nn, {hqHp: v});
      if(!best || off(r.win) < off(best.r.win)) best = {h, v, r, nn};
      if(r.win < want) b = h - 1; else a = h + 1;
    }
    if(best && off(best.r.win) < off(cur.win) - 1){ node = best.nn; cur = best.r; hqHp = best.v; }
  };
  // 2026-12-15 (BALROAD6): --hpup: a too-easy fight whose bramble Health was cut (hqHp) gets Health back toward its own before the
  // Shield (the owner's 11-04 rule: no lower bramble Health); at its own Health the hqHp written plays exactly that Health
  const hpUpRound = ()=>{
    if(!HP_UP || good(cur.win) || cur.win < want) return;
    const bare = stripRule(node); G.NODE_MAP_HINT.set(bare, f.map); const own = G.skirmishCastle(bare).hp;
    let a = cur.hp + 1, b = own, best = null;
    for(let it = 0; it < 6 && a <= b; it++){
      const h = Math.floor((a + b) / 2), v = hqHpPlaying(h), nn = Object.assign({}, node, {hqHp: v}), r = T(nn, {hqHp: v});
      if(!best || off(r.win) < off(best.r.win)) best = {h, v, r, nn};
      if(r.win > want) a = h + 1; else b = h - 1;
    }
    if(best && off(best.r.win) < off(cur.win) - 1){ node = best.nn; cur = best.r; hqHp = best.v; }
  };
  // 2026-12-03 (package ROAD50 phase 2b; coordinator 12-03: "Levels and Shield come first, card swaps within the fight's theme and map list
  // second"): --levels searches the fight's Enemy level (node.enemyLevel, the skirmish editor's override; half-level steps, from 3 under to 4
  // over the road's, Lv 0-10) before the Shield and the deck; BOSSLVL1's boss unit still takes the higher of that and its own level
  let enemyLevel;
  const levelRound = ()=>{
    if(good(cur.win) || G.earlyEnemyLevel(f.n) != null) return; // Maps 0 and 1 keep EARLY_ENEMY_LEVEL (EB-3: Map 0's enemies at Level 0)
    const base = G.roadEnemyLevelExact(node), easy = cur.win > want, half = v=> Math.round(v * 2) / 2;
    let a = easy ? half(base) + 0.5 : Math.max(0, half(base) - 3), b = easy ? Math.min(10, half(base) + 4) : half(base) - 0.5, best = null;
    for(let it = 0; it < 5 && a <= b; it++){
      const L = half((a + b) / 2), nn = Object.assign({}, node, {enemyLevel: L}), r = T(nn, {enemyLevel: L});
      if(!best || off(r.win) < off(best.r.win)) best = {L, r, nn};
      if(r.win > want) a = L + 0.5; else b = L - 0.5;
    }
    if(best && off(best.r.win) < off(cur.win) - 1){ node = best.nn; cur = best.r; enemyLevel = best.L; }
  };
  if(LEVELS){ levelRound(); shieldRound(); deckRound(steps || 6, true); hpRound(); if(!good(cur.win)) deckRound(3, false); }
  else { deckRound(steps || 6, true); hpUpRound(); shieldRound(); hpRound();
    if(!good(cur.win)){ deckRound(3, false); shieldRound(); } }
  return {moves, deck: moves.length ? node.deck : null, shieldOverride: shield, hqHp, enemyLevel, after: cur, good: good(cur.win), trail, rule: RULE_START || undefined};
}

// ---- commands
// --main (2026-10-19, R2): the main maps' fights only (Maps 0-24, no side map, no endless floor, no come-back-later fight)
const MAIN_ONLY = argv.includes('--main');
// --maxmap=N (2026-10-25, PRO3): only the fights of Maps 0..N and their side maps
const MAXMAP = opt('maxmap', null) != null ? +opt('maxmap') : null;
// 2026-12-15 (BALROAD6): --only also takes map:key (a key or code alone can name two fights: key 6-4 is Map 7's, code 6-4 Map 6's)
const all = fights().filter(f=> !ONLY.length || ONLY.includes(f.map) || ONLY.includes(f.key) || ONLY.includes(f.code) || ONLY.includes(f.map + ':' + f.key)).filter(f=> !MAIN_ONLY || (!f.side && !f.endless)).filter(f=> MAXMAP == null || Math.max(f.mapNo, G.mapUnlockNumberOf ? (G.mapUnlockNumberOf(f.map) || 0) : 0) <= MAXMAP); // 2026-11-22: a side map that opens after MAXMAP (The Deep Dark, mjd: Map 10's, opens after Map 21) is out (BAL17-2: tune Maps 0-20 only)
const OUTDIR = path.join(ROOT, 'docs', 'balance');
// 2026-12-15 (AGENT2): old measure files in docs/balance are gzipped; <file> reads <file>.gz when only that is there
const readText = f => /\.gz$/.test(f) || (!fs.existsSync(f) && fs.existsSync(f + '.gz')) ? require('zlib').gunzipSync(fs.readFileSync(/\.gz$/.test(f) ? f : f + '.gz')).toString('utf8') : fs.readFileSync(f, 'utf8');
const readJsonl = file=>{ try{ return readText(file).split('\n').filter(Boolean).map(l=> JSON.parse(l)); }catch(e){ return []; } };
const rowOf = (f, extra)=>{ const {m, n, ...row} = f; return Object.assign(row, extra); };
if(CMD === 'moves'){ // 2026-10-24 (package BAL3): the curve's candidate moves for --only fights, and why a move is refused (a debugging aid)
  all.forEach(f=>{ for(const easy of [true, false]){ const mv = curveMoves(f, f.n.deck, easy); console.log(f.code, easy ? 'too easy' : 'too hard', 'themed pool', themedPool(f).length, 'moves', mv.length);
    mv.forEach(m=>{ const nd = applyMove(f.n.deck, m), why = [];
      if(POOL_ONLY && m.inn && !f.n.deck[m.inn] && !mapPoolOf(f).has(m.inn)) why.push('pool'); if(!distinctOk(f, nd, f.n.deck)) why.push('distinct');
      if(m.inn && TH && TH.offThemeFor(f.map, f.n, m.inn)) why.push('theme'); if(deckSize(nd) < Math.min(12, deckSize(f.n.deck))) why.push('size');
      console.log('   ', JSON.stringify(m), why.join(',') || 'ok'); }); } });
} else if(CMD === 'list'){
  all.forEach(f=>{ const sd = stageDeck(f); console.log(`${f.code.padEnd(9)} ${f.map.padEnd(4)} ${f.kind.padEnd(9)} deck ${stageOf(f).padEnd(8)} Lv ${sd.level} cpu ${G.cpuAiLevelForNode(f.map, f.n)}  ${f.name}`); });
  console.log(all.length, 'fights'); console.log('road deck at Map 1:', JSON.stringify(stageDeck(all.find(f=> f.mapNo === 1)).deck));
} else if(CMD === 'decks'){
  // 2026-10-19 (W2): any range of maps (each map's search starts from the deck before it); the result goes into arena_app.js
  const FROM = +opt('from', 1), TO = +opt('to', 24), F = fights(), road = JSON.parse(JSON.stringify(G.WINRATE_REF_DECKS.road));
  // 2026-12-03 (ROAD50 phase 2a): --out=<file> writes the decks to that record only (resumable with --from), arena_app.js untouched; an endless
  // map (The Long Burrow, Map 35) builds no deck; the deck before is the nearest built one (Maps 37-40 are reserved)
  const OUT_FILE = opt('out', null) ? path.resolve(ROOT, opt('out')) : null, REP_FILE = OUT_FILE || DECKS_FILE;
  let rep = {}; try{ rep = JSON.parse(fs.readFileSync(REP_FILE, 'utf8')); }catch(e){}
  rep.road = rep.road || {}; if(SEED_REC) Object.entries(SEED_REC.road || {}).forEach(([k, v])=>{ if(+k < FROM && !rep.road[k]) rep.road[k] = v; }); // GUESTDECK2: the maps before come from --seed rep.note = OUT_FILE ? `Map reference decks, a record (tools/skirmish_pass.js decks --pool=${POOL_KIND} --out); not in the game until baked into arena_app.js WINRATE_REF_DECKS.` : 'Road decks (tools/skirmish_pass.js decks); the game reads them from arena_app.js WINRATE_REF_DECKS. Map 0 plays the Otter starter.';
  if(OUT_FILE) rep.pool = POOL_KIND === 'walk' ? `walk${WALK_PG ? ' (PG, ' + WALK_SIDE + ')' : ' (legacy)'}: the cards at least ${WALK_K / 2 + 1} of ${WALK_K} BAL24 players (tools/opt/ref5_prog.js walk, seeds bal24-1..${WALK_K}) hold arriving at the map, up to the middle player's copies` : 'road: Base + every earlier main map\'s reward cards';
  const asCards = d=> ({cards: Object.entries(d).map(([id, n])=> ({id, name: (CARD_DEFS_BASELINE[id]||{}).name || id, n}))});
  for(let no = FROM; no <= TO; no++){ const t = Date.now(), fm = F.filter(f=> f.mapNo === no && !f.side && !f.endless); if(!fm.length){ console.log('Map', no, 'has no fights'); continue; }
    const pk = Math.max(-1, ...Object.keys(rep.road).map(Number).filter(k=> k < no), ...Object.keys(road).map(Number).filter(k=> k < no));
    const prev = rep.road[pk] || (road[pk] ? asCards(road[pk]) : null);
    const built = buildRoadDeck(no, fm, 900 + no, prev); built.level = G.referencePlayerLevel(no); built.generated = new Date().toISOString().slice(0, 10);
    rep.road[no] = built; road[no] = Object.fromEntries(built.cards.map(c=> [c.id, c.n]));
    console.log(`Map ${no}: ${built.score}% on its own fights at Lv ${built.level}, pool ${built.pool}, ${((Date.now()-t)/1000).toFixed(0)}s:`, built.cards.map(c=> `${c.n}x ${c.name}`).join(', '), built.repaired ? '| repaired: ' + (built.repaired.join('; ') || 'nothing stale') : '');
    fs.writeFileSync(REP_FILE, JSON.stringify(rep, null, 1) + '\n'); if(OUT_FILE) continue;
    const app = fs.readFileSync(APP, 'utf8'), line = 'const WINRATE_REF_DECKS = ' + JSON.stringify({starter: G.WINRATE_REF_DECKS.starter, road}) + ';';
    if(!/^const WINRATE_REF_DECKS = .*;$/m.test(app)) throw new Error('arena_app.js: no WINRATE_REF_DECKS line');
    fs.writeFileSync(APP, app.replace(/^const WINRATE_REF_DECKS = .*;$/m, ()=> line)); }
} else if(CMD === 'measure'){
  const OUT = path.join(OUTDIR, `skirmish-pass-${opt('tag', 'before')}.jsonl`), done = new Set(readJsonl(OUT).map(r=> r.map + ':' + r.key));
  let mine = all.filter((f, i)=> i % NSH === SHARD && !done.has(f.map + ':' + f.key));
  console.log('fights', all.length, 'mine', mine.length);
  const NO_OV = argv.includes('--no-overrides'); // 2026-10-19 (BF3): the bramble by rule everywhere (shieldOverride / hqHp dropped)
  // 2026-10-19 (BF3, owner 16:22: "measure what removing them would do"): --drop-above-rule drops only a Shield override above the rule
  // (hqHp, which only lowers Health, and an override below the rule stay)
  const DROP_ABOVE = argv.includes('--drop-above-rule'), sumOv = v=> Array.isArray(v) ? v.reduce((a, b)=> a + (+b || 0), 0) : (+v || 0);
  const aboveRule = f=>{ const n = f.n; if(n.shieldOverride == null || n.shieldOverride === '') return false; const c = Object.assign({}, n); delete c.shieldOverride; G.NODE_MAP_HINT.set(c, f.map); return sumOv(n.shieldOverride) > G.ruleShieldOf(c); }; // the copy keeps its map (its rule)
  if(DROP_ABOVE) mine = mine.filter(f=> aboveRule(f));
  for(const f of mine){ const t = Date.now(), nn = NO_OV || DROP_ABOVE ? Object.assign({}, f.n) : null; if(nn){ delete nn.shieldOverride; if(NO_OV) delete nn.hqHp; }
    const r = measure(f, nn, N, opt('seed') ? TUNE_SEED : undefined); if(!REF_ARG && !REF_TOOL_SET){ const bg = require('./balroad17/beginner.js').beginnerWins(f.map, nn || f.n, N, opt('seed') ? TUNE_SEED : 9100); if(bg) r.bg = bg; } /* 2026-12-25 (BALROAD17): Maps 0-2's main fights also play the beginner decks (row.bg; tools/ci/road_summary.js prints them) */ /* --seed=K: a fresh seed set (the verify run) */ fs.appendFileSync(OUT, JSON.stringify(rowOf(f, Object.assign(r, {verdict: verdict(r.win), games: N, seed: opt('seed') ? TUNE_SEED : 9100 /* 2026-12-16 (BALROAD9): which seed set, for the report */, ms: Date.now() - t}, bandOf(f, r.win), {deck: f.n.deck /* 2026-10-19 (TH): which deck was measured */}))) + '\n'); }
  console.log('done');
} else if(CMD === 'tune'){
  const before = readJsonl(path.join(OUTDIR, `skirmish-pass-${opt('from', 'before')}.jsonl`));
  const OUT = path.join(OUTDIR, opt('fixes', 'skirmish-pass-fixes') + '.jsonl'), done = new Set(readJsonl(OUT).map(r=> r.map + ':' + r.key));
  const todo = all.filter(f=>{ const b = before.find(r=> r.map === f.map && r.key === f.key); return b && b.verdict !== 'ok' && !f.endless; }).filter((f, i)=> i % NSH === SHARD && !done.has(f.map + ':' + f.key)); // shard first, so two shards started apart never overlap
  console.log('outliers to tune', todo.length);
  for(const f of todo){ const b = before.find(r=> r.map === f.map && r.key === f.key), t = Date.now(), fx = tune(f, b);
    fs.appendFileSync(OUT, JSON.stringify(Object.assign(rowOf(f, {}), {before: b.win, verdict: b.verdict, ms: Date.now() - t}, fx)) + '\n');
    console.log(f.code, b.win, '->', fx.after.win, JSON.stringify(fx.moves), fx.shieldOverride, fx.hqHp); }
} else if(CMD === 'order'){
  // Elites and bosses should sit harder than their map's skirmishes (docs/difficulty-curve-2026-10-03.md): an elite or boss that the
  // stage deck beats more often than the map's skirmishes on average gets the same light-touch tune with its ceiling at that average
  // minus 5 (and never below 40%). Endless dungeon floors are left out.
  const now = readJsonl(path.join(OUTDIR, `skirmish-pass-${opt('from', 'after')}.jsonl`));
  const OUT = path.join(OUTDIR, opt('fixes', 'skirmish-pass-order') + '.jsonl'), done = new Set(readJsonl(OUT).map(r=> r.map + ':' + r.key));
  const skMean = {}; now.filter(r=> r.kind === 'skirmish' && !r.endless).forEach(r=>{ (skMean[r.map] = skMean[r.map] || []).push(r.win); });
  const mean = a=> a && a.length ? a.reduce((x, y)=> x + y, 0) / a.length : null;
  const todo = all.filter(f=>{ if(f.endless || f.kind === 'skirmish') return false; const r = now.find(x=> x.map === f.map && x.key === f.key), m = mean(skMean[f.map]);
    return r && m != null && r.win > Math.max(40, m - 5) && r.win >= LO * 100; }).filter((f, i)=> i % NSH === SHARD && !done.has(f.map + ':' + f.key));
  console.log('elites / bosses over their skirmishes', todo.length);
  for(const f of todo){ const r = now.find(x=> x.map === f.map && x.key === f.key), top = Math.max(40, Math.round(mean(skMean[f.map]) - 5)), t = Date.now(), fx = tune(f, r, top);
    fs.appendFileSync(OUT, JSON.stringify(Object.assign(rowOf(f, {}), {before: r.win, verdict: 'order', top, ms: Date.now() - t}, fx)) + '\n');
    console.log(f.code, r.win, 'top', top, '->', fx.after.win, JSON.stringify(fx.moves), fx.shieldOverride, fx.hqHp); }
} else if(CMD === 'curve'){
  // node tools/skirmish_pass.js curve [games=60] --from=r2-before [--fixes=road-curve-fixes] [--steps=6] [--main] [shard nshards]
  // (2026-10-19, R2): tunes every fight of the --from file that is outside its road-curve band toward its target (curveTune);
  // `apply --fixes=road-curve-fixes` writes the fixes into arena_app.js.
  const before = readJsonl(path.join(OUTDIR, `skirmish-pass-${opt('from', 'r2-before')}.jsonl`));
  const OUT = path.join(OUTDIR, opt('fixes', 'road-curve-fixes') + '.jsonl'), done = new Set(readJsonl(OUT).map(r=> r.map + ':' + r.key));
  const ALLF = argv.includes('--all'); // 2026-10-24 (package BAL3): every fight on the curve, measured at its start on the tune seeds (no --from file)
  const todo = all.filter(f=>{ if(ALLF) return !f.endless && (fightBand(f).curve || argv.includes('--any')); const b = before.find(r=> r.map === f.map && r.key === f.key); if(!b) return false; const bd = bandOf(f, b.win); return (bd.curve || argv.includes('--any')) && bd.green !== 'green' && !f.endless; }) // --any (2026-10-19, LV): the fights off the curve too, toward their older targets
    .filter(f=> !opt('skip', '').split(',').filter(Boolean).includes(f.code)) // 2026-11-05 (BAL16): --skip=2-4 leaves fights with an open owner call alone (CONTENT10-2)
    .filter((f, i)=> i % NSH === SHARD && !done.has(f.map + ':' + f.key));
  console.log('fights off the road curve to tune', todo.length);
  for(const f of todo){ const b = before.find(r=> r.map === f.map && r.key === f.key) || {win: null}, t = Date.now(), band = fightBand(f), fx = curveTune(f, band, +opt('steps', 6));
    fs.appendFileSync(OUT, JSON.stringify(Object.assign(rowOf(f, {}), {before: b.win == null ? fx.trail[0].win : b.win, target: band.t * 100, lo: band.lo * 100, hi: band.hi * 100, role: band.role, ms: Date.now() - t}, fx)) + '\n');
    console.log(f.code, b.win, '-> target', Math.round(band.t * 100), ':', fx.after.win, fx.good ? 'green' : 'OFF', JSON.stringify(fx.moves), fx.shieldOverride, fx.hqHp, fx.enemyLevel == null ? '' : 'Lv ' + fx.enemyLevel); }
} else if(CMD === 'weak'){
  // 2026-11-02 (package BAL11, owner on BAL10-6, 14:10: "help me create the worse deck given the cards in the map list (excluding babies
  // etc.)"): every fight of --from more than --gap (default 20) points under its road-curve target gets its enemy deck built again from its
  // own list (tools/lib_map_pools.js fightPool, as curve --strict), choosing the deck that brings it into its band: deliberately weaker cards.
  //   node tools/skirmish_pass.js weak [games=40] --from=<tag> --fixes=<name> [--gap=20] [--contrib=<tag>] [--only=...] [--maxmap=20] [shard nshards]
  // The rules: no Baby card (kind baby), no egg, no token, test or leader-only card, within the road's rarity cap, never another fight's
  // reward card; the fight's leaders, first-clear cards and showcase keep their copies; the deck keeps its size; 5-6 different cards in a
  // skirmish (7 only where it had 7), 5..max(8, n) in an elite / boss; the copy ladder and the top-rank caps; BAL7's K14 (a card not unique to
  // the map at most 1 copy, 6 such copies in all) may not get worse. A card's strength: its per-copy contribution in the map's own context
  // (docs/balance/bench-contrib-map*-<map>-*<contrib tag>.json, tools/bench/bench.js contrib --map <id> --all), else the card pass's score.
  // The search: up to 600 legal decks sampled across the strength scale, ordered by predicted strength (copies x per-copy contribution), a
  // bisection between the weakest and the current deck measured on the tune seeds (TUNE_SEED + 37g), then up to 3 one-card steps while the
  // fight is still off its band; a step must close the gap by 2+ points. When the weakest legal deck is still too hard, the weakest deck
  // without K14 is measured too, so a fight K14 alone blocks is reported (k14Blocks) and not changed past K14.
  const before = readJsonl(path.join(OUTDIR, `skirmish-pass-${opt('from', 'bal11-before')}.jsonl`)), GAP = +opt('gap', 20);
  const OUT = path.join(OUTDIR, opt('fixes', 'bal11-weak') + '.jsonl'), done = new Set(readJsonl(OUT).map(r=> r.map + ':' + r.key));
  const K14 = require('./bal7_k14_decks_2026_10_28.js'), defs = CARD_DEFS_BASELINE, BB_RANK = require(path.join(ROOT, 'bramblewood-budget.js'));
  const H32 = s=>{ let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const CTAG = opt('contrib', '2026-11-02-bal11'), contribOf = {};
  const contribFor = mapId=>{ if(contribOf[mapId] !== undefined) return contribOf[mapId]; let m = null;
    const f = fs.readdirSync(OUTDIR).filter(n=> new RegExp(`^bench-contrib-map\\d+-${mapId}-.*${CTAG}\\.json$`).test(n)).sort().pop();
    if(f){ m = {}; JSON.parse(fs.readFileSync(path.join(OUTDIR, f), 'utf8')).cards.forEach(c=>{ m[c.id] = c.perCopy; }); } return (contribOf[mapId] = m); };
  const rowOfBefore = f=> before.find(r=> r.map === f.map && r.key === f.key);
  // 2026-12-15 (BALROAD6): --easy, the other way: fights more than --gap points too easy get a stronger deck from their own list (the strongest
  // legal deck first, then a bisection between the current deck and it); every trial deck also adds no break of skir1's deck rules (SK1)
  const EASY = argv.includes('--easy');
  // 2026-12-15 (BALROAD6): --scan=K: the predicted strength misleads on many lists (weak --easy's "strongest" decks played easier), so the
  // one-card steps go by measure: every movable card for every list card (a whole swap), each at K games, the best 4 again at the full games
  const SCAN = +opt('scan', 0);
  // 2026-12-16 (BALROAD7): --random=K: before the steps, K legal decks of the list drawn at random (any strength), each measured at --scan games
  // (40), the best 6 again at the full games; one-card steps alone stall on fights a single swap does not move (Maps 1-2, Map 6, side 8)
  const RANDOM = +opt('random', 0);
  const todo = all.filter(f=>{ const b = rowOfBefore(f); if(!b || f.endless) return false; const bd = bandOf(f, b.win); return bd.curve && (EASY ? b.win - bd.target > GAP : b.win - bd.target < -GAP); })
    .filter((f, i)=> i % NSH === SHARD && !done.has(f.map + ':' + f.key));
  console.log('fights more than', GAP, 'points too hard:', todo.length);
  const capCopies = id=> G.maxCopiesForRarity(defs[id].rarity);
  const FAMILY_DECKS = f=> f._fam || (f._fam = new Set(MAPS.filter(mm=> mm === f.m || mm.id === f.map).flatMap(mm=> mm.nodes.flatMap(x=> Object.keys(x.deck || {})))));
  for(const f of todo){
    const t0 = Date.now(), b = rowOfBefore(f), band = fightBand(f), want = band.t * 100, lo = band.lo * 100, hi = band.hi * 100, AIM = Math.min(4, (hi - lo) / 2 - 1);
    const off = w=> Math.abs(w - want), good = w=> off(w) <= AIM && w >= lo && w <= hi, deck0 = Object.assign({}, f.n.deck), size = deckSize(deck0), n0 = Object.keys(deck0).length;
    let leaders = []; try{ leaders = G.skirmishLeadersOf(f.n, f.map) || []; }catch(e){}
    const kept = {}; Object.keys(deck0).forEach(id=>{ if(leaders.includes(id) || firstClearOf(f).has(id) || id === f.n.showcase || KEEP.has(id)) kept[id] = deck0[id]; });
    const cmap = contribFor(f.map) || (f.m.sub ? contribFor(f.m.parent) : null);
    const str = id=> cmap && cmap[id] != null ? cmap[id] : (strengthOf(id) - 50) / 1000; // the card pass's scale only where the map has no measure
    const k14Exempt = f.map === 'm1' || /^T-/.test(f.key || ''); // BAL7-2: Map 0 and the tutorial's come-back fights are not under K14
    const U = K14.uniqueOf(f.map), nonUnique = id=> !k14Exempt && !U.has(id) && !leaders.includes(id);
    const pool = [...strictPoolOf(f)].filter(id=>{ const c = defs[id]; return c && !c.token && !c.test && c.kind !== 'baby' && !/^egg-/.test(id) && !(c.effects || {}).leader && playableCard(c)
      && G.roadRarityOk(c.rarity, f.mapNo, f.kind, f.map) && !otherFightsReward(f, id) && !kept[id]
      && !(!(c.source && c.source.kind) && c.rarity !== 'starter' && !FAMILY_DECKS(f).has(id)); }).sort((x, y)=> str(x) - str(y)); // an enemy-only card new to the map's fights would stop being another map's own (K14 uniqueOf)
    const dMin = Math.min(5, n0), dMax = f.kind === 'skirmish' ? (n0 >= 7 ? n0 : 6) : Math.max(8, n0);
    const legal = (d, k14)=>{ const ids = Object.keys(d); if(ids.length < dMin || ids.length > dMax || deckSize(d) !== size) return false;
      if(ids.some(id=> d[id] > capCopies(id))) return false;
      try{ if(BB_RANK && BB_RANK.deckRankBlock && ids.some(id=> BB_RANK.deckRankBlock(Object.assign({}, d, {[id]: d[id] - 1}), id, defs, leaders))) return false; }catch(e){}
      if(f.n.rules && f.n.rules.boon && E.selfishBoonCount && !E.selfishBoonCount(defs, d, f.n.rules.boon).on) return false; // a challenge deck keeps its selfish boon on (DF3)
      // K14 may not get worse: no more problems, and no more non-unique copies than the deck had (when it had more than 6)
      const nuTot = x=> Object.keys(x).filter(nonUnique).reduce((t, id)=> t + x[id], 0);
      // K14's leaders are the deck's own (an Auto leader moves with the deck, and a leader is exempt), so each deck is checked as its own node
      const viol = x=> K14.violations(Object.assign({}, f, {n: Object.assign({}, f.n, {deck: x})}), x);
      if(!SK1().ok(f.map, f.key, d, deck0) || !SKS().okDeck(f.map, f.key, d)) return false;
      return !k14 || k14Exempt || (viol(d).length <= viol(deck0).length && nuTot(d) <= Math.max(6, nuTot(deck0))); };
    const pred = d=> Object.entries(d).reduce((t, [id, k])=> t + k * str(id), 0);
    const rng = E.mulberry32(H32(f.map + ':' + f.key));
    // one sampled deck: the kept cards, then cards drawn around a strength quantile q, their copies spread at random up to their caps
    const sample = (q, k14)=>{ const d = Object.assign({}, kept), nPick = dMin + Math.floor(rng() * (dMax - dMin + 1)) - Object.keys(d).length; if(nPick < 0 || !pool.length) return null;
      const w = pool.map((id, i)=> Math.exp(-Math.pow(i / Math.max(1, pool.length - 1) - q, 2) / 0.04) * (0.5 + rng())), picked = [];
      for(let j = 0; j < nPick; j++){ let tot = 0, r; w.forEach((x, i)=>{ if(!picked.includes(i)) tot += x; }); r = rng() * tot;
        for(let i = 0; i < pool.length; i++){ if(picked.includes(i)) continue; r -= w[i]; if(r <= 0){ picked.push(i); break; } } }
      const ids = picked.map(i=> pool[i]); if(!ids.length && deckSize(d) !== size) return null;
      const capOf = id=> k14 && nonUnique(id) ? 1 : capCopies(id); ids.forEach(id=> d[id] = 1);
      let room = size - deckSize(d), guard = 0; if(room < 0) return null;
      while(room > 0 && guard++ < 200){ const open = ids.filter(id=> d[id] < capOf(id)); if(!open.length) return null; const id = open[Math.floor(rng() * open.length)]; d[id]++; room--; }
      if(k14){ const tot = Object.keys(d).filter(nonUnique).reduce((t, id)=> t + d[id], 0); if(tot > 6 && tot > Object.keys(deck0).filter(nonUnique).reduce((t, id)=> t + deck0[id], 0)) return null; }
      return legal(d, k14) ? d : null; };
    const pickSet = k14=>{ const seen = new Set(), out = []; for(let i = 0; i < 1500 && out.length < 600; i++){ const d = sample(rng(), k14); if(!d) continue; const key = JSON.stringify(Object.keys(d).sort().map(id=> [id, d[id]])); if(seen.has(key)) continue; seen.add(key); out.push({d, p: pred(d)}); }
      return out.sort((x, y)=> x.p - y.p); };
    const T = (d, what)=> Object.assign(measure(f, Object.assign({}, f.n, {deck: d}), N, TUNE_SEED), {what});
    const trail = [], start = T(deck0, 'start'); trail.push({what: 'start', win: start.win, p: Math.round(pred(deck0) * 1000) / 1000});
    let best = {d: deck0, r: start};
    const keepBest = (d, r)=>{ trail.push({what: r.what, win: r.win, p: Math.round(pred(d) * 1000) / 1000, deck: d}); if(off(r.win) < off(best.r.win)) best = {d, r}; };
    const cands = pickSet(true).filter(c=> start.win > want ? c.p > pred(deck0) - 1e-9 : c.p < pred(deck0) + 1e-9);
    let k14Blocks = null, weakest = null, strongest = null;
    if(!cands.length && !good(start.win)){ // no deck of the list fills the fight under K14 (a side map's list is mostly not map-unique): what would it reach without K14?
      const free = pickSet(false); if(free.length){ const r = T(free[0].d, 'weakest without K14 (no K14-legal deck)'); trail.push({what: r.what, win: r.win, p: Math.round(free[0].p * 1000) / 1000, deck: free[0].d});
        k14Blocks = {win: r.win, reaches: r.win >= lo, deck: free[0].d, noLegalDeck: true}; } }
    // drawn with every card up to its copy cap, then held to K14 as legal() does (no worse than the deck): sampling K14's 1-copy cap draws
    // decks of singles, all weaker than a deck that already holds its map's own 4-ofs
    if(RANDOM && !good(start.win)){ const set = pickSet(false).filter(c=> legal(c.d, true)), idx = [...set.keys()];
      for(let i = idx.length - 1; i > 0; i--){ const j = Math.floor(rng() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      // ranked as curve's P: the gap, then (10 points a whole bramble) your bramble's damage, so a fight stuck at 100% still ranks its decks
      const P = r=> off(r.win) + 10 * (start.win > want ? 1 - r.hpLost / 100 : r.hpLost / 100);
      const screened = idx.slice(0, RANDOM).map(i=>{ const r = measure(f, Object.assign({}, f.n, {deck: set[i].d}), SCAN || 40, TUNE_SEED); return {d: set[i].d, w: r.win, p: P(r)}; });
      screened.sort((x, y)=> x.p - y.p).slice(0, 6).forEach((c, j)=>{ const r = T(c.d, 'random ' + j); trail.push({what: r.what, win: r.win, screen: c.w, deck: c.d}); if(off(r.win) < off(best.r.win)) best = {d: c.d, r}; });
      trail.push({what: 'random screened', n: screened.length, of: set.length}); }
    if((cands.length || SCAN) && !good(start.win)){
      const easy = start.win > want; let a = 0, z = cands.length - 1;
      if(SCAN){ /* the measured steps below */ } else if(!easy){ // too hard: the weakest legal deck first (is the band reachable at all?), then bisect between it and the current deck
        weakest = T(cands[0].d, 'weakest legal'); keepBest(cands[0].d, weakest);
        if(weakest.win < want - AIM){ // still too hard with the weakest legal deck: would the band be reachable without K14?
          const free = pickSet(false); if(free.length && free[0].p < cands[0].p - 1e-9){ const r = T(free[0].d, 'weakest without K14'); trail.push({what: r.what, win: r.win, p: Math.round(free[0].p * 1000) / 1000, deck: free[0].d});
            k14Blocks = {win: r.win, reaches: r.win >= lo, deck: free[0].d}; }
        } else { z = cands.length - 1; a = 0; let it = 0;
          while(z - a > 1 && it++ < 6 && !good(best.r.win)){ const mid = Math.floor((a + z) / 2), r = T(cands[mid].d, 'bisect ' + mid + '/' + cands.length); keepBest(cands[mid].d, r);
            if(r.win > want) a = mid; else z = mid; } }
      } else { // too easy (BALROAD6): the strongest legal deck first, then bisect between the current deck (-1) and it
        strongest = T(cands[z].d, 'strongest legal'); keepBest(cands[z].d, strongest); a = -1; let it = 0;
        if(strongest.win < want + AIM) while(z - a > 1 && it++ < 6 && !good(best.r.win)){ const mid = Math.floor((a + z) / 2), r = T(cands[mid].d, 'bisect ' + mid + '/' + cands.length); keepBest(cands[mid].d, r);
          if(r.win > want) a = mid; else z = mid; }
      }
      // one-card steps around the best deck: its strongest movable card for a weaker list card (too hard) or the reverse (too easy)
      for(let step = 0; step < 3 && !good(best.r.win); step++){
        const tooHard = best.r.win < want, d = best.d, movable = Object.keys(d).filter(id=> !kept[id]).sort((x, y)=> tooHard ? str(y) - str(x) : str(x) - str(y)).slice(0, SCAN ? 99 : 2);
        const ins = pool.filter(id=> !d[id]).sort((x, y)=> tooHard ? str(x) - str(y) : str(y) - str(x)).slice(0, SCAN ? 999 : 3); let stepBest = null; const screened = [];
        for(const out of movable) for(const inn of ins){ const nd = Object.assign({}, d), k = nd[out]; delete nd[out]; const cap = nonUnique(inn) ? 1 : capCopies(inn); nd[inn] = Math.min(k, cap);
          let room = size - deckSize(nd); for(const id of Object.keys(nd).filter(x=> !kept[x]).sort((x, y)=> tooHard ? str(x) - str(y) : str(y) - str(x))){ if(room <= 0) break; const c = nonUnique(id) ? 1 : capCopies(id), add = Math.min(room, c - nd[id]); if(add > 0){ nd[id] += add; room -= add; } }
          if(room !== 0 || !legal(nd, true)) continue;
          if(SCAN){ const r = measure(f, Object.assign({}, f.n, {deck: nd}), SCAN, TUNE_SEED); screened.push({d: nd, w: r.win, what: `step: ${out} -> ${inn}`}); continue; }
          const r = T(nd, `step: ${out} -> ${inn}`); trail.push({what: r.what, win: r.win, p: Math.round(pred(nd) * 1000) / 1000});
          if(!stepBest || off(r.win) < off(stepBest.r.win)) stepBest = {d: nd, r}; if(good(r.win)) break; }
        if(SCAN) screened.sort((x, y)=> off(x.w) - off(y.w)).slice(0, 4).forEach(c=>{ const r = T(c.d, c.what); trail.push({what: r.what, win: r.win, screen: c.w, deck: c.d}); if(!stepBest || off(r.win) < off(stepBest.r.win)) stepBest = {d: c.d, r}; });
        if(SCAN) trail.push({what: 'screened', n: screened.length});
        if(!stepBest || off(stepBest.r.win) > off(best.r.win) - 2) break; best = stepBest;
      }
    }
    const changed = best.d !== deck0 && off(best.r.win) <= off(start.win) - 2;
    const row = Object.assign(rowOf(f, {}), {before: b.win, target: want, lo, hi, role: band.role, ms: Date.now() - t0, tool: 'weak', start: start.win, contrib: cmap ? CTAG : 'strengthOf',
      pool: pool.length, candidates: cands.length, kept, deck: changed ? best.d : null, after: changed ? best.r : start, good: good(best.r.win), weakest: weakest && weakest.win, strongest: strongest && strongest.win, k14Blocks, trail});
    fs.appendFileSync(OUT, JSON.stringify(row) + '\n');
    console.log(f.code, 'before', b.win, 'tune start', start.win, '-> target', Math.round(want), ':', row.after.win, row.good ? 'green' : 'OFF', 'weakest', weakest && weakest.win, 'strongest', strongest && strongest.win, k14Blocks ? 'K14-free ' + k14Blocks.win : '', Math.round((Date.now() - t0) / 1000) + 's');
  }
} else if(CMD === 'snapshot'){
  // node tools/skirmish_pass.js snapshot --out=road-curve-nodes-after (2026-10-19, R2): every fight's CPU deck, overrides and bramble as
  // the game builds it, to docs/balance/<out>.json (tools/road_curve_xlsx.py diffs two of them for "what changed")
  const out = {};
  for(const m of MAPS){ if(m.reserved || m.tower) continue; for(const n of m.nodes){ if(!n.deck) continue; G.NODE_MAP_HINT.set(n, m.id); let sc = {}; try{ sc = G.skirmishCastle(n); }catch(e){}
    out[m.id + ':' + n.key] = {deck: n.deck, shieldOverride: n.shieldOverride, hqHp: n.hqHp, hp: sc.hp, shield: sc.shield}; } }
  fs.writeFileSync(path.join(OUTDIR, opt('out', 'road-curve-nodes-after') + '.json'), JSON.stringify(out) + '\n'); console.log(Object.keys(out).length, 'fights');
} else if(CMD === 'apply'){
  // 2026-12-01 (MAPORDER1-F): a fix may also set or clear the fight's Enemy level (enemyLevel: a number, or null = back to the road curve) and carry
  // a note, written as a dated comment after the deck (the deck it replaced is added to it)
  const fixes = readJsonl(path.join(OUTDIR, opt('fixes', 'skirmish-pass-fixes') + '.jsonl')).filter(x=> x.apply !== false && (x.deck || x.shieldOverride != null || x.hqHp != null || x.enemyLevel !== undefined));
  let s = fs.readFileSync(APP, 'utf8'), n = 0;
  for(const x of fixes){
    const re = new RegExp(`(\\{ ?key:\\s*['"]${x.key.replace(/[-]/g, '\\-')}['"],[^\\n]*)`); const mm = s.match(re); if(!mm){ console.log('not found', x.key); continue; }
    let line = mm[1];
    const was = (line.match(/deck:(\{[^}]*\})/) || [])[1];
    if(x.deck && x.note) line = line.replace(/; deck \(was \{[^}]*\}\)/g, ''); // 2026-12-31 (FOLD11): only the newest note keeps the deck it replaced; git has the older ones (they were 1.1 MB of the app file)
    if(x.deck) line = line.replace(/deck:\{[^}]*\}/, ()=> 'deck:' + JSON.stringify(x.deck) + (x.note ? ` /* ${x.note.replace(/\*\//g, '')}${was ? '; deck (was ' + was + ')' : ''} */` : ''));
    { const at = x.deck && G.CONQUEST_MAPS.map(m=> [m, (m.nodes || []).find(z=> z.key === x.key)]).find(z=> z[1]), br = at ? require('./lib/deck_rules.js').hard(G, CARD_DEFS_BASELINE, at[0].id, at[1], x.deck) : []; if(br.length){ console.log('refused', x.key + ':', br.join('; ')); process.exitCode = 1; continue; } } // 2026-12-31 (BALROAD18): the Rare share, SKLEAD1, the copy limits
    if(x.enemyLevel != null){ try{ NL.guard(x, 'apply'); }catch(e){ console.log(e.message); continue; } } // 2026-12-04 (ROAD53): a fix may clear a level, never set one
    if(x.enemyLevel !== undefined){ line = line.replace(/enemyLevel:[\d.]+, ?/, ''); if(x.enemyLevel != null) line = line.replace(/kind:/, `enemyLevel:${x.enemyLevel}, kind:`); }
    if(!x.deck && x.note) line = line.replace(/(deck:\{[^}]*\})/, (d)=> `${d} /* ${x.note.replace(/\*\//g, '')} */`); // 2026-12-15 (BALROAD5): a level, Shield or Health fix carries its note too
    if(x.hqHp != null) line = /hqHp:\d+/.test(line) ? line.replace(/hqHp:\d+/, 'hqHp:' + x.hqHp) : line.replace(/deck:/, `hqHp:${x.hqHp}, deck:`);
    if(x.shieldOverride != null) line = /shieldOverride:\d+/.test(line) ? line.replace(/shieldOverride:\d+/, 'shieldOverride:' + x.shieldOverride) : line.replace(/deck:/, `shieldOverride:${x.shieldOverride}, deck:`);
    s = s.replace(mm[1], line); n++;
  }
  fs.writeFileSync(APP, s); console.log('applied', n, 'fixes to arena_app.js');
}
