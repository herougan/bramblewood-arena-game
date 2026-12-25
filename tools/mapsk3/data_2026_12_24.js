#!/usr/bin/env node
// 2026-12-24 (package MAPSK3, owner 12-24 11:51 items 1, 2, 4, 5): the data half of the skill moves and the Map 2 / 3 swap.
// cards.json (redesigns: skills moved off a map before their new premiere, stats refit to the card's old cap-1 use; sources of the two cards that
// move map), map-pools.json, map-picks.json (Yes = the list again on a touched map), map-skills.json (numbers and the premiere rows), map-fields.json
// (numbers), pro-skirmishes.json (numbers; the moved cards leave the PRO decks of maps where a player no longer holds them), pack-bonus-suggestions
// (numbers). The deck half in arena_app.js is docs/balance/mapsk3/apply.js. Run once on the batch head: node tools/mapsk3/data_2026_12_24.js [--dry]
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), L = require('../budget3/lib_2026_12_03.js');
const ROOT = L.ROOT, DRY = process.argv.includes('--dry'), at = f => path.join(ROOT, f), read = f => fs.readFileSync(at(f), 'utf8'), J = f => JSON.parse(read(f));
const ascii = o => JSON.stringify(o, null, 2).replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')) + '\n';
const clone = o => JSON.parse(JSON.stringify(o)), S = '2026-12-24 (MAPSK3)', TANGLE = { v: 1, hold: 'bind' };
// ---- redesigns. drop: skill keys that leave (effects, levelSkills, levelBonus); add / set: new values at Level 1; lv: a level's skill values;
// keepStats: an owner card keeps his numbers (only the moved skill leaves)
const R = {
  // 1. Pebble Beach is Map 2: Guardian premieres a map later (Clovermead, Map 3)
  'fiddler-crab-swarm': { drop: ['guardian'], add: { swarm: true }, why: 'Pebble Beach is Map 2 and Guardian premieres on Map 3 (Clovermead): a thousand waving claws are a Swarm (Map 0 row) instead' },
  'old-shell': { drop: ['guardian'], add: { tide: true }, why: 'Pebble Beach is Map 2 and Guardian premieres on Map 3 (Clovermead): the old turtle that came up the beach takes Tide (Map 2 row) instead' },
  // 3. Dogfighter premieres on Map 38
  'hawk-arrowkeeper': { drop: ['dogfighter'], keepStats: true, why: 'Dogfighter premieres on Map 38 now (owner 12-24 11:51); his card keeps Flying, Diurnal, Arrow and his numbers' },
  'archerfish': { drop: ['dogfighter'], add: { keenSense: true }, why: 'Dogfighter premieres on Map 38 now; the spitter that corrects for the water\'s bend sees true: Keen Sense (Map 9 row)' },
  // 4. Slow and Regenerate leave Map 1 (Slow and Regenerate premiere on Map 23, The Tide Pools)
  'slow-worm': { drop: ['slow'], why: 'Slow leaves Map 1 (owner 12-24 11:51; it premieres on Map 23); "not slow", as its line says: vanilla' },
  'hazel-coppice': { drop: ['regen'], add: { diurnal: 1 }, lv: { 7: { diurnal: 2 } }, why: 'Regenerate leaves Map 1 (owner 12-24 11:51; it premieres on Map 23); the plant in Hedgehog Scout\'s slot grows by daylight: Diurnal (Map 1 row)' },
  'sea-cucumber': { add: { slow: true }, why: 'Slow premieres on Map 23 (owner 12-24 11:51: a further map with few skills, e.g. 23): the slowest thing in the pool' },
  'sea-hare': { add: { slow: true }, why: 'Slow premieres on Map 23: a sea slug, slow as one' },
  // 5. Daunt leaves every card
  'golden-eagle-diver': { drop: ['daunt'], add: { pounce: 2 }, lv: { 7: { pounce: 3 } }, why: 'Daunt is out (owner 12-24 11:51: "we have very similar skills already"); the eagle stoops: Pounce (Map 11 row), as before CARDFIXB' },
  // 6. Tangle premieres on Map 33 (Kelp Forest): earlier carriers keep the hold as Constrict (Map 6 row, the same family without the bind)
  'velvet-worm': { set: { strangle: 1 }, why: 'Tangle premieres on Map 33 now (owner 12-24 11:51: "Move Tangle to the Kelp forest"); its glue holds: Constrict (Map 6 row)' },
  'bolas-spider': { set: { strangle: 1 }, why: 'Tangle premieres on Map 33 now; its sticky bead holds: Constrict (Map 6 row)' },
  'quicksand-queen': { set: { strangle: 1 }, why: 'Tangle premieres on Map 33 now; her pit holds: Constrict (Map 6 row)' },
  'kelpborn-otter': { add: { strangle: TANGLE }, why: 'Tangle premieres on Map 33 (Kelp Forest): otters wrap the kelp around what they catch' },
  'selkie-wavebinder': { add: { strangle: TANGLE }, why: 'Tangle premieres on Map 33 (Kelp Forest): the wavebinder binds with kelp' },
  // 7. Keen Sense premieres on Map 9 (Caves & Alcoves), Leech on Map 7 (Sable Swampmire)
  'quarry-mole': { add: { keenSense: true }, why: 'Keen Sense premieres on Map 9 (owner 12-24 11:51: "Move Keen Sense into caves and alcoves"): a mole digs blind and feels its way (the Star-nosed Mole was tried first: without Swift the Map 29 and Maps 41-49 player decks that hold it lost 5-7 points in Death Valley, runs 51513485062 / 51513495698)' },
  'cave-olm': { add: { keenSense: true }, why: 'Keen Sense premieres on Map 9: it forgot it had eyes and misses nothing in the dark' },
  'barrow-leech-bat': { add: { sap: true }, why: 'Leech premieres on Map 7: "Drinks first. Asks questions never."' },
};
// Daunt on the unplaced cards becomes Weaken (Daunt lasting, the Map 23 row), the same number; nothing else changes (out of play, no budget)
const WEAKEN = ['white-dragon', 'lurking-dread', 'ashmantle-fiend', 'sphinx'];
// ---- cards that change map (stats kept): Grass Snake keeps Thanatosis and goes to Map 49 (its list already), Great Skua keeps Dogfighter and goes to Map 38
const MOVE = {
  'grass-snake': { out: ['mp', 'mr', 'm2'], into: null, source: { kind: 'pack', tier: 6, map: 'mo' }, note: 'Thanatosis is reserved for Map 41+ (owner 12-24 11:51); the Grass Snake keeps it on The Old Bramble (Map 49)', why: 'Thanatosis is reserved for Map 41+ (owner 12-24 11:51); the snake that plays dead keeps it and leaves Maps 4, 12 and 14 for The Old Bramble (Map 49, already on its list), a pack card there; was 2-A-1\'s first-clear card (the Green Frog is the first-clear pack card there now)' },
  'great-skua': { out: ['mc'], into: 'm21', source: { kind: 'pack', tier: 5, map: 'm21' }, note: 'Dogfighter premieres on Map 38, The Frozen Crown (owner 12-24 11:51); the Great Skua keeps it there', why: 'Dogfighter premieres on Map 38, The Frozen Crown (owner 12-24 11:51: a bird map further along); the skua that chases other birds there keeps it, a pack card of that list; was a 3-7 first-clear card (Hawk Arrowkeeper stays one)' } };
// Leech's second carrier on Map 7: the Lamprey (already Leech, on Map 14's list; once in the owner's Map 7 Yes picks) joins Sable Swampmire, in band there as it is
// (the Mosquito Cloud was tried with Leech: 1/5 -> 1/2 by the refit, and Bleed off it left the Canopy's decks one status card short, tests/skir1).
// (The Eastern Newt was tried in the Grass Snake's place at Lilypad Reach: an uncommon there is budgeted at Map 1, where it is 2-10% over; Lilypad Reach keeps its 9 other cards.)
const ADD_LIST = { m8: ['lamprey'] }, ADD_WHY = { lamprey: 'Leech premieres on Map 7 (owner 12-24 11:51: "leech from there back to 7"); a bloodsucker of the bayou, Leech already (it stays on Map 14)' };
const ADD_SOURCE = { lamprey: { kind: 'pack', tier: 2, map: 'm8' } };
// budgeted at its new first map (canonical/card-obtain-maps.json after tools/forge_curve_2026_10_19.js maps): the Lamprey at Map 7 (was 14) is 3.6% over N at 2/7
const REFIT = { lamprey: { from: [2, 7], to: [2, 6], why: 'budgeted at Map 7 now (its first list; was Map 14), 2/7 is 1.036 of N at Level 1: 2/6, use 0.98 / 0.96 / 0.98 at Levels 1 / 3 / 10 (tools/skill_costs.js)' } };

const ctx = L.load(), cards = J('canonical/cards.json'), by = Object.fromEntries(cards.map(c => [c.id, c])), log = [];
const useAt = (c, Lv) => L.at(ctx, c, Lv, ctx.G.cardBaseLevel(ctx.LB.CARD_DEFS_BASELINE[c.id] || c));
const note = (c, t) => { c.creatorNote = ((c.creatorNote || '') + ' ' + t).trim(); };
for (const [id, r] of Object.entries(R)) {
  const c = by[id]; if (!c) throw new Error('no card ' + id); if ((c.creatorNote || '').includes(S + ':')) continue;
  const old = clone(c), target = useAt(old, 1).u1, drop = r.drop || [];
  const strip = o => { if (o) drop.forEach(k => delete o[k]); return o; };
  strip(c.effects); Object.assign(c.effects, r.add || {}, r.set || {});
  Object.values(c.levelSkills || {}).forEach(strip);
  Object.entries(c.levelBonus || {}).forEach(([k, v]) => { strip(v.skills); if (r.set && v.skills) Object.keys(r.set).forEach(s => delete v.skills[s]); if (v.skills && !Object.keys(v.skills).length) delete v.skills; if (!Object.keys(v).length) delete c.levelBonus[k]; });
  Object.entries(r.lv || {}).forEach(([k, s]) => { c.levelBonus = c.levelBonus || {}; const v = c.levelBonus[k] = c.levelBonus[k] || {}; v.skills = Object.assign({}, v.skills, s); });
  let best = { a: c.attack, h: c.health, u: useAt(c, 1).u1, band: [1, 3, 10].every(Lv => useAt(c, Lv).band) };
  if (!r.keepStats) { // the Level 1 line whose cap-1 use is nearest the old one, every level inside both caps, Levels 1 / 3 / 10 over the floor; the old body shape first
    const A0 = c.attack, H0 = c.health, q0 = A0 / H0; best = null;
    for (let a = A0 ? 1 : 0; a <= A0 + 4; a++) for (let h = 1; h <= H0 + 14; h++) {
      const t = Object.assign(clone(c), { attack: a, health: h }), r1 = useAt(t, 1); if (!r1.ok) continue;
      let ok = true; for (let Lv = 2; Lv <= 10 && ok; Lv++) if (!useAt(t, Lv).ok) ok = false; if (!ok) continue;
      const band = [1, 3, 10].every(Lv => useAt(t, Lv).band), score = (band ? 0 : 10) + Math.abs(r1.u1 - target) * 8 + Math.abs(a / h - q0) * 2 + (Math.abs(a - A0) + Math.abs(h - H0) / 3) * 0.02;
      if (!best || score < best.score) best = { a, h, score, u: r1.u1, band }; }
    if (!best) throw new Error('no stat line fits ' + id);
    c.attack = best.a; c.health = best.h; }
  note(c, `${S}: ${r.why}; ${JSON.stringify(old.effects)} -> ${JSON.stringify(c.effects)}; ${old.attack}/${old.health} -> ${c.attack}/${c.health}.`);
  log.push({ id, from: [old.attack, old.health, old.effects], to: [c.attack, c.health, c.effects], use: [target, best.u], band: best.band, keepStats: !!r.keepStats, why: r.why });
}
for (const id of WEAKEN) { const c = by[id]; if (!c || (c.creatorNote || '').includes(S + ':')) continue; const was = JSON.stringify(c.effects);
  const w = o => { if (o && o.daunt != null && !(typeof o.daunt === 'object' && o.daunt.lasts)) o.daunt = { v: typeof o.daunt === 'object' ? o.daunt.v : o.daunt, lasts: 'lasting' }; };
  w(c.effects); Object.values(c.levelSkills || {}).forEach(w); Object.values(c.levelBonus || {}).forEach(v => w(v.skills));
  note(c, `${S}: Daunt is out (owner 12-24 11:51); the same number as Weaken (Daunt lasting, Map 23 row); unplaced, no budget change; ${was} -> ${JSON.stringify(c.effects)}.`);
  log.push({ id, from: was, to: JSON.stringify(c.effects), why: 'Daunt -> Weaken (unplaced)' }); }
for (const [id, m] of Object.entries(MOVE)) { const c = by[id]; if (JSON.stringify(c.source) === JSON.stringify(m.source)) continue;
  note(c, `${S}: ${m.why}; source ${JSON.stringify(c.source)} -> ${JSON.stringify(m.source)}.`); c.source = m.source; }

// ---- map lists
const P = J('canonical/map-pools.json'), pools = P.maps, ch = [];
// the notes in the form tests/skir1 and tests/list1 read ("<date> (<PKG>) add|drop <id> on|off <map>: why")
for (const [id, m] of Object.entries(MOVE)) { for (const mid of m.out) { const l = pools[mid].cards, i = l.indexOf(id); if (i >= 0) { l.splice(i, 1); ch.push(`${S} drop ${id} off ${mid}: ${m.note}`); } ['special'].forEach(k => { const s = pools[mid][k] || [], j = s.indexOf(id); if (j >= 0) { s.splice(j, 1); ch.push(`${S} drop ${id} off ${mid} special: ${m.note}`); } }); }
  if (m.into && !pools[m.into].cards.includes(id)) { pools[m.into].cards.push(id); ch.push(`${S} add ${id} on ${m.into}: ${m.note}`); } }
for (const [mid, ids] of Object.entries(ADD_LIST)) for (const id of ids) if (!pools[mid].cards.includes(id)) { pools[mid].cards.push(id); ch.push(`${S} add ${id} on ${mid}: ${ADD_WHY[id]}`); }
for (const [id, r] of Object.entries(REFIT)) { const c = by[id]; if (c.attack === r.from[0] && c.health === r.from[1]) { c.attack = r.to[0]; c.health = r.to[1]; note(c, `${S}: refit, ${r.why}; ${r.from.join('/')} -> ${r.to.join('/')}.`); log.push({ id, from: [r.from[0], r.from[1], c.effects], to: [r.to[0], r.to[1], c.effects], use: [1.036, 0.979], band: true, why: r.why }); } }
for (const [id, src] of Object.entries(ADD_SOURCE)) if (JSON.stringify(by[id].source) !== JSON.stringify(src)) { note(by[id], `${S}: ${ADD_WHY[id]}; source ${JSON.stringify(by[id].source)} -> ${JSON.stringify(src)} (its first list is Map 7 now).`); by[id].source = src; }
P._changes = (P._changes || []).concat(ch);
// ---- picks: Yes = the list again on a touched map (the Admin view's tiles count Yes)
const picksTxt = read('canonical/map-picks.json'), K = JSON.parse(picksTxt), touched = new Set([...Object.values(MOVE).flatMap(m => m.out.concat(m.into ? [m.into] : [])), ...Object.keys(ADD_LIST)]);
let lines = picksTxt.split('\n'); const synced = [];
for (const m of touched) { const e = K.maps[m]; if (!e) continue; const list = pools[m].cards, yes = [...e.yes.filter(x => list.includes(x)), ...list.filter(x => !e.yes.includes(x))], no = (e.no || []).filter(x => !list.includes(x));
  if (JSON.stringify(yes) === JSON.stringify(e.yes) && JSON.stringify(no) === JSON.stringify(e.no || [])) continue;
  synced.push(`${m}: -${e.yes.filter(x => !yes.includes(x)).length} +${yes.filter(x => !e.yes.includes(x)).length}`);
  const i = lines.findIndex(l => l.startsWith(`  "${m}": {`)); if (i < 0) throw new Error('no picks line for ' + m);
  const q = a => '[' + a.map(x => JSON.stringify(x)).join(', ') + ']', rest = Object.keys(e).filter(k => k !== 'yes' && k !== 'no').map(k => `, ${JSON.stringify(k)}: ${JSON.stringify(e[k])}`).join('');
  lines[i] = `  "${m}": {"yes": ${q(yes)}, "no": ${q(no)}${rest}}` + (lines[i].endsWith(',') ? ',' : ''); }

// ---- map-skills.json: numbers, then each premiere move (owner's moves in ownerPicks + featured, Claude's homes in added + featured)
const skTxt = read('canonical/map-skills.json'), SK = JSON.parse(skTxt), M = SK.maps;
const moveRow = (mid, name, inOwner, why) => { const r = M[mid]; ['ownerPicks', 'added', 'featured'].forEach(k => { r[k] = r[k] || []; const i = r[k].indexOf(name); if (i >= 0) r[k].splice(i, 1); }); r.why += `; ${S}: - ${name} (${why})`; };
const addRow = (mid, name, owner, why) => { const r = M[mid]; const k = owner ? 'ownerPicks' : 'added'; if (!r[k].includes(name)) r[k].push(name); if (!r.featured.includes(name)) r.featured.push(name); r.why += `; ${S}: + ${name} (${why})`; };
if (M.mb.number === 3) {
  M.mb.number = 2; M.mq.number = 3; M.mb.why += `; ${S}: Map 2 (was 3; owner 12-24 11:51 "Swap map 2 with 3")`; M.mq.why += `; ${S}: Map 3 (was 2; owner 12-24 11:51 "Swap map 2 with 3")`;
  moveRow('mp', 'Thanatosis', false, 'owner 12-24 11:51: "Reserve thanathosis for map 41+"; Map 49');
  addRow('mo', 'Thanatosis', false, 'owner 12-24 11:51: reserved for Map 41+; the Grass Snake, already on this list, plays dead here');
  moveRow('mc', 'Dogfighter', true, 'owner 12-24 11:51: "Move Dogfighter to somewhere further along"; Map 38');
  addRow('m21', 'Dogfighter', true, 'owner 12-24 11:51: further along, a bird map: 7 of its 19 cards are birds; Alpine Swift, Great Skua');
  moveRow('mf', 'Slow', false, 'owner 12-24 11:51: "Move Slow and Regenerate (e.g. 23) out again"; Map 23');
  moveRow('mf', 'Regenerate', false, 'owner 12-24 11:51: out again, to Map 23; the Hazel Coppice takes Diurnal');
  addRow('mtp', 'Slow', false, 'owner 12-24 11:51: a further map with few skills, e.g. 23; Sea Cucumber and Sea Hare, the slow tide-pool animals; heavy animals with heavy weapons carry it from here on (Ancient Sloth Titan, Map 40)');
  moveRow('mpc', 'Daunt', false, 'owner 12-24 11:51: "Daunt is not useful ... it can be taken out"; on no card now');
  moveRow('my', 'Tangle', true, 'owner 12-24 11:51: "Move Tangle to the Kelp forest(s)"; Map 33');
  addRow('mkf', 'Tangle', true, 'owner 12-24 11:51: the Kelp Forest (no kelp map in 41+); Kelpborn Otter, Selkie Wavebinder');
  moveRow('mr', 'Keen Sense', true, 'owner 12-24 11:51: "Move Keen Sense into caves and alcoves"; Map 9');
  addRow('m4', 'Keen Sense', true, 'owner 12-24 11:51: caves and alcoves; Cave Olm, Quarry Mole');
  moveRow('m4', 'Leech', true, 'owner 12-24 11:51: "leech from there back to 7"; Map 7');
  addRow('m8', 'Leech', true, 'owner 12-24 11:51: back to Map 7; Barrow Leech Bat, Lamprey');
  if (M.ms && M.ms.featured.includes('Tangle')) { M.ms.featured = []; M.ms.added = []; M.ms.carriers = {}; M.ms.why += `; ${S}: Tangle premieres on Map 33 now; the Velvet Worm's glue is Constrict, so this side row features nothing`; }
  SK._about += ` ${S}: Pebble Beach is Map 2 and Clovermead Map 3; Thanatosis 4 -> 49, Dogfighter 5 -> 38, Slow 1 -> 23, Regenerate 1 -> 23 (its row had it), Daunt off Map 28 and every card, Tangle 18 -> 33, Keen Sense 12 -> 9, Leech 9 -> 7.`;
}
// ---- map-fields.json numbers (rows sorted by number), pro-skirmishes.json, pack-bonus-suggestions.json
const MF = J('canonical/map-fields.json'); if (MF.maps.mb.map === 3) { MF.maps.mb.map = 2; MF.maps.mq.map = 3; MF.maps = Object.fromEntries(Object.entries(MF.maps).sort((x, y) => (x[1].map ?? 999) - (y[1].map ?? 999))); }
let pro = read('canonical/pro-skirmishes.json'); const proBefore = pro;
{ const o = JSON.parse(pro); // numbers first (the file's own layout kept: only the "map" lines of mb / mq / mg change)
  const setMap = (mid, n) => { const a = pro.indexOf(`\n  "${mid}": {`); if (a < 0) throw new Error('pro: no ' + mid); const b = pro.indexOf('"map": ', a) + 7; const m = /^\d+/.exec(pro.slice(b)); if (!m) throw new Error('pro: no map number for ' + mid); pro = pro.slice(0, b) + n + pro.slice(b + m[0].length); };
  if (o.maps.mb.map === 3) { setMap('mb', 2); setMap('mq', 3); setMap('mg', 2); } }
// the moved cards leave the PRO / BPRO / WPRO decks of every map before their new home (a player holds neither there now); a same-map card in their place
const PRO_SWAP = { 'grass-snake': { to: 'lotus-frog', before: 49 }, 'great-skua': { to: 'razorbill', before: 38 } };
{ const o = JSON.parse(pro), ids = [...pro.matchAll(/\n  "(\w+)": \{/g)].map(x => x[1]);
  for (const id of ids) { const no = (o.maps[id] || {}).map; if (no == null) continue;
    const a = pro.indexOf(`\n  "${id}": {`), re = /\n  "\w+": \{/g; re.lastIndex = a + 5; const e = re.exec(pro), b = e ? e.index : pro.length;
    const block = pro.slice(a, b).replace(/"deck": (\{[^}]*\})/g, (all, d) => { const deck = JSON.parse(d), out = {}; let hit = false;
      for (const [k, n] of Object.entries(deck)) { const sw = PRO_SWAP[k], to = sw && no < sw.before ? sw.to : null; if (to) hit = true; const key = to || k; out[key] = (out[key] || 0) + n; }
      // a BPRO / WPRO deck plays the map's own list only: there the snake's place goes to a card of that list (12-WPRO-1 Water Shrew, 12-WPRO-2 Green Shield Bug, 14-BPRO-3 Lionfish; fixed by hand after this ran, tests/skill2 and tests/pro)
      if (out['lotus-frog'] > 4) { out['raft-spider'] = (out['raft-spider'] || 0) + out['lotus-frog'] - 4; out['lotus-frog'] = 4; } // 4-WPRO-2 held 4 of each: the rest to the Raft Spider (3/10, Tide, as the snake)
      if (!hit) return all; const ind = /\{\n(\s+)"/.exec(d), end = /\n(\s*)\}$/.exec(d), rows = Object.entries(out).map(([k, n]) => `${JSON.stringify(k)}: ${n}`);
      return '"deck": ' + (ind ? `{\n${ind[1]}${rows.join(',\n' + ind[1])}\n${end[1]}}` : `{${rows.join(', ')}}`); });
    pro = pro.slice(0, a) + block + pro.slice(b); }
  JSON.parse(pro); }
const PB = J('canonical/pack-bonus-suggestions.json'); (PB.bonus || []).forEach(x => { if (x.map === 'mb' && x.mapNo === 3) x.mapNo = 2; else if (x.map === 'mq' && x.mapNo === 2) x.mapNo = 3; });

if (!DRY) {
  fs.writeFileSync(at('canonical/cards.json'), ascii(cards));
  fs.writeFileSync(at('canonical/map-pools.json'), JSON.stringify(P, null, 1) + (read('canonical/map-pools.json').endsWith('\n') ? '\n' : ''));
  const out = lines.join('\n'); JSON.parse(out); fs.writeFileSync(at('canonical/map-picks.json'), out);
  const ind = /^ "/m.test(skTxt) ? 1 : 2; fs.writeFileSync(at('canonical/map-skills.json'), JSON.stringify(SK, null, ind) + (skTxt.endsWith('\n') ? '\n' : ''));
  const mfTxt = read('canonical/map-fields.json'); fs.writeFileSync(at('canonical/map-fields.json'), JSON.stringify(MF, null, /^ "/m.test(mfTxt) ? 1 : 2) + (mfTxt.endsWith('\n') ? '\n' : ''));
  if (pro !== proBefore) fs.writeFileSync(at('canonical/pro-skirmishes.json'), pro);
  const pbTxt = read('canonical/pack-bonus-suggestions.json'); fs.writeFileSync(at('canonical/pack-bonus-suggestions.json'), JSON.stringify(PB, null, /^ "/m.test(pbTxt) ? 1 : 2) + (pbTxt.endsWith('\n') ? '\n' : ''));
  fs.mkdirSync(at('docs/balance/mapsk3'), { recursive: true }); const RF = at('docs/balance/mapsk3/redesigns.json'), prev = fs.existsSync(RF) ? JSON.parse(fs.readFileSync(RF, 'utf8')) : []; // a re-run keeps the earlier rows, a re-done card replaces its row
  fs.writeFileSync(RF, JSON.stringify(prev.filter(x => !log.some(y => y.id === x.id)).concat(log), null, 1) + '\n');
}
log.forEach(x => console.log(x.id, Array.isArray(x.from) ? `${x.from[0]}/${x.from[1]} -> ${x.to[0]}/${x.to[1]} use ${x.use.join(' -> ')}${x.band ? '' : ' OUT OF BAND'}${x.keepStats ? ' (owner card: his numbers)' : ''} ${JSON.stringify(x.to[2])}` : `${x.from} -> ${x.to}`));
console.log(ch.join('\n')); console.log('picks', synced.join('; '), '| pro decks changed:', pro !== proBefore);
