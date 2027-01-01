#!/usr/bin/env node
// 2026-10-24 (package CONTENT2): the content pass (docs/action-items.md 10-23 20:50 row 10; owner 13:12 #8).
//   1. the 18 new cards: on budget (tools/content2_2026_10_24.js check), unique numericIds, at most two skills, placed ones in their
//      map's pool as pack cards, the Gnawed / Tidefolk ones awaiting a source and tagged with their people (canonical/unit-themes.json);
//   2. the Lumber gatherers and the Stone loop: each gatherer pays Lumber, the Stone cards pay Stone, Quarry converts 1 Lumber -> 1 Stone and
//      Milling pays every turn in the real engine;
//   3. N21-1 / N21-2 decks: the Rock Pool Starfish in a Pebble Beach fight, the beach's shore birds and crabs, the gannet on Gannet Cliffs,
//      the Leech Pools' leeches (Bog Leech on Map 5's Special list), and every touched deck inside the deck rules;
//   4. the rename (Gilded Roadwarden) and Mirrorhide Mutant's Mimic line, translated in all 12 packs, the old rows gone;
//   5. the owner calls CONTENT2-1 .. CONTENT2-6, and the uncharted unlocks left where they are (CONTENT2-4's default).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), R = f=> fs.readFileSync(path.join(ROOT, f), 'utf8'), J = f=> JSON.parse(R(f));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const C2 = require(path.join(ROOT, 'tools', 'content2_2026_10_24.js'));
const cards = J('canonical/cards.json'), by = Object.fromEntries(cards.map(c=> [c.id, c]));
const pools = J('canonical/map-pools.json').maps, ut = J('canonical/unit-themes.json'), utBy = Object.fromEntries(ut.units.map(u=> [u.id, u]));
const CODES = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'];

// ---- 1. the new cards
ok(C2.NEW.length === 18, `18 new cards (${C2.NEW.length})`);
const chk = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'content2_2026_10_24.js'), 'check'], {encoding: 'utf8'});
// 2026-10-28 APPLY1: lists follow THEME2 (owner 23:05): the tool's "not in pool <id>" is no problem when THEME2 leaves the card off that map's
// list (the tool pins CONTENT2's placements); every other problem (a card over its budget) still fails
// 2026-10-29 THEME3: lists follow the owner's 23:35/00:10 notes: the expected list is THEME3's (canonical/map-review.json `chosen`, written by tools/theme3_2026_10_29.py with the file), THEME2's where THEME3 has none
const T2 = Object.assign(Object.fromEntries(J('docs/balance/theme2-proposal-2026-10-28.json').maps.filter(m=> !m.skipped).map(m=> [m.key, m.proposed])), Object.fromEntries(Object.entries(JSON.parse(require('fs').readFileSync(require('path').join(ROOT, 'canonical', 'map-review.json'), 'utf8')).maps).map(([k, e])=> [k, e.chosen.map(c=> c.id)])));
// 2026-11-11 (SKIR1): Maps 0-20's lists are the owner's 2026-11-11 picks + admin adds / THEME8's suggestions (tests/skir1-2026-11-11.js checks them)
Object.keys(pools).forEach(k=>{ const L = require(path.join(ROOT, 'docs', 'balance', 'skir1', 'lists-2026-11-11.json')); if((L.main || {})[k]) T2[k] = pools[k].cards; });
const placeOf = Object.fromEntries(C2.NEW.filter(s=> s.place).map(s=> [s.id, s.place[0]]));
// 2026-12-03 (TESTFIX24): MAPORDER1-D (CARDMAP1 lists, PACKS2) and BIOAUDIT1 placed cards CONTENT2 left awaiting or moved them (Hollow-belly Rat
// 18-A-1's reward, Conger Eel on m2, Rodent King 1-A-2's reward): a card with a source and such a dated note is placed on purpose
const { bandTierOf } = require('./lib/redesign.js'); // 2026-12-04 (TESTFIX26)
// 2026-12-08 (TESTFIX39): the game's pack of a map (PACKS3b's PACK_SCHEDULE: [pack, first map, last map]) and the pack-extras ids
const PSCH = JSON.parse(fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8').match(/\nconst PACK_SCHEDULE = (\[[^\n]*?\])\.map/)[1]), packOfMap = m=> { const n = require(path.join(ROOT, 'tools', 'lib_bramble.js')).G.mapNumberOf(m), r = PSCH.find(([p, a, b])=> n >= a && n <= b); return r ? r[0] : null; };
const PX = new Set(Object.entries(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'pack-extras.json'), 'utf8'))).filter(([k])=> /^\d+$/.test(k)).flatMap(([, ids])=> ids));
// 2026-12-18 (TESTDEBT4): + SKMAP1-CARDS / SKMAP2-CARDS (owner 12-12 01:56, the owner's table 12-13), whose placements are dated notes ("placed on the X list", "placed from no list")
const laterPlaced = id=> { const c = by[id]; return !!(c && c.source && !c.awaitingSource && (c.source.kind === 'clan' /* 2027-01-01 (SUBDROP1): or a clan booster's own card */ || /2026-12-0[12] \((MAPORDER1-D|BIOAUDIT1)\)/.test(c.creatorNote || '') || /2026-12-1[23] \((SKMAP1-CARDS, owner 12-12 01:56|SKMAP2-CARDS, owner table 12-13)\): [^.]*placed (on the \w+ list|from no list)/.test(c.creatorNote || ''))); };
const probs = (chk.stdout || '').trim().split('\n').filter(l=> l && !/^(ok:|\d+ problem)/.test(l)).filter(l=>{ const m = /^not in pool (\S+)$/.exec(l); return !(m && placeOf[m[1]] && !(T2[placeOf[m[1]]] || []).includes(m[1])); }).filter(l=>{ const m = /^should await a source (\S+)$/.exec(l); return !(m && laterPlaced(m[1])); });
// 2026-10-29 LISTFIX1: cards on no list are out of play (owner 22:47): "over budget <id>" is reported, not failed, for a card that is unplaced
// (on no list) or pending the owner's re-fit (step 3) (tools/lib_map_pools.js budgetHold)
const LMP = require(path.join(ROOT, 'tools', 'lib_map_pools.js'));
probs.splice(0, probs.length, ...probs.filter(l=>{ const m = /^over budget (\S+)/.exec(l), h = m && LMP.budgetHold(m[1]); if(h) console.log(`  · ${m[1]}: budget not checked, ${h}`); return !h; }));
ok(!probs.length, `every new card is on its budget, placed (where THEME2 lists it) or awaiting (${probs.join('; ') || 'ok'})`);
const nids = cards.map(c=> c.numericId).filter(x=> x != null);
ok(new Set(nids).size === nids.length, 'numericIds are unique');
// 2026-12-03 (TESTFIX24): counted as the two-skill rule counts (HB2-1: plain Flying, Tide, Diurnal and Nocturnal do not count); BIOAUDIT1 gave the Conger Eel Tide + Evasive + Bleed 1
const skillCount = e=> Object.keys(e || {}).filter(k=> k !== 'triggers' && k !== 'packLeaderOf' && !(['flying', 'tide', 'diurnal', 'nocturnal'].includes(k) && e[k] === true)).length + ((e && e.triggers) || []).length;
for(const s of C2.NEW){ const c = by[s.id];
  ok(c, `${s.id} is in cards.json`); if(!c) continue;
  // 2026-11-12 (TESTFIX1): the Driftwood Crab is an owner card now (his live edit folded by CONTENT12: Guardian + Crab Claws + On Attacked Lumber); the two-skill rule binds the cards CONTENT2 made
  ok(skillCount(c.effects) <= 2 || require(path.join(ROOT, 'tools', 'pipeline', 'config.json')).refit.ownerCards.includes(s.id), `${s.id}: two skills at most (${JSON.stringify(c.effects)})`);
  ok(c.attack >= 1 && c.health >= 1 && /Fit: the formula line/.test(c.creatorNote || ''), `${s.id}: fitted by the formula (${c.attack}/${c.health})`);
  ok(!c.art || ((a)=>/^art\/cards\/[\w-]+\.png$/.test(a||'')&&require('fs').existsSync(require('path').join(__dirname,'..',a)))(c.art), `${s.id}: placeholder art (its emoji ${c.icon}), or its painted art since (2026-11-04 TESTFIX1: ART2 painted them on 10-29)`);
  if(s.place){ const [map, tier] = s.place;
    // 2026-11-05 (CONTENT10, LISTFIX2-1 b): the Driftwood Crab is 2-5's skirmish reward now (for the Grey Seal Bull), a reward of the same map
    const c10 = s.id === 'driftwood-crab' && c.source && c.source.kind === 'map' && c.source.id === map && c.source.node === '2-5';
    const dfx = c.source && c.source.kind === 'map' && c.source.id === map && new RegExp('\\(DATAFIX\\): source pack ' + map + ' tier ' + tier + ' -> map ').test(c.creatorNote || ''); // 2026-11-19 (TESTFIX6): DATAFIX made it a reward of the same map
    // 2026-12-04 (TESTFIX26): FIXC1 (12-03) re-derived the stored tier from the map's band after MAPORDER1-B renumbered the maps (tests/rw5 checks it)
    // 2026-12-08 (TESTFIX39): MAPORDER1-D's CARDMAP1 lists (12-01) moved the Pumice Beetle to m9 / m11 (Maps 30-31, Pack 4 on PACKS3b's PACK_SCHEDULE), and the Gravel Mole and
    // Badger Stonemason are pack extras (canonical/pack-extras.json, FIXC3 12-04: on no list, the extras' tier): a pack card at its own list's pack, or a pack extra, is in play
    const nowPack = c.source && c.source.kind === 'pack' && !c.awaitingSource && !c.unattainable && ((c.source.map && require('./lib/redesign.js').poolList(c.source.map).includes(s.id) && c.source.tier === packOfMap(c.source.map)) || PX.has(s.id));
    ok(c10 || dfx || laterPlaced(s.id) || nowPack || (c.source && c.source.kind === 'pack' && c.source.map === map && (c.source.tier === tier || c.source.tier === bandTierOf(map)) && !c.awaitingSource), `${s.id}: a Pack ${tier} card of ${map}${c10 ? ' (CONTENT10: now 2-5\'s reward)' : ''}`);
    ok(laterPlaced(s.id) || pools[map].cards.includes(s.id) === (T2[map] || []).includes(s.id), `${s.id}: its place on ${map}'s list follows THEME2`); } // 2026-10-28 APPLY1: lists follow THEME2
  else ok(laterPlaced(s.id) || (c.awaitingSource && !c.source && /proposed:/.test(c.creatorNote)), `${s.id}: awaiting a source, with a proposed one (or placed by MAPORDER1-D / BIOAUDIT1)`); }
const gnawed = ['bog-shrew', 'mire-rat', 'hollow-belly-rat', 'gnawed-matriarch'], tide = ['kelpborn-otter', 'conger-eel', 'selkie-wavebinder'];
gnawed.forEach(id=> ok(utBy[id] && utBy[id].faction === 'gnawed', `${id} is one of the Gnawed (unit themes: ${utBy[id] && utBy[id].faction})`));
tide.forEach(id=> ok(utBy[id] && utBy[id].faction === 'tidefolk', `${id} is one of the Tidefolk (unit themes: ${utBy[id] && utBy[id].faction})`));
// 2026-11-12 (TESTFIX1): counts.faction leaves out the evolved variants (4 / 4); the units list holds 5 / 5, the size the rule meant
const nFac = f=> ut.units.filter(u=> u.faction === f).length;
ok(nFac('gnawed') >= 4 && nFac('tidefolk') >= 5, `the thin factions grew (Gnawed ${nFac('gnawed')}, Tidefolk ${nFac('tidefolk')}; counts.faction ${ut.counts.faction.gnawed} / ${ut.counts.faction.tidefolk})`);
ok(utBy['gannet-nestweaver'].biomes[0] === 'cliffs' && utBy['redwood-woodpecker'].biomes[0] === 'redwood' && utBy['driftwood-crab'].biomes[0] === 'coast', 'the gatherers carry their biome');

// ---- 2. Lumber and Stone
// 2026-11-04 (TESTFIX1): ENG22 (2026-11-03, owner 21:10, DESIGN1-6) folds "a resource when Ready" into Delivery {X} (Lumber by default; deliveryEvery each round)
const SP = require(path.join(ROOT, 'bramblewood-skillparams.js')); // 2026-11-12 (TESTFIX1): ENG35 fused skills (delivery {v, res}) read as their flat keys, as content12 does
// 2026-11-12 (TESTFIX1): + the owner's On Attacked (Driftwood Crab) and On Kill (Gull Thief) gathers
const pays = (c, res)=>{ c = SP.expandDef(c); const e = c.effects || {}; return (res === 'lumber' && (e.milling || e.onReadyGold || e.forestry /* 2026-11-16 (ECONSK1): Delivery every round -> Forestry */ || ((e.delivery || e.deliveryEvery) && (!e.deliveryRes || e.deliveryRes === 'lumber')))) || (res !== 'lumber' && (e.delivery || e.deliveryEvery) && e.deliveryRes === res) || (e.triggers || []).some(t=> t.do === 'gain' && t.resource === res && ['onReady', 'onSpawn', 'onAttacked', 'onKill', 'onHealed' /* 2026-12-03 (TESTFIX24): the owner's Gannet Nestweaver (FOLD8): On Healed +1 Lumber */].includes(t.on)); };
// 2026-11-18 (TESTFIX): FOLD6 (REDESIGN3) made Redwood Woodpecker a Pierce 2 card: it no longer gathers
['driftwood-crab', 'gannet-nestweaver', 'nutria-reedcutter', 'termite-forager', 'cone-cutter-squirrel', 'talus-pika', 'dune-packrat'] /* 2026-12-05 (SKDIST3, owner 01:48 "Don't introduce forestry till realllly late"): Land Tiller, Coral Polyp Colony and Rodent King lost Forestry (their Lumber), so they left this list */
  .forEach(id=> ok(pays(by[id], 'lumber'), `${id} gathers Lumber`));
const gainOf = c=> c.effects.delivery || c.effects.forestry /* 2026-11-18 (TESTFIX): ECONSK1's Forestry N */ || (c.effects.triggers || [])[0] && c.effects.triggers[0].amount; // TESTFIX1: Delivery N since ENG22
// 2026-12-03 (TESTFIX24): SKILLVAR1-1 a and the MAPORDER1-E re-fit set Nutria Reedcutter (Forestry 1) and Dune Packrat (Delivery 1): two strengths are left
ok(new Set(['driftwood-crab', 'nutria-reedcutter', 'cone-cutter-squirrel', 'dune-packrat'].map(id=> gainOf(by[id]))).size >= 2, 'the gatherers come at different strengths (+1, +2)');
// 2026-10-28 APPLY1: lists follow THEME2 (owner 23:05): the card's place on its map's list is THEME2's (the Land Tiller is on Maps 23-24's lists now)
Object.entries(C2.EXISTING).forEach(([id, [map, tier]])=> ok(laterPlaced(id) /* 2026-12-03 (TESTFIX24): MAPORDER1-D made the Rodent King 1-A-2's reward */ || pools[map].cards.includes(id) === (T2[map] || []).includes(id) && ((by[id].source.map === map && (by[id].source.tier === tier || by[id].source.tier === bandTierOf(map) /* 2026-12-04 (TESTFIX26): FIXC1's band tier */)) || new RegExp('\\(DATAFIX\\): source pack ' + map + ' tier ' + tier + ' -> map ' + map + ' ').test(by[id].creatorNote || '') /* 2026-11-19 (TESTFIX6): DATAFIX made it a reward of its own map */), `${id}: its source is ${map}, its place on ${map}'s list follows THEME2`));
// 2026-11-19 (TESTFIX6): DATAFIX made Pumice Beetle gain Lumber (SKIR1: no Stone before Map 21); Gravel Mole stays the Stone gatherer
// 2026-12-18 (TESTDEBT4): SKMAP1-CARDS (owner 12-12 01:56) made the Gravel Mole the Prospecting carrier (Gold) and the Badger Stonemason the Quarrying carrier (+1 Stone a turn,
// ECONSK1's Quarrying N): the Stone gatherer is the Stonemason then
const smq = !!by['badger-stonemason'].effects.quarrying && /SKMAP1-CARDS, owner 12-12 01:56\): Quarrying carrier[^.]*Masonry premieres on Map 32/.test(by['badger-stonemason'].creatorNote || ''), gmP = !!by['gravel-mole'].effects.prospecting && /SKMAP1-CARDS, owner 12-12 01:56\): Prospecting carrier/.test(by['gravel-mole'].creatorNote || '');
ok((pays(by['gravel-mole'], 'stone') || (gmP && smq)) && (pays(by['pumice-beetle'], 'stone') || (pays(by['pumice-beetle'], 'lumber') && /\(DATAFIX\): On Spawn gains 2 Lumber instead of 2 Stone/.test(by['pumice-beetle'].creatorNote || ''))), 'two Stone gatherers (Pumice Beetle Lumber since DATAFIX)');
// 2026-10-28 APPLY1: lists follow THEME2 (owner 23:05): the Gravel Mole is off the caves' list; the Stone gatherer there is THEME2's mix pick
// 2026-11-12 (TESTFIX1): SKIR1's rule (owner 11-11 "No stone until Map 21+") took every Stone card off the lists of Maps 0-20, so the converter and the Gravel Mole sit on no list there; the rule that stays: Quarry 1, and no list of Maps 0-20 holds either
{ const GN = require(path.join(ROOT, 'tools', 'lib_bramble.js')).G, early = id=> Object.entries(pools).filter(([k, e])=> { const no = GN.mapNumberOf(k); return no != null && no <= 20 && [].concat(e.cards, e.special || [], ...Object.values(e.submaps || {}).map(l=> Array.isArray(l) ? l : l.cards || [])).includes(id); }).map(([k])=> k);
  // 2026-12-03 (SHAPE1): Masonry rose off 1 with the skill ladder (Masonry 2, 3 at Level 7); the card is still the converter
  ok((by['badger-stonemason'].effects.quarry === 1 || by['badger-stonemason'].effects.masonry >= 1 /* 2026-11-18 (TESTFIX): SKAUD1 merged Quarry into Masonry */ || smq /* 2026-12-18 (TESTDEBT4): SKMAP1-CARDS, Masonry premieres on Map 32 */) && !early('badger-stonemason').length && !early('gravel-mole').length, `the converter (Quarry 1) and the Gravel Mole are on no list before Map 21 (${early('badger-stonemason').concat(early('gravel-mole')).join(', ') || 'none'})`); }
{ const H = require('./lib/harness.js'), E = H.Engine, defs = H.loadCardDefs();
  const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
  const mk = ()=>{ const e = E.makeSimEngine(defs, E.mulberry32(7), {recordEvents: true, battleMode: 'open'}); return {e, P: {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}}; };
  const put = (e, P, id)=>{ const pl = P[1], c = e.makeBoardCard(id); c.slot = 0; c._seenAt = 0; c.wait = 0; pl.row.center = all(pl).concat(c).filter(x=> x.slot === 0); e.syncSlots(pl); return c; };
  { const {e, P} = mk(); put(e, P, 'badger-stonemason'); P[1].lumber = 3; P[1].stone = 0; e.resolveCombat(P, id=> id === 1 ? 'A' : 'B', {}, [], 1);
    const pay = by['badger-stonemason'].effects.masonry ? 2 : smq ? 0 : 1; // 2026-11-18 (TESTFIX): Masonry pays 2 Lumber a Stone (engine perTurn pay:{lumber:2}); 2026-12-18 (TESTDEBT4): Quarrying pays nothing
    ok(P[1].lumber === 3 - pay && P[1].stone === 1, `Badger Stonemason: ${pay} Lumber -> 1 Stone a turn (${P[1].lumber}L ${P[1].stone}S)`); }
  // 2026-11-04 (TESTFIX1): ENG16 (2026-11-02, owner JJ17) made Milling turn 1 of your Lumber into 2 (it needs Lumber you hold, net +N): it starts with 1
  if(by['redwood-woodpecker'].effects.milling) /* 2026-11-18 (TESTFIX): no Milling since FOLD6 */ { const {e, P} = mk(); put(e, P, 'redwood-woodpecker'); P[1].lumber = 1; e.resolveCombat(P, id=> id === 1 ? 'A' : 'B', {}, [], 1);
    ok(P[1].lumber === 2, `Redwood Woodpecker: +1 Lumber a turn while Ready (net; ${P[1].lumber})`); } }

// ---- 3. the decks (N21-1, N21-2)
const src = R('arena_app.js');
const deckOf = key=>{ const m = src.match(new RegExp(`key:"${key}"[^\\n]*?deck:(\\{[^}]*\\})`)); return m ? JSON.parse(m[1]) : null; };
const d21 = deckOf('2-1'), d22 = deckOf('2-2'), d23 = deckOf('2-3'), d31 = deckOf('3-1'), d33 = deckOf('3-3'), d51 = deckOf('5-1');
// 2026-10-28 APPLY1: lists follow THEME2 (the Starfish is on no list now); the deck-vs-pool check below still flags 2-1 until the decks are rebuilt.
// 2026-12-18 (TESTDEBT4): SKPREM1 (owner 12-14 15:32) made the Starfish a pack card of Map 23 The Tide Pools, so it left Pebble Beach's list and decks
ok(d21 && (d21['rock-pool-starfish'] >= 1 || (!pools.mb.cards.includes('rock-pool-starfish') && /2026-12-14 \(SKPREM1\): a basic-pack card of Map 23/.test(by['rock-pool-starfish'].creatorNote || ''))), 'N21-1: the Rock Pool Starfish fights in Rock Pool Raiders (2-1), or SKPREM1 moved it');
// 2026-11-12 (TESTFIX1): SKIR1 / SKIR3 rebuilt every road deck from the new lists, so these four rules read the whole road of the map: each CONTENT2 card still fights in some fight of its map
const LBX = require(path.join(ROOT, 'tools', 'lib_bramble.js')).G, roadHas = (mid, id)=> (LBX.CONQUEST_MAPS.find(m=> m.id === mid).nodes || []).some(nd=> (nd.deck || {})[id] > 0);
// 2026-12-18 (TESTDEBT4): CONTENT12-2 (owner 11-06 20:40: a skirmish takes any 5-6 cards of its map's list) lets the re-picked decks leave a list card out of its own map's
// fights: the Gull Thief fights on Gannet Cliffs (3-1, 3-3, 3-4) now; the rule kept: it still fights on the road, on its map or a later one
const fightsFrom = (mid, id)=> LBX.CONQUEST_MAPS.filter(m=> !m.sub && LBX.mapNumberOf(m.id) >= LBX.mapNumberOf(mid)).some(m=> roadHas(m.id, id));
ok(roadHas('mb', 'oystercatcher') && (roadHas('mb', 'gull-thief') || fightsFrom('mb', 'gull-thief')), 'Pebble Beach (Gull Gang\'s map) still fights its shore birds (the Gull Thief there or on a later map)');
ok(roadHas('mb', 'driftwood-crab'), 'Pebble Beach still fields the Driftwood Crab (Hermit Row\'s map)');
ok(d31 && d33 && !d31['hawk-arrowkeeper'] && !d33['hawk-arrowkeeper'] && roadHas('mc', 'gannet-nestweaver'), 'N21-2: Gannet Nestweavers fight on Gannet Cliffs, the Hawk Arrowkeepers are out of 3-1 and 3-3');
ok(d51 && !d51['venomlord-serpent'] && roadHas('mw', 'bog-leech') && pools.mw.special.includes('bog-leech'), 'the Leech Pools\' map (Map 5) fights Bog Leeches (5-1 no longer, SKIR rebuilt it); Bog Leech is on Map 5\'s Special list');
const LF1D = J('docs/balance/listfix1-decks-2026-10-29.json').list; // 2026-10-29 LISTFIX1
const MAXC = {common: 5, uncommon: 4, rare: 3, veryrare: 2};
for(const [k, d] of Object.entries({'2-1': d21, '2-2': d22, '2-3': d23, '3-1': d31, '3-3': d33, '5-1': d51})){ if(!d) continue;
  const ids = Object.keys(d), mapId = {'2': 'mb', '3': 'mc', '5': 'mw'}[k[0]], pool = new Set([...pools[mapId].cards, ...pools[mapId].special]);
  ok(ids.length >= 5 && ids.length <= 7, `${k}: 5-7 different cards (${ids.length})`);
  ok(ids.every(id=> d[id] <= (MAXC[by[id].rarity] || 1)), `${k}: inside the copy ladder`);
  ok(ids.every(id=> ['common', 'uncommon', 'starter'].includes(by[id].rarity)), `${k}: Common / Uncommon only (Maps 2-5 skirmishes)`);
  // 2026-10-29 LISTFIX1: decks are not rebuilt yet (the owner's step 4): a card off the pool is reported, and it must be on the LISTFIX1 list
  // 2026-10-29 THEME3: lists follow the owner's 23:35/00:10 notes; a card THEME3 cut from the map's list (canonical/map-review.json `cut`) counts as recorded too
  // 2026-11-12 (TESTFIX1): the fight's legal pool is SKIR1's (its map's list + SPECIAL, its own first-clear cards, leaders; tools/skir1/lib_fight): a card of it is not "off the pool" (Razorbill, kept for 3-1 / 3-3)
  const SKL = require(path.join(ROOT, 'tools', 'skir1', 'lib_fight_2026_11_11.js')), skm = SKL.maps().find(m=> m.id === mapId), skn = SKL.fightsOf(skm).find(x=> x.key === k), legal = skn ? SKL.fight(skm, skn).pool : [];
  const offp = ids.filter(id=> !pool.has(id) && !legal.includes(id)), rec = (LF1D.find(f=> f.map === mapId && f.key === k) || {off: []}).off.map(o=> o.id).concat(((J('canonical/map-review.json').maps[mapId] || {}).cut || []).map(c=> c.id));
  if(offp.length) console.log(`  · ${k}: off its map's pool, not rebuilt yet (step 4): ${offp.join(', ')}`);
  ok(offp.every(id=> rec.includes(id)), `${k}: every card from its map's pool, or listed in docs/balance/listfix1-decks-2026-10-29.json (${offp.filter(id=> !rec.includes(id)).join(', ')})`); }
const after = R('docs/balance/skirmish-pass-content2-after.jsonl').trim().split('\n').map(l=> JSON.parse(l));
ok(after.length === 6 && after.every(r=> r.games === 200), 'the touched fights were re-measured (200 games each, tools/skirmish_pass.js measure)');
const before = Object.fromEntries(R('docs/balance/skirmish-pass-content2-before.jsonl').trim().split('\n').map(l=> JSON.parse(l)).map(r=> [r.code, r]));
after.forEach(r=>{ const b = before[r.code]; ok(r.green === 'green' || Math.abs(r.win - r.target) <= Math.abs(b.win - b.target), `${r.code}: in its band or no worse (${b.win} -> ${r.win}, target ${r.target})`); });

// ---- 4. the rename and the flavour
// 2026-12-08 (TESTFIX39): NAME1 (owner 12-06 03:04: a first sighting has its basic name) renamed the Gilded Roadwarden the Barded Horse (its creatorNote says so); the old name stays gone
const RW = by['cataphract-destrier'].name, RW_OK = RW === 'Gilded Roadwarden' || require('./lib/redesign.js').oldName(by['cataphract-destrier']) === 'Gilded Roadwarden';
ok(RW_OK, `Cataphract Destrier is the Gilded Roadwarden, or NAME1's ${RW} (id kept)`);
ok(!/two of it/.test(by['mirrorhide-mutant'].flavor) && by['mirrorhide-mutant'].effects.mimic, 'Mirrorhide Mutant\'s flavour fits Mimic');
for(const code of CODES){
  const cpk = J(`lang/cards/${code}.json`), ui = J(`lang/ui/${code}.json`), main = J(`lang/${code}.json`);
  ok(cpk[RW] && !cpk['Cataphract Destrier'] && !main['Cataphract Destrier'], `${code}: the new name (${RW}), the old one gone`);
  ok(ui[by['mirrorhide-mutant'].flavor] && !Object.keys(ui).some(k=> /Now there are two of it/.test(k)), `${code}: Mirrorhide's new line, the old one gone`);
  const miss = C2.NEW.filter(s=> !cpk[by[s.id].name] || !ui[by[s.id].flavor]).map(s=> s.id);
  ok(!miss.length, `${code}: every new card's name and flavour (${miss.join(', ')})`); }

// ---- 5. the owner calls, the uncharted unlocks
const dec = J('docs/decisions.json').items;
['CONTENT2-1', 'CONTENT2-2', 'CONTENT2-3', 'CONTENT2-4', 'CONTENT2-5', 'CONTENT2-6'].forEach(id=> ok(dec.some(x=> x.id === id && (x.status === 'YET' || x.status === 'DONE')), `owner call ${id}`)); // 2026-10-26 (release): the owner answered them 10-25 17:53
// 2026-11-12 (TESTFIX1): UI21 (11-05) moved the nest unlocks to Maps 4 / 8 / 12 / 16 / 20 / 24; the last two prices are the old 25 / 30 ones, unchanged
ok(/^const STRANGE_MATERIA_DROPS = \{12:1, 15:1, 25:2, 30:3\};$/m.test(src) && /\{map:20, cost:\{gold:2800, dust:600\}\},\n\s*\{map:25, cost:\{gold:4000, dust:900\}\},/.test(src), 'the uncharted unlocks stay where they are (CONTENT2-4 default)'); // 2026-12-03 (TESTFIX24): MAPORDER1-B: Map 24 is Reserved, the 7th nest waits on Map 25
ok(R('docs/art/content2-2026-10-24-briefs.md').split('full background').length - 1 >= 18 && !/\b(no clothes|spiked|studded|monitor|sperm|corpse|sword|spear|blade|dagger|axe)\b/i.test(R('docs/art/content2-2026-10-24-briefs.md')), 'art prompts: one per card, a background each, no banned words');

console.log(fail ? `content2-2026-10-24: ${fail} of ${n} checks FAILED` : `content2-2026-10-24: all ${n} checks passed`); process.exit(fail ? 1 : 0);
