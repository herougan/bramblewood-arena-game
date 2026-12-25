#!/usr/bin/env node
// 2026-12-24 (package MAPRM2, owner 02:28 "I see skills that you want rmeoved from maps ... redesign that card"): the data half of the pass.
// cards.json (redesigns, stats refit to the card's old cap-1 use), map-pools.json, map-picks.json (Yes = the list again), map-skills.json
// (Map 1 gains Regenerate with the Hazel Coppice). Run once on the batch head: node tools/maprm2_data_2026_12_24.js [--dry]
// The deck / skill-row half in arena_app.js is docs/balance/maprm2/apply.js.
'use strict';
require('./lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), L = require('./budget3/lib_2026_12_03.js');
const ROOT = L.ROOT, DRY = process.argv.includes('--dry'), at = f => path.join(ROOT, f), read = f => fs.readFileSync(at(f), 'utf8'), J = f => JSON.parse(read(f));
const ascii = o => JSON.stringify(o, null, 2).replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')) + '\n';
const clone = o => JSON.parse(JSON.stringify(o));
const hit = v => ({ v, when: 'hit' });
// ---- redesigns: drop = skill keys that leave (from effects, levelSkills, levelBonus); add = the new ones; lv = a level's skill values for an added one
const R = {
  'dhole-matriarch': { drop: ['packLeader'], add: { intimidate: 1 }, why: 'Pack Leader is on no map row; her whistle now Intimidates (Map 18 row)' },
  'ice-petrel': { drop: ['frostbite'], why: 'Frostbite is on no map row; its Ice bolt (Map 22 row) stays' },
  'frostbitten-wolverine': { drop: ['frostbite'], why: 'Frostbite is on no map row; Twin Strike stays' },
  'musk-ox-calf': { drop: ['frostbite'], why: 'Frostbite is on no map row; Armor and Hatchling stay' },
  'meerkat-burrower': { set: { keenSense: true }, drop: [], why: 'Darksight is on no map row; plain Keen Sense (Map 12 row) instead' },
  'yeti-tracker': { drop: ['keenEye'], set: { bola: 2 }, lv: { 7: { bola: 3 } }, why: 'True Sight is on no map row; the Bola (Map 43 row) grows instead' },
  'okapi': { drop: ['confuse'], add: { momentum: 1 }, why: 'Confuse is on no map row; Momentum (Map 53 row) instead' },
  'hazel-coppice': { drop: ['coppice'], add: { regen: 1 }, lv: { 7: { regen: 2 } }, card: { cost: 0, attack: 1, health: 5, archetypes: ['Tree', 'Forest'], flavor: 'Cut to the stump, it grows back in a ring of straight poles. Leave it alone a while and it is whole again.' }, use: 0.9, why: 'the plant that takes Hedgehog Scout\'s place on Map 1: cut to the stump, it grows back (Regenerate); no longer a Structure (a Structure is never healed)' } };
// ---- map lists (second pass, review 12-24): a card whose skill a map's rows do not take leaves that map (list, Special, decks, rewards) for a
// same-rarity card; it goes to a map whose row takes the skill, or stays unplaced. LIST: map -> {out: in}; in null = nothing takes its place
const LIST = {
  mtr: { 'booming-bittern': 'barrow-leech-bat' }, m9: { 'booming-bittern': 'golden-eagle-diver' },
  m21: { 'red-billed-chough': 'cave-swiftlet', 'stonedrop-vulture': 'scree-goat' }, m10: { 'red-billed-chough': 'cliff-swallow' },
  mwg: { 'box-turtle': 'nutria-reedcutter' }, m23: { 'sworn-shieldbearer': 'quarry-troll', 'eagle-owl-quartermaster': 'mangrove-kingfisher', 'meerkat-sentry': 'chipmunk-cavalry' },
  mv: { 'eagle-owl-quartermaster': 'firetail-trickster' }, m11: { 'yeti-chieftain': 'dhole-matriarch', 'pack-mule': 'arctic-tern' },
  mbb: { 'pack-mule': 'hooded-pitohui' }, mcm: { 'pack-mule': 'tax-collector-teal' },
  msn: { 'static-fennec': 'pale-oryx', 'thunder-lizard': 'salamander-pyromancer' }, me: { 'thunder-lizard': 'gloomcanopy-harpy' },
  mtp: { 'blue-ringed-octopus': 'beluga' }, mbc: { 'naked-mole-rat-digger': 'ember-jackal' }, mjr: { 'piranha-shoal': 'river-mink', 'mad-hatterpillar': 'snapstick-turtle' },
  mbs: { 'meerkat-sentry': 'dhole-runner' }, mfj: { 'frost-hare-sprinter': 'gannet-nestweaver' }, m6: { 'frost-hare-sprinter': 'hedgerow-shrew' } };
const NEWHOME = { 'eagle-owl-quartermaster': 'm10', 'blue-ringed-octopus': 'm2' }; // Fletcher (Map 46 Special column), Octolash (Map 14 Special column)
const SPECIAL_OUT = { m10: ['eagle-owl-quartermaster'], m23: ['pack-mule'] };
// card -> its source now (first-clear rewards move with the card or pass to a same-rarity card of the map; unplaced cards carry no fight)
const SOURCE = {
  'eagle-owl-quartermaster': { kind: 'map', id: 'm10', node: '11-2' }, 'blue-ringed-octopus': { kind: 'map', id: 'm2', node: '4-4' },
  'saiga': { kind: 'map', id: 'm21', node: '21-6' }, 'pangolin-roller': { kind: 'map', id: 'mbc', node: '69-3' },
  'red-billed-chough': { kind: 'pack', tier: 7, map: 'muc' }, 'thunder-lizard': { kind: 'pack', tier: 6, map: 'mx' },
  'static-fennec': { kind: 'pack', tier: 8 }, 'naked-mole-rat-digger': { kind: 'pack', tier: 5 } };
const UNPLACED = ['booming-bittern', 'box-turtle', 'sworn-shieldbearer', 'yeti-chieftain', 'pack-mule', 'static-fennec', 'naked-mole-rat-digger', 'stonedrop-vulture', 'piranha-shoal', 'mad-hatterpillar', 'meerkat-sentry', 'red-billed-chough', 'frost-hare-sprinter'];
const OFF = { 'red-billed-chough': 'cave-swiftlet', 'stonedrop-vulture': 'scree-goat', 'sworn-shieldbearer': 'quarry-troll', 'pack-mule': 'arctic-tern', 'yeti-chieftain': 'dhole-matriarch', 'booming-bittern': 'barrow-leech-bat', 'box-turtle': 'nutria-reedcutter', 'static-fennec': 'pale-oryx',
  'naked-mole-rat-digger': 'ember-jackal', 'piranha-shoal': 'river-mink', 'mad-hatterpillar': 'snapstick-turtle', 'meerkat-sentry': 'dhole-runner', 'frost-hare-sprinter': 'hedgerow-shrew' }; // parked cards leave every map's reference decks
const HEDGE = { out: 'hedgehog-scout', in: 'hazel-coppice', from: 'mf', to: 'mtg' };

const ctx = L.load(), cards = J('canonical/cards.json'), by = Object.fromEntries(cards.map(c => [c.id, c])), log = [];
const useAt = (c, Lv) => L.at(ctx, c, Lv, ctx.G.cardBaseLevel(ctx.LB.CARD_DEFS_BASELINE[c.id] || c));
for (const [id, r] of Object.entries(R)) {
  const c = by[id], old = clone(c), target = r.use || useAt(old, 1).u1;
  if (/2026-12-24 \(MAPRM2\)/.test(c.creatorNote || '')) continue;
  if (r.card) Object.assign(c, r.card);
  const strip = o => { if (o) r.drop.forEach(k => delete o[k]); return o; };
  strip(c.effects); Object.assign(c.effects, r.add || {}, r.set || {});
  Object.values(c.levelSkills || {}).forEach(strip);
  Object.entries(c.levelBonus || {}).forEach(([k, v]) => { strip(v.skills); if (r.set && v.skills) Object.keys(r.set).forEach(s => delete v.skills[s]); if (v.skills && !Object.keys(v.skills).length) delete v.skills; if (!Object.keys(v).length) delete c.levelBonus[k]; });
  Object.entries(r.lv || {}).forEach(([k, s]) => { c.levelBonus = c.levelBonus || {}; const v = c.levelBonus[k] = c.levelBonus[k] || {}; v.skills = Object.assign({}, v.skills, s); });
  // stats: the Level 1 line whose cap-1 use is nearest the old one, every level inside both caps, Levels 1 / 3 / 10 over the floor; the old body shape first
  const A0 = c.attack, H0 = c.health, q0 = A0 / H0; let best = null;
  for (let a = A0 ? 1 : 0; a <= A0 + 4; a++) for (let h = 1; h <= H0 + 14; h++) {
    const t = Object.assign(clone(c), { attack: a, health: h }); const r1 = useAt(t, 1); if (!r1.ok) continue;
    let ok = true; for (let Lv = 2; Lv <= 10 && ok; Lv++) { const x = useAt(t, Lv); if (!x.ok) ok = false; }
    if (!ok) continue; const band = [1, 3, 10].every(Lv => useAt(t, Lv).band);
    const score = (band ? 0 : 10) + Math.abs(r1.u1 - target) * 8 + Math.abs(a / h - q0) * 2 + (Math.abs(a - A0) + Math.abs(h - H0) / 3) * 0.02;
    if (!best || score < best.score) best = { a, h, score, u: r1.u1, band };
  }
  if (!best) throw new Error('no stat line fits ' + id);
  c.attack = best.a; c.health = best.h;
  c.creatorNote = ((c.creatorNote || '') + ` 2026-12-24 (MAPRM2): ${r.why}; ${old.attack}/${old.health} -> ${best.a}/${best.h}.`).trim();
  if (id === HEDGE.in) { delete c.unattainable; c.source = { kind: 'map', id: 'mf', node: '1-5' }; }
  log.push({ id, from: [old.attack, old.health, old.effects], to: [c.attack, c.health, c.effects], use: [useAt(old, 1).u1, best.u], band: best.band, why: r.why });
}
const hs = by[HEDGE.out];
if (hs.source.kind === 'map' && hs.source.id === 'mf') { hs.source = { kind: 'pack', tier: 2, map: HEDGE.to }; hs.creatorNote += ' 2026-12-24 (MAPRM2, owner 02:28): moved from Map 1 to Map 11, Windfall Orchard (the Hazel Coppice takes its place and its 1-5 first clear).'; }

const P = J('canonical/map-pools.json'), pools = P.maps, ch = [];
const swap = (m, out, ins) => { const l = pools[m].cards, i = l.indexOf(out); if (i < 0) return false; l.splice(i, 1, ...ins.filter(x => !l.includes(x))); return true; };
const note = t => ch.push('2026-12-24 MAPRM2 ' + t);
for (const [m, t] of Object.entries(LIST)) for (const [out, ins] of Object.entries(t)) {
  const l = pools[m].cards, i = l.indexOf(out); if (i < 0) continue; l.splice(i, 1, ...(ins && !l.includes(ins) ? [ins] : [])); note(`${m}: ${out} -> ${ins || 'nothing'}`); }
for (const [m, ids] of Object.entries(SPECIAL_OUT)) for (const id of ids) { const l = pools[m].special || [], i = l.indexOf(id); if (i >= 0) { l.splice(i, 1); note(`${m} special: ${id} leaves`); } }
for (const [id, m] of Object.entries(NEWHOME)) if (!pools[m].cards.includes(id)) { pools[m].cards.push(id); note(`${m}: + ${id}`); }
if (swap(HEDGE.from, HEDGE.out, [HEDGE.in])) { if (!pools[HEDGE.to].cards.includes(HEDGE.out)) pools[HEDGE.to].cards.push(HEDGE.out); note(`${HEDGE.from}: ${HEDGE.out} -> ${HEDGE.to}, ${HEDGE.in} takes its place`); }
P._changes = (P._changes || []).concat(ch);
for (const [id, src] of Object.entries(SOURCE)) if (JSON.stringify(by[id].source) !== JSON.stringify(src)) {
  by[id].creatorNote = ((by[id].creatorNote || '') + ` 2026-12-24 (MAPRM2): source ${JSON.stringify(by[id].source)} -> ${JSON.stringify(src)}.`).trim(); by[id].source = src; }
// moved to an earlier map: 2% over the cap at Level 1 there, Health off until inside
for (const id of ['blue-ringed-octopus', 'thunder-lizard']) if (!/MAPRM2\): refit/.test(by[id].creatorNote || '')) { const c = by[id], cut = id === 'thunder-lizard' ? 2 : 1; c.creatorNote = ((c.creatorNote || '') + ` 2026-12-24 (MAPRM2): refit for its new, earlier map: ${c.attack}/${c.health} -> ${c.attack}/${c.health - cut}.`).trim(); c.health -= cut; }
for (const id of UNPLACED) if (!/\(MAPRM2\): off the map lists/.test(by[id].creatorNote || '')) { by[id].unattainable = true; by[id].creatorNote = ((by[id].creatorNote || '') + ' 2026-12-24 (MAPRM2): off the map lists (a skill no map row takes there); unplaced until a map takes it (decision MAPRM2-HOME).').trim(); }
// picks: Yes = the list again on every map whose picks showed a To remove skill (the owner's window counts Yes, not the list)
const picksTxt = read('canonical/map-picks.json'), K = JSON.parse(picksTxt), flagged = J('docs/balance/maprm2/to-remove.json').maps.filter(m => m.remove.length).map(m => m.id);
const touched = new Set([...flagged, ...Object.keys(LIST), ...Object.values(NEWHOME), HEDGE.from, HEDGE.to]);
let lines = picksTxt.split('\n'); const synced = [];
for (const m of touched) {
  const e = K.maps[m]; if (!e) continue; const list = pools[m].cards, yes = [...e.yes.filter(x => list.includes(x)), ...list.filter(x => !e.yes.includes(x))], no = (e.no || []).filter(x => !list.includes(x));
  if (JSON.stringify(yes) === JSON.stringify(e.yes) && JSON.stringify(no) === JSON.stringify(e.no || [])) continue;
  synced.push(`${m}: -${e.yes.filter(x => !yes.includes(x)).length} +${yes.filter(x => !e.yes.includes(x)).length}`);
  const i = lines.findIndex(l => l.startsWith(`  "${m}": {`)); if (i < 0) throw new Error('no picks line for ' + m);
  const q = a => '[' + a.map(x => JSON.stringify(x)).join(', ') + ']', rest = Object.keys(e).filter(k => k !== 'yes' && k !== 'no').map(k => `, ${JSON.stringify(k)}: ${JSON.stringify(e[k])}`).join('');
  lines[i] = `  "${m}": {"yes": ${q(yes)}, "no": ${q(no)}${rest}}` + (lines[i].endsWith(',') ? ',' : '');
}

const skTxt = read('canonical/map-skills.json'), S = JSON.parse(skTxt), mf = S.maps.mf;
if (!mf.featured.includes('Regenerate')) { mf.featured.push('Regenerate'); mf.added.push('Regenerate'); mf.why += '; + Regenerate (MAPRM2 2026-12-24, owner 02:28: a plant card with Regenerate takes Hedgehog Scout\'s place)'; }

if (!DRY) {
  fs.writeFileSync(at('canonical/cards.json'), ascii(cards));
  fs.writeFileSync(at('canonical/map-pools.json'), JSON.stringify(P, null, 1));
  const out = lines.join('\n'); JSON.parse(out); fs.writeFileSync(at('canonical/map-picks.json'), out);
  const ind = /^ "/m.test(skTxt) ? 1 : 2, asc = !/[^\x00-\x7f]/.test(skTxt); let s = JSON.stringify(S, null, ind); if (asc) s = s.replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')); fs.writeFileSync(at('canonical/map-skills.json'), s + (skTxt.endsWith('\n') ? '\n' : ''));
  if (log.length) fs.writeFileSync(at('docs/balance/maprm2/redesigns.json'), JSON.stringify(log, null, 1) + '\n');
}
log.forEach(x => console.log(x.id, x.from[0] + '/' + x.from[1], '->', x.to[0] + '/' + x.to[1], 'use', x.use.join(' -> '), x.band ? '' : 'OUT OF BAND', JSON.stringify(x.to[2])));
console.log(ch.join('\n')); console.log('picks', synced.join('; '));
// the Mammal PvP test deck led with the Yeti Chieftain: the Legate of Rivergate (a mammal leader in play) instead (gauntlet numbers measured with the old one)
{ const f = at('canonical/pvp-test-decks.json'), t = read('canonical/pvp-test-decks.json'), a = t.indexOf('"id": "pvp1-27"'), b = t.indexOf('"id": "', a + 10);
  let block = t.slice(a, b < 0 ? t.length : b);
  if (block.includes('"leader": "yeti-chieftain"')) {
    block = block.replace('"leader": "yeti-chieftain"', '"leader": "legate-of-rivergate"').replace(/"code": "BWD1:([^"]+)"/, (all, c) => { const o = JSON.parse(Buffer.from(c, 'base64').toString('utf8')); o.l = 'legate-of-rivergate'; return '"code": "BWD1:' + Buffer.from(JSON.stringify(o)).toString('base64') + '"'; })
      .replace('(Mammal: the mammal leader); gauntletWin / fieldWin measured with the old leader', '(Mammal: the mammal leader); 2026-12-24 (MAPRM2): leader yeti-chieftain (unplaced) -> legate-of-rivergate; gauntletWin / fieldWin measured with an older leader');
    if (!DRY) fs.writeFileSync(f, t.slice(0, a) + block + (b < 0 ? '' : t.slice(b))); } }
// the reference decks (PRO / BPRO / WPRO) of a changed map play the replacement too: the old card is off the list
{ const f = at('canonical/pro-skirmishes.json'); let t = read('canonical/pro-skirmishes.json'); const before = t;
  // a map's own block takes its swaps; every block drops the unplaced cards (OFF)
  const maps = Object.assign({ mf: { [HEDGE.out]: HEDGE.in } }, LIST), ids = [...t.matchAll(/\n  "(\w+)": \{/g)].map(x => x[1]);
  for (const id of ids) { const swaps = maps[id] || {};
    const a = t.indexOf(`\n  "${id}": {`); if (a < 0) continue; const m = /\n  "\w+": \{/g; m.lastIndex = a + 5; const e = m.exec(t), b = e ? e.index : t.length;
    const block = t.slice(a, b).replace(/"deck": (\{[^}]*\})/g, (all, d) => { const deck = JSON.parse(d), out = {}; let hitIt = false;
      for (const [k, n] of Object.entries(deck)) { const to = swaps[k] || OFF[k]; if (to) hitIt = true; const key = to || k; out[key] = (out[key] || 0) + n; }
      if (!hitIt) return all; const ind = /\{\n(\s+)"/.exec(d), end = /\n(\s*)\}$/.exec(d), rows = Object.entries(out).map(([k, n]) => `${JSON.stringify(k)}: ${n}`);
      return '"deck": ' + (ind ? `{\n${ind[1]}${rows.join(',\n' + ind[1])}\n${end[1]}}` : `{${rows.join(', ')}}`); });
    t = t.slice(0, a) + block + t.slice(b); }
  JSON.parse(t); if (!DRY && t !== before) fs.writeFileSync(f, t); }
