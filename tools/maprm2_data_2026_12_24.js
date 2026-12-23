#!/usr/bin/env node
// 2026-12-24 (package MAPRM2, owner 02:28 "I see skills that you want rmeoved from maps ... redesign that card"): the data half of the pass.
// cards.json (redesigns, stats refit to the card's old cap-1 use), map-pools.json, map-picks.json (Yes = the list again), map-skills.json
// (Map 1 gains Regenerate with the Hazel Coppice). Run once on the batch head: node tools/maprm2_data_2026_12_24.js [--dry]
// The deck / skill-row half in arena_app.js is docs/balance/maprm2/apply.js.
'use strict';
const fs = require('fs'), path = require('path'), L = require('./budget3/lib_2026_12_03.js');
const ROOT = L.ROOT, DRY = process.argv.includes('--dry'), at = f => path.join(ROOT, f), read = f => fs.readFileSync(at(f), 'utf8'), J = f => JSON.parse(read(f));
const ascii = o => JSON.stringify(o, null, 2).replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')) + '\n';
const clone = o => JSON.parse(JSON.stringify(o));
const hit = v => ({ v, when: 'hit' });
// ---- redesigns: drop = skill keys that leave (from effects, levelSkills, levelBonus); add = the new ones; lv = a level's skill values for an added one
const R = {
  'dhole-matriarch': { drop: ['packLeader'], add: { intimidate: 1 }, why: 'Pack Leader is on no map row; her whistle now Intimidates (Map 18 row)' },
  'ice-petrel': { drop: ['frostbite'], why: 'Frostbite is on no map row; its Ice bolt (Map 22 row) stays' },
  'frost-hare-sprinter': { drop: ['frostbite'], why: 'Frostbite is on no map row; a plain dodger now' },
  'frostbitten-wolverine': { drop: ['frostbite'], why: 'Frostbite is on no map row; Twin Strike stays' },
  'musk-ox-calf': { drop: ['frostbite'], why: 'Frostbite is on no map row; Armor and Hatchling stay' },
  'meerkat-sentry': { set: { embolden: { v: 1, who: 'ally' } }, lv: { 7: { embolden: { v: 2, who: 'ally' } } }, drop: [], why: 'On Hit Embolden is on no map row; plain Embolden (Map 27 row) instead' },
  'meerkat-burrower': { set: { keenSense: true }, drop: [], why: 'Darksight is on no map row; plain Keen Sense (Map 12 row) instead' },
  'yeti-tracker': { drop: ['keenEye'], set: { bola: 2 }, lv: { 7: { bola: 3 } }, why: 'True Sight is on no map row; the Bola (Map 43 row) grows instead' },
  'piranha-shoal': { drop: ['bloodlust'], why: 'Bloodlust is on no map row; Devour (Map 52 row) stays' },
  'mad-hatterpillar': { drop: ['helmet', 'molting'], add: { daunt: { v: 1, lasts: 'lasting' } }, why: 'Helmet and Molting are on no map row; its stinging hairs Weaken (Map 52 row)' },
  'okapi': { drop: ['confuse'], add: { momentum: 1 }, why: 'Confuse is on no map row; Momentum (Map 53 row) instead' },
  'hazel-coppice': { drop: ['coppice'], add: { regen: 1 }, lv: { 7: { regen: 2 } }, card: { cost: 0, attack: 1, health: 5, archetypes: ['Tree', 'Forest'] }, use: 0.9, why: 'the plant that takes Hedgehog Scout\'s place on Map 1: cut to the stump, it grows back (Regenerate); no longer a Structure (a Structure is never healed)' } };
// ---- map lists
const SPECIAL = { // the owner's cards and signature mechanics (pinned by their own tests) with no map whose row takes the skill: MAP list -> that map's Special list (decks and rewards unchanged)
  'booming-bittern': ['mtr', 'm9'], 'red-billed-chough': ['m21', 'm10'], 'box-turtle': ['mwg'], 'sworn-shieldbearer': ['m23'], 'eagle-owl-quartermaster': ['mv', 'm23'],
  'yeti-chieftain': ['m11'], 'pack-mule': ['m11', 'mbb', 'mcm'], 'static-fennec': ['msn'], 'thunder-lizard': ['msn', 'me'], 'blue-ringed-octopus': ['mtp', 'mj'], 'octopus-tactician': ['mkf'], 'naked-mole-rat-digger': ['mbc'], 'stonedrop-vulture': ['m21'] };
const ADD = { // the carried card (shown on an earlier map, so nothing new) that takes each one's place on the list
  mtr: ['anhinga-spearbird'], m9: ['woodpecker-finch'], m21: ['gale-swift', 'cliff-swallow'], mbc: ['badger-stonemason'], m10: ['cliff-swallow'], mwg: ['nutria-reedcutter'], m23: ['otter-riverguard', 'golden-pheasant'],
  mv: ['eagle-sharpshooter'], m11: ['caldera-snow-leopard', 'ember-centipede'], mbb: ['plains-zebra'], mcm: ['tax-collector-teal'], msn: ['fennec-fox', 'bamboo-pit-viper'],
  me: ['land-iguana'], mtp: ['grotto-lobster'], mj: ['glass-octopus'], mkf: ['leafy-sea-dragon'] };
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
const queue = clone(ADD);
for (const [id, maps] of Object.entries(SPECIAL)) for (const m of maps) {
  const add = queue[m] && queue[m][0];
  if (swap(m, id, add ? [add] : [])) { queue[m].shift(); pools[m].special = [...new Set([...(pools[m].special || []), id])]; ch.push(`2026-12-24 MAPRM2 ${m}: ${id} MAP -> SPECIAL` + (add ? `, ${add} takes its place on the list` : '')); }
}
if (swap(HEDGE.from, HEDGE.out, [HEDGE.in])) { if (!pools[HEDGE.to].cards.includes(HEDGE.out)) pools[HEDGE.to].cards.push(HEDGE.out); ch.push(`2026-12-24 MAPRM2 ${HEDGE.from}: ${HEDGE.out} -> ${HEDGE.to}, ${HEDGE.in} takes its place`); }
P._changes = (P._changes || []).concat(ch);

// picks: Yes = the list again on every map whose picks showed a To remove skill (the owner's window counts Yes, not the list)
const picksTxt = read('canonical/map-picks.json'), K = JSON.parse(picksTxt), flagged = J('docs/balance/maprm2/to-remove.json').maps.filter(m => m.remove.length).map(m => m.id);
const touched = new Set([...flagged, ...Object.values(SPECIAL).flat(), HEDGE.from, HEDGE.to]);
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
// the Map 1 reference decks (PRO / BPRO / WPRO) play the replacement too: the old card is off the list
{ const f = at('canonical/pro-skirmishes.json'), t = read('canonical/pro-skirmishes.json'), a = t.indexOf('\n  "mf": {'), m = /\n  "\w+": \{/g; m.lastIndex = a + 5; const e = m.exec(t), b = e ? e.index : t.length; // the mf block only
  const block = t.slice(a, b).replace(/"deck": \{[^}]*\}/g, d => d.replace('"hedgehog-scout":', '"hazel-coppice":'));
  if (!DRY && block !== t.slice(a, b)) fs.writeFileSync(f, t.slice(0, a) + block + t.slice(b)); }
