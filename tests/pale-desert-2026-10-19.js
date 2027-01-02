#!/usr/bin/env node
// 2026-10-18 (package PD, owner 20:55: "Add the submap that we and codex suggested, the pale desert. Locked till Map 18 is complete."):
//   1. the Pale Desert (mpd) is side map 18-A of the Glass Dunes: 7 skirmishes, an elite and a boss, codes 18-A-1 ... 18-A-9;
//   2. it is locked (the standard locked emblem, "Clear The Glass Dunes (Map 18) to open") until every Map 18 fight is won, then opens;
//   3. every fight is valid: its cards exist and are fieldable, inside the road's rarity cap for Map 18, it gives a card reward, the
//      boss defends and gives its bramble (The Last Oasis), the rules are existing field rules;
//   4. the three new cards fit budget v3 (canonical/skill-costs.json) and keep their skills "?" until Map 18 is cleared (revealAfter);
//   5. win rates: the stored 120-game measure (docs/balance/pale-desert-2026-10-19.json) is current and on the owner's curve, and a quick
//      live run lands near it;
//   6. its words are TX keys, used by applyPaleDesertTexts, and every one (plus the cards' and bramble's texts) is in all 12 packs;
//   7. the balance tools know it (tools/skirmish_pass.js lists 18-A-*, the reference deck is Map 18's) and its look is wired (art,
//      battlefield class, theme, music, ambience, emblem).
//   node tests/pale-desert-2026-10-19.js            the checks (~40 s)
//   node tests/pale-desert-2026-10-19.js --measure  re-measures every fight (120 games, seeds 9100 and 5100) into the stored file
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), {execFileSync} = require('child_process');
const ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), tpl = fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8');
const cards = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/cards.json'), 'utf8')), defs = {}; cards.forEach(c=> defs[c.id] = c);
const chars = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/characters.json'), 'utf8'));
const STORE = path.join(ROOT, 'docs', 'balance', 'pale-desert-2026-10-19.json');
let fail = 0, checks = 0; const ok = (c, m)=>{ checks++; if(!c){ fail++; console.log('  ✗', m); } };
const fn = name=>{ const i = src.indexOf(`function ${name}(`); if(i < 0) return ''; let d = 0, j = src.indexOf('{', i); for(; j < src.length; j++){ if(src[j] === '{') d++; else if(src[j] === '}' && --d === 0) break; } return src.slice(i, j + 1); };
const constLine = name=>{ const m = src.match(new RegExp(`^const ${name} = [^\\n]*$`, 'm')); return m ? m[0] : ''; };
const NEW = ['sandfish', 'pale-oryx', 'quicksand-queen'];
// 2026-11-30 (MAPORDER1-B, MAPORDER2): the Pale Desert is main Map 20, the act-1 finale (was side map 18-A); it plays its own map's road deck
const GATE_NO = (()=>{ const M = require(path.join(ROOT, 'tools', 'lib_bramble.js')).G; return M.mapNumberOf('mpd'); })(), NO = GATE_NO;
// 2026-10-21 (package RP, the rewards and sources pass): it moved some of these cards on (docs/balance/rewards-pass-2026-10-21.json:
// one unique reward a side map, plain rewards on Maps 0-1, the Devilry / Ecclesia gates, Otters and Hummingbirds to the faction
// rewards). A card it moved is checked against its new source there.
const RP_MOVES = (()=>{ try{ return Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'balance', 'rewards-pass-2026-10-21.json'), 'utf8')).moves.map(m=> [m.id, m])); }catch(e){ return {}; } })();
const rpMoved = c=>{ const m = c && RP_MOVES[c.id]; if(!m) return false; if(m.to === 'awaitingSource') return !c.source && c.awaitingSource === true; if(m.to === 'base') return !c.source; return JSON.stringify(c.source) === JSON.stringify(m.to); };
// 2026-11-16 (TESTFIX5): SKIR3 / LIST1 (11-12, 11-13) rebuilt every list from the owner's picks: a card is now placed by those lists (a pack card of a map that lists it) or cut (unattainable)
const POOLS_TXT = Object.values(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'map-pools.json'), 'utf8')).maps).map(e=> JSON.stringify(e));
const inClan = c=> !!(c && c.source && c.source.kind === 'clan'); // 2027-01-01 (SUBDROP1): a clan booster's own card
const ownerListed = c=> !!c && (c.unattainable === true || inClan(c) || (!!c.source && POOLS_TXT.some(t=> t.includes('"' + c.id + '"'))));
// a held (awaitingSource) card keeps the obtain map it had for the budget's map term until it is placed again
const rpBudgetCard = d=> d && RP_MOVES[d.id] && RP_MOVES[d.id].to === 'awaitingSource' ? Object.assign({}, d, {obtainMap: RP_MOVES[d.id].obtainBefore}) : d;
const KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i=> '18-A-' + i);
// The owner's curve (2026-10-18): the skirmishes in trail order from 90% down to 60%, the elite on that line, the boss ~40%; green = +-8.
// (2026-10-19, BF: a map's step lower, as a side map; below)
// 2026-10-19 (BF): a side map counts a map past its parent, so its targets sit one map's step lower (the game's roadCurveTarget: 88% -> 55%,
// the boss 26-44%); was the main curve's 90% -> 60%, boss 30-49%
const rct = node=>{ G.NODE_MAP_HINT.set(node, 'mpd'); return G.roadCurveTarget('mpd', node); };
const target = (node, i, n)=> rct(node).t;
const band = (node, t)=>{ const r = rct(node); return [r.lo, r.hi]; };

const B = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = B.G;
const map = B.MAPS.find(m=> m.id === 'mpd'), md = B.MAPS.find(m=> m.id === 'md');
const fightsOf = m=> m.nodes.filter(n=> n.kind !== 'tutorial' && n.kind !== 'raidboss');
// What the stored measure was taken on: the fight, its enemy cards' printed stats, the reference deck and its level.
function sigOf(node){
  const ref = G.referenceDeckFor('mpd', node), ids = [...new Set(Object.keys(node.deck || {}).concat(Object.keys(ref.deck)))].sort();
  return JSON.stringify([node.key, node.kind, node.deck, node.rules || null, node.hqHp || null, node.shieldOverride != null ? node.shieldOverride : null, node.characterId || null,
    ids.map(id=>{ const d = defs[id] || {}; return [id, d.cost, d.wait, d.attack, d.health, d.effects]; }), ref.deckMap, ref.level,
    ...(node.enemyLevel != null ? [node.enemyLevel] : [])]); // 2026-12-04 (TESTFIX27): a fight's own Enemy level too (ROAD53 dropped 18-A-2 / 18-A-3's unseen)
}

if(process.argv.includes('--measure')){
  const out = {note: 'The Pale Desert (side map 18-A) against the Map 18 reference deck: simulateReferenceFight, 120 games on seeds 9100 + 37g (the skirmish pass\'s and the win-rate panel\'s) and on fresh seeds 5100 + 37g. Written by node tests/pale-desert-2026-10-19.js --measure.', generated: new Date().toISOString().slice(0, 10), fights: []};
  const list = fightsOf(map), nonBoss = list.filter(n=> n.kind !== 'boss');
  // 2026-12-04 (TESTFIX27): --keys=18-A-1,18-A-4 re-measures only those fights; the stored rest is kept (ROAD53 re-picked five of the nine)
  const only = (process.argv.find(a=> a.startsWith('--keys=')) || '').slice(7).split(',').filter(Boolean), kept = {};
  if(only.length){ JSON.parse(fs.readFileSync(STORE, 'utf8')).fights.forEach(f=>{ kept[f.key] = f; }); list.forEach(n=>{ if(!only.includes(n.key)) out.fights.push(kept[n.key]); }); }
  list.filter(n=> !only.length || only.includes(n.key)).forEach(n=>{ const t = target(n, nonBoss.indexOf(n), nonBoss.length), a = G.simulateReferenceFight('mpd', n, 120), b = G.simulateReferenceFight('mpd', n, 120, {seed0: 5100});
    out.fights.push({key: n.key, kind: n.kind, name: n.name, target: +t.toFixed(3), win: a.win, fresh: b.win, shield: a.shield, hp: a.hp, avgRounds: a.avgRounds && +a.avgRounds.toFixed(1), sig: sigOf(n)});
    console.log(n.key, n.kind.padEnd(8), 'target', (t * 100).toFixed(1), 'win', (a.win * 100).toFixed(1), 'fresh', (b.win * 100).toFixed(1)); });
  const at = f=> list.findIndex(n=> n.key === f.key); out.fights.sort((a, b)=> at(a) - at(b)); // map order (the trail check reads it)
  fs.writeFileSync(STORE, JSON.stringify(out, null, 1) + '\n'); console.log('wrote', path.relative(ROOT, STORE)); process.exit(0);
}

// --- 1. the map
// 2026-11-30 (MAPORDER1-B): main Map 20 after the Glass Dunes (Map 19), the act-1 finale; keys stay 18-A-n (saves), codes read 20-n
// 2026-12-05 (BIOME2-A): The Glass Dunes is The Singing Dunes now (owner BIOME2-1 a)
ok(map && !map.sub && !map.entry && map.unlockAfter === 'md' && map.name === 'The Pale Desert' && md && md.name === 'The Singing Dunes', '1. the Pale Desert is a main map, opening after the Glass Dunes');
ok(G.mapNumberOf('mpd') === 20 && G.mapNumberOf('md') === 19, `1. it is Map 20, the Glass Dunes Map 19 (${G.mapNumberOf('mpd')}, ${G.mapNumberOf('md')})`);
ok(map.finalBoss === true && !map.nodes[8].finalBoss, '1. the act-1 finale: the map carries the finale flair, its boss her painting (2027-01-02)');
ok(JSON.stringify(map.nodes.map(n=> n.key)) === JSON.stringify(KEYS), '1. nine fights 18-A-1 ... 18-A-9');
ok(map.nodes.filter(n=> n.kind === 'skirmish').length === 7 && map.nodes[7].kind === 'elite' && /boss/.test(map.nodes[8].kind) && map.nodes[8].ender, '1. 7 skirmishes, then the elite, then the boss (the map\'s ender, Map 20\'s road kind)');
ok(!B.MAPS.some(m=> m.sub && m.parent === 'md'), '1. the Glass Dunes have no side map now');
map.nodes.forEach((n, i)=> ok(i === 0 ? !n.requires.length : n.requires.length && n.requires.every(k=> KEYS.indexOf(k) >= 0 && KEYS.indexOf(k) < i), `1. ${n.key} follows the trail (${n.requires})`));

// --- 2. locked until the Glass Dunes (Map 19) are cleared (2026-11-30, MAPORDER1-B: was Map 18 and its gate map)
{ const ms = src.indexOf('const CONQUEST_MAPS = ['), me = src.indexOf('\n];', ms) + 3;
  const dg = src.indexOf('function endlessDungeon(cfg){'), de = src.indexOf('const CONQUEST_MAPS_BASELINE', dg);
  const MAPS = new Function(src.slice(ms, me) + '\n' + src.slice(dg, de) + '\nreturn CONQUEST_MAPS;')();
  const KIND_BASE = new Function(constLine('KIND_BASE') + '\nreturn KIND_BASE;')();
  let progress = {completed: [], clearedAt: {}}, flags = {};
  const H = new Function('CONQUEST_MAPS', 'KIND_BASE', 'getP', 'getFlags', [fn('conquestNodeId'), fn('baseKind'), fn('isMapUnlocked'),
    fn('conquestMapCleared').replace('loadConquestProgress()', 'getP()'), 'function loadDialogueFlags(){ return getFlags(); }', 'function loadConquestProgress(){ return getP(); }'].join('\n') +
    '\nreturn {isMapUnlocked, conquestMapCleared, conquestNodeId};')(MAPS, KIND_BASE, ()=> progress, ()=> flags);
  const byId = id=> MAPS.find(m=> m.id === id), mpd = byId('mpd'), dunes = byId('md');
  const mains = MAPS.filter(m=> !m.sub), i18 = mains.indexOf(dunes);
  ok(i18 === 19 && mains.indexOf(mpd) === 20, `2. the Glass Dunes are Map 19 and the Pale Desert Map 20 by play order (${i18})`);
  const clear = (p, m, but)=> fightsOf(m).slice(0, but ? -but : undefined).forEach(n=> p.completed.push(H.conquestNodeId(m.id, n.key)));
  const before = {completed: [], clearedAt: {}}; mains.slice(0, i18).filter(m=> !m.reserved).forEach(m=> clear(before, m));
  progress = JSON.parse(JSON.stringify(before));
  ok(H.isMapUnlocked(dunes, progress) && !H.isMapUnlocked(mpd, progress), '2. Map 19 open, the Pale Desert locked');
  progress = JSON.parse(JSON.stringify(before)); clear(progress, dunes, 1);
  ok(!H.isMapUnlocked(mpd, progress), '2. still locked with Map 19\'s last fight to go');
  progress = JSON.parse(JSON.stringify(before)); clear(progress, dunes);
  ok(H.conquestMapCleared('md') && H.isMapUnlocked(mpd, progress), '2. opens once every Map 19 fight is won');
  progress = {completed: [], clearedAt: {}}; ok(!H.isMapUnlocked(mpd, progress), '2. a fresh save has it locked');
  // the Glass Dunes draw no entrance to it (2026-11-30, MAPORDER1-B: a main map is reached on the road)
  const SUBMAP_CAVES = new Function(constLine('SUBMAP_CAVES') + '\nreturn SUBMAP_CAVES;')();
  const entrances = new Function('CONQUEST_MAPS', 'H', 'SUBMAP_CAVES', 'getFlags', [fn('escapeAttr'), fn('escapeHtml'),
    'const SUBMAP_EMBLEM_SVG = {}; let conquestLayoutEdit = false; function flairLairMap(map){ return !!(map && map.finalBoss === true); }', fn('mainConquestMaps'), fn('mapNumberOf'), 'function decorPos(id, key, fb){ return fb; }', 'function loadDialogueFlags(){ return getFlags(); }', 'function dungeonHiddenFromPlayer(){ return false; }',
    'const isMapUnlocked = H.isMapUnlocked, conquestMapCleared = H.conquestMapCleared, conquestNodeId = H.conquestNodeId;', fn('subMapEntrancesHTML')].join('\n') +
    '\nreturn subMapEntrancesHTML;')(MAPS, H, SUBMAP_CAVES, ()=> flags);
  progress = JSON.parse(JSON.stringify(before)); clear(progress, dunes);
  let html = ''; try{ html = entrances(dunes, progress) || ''; }catch(e){ html = 'ERR ' + e.message; }
  ok(!/ERR /.test(html) && !/~sub:mpd/.test(html), '2. no entrance to it on the Glass Dunes');
}

// --- 3. the fights
const RR = new Function(src.slice(src.indexOf('// ROAD_RARITY:BEGIN'), src.indexOf('// ROAD_RARITY:END')) + '\nreturn {roadRarityOk, roadRarityCap};')();
// 2026-11-16 (TESTFIX5): + DF3's selfish boon (one a side map: 18-A-3 Sand Veil) and ENG16-1's Quicksand (owner JJ19: on the Pale Desert boss)
const FIELD_KEYS = new Set(['field', 'heatLevel', 'sandstorm', 'mirage', 'boon', 'quicksand']);
map.nodes.forEach(n=>{
  const ids = Object.keys(n.deck || {}), size = Object.values(n.deck || {}).reduce((a, b)=> a + b, 0);
  ok(ids.length && ids.every(id=> defs[id] && !defs[id].test && !defs[id].token && defs[id].cardType !== 'equipment'), `3. ${n.key}: every card exists and is fieldable (${ids.filter(id=> !defs[id])})`);
  ok(size >= 10 && size <= 20, `3. ${n.key}: ${size} cards`);
  ok(ids.every(id=> RR.roadRarityOk(defs[id].rarity, NO, n.kind)), `3. ${n.key}: inside Map ${NO}'s ${n.kind} rarity cap (${RR.roadRarityCap(NO, n.kind)})`);
  ok(!ids.some(id=> /obsidian|glass/.test(id)), `3. ${n.key}: no glass or obsidian (the Glass Dunes' identity)`);
  ok(n.rules && Object.keys(n.rules).every(k=> FIELD_KEYS.has(k)) && (!n.rules.field || n.rules.field === 'heatwave'), `3. ${n.key}: only the existing desert field rules (Scorching, Sandstorm, Mirage): ${JSON.stringify(n.rules)}`);
  const rw = G.nodeRewardCardIds('mpd', n.key);
  // 2026-10-21 (package RP, owner Oct 21: "1 unique card only per submap"): only the boss gives a card (the Quicksand Queen); the other
  // eight fights' cards moved to the Glass Dunes, the Savanna Reaches or were held (docs/balance/rewards-pass-2026-10-21.json)
  // 2026-12-03 (TESTFIX24): MAPORDER1-B made The Pale Desert main Map 20: a main map's skirmishes may pay their own card (PACKS2 gave 18-A-1 / 18-A-2 one) and take the
  // kind's first-clear Gold and Dust (CONQUEST_NODE_REWARDS) instead of the side map's own rows; the boss still pays its one card
  const mainNow = !G.CONQUEST_MAPS.find(x=> x.id === 'mpd').sub;
  if(/boss/.test(n.kind || '')) ok(rw.length === 1 && rw.every(id=> RR.roadRarityOk(defs[id].rarity, NO, n.kind)), `3. ${n.key}: the side map's one unique card reward, inside the cap (${rw})`);
  else ok(!rw.length || (mainNow && rw.length === 1), `3. ${n.key}: no card reward (one unique a side map, on its boss; a main map's fight one) (${rw})`);
  ok((n.rewards && n.rewards.first && n.rewards.first.gold > 0 && n.rewards.first.dust > 0) || (mainNow && [n.kind || 'skirmish', G.baseKind(n.kind || 'skirmish')].some(k=> new RegExp('\\n  ' + k + ':\\s*\\{first:\\{gold:\\s*[1-9]\\d*,\\s*dust:\\s*[1-9]').test(src)) /* the kind, or its base (worldboss -> raidboss), as nodeRewardTier reads it */), `3. ${n.key}: first-clear Gold and Dust`);
  // 2026-11-16 (TESTFIX5): the road retunes set a dated Shield override on 18-A-5 (60) and 18-A-9 (82, LEAD 10-23); Health stays the bramble's own
  const DATED_SHIELD = {'18-A-5': 60, '18-A-9': 82, '18-A-2': 8, '18-A-4': 8}; // 2026-12-16 (BALROAD10): 20-2 / 20-4 Shield down from the rule (20) to 8, too hard on fresh seeds (dated on the fights)
  ok((!n.shieldOverride || DATED_SHIELD[n.key] === n.shieldOverride) && !n.hqHp, `3. ${n.key}: the bramble by rule (Shield = Map 18 x kind or its dated retune, its own Health)`);
});
const boss = map.nodes[8], oasis = chars.find(c=> c.id === 'last-oasis');
ok(boss.characterId === 'last-oasis' && oasis && oasis.unlockMap === 'mpd' && /^data:image\/png;base64,/.test(oasis.art || '') && oasis.effects && oasis.effects.castleRegen === (oasis.eng24Plus2 ? 3 : 1), '3. the boss defends The Last Oasis, the bramble its first win gives (unlockMap mpd, art, Regen 1, +2 since ENG24)'); // 2026-11-16 (TESTFIX5): ENG24 gave the brambles +2
ok(G.skirmishCastle(boss).character.id === 'last-oasis', '3. the fight builds that bramble');
// 2026-11-16 (TESTFIX5): SKIR1 pinned her as the fight's showcase leader and SIDE2's fit (BALREL1) holds 2 copies
ok(boss.deck['quicksand-queen'] >= 1 && (boss.showcase === 'quicksand-queen' || boss.deck['quicksand-queen'] === 1), '3. the Quicksand Queen leads her own fight');
ok(new Set(map.nodes.map(n=> n.icon)).size >= 8 && map.nodes.every(n=> n.flavor && n.name), '3. every fight has its own icon, name and flavour');

// --- 4. the new cards
const SC = require(path.join(ROOT, 'tools', 'skill_costs.js')), T = SC.make(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/skill-costs.json'), 'utf8')));
const PD_OOP = (()=>{ const LB = require(path.join(ROOT, 'tools', 'lib_bramble.js')), LMP = require(path.join(ROOT, 'tools', 'lib_map_pools.js')); return c=> LMP.isOutOfPlay(LB.G, c); })();
NEW.forEach(id=>{ const d = defs[id], b = d && T.budget(d);
  const out = d && PD_OOP(d); /* 2026-11-22 (TESTFIX4): a card out of play is reported apart, as every budget check does (LISTFIX1's isOutOfPlay) */
  ok(d && (b.ok || out) && !b.missing.length, `4. ${id}${out ? ' (out of play)' : ''} fits the stat budget (2A+H+S ${b && b.x1} < N ${b && b.N}, A*H+S ${b && b.x2} < ${b && b.N2})`);
  ok(d && d.locked && ((d.source && d.source.kind === 'map' && d.source.id === 'mpd' && KEYS.includes(d.source.node)) || rpMoved(d) || ownerListed(d)), `4. ${id} is a Pale Desert reward, or package RP or the owner's lists moved it on (${JSON.stringify(d && d.source)})`);
  ok(d && JSON.stringify(d.revealAfter) === JSON.stringify({map: 'md'}), `4. ${id}'s skills stay "?" until Map 18 is cleared`);
  ok(d && d.icon && d.flavor && (d.archetypes || []).includes('Desert') && /NightCafe/.test(d.creatorNote || ''), `4. ${id}: emoji, flavour, Desert, and the art brief in its note`);
  ok(d && (d.unattainable === true || inClan(d) || map.nodes.some(n=> n.deck[id])), `4. ${id} turns up in a Pale Desert fight (or is cut from the lists, or a clan's own)`);
});
{ const a = src.indexOf('[SKILL_REVEAL_BEGIN]'), b = src.indexOf('/* [SKILL_REVEAL_END] */');
  const block = src.slice(src.lastIndexOf('/*', a), b), store = {}, cleared = new Set();
  const ctx = {localStorage: {getItem: k=> (k in store ? store[k] : null), setItem: (k, v)=>{ store[k] = String(v); }}, loadConquestProgress: ()=> ({completed: []}),
    mapNumberOf: id=> ({md: 18, mpd: 18}[id] ?? null), conquestMapCleared: id=> cleared.has(id), CARD_DEFS_BASELINE: defs, escapeAttr: s=> String(s), adminModeEnabled: false,
    Date, JSON, Number, Object, Array, Set, String};
  vm.createContext(ctx); vm.runInContext(block + '\n;this.R = {maskHiddenSkills};', ctx);
  const q = defs['quicksand-queen'], m0 = ctx.R.maskHiddenSkills(q);
  ok(m0 !== q && m0.name === q.name && !Object.keys(m0.effects).length && m0._revealGated, '4. before Map 18 is cleared the Codex shows the Queen\'s name and one "?"');
  cleared.add('md'); ok(ctx.R.maskHiddenSkills(q) === q, '4. Map 18 cleared: she reads in full');
}
['rabid-jackal', 'dust-devil-kestrel', 'meerkat-burrower', 'stonedrop-vulture', 'glowing-gecko', 'dust-hyena'].forEach(id=>
  ok(require('./lib/maprm2.js').parked(defs[id]) || (((defs[id].source && defs[id].source.id === 'mpd') || rpMoved(defs[id]) || ownerListed(defs[id])) && T.budget(rpBudgetCard(defs[id])).ok), `4. ${id} (it had no source) is a Pale Desert reward now (or package RP moved it on), within budget`));

// --- 5. win rates
let stored = null; try{ stored = JSON.parse(fs.readFileSync(STORE, 'utf8')); }catch(e){}
const PD_GAPS = (()=>{ try{ return new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'balance', 'road-gaps-2026-10-19.json'), 'utf8')).gaps.list.map(g=> g.map + ':' + g.code)); }catch(e){ return new Set(); } })(); // BF3
ok(stored && stored.fights && stored.fights.length === 9, '5. the stored measure is there (node tests/pale-desert-2026-10-19.js --measure)');
const nonBoss = map.nodes.filter(n=> n.kind !== 'boss');
(stored ? stored.fights : []).forEach(f=>{ const n = map.nodes.find(x=> x.key === f.key); if(!n) return ok(false, '5. stored ' + f.key + ' is not a fight');
  const t = target(n, nonBoss.indexOf(n), nonBoss.length), [lo, hi] = band(n, t);
  ok(f.sig === sigOf(n), `5. ${f.key}: the stored measure is current (re-run with --measure after changing the fight, its cards or the reference deck)`);
  // 2026-10-19 (BF3, owner 16:22): honest levers only; a fight off its band must be a listed gap (docs/balance/road-gaps-2026-10-19.json)
  const gap = PD_GAPS.has('mpd:' + f.key);
  ok(Math.abs(f.target - t) < 0.001 && (gap || f.win >= lo - 1e-9 && f.win <= hi + 1e-9), `5. ${f.key} (${n.kind}): ${(f.win * 100).toFixed(1)}% over 120 games, target ${(t * 100).toFixed(0)}% (${(lo * 100).toFixed(0)}-${(hi * 100).toFixed(0)})${gap ? ', a listed honest gap' : ''}`);
  ok(gap || f.fresh >= lo - 0.04 && f.fresh <= hi + 0.04, `5. ${f.key}: ${(f.fresh * 100).toFixed(1)}% on fresh seeds, near the band${gap ? ' (a listed gap)' : ''}`); });
if(stored){ const trail = stored.fights.slice(0, 8).filter(f=> !PD_GAPS.has('mpd:' + f.key));
  ok(trail.every((f, i, a)=> i === 0 || f.win <= a[i - 1].win + 0.05), '5. the curve falls along the trail (no fight more than 5 points easier than the one before; listed gaps aside)'); }
// a quick live run: the first and last fights, 30 games each, land near the stored numbers
[map.nodes[0], boss].forEach(n=>{ const s = stored && stored.fights.find(f=> f.key === n.key); const r = G.simulateReferenceFight('mpd', n, 30);
  ok(s && Math.abs(r.win - s.win) <= 0.2, `5. ${n.key} live (30 games): ${(r.win * 100).toFixed(0)}% vs stored ${s && (s.win * 100).toFixed(0)}%`);
  // 2026-11-30 (MAPORDER1-B): a main map plays its own number's road deck (Map 20)
  ok(r.deckMap === GATE_NO && r.stage === 'road', `5. ${n.key} plays the Map ${GATE_NO} reference deck (the map it opens on)`); });

// --- 6. texts
const {TEXT} = require(path.join(ROOT, 'bramblewood-texts.js'));
const apply = fn('applyPaleDesertTexts'), used = [...apply.matchAll(/TX\('(map\.mpd-[\w-]+)'\)/g)].map(m=> m[1]);
ok(used.length === 21 && used.every(k=> k in TEXT), `6. 21 TX keys, all in the text table (${used.filter(k=> !(k in TEXT))})`);
ok(Object.keys(TEXT).filter(k=> k.startsWith('map.mpd-')).every(k=> used.includes(k)), '6. no map.mpd-* key goes unused');
ok(/\napplyPaleDesertTexts\(\);/.test(src) && src.indexOf('\napplyPaleDesertTexts();') < src.indexOf('const CONQUEST_MAPS_BASELINE'), '6. applied before the baseline copy');
KEYS.forEach((k, i)=> ok(new RegExp(`'${k}': \\[TX\\('map\\.mpd-${i + 1}-name'\\), TX\\('map\\.mpd-${i + 1}-flavor'\\)\\]`).test(apply), `6. ${k}'s name and flavour come from the table`));
{ const sandbox = {CONQUEST_MAPS: JSON.parse(JSON.stringify(B.MAPS.filter(m=> m.id === 'mpd'))), TX: k=> 'T:' + k}; vm.createContext(sandbox); vm.runInContext(apply + '\napplyPaleDesertTexts();', sandbox);
  const m = sandbox.CONQUEST_MAPS[0]; ok(m.name === 'T:map.mpd-name' && !m.entry /* MAPORDER1-B: a main map, no entrance label */ && m.nodes.every((n, i)=> n.name === `T:map.mpd-${i + 1}-name` && n.flavor === `T:map.mpd-${i + 1}-flavor`), '6. the overlay sets every name, flavour and the entrance label'); }
const CODES = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'];
const texts = used.map(k=> TEXT[k]).concat(NEW.map(id=> defs[id].flavor), [oasis.name, oasis.flavor]);
CODES.forEach(code=>{ const main = JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', code + '.json'), 'utf8')), cp = JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', 'cards', code + '.json'), 'utf8'));
  const miss = texts.filter(t=> !main[t] || main[t] === t), missNames = NEW.map(id=> defs[id].name).filter(n=> !cp[n] && !main[n]);
  ok(!miss.length && !missNames.length, `6. ${code}: every Pale Desert text and card name is translated (${miss.concat(missNames).slice(0, 3).join(' | ')})`); });

// --- 7. tools and look
const list = execFileSync('node', [path.join(ROOT, 'tools', 'skirmish_pass.js'), 'list'], {cwd: ROOT, encoding: 'utf8', timeout: 120000});
KEYS.forEach((k, i)=> ok(new RegExp(`^${NO}-${i + 1}\\s+mpd\\s+\\w+\\s+deck road ${GATE_NO} `, 'm').test(list), `7. tools/skirmish_pass.js lists ${k} as ${NO}-${i + 1} with the Map ${GATE_NO} road deck (2026-11-30, MAPORDER1-B: listed by its code)`));
ok(/mpd:'map-mpd'/.test(src) && /"mpd"[,\]]/.test(constLine('MAP_ART_IDS')) /* 2026-11-16 (TESTFIX5): later maps follow it in the set */ && fs.existsSync(path.join(ROOT, 'art', 'maps', 'mpd.png')), '7. battlefield class, map art id and art/maps/mpd.png');
ok(/def mpd\(rng\):/.test(fs.readFileSync(path.join(ROOT, 'tools', 'make_map_backgrounds.py'), 'utf8')) && /"abyss", "pd"[,\]]/.test(fs.readFileSync(path.join(ROOT, 'assemble_arena.py'), 'utf8')), '7. the art is painted by make_map_backgrounds.py and baked in by the build');
ok(/\.battlefield\.map-mpd\{/.test(tpl) && /\.map-theme-mpd\{/.test(tpl) && /\.scene-paledesert \.pd-sun\{/.test(tpl) && /'paledesert'/.test(fn('syncSceneFx')), '7. the pale sand scene: floor gradient, map theme, white-sun glare and heat haze');
ok(/mpd:'map_sand'/.test(src) && (/mpd:\{arrive:\[[^\]]*\][^\n]*gusts:true/.test(src) /* 2026-10-19 (CX): the arrive hiss became intermittent sand gusts */
  || /sand: \{dest:'bus', start:ls=> sandGustLoop\(ls, \{/.test(src) /* 2026-12-04 (TESTFIX26): AMB2 (12-03) moved the gusts into the 'sand' layer every desert map plays (tests/sand-gusts checks the wiring) */) &&/mpd:'paledesert'/.test(constLine('MAP_BIOME_OF')) && /paledesert:\{trees:/.test(src), '7. music, ambient sound, map decor');
ok(/\n  mpd: `<svg/.test(src), '7. its own emblem on the Glass Dunes');
ok(/mpd:'paledesert'\}/.test(fs.readFileSync(path.join(ROOT, 'bramblewood-fx-e.js'), 'utf8')) && /mpd:'desert'/.test(fs.readFileSync(path.join(ROOT, 'bramblewood-fx-g.js'), 'utf8')) && /mpd:4/.test(fs.readFileSync(path.join(ROOT, 'bramblewood-shaders.js'), 'utf8')), '7. map ambience, title theme and heat-shimmer shader');

console.log(fail ? `pale-desert-2026-10-19: ${fail} of ${checks} failed` : `pale-desert-2026-10-19: all ${checks} passed`);
process.exit(fail ? 1 : 0);
