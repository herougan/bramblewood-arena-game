#!/usr/bin/env node
// 2026-12-16 (package PHIL1, owner 12-16 23:47: "you must be clear on my card design philosophy (e.g. try not to have too many skills while Tide
// and Natural leader don't count for much.), card selection philosophy, skirmish deck(s) philosophy"): the owner's design rules
// (docs/project-state.md "Design philosophy") as checks over the data, Maps 0-40 main maps, split 0-20 / 21-40. A report, not a gate: exit 0.
//   node tools/philosophy/check.js [--maxmap 40] [--decks <decks.json>] [--json]
//   node tools/philosophy/check.js leaders <final.json>   which leader each focus picked and by how much (an optimiser's leader x focus table)
// Checks: P1 skills a card (Tide and Natural Leader count 0), P2 a special animal twice on a map's list or fights, P3 leader share in a deck
// set (account and optimised sets judged, the reference ladder reported), P4 premieres a map (1 to 4, the game's plan). Side maps are not covered
// (PREMIER2 covers their premieres).
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..', '..');
const BB = require(path.join(ROOT, 'bramblewood-budget.js'));
const RANK = ['starter', 'common', 'uncommon', 'rare', 'veryrare', 'superrare', 'epic', 'heroic', 'unique', 'legendary', 'mythic', 'ancient', 'divine'];
// archetype tags that mark a unit as special (war machines, leaders, monsters), beside rarity Very Rare and up
const SPECIAL_TAGS = new Set(['Structure', 'Leader', 'King', 'Devil', 'Ecclesia', 'Dragon', 'Elemental', 'Fossil', 'Mythic', 'Fiend', 'Imp', 'Leviathan', 'Dragon-Turtle']);
// LEADER_SHARE: decision PHIL1-3 a (2026-12-16): one leader on at most 3 of 10 decks of an account or optimised set
const MAX_SKILLS = 3, MAX_SAME_ANIMAL = 2, LEADER_SHARE = 0.3, PREMIERE_MIN = 1, PREMIERE_MAX = 4;
const FREE_SKILLS = new Set(['tide', 'leader']); // owner 12-16 23:47: "Tide and Natural leader don't count for much"

const readJson = p => fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : JSON.parse(zlib.gunzipSync(fs.readFileSync(p + '.gz')));
const band = n => n <= 20 ? '0-20' : '21-40';

// P1: a card's skill count, the budget's count (light skills 0.5, families once) with Tide and Natural Leader at 0
function skillCount(card) { return BB.skillCountParts(card.effects || {}).reduce((t, p) => t + (FREE_SKILLS.has(p.k) ? 0 : p.w), 0); }
function isSpecial(card, leaders) {
  return !!card && (RANK.indexOf(card.rarity) >= RANK.indexOf('veryrare') || (card.archetypes || []).some(a => SPECIAL_TAGS.has(a))
    || !!(card.effects && card.effects.leader) || !!(leaders && leaders.has(card.id)));
}
// P2: one animal on two or more different special cards (or on more than MAX_SAME_ANIMAL + 1 cards of any kind: a flood) in one group of ids
function animalRepeats(ids, byId, leaders) {
  const g = {}; [...new Set(ids)].forEach(id => { const c = byId[id]; if (c && c.animal) (g[c.animal] = g[c.animal] || []).push(c); });
  return Object.entries(g).map(([animal, cs]) => ({animal, cards: cs.map(c => c.id), special: cs.filter(c => isSpecial(c, leaders)).map(c => c.id)}))
    .filter(r => r.special.length >= 2 || r.cards.length > MAX_SAME_ANIMAL + 1);
}
// P3: the most common leader in a deck set and its share
function leaderShare(leaders) {
  const n = {}; leaders.forEach(l => { n[l || '(none)'] = (n[l || '(none)'] || 0) + 1; });
  const [top, k] = Object.entries(n).sort((a, b) => b[1] - a[1])[0] || ['', 0];
  return {top, k, of: leaders.length, share: leaders.length ? k / leaders.length : 0, over: leaders.length >= 5 && k / leaders.length > LEADER_SHARE};
}
// P4: a map's premieres inside [PREMIERE_MIN, PREMIERE_MAX], read as the game's mapskPremiere(...).plan reads them (arena_app.js): main maps in
// order, each skill planned at the first map whose sheet row (MAP_FOCUS_SKILLS, derived from canonical/map-skills.json) or map keyword
// (canonical/map-keywords.json) names it. A sheet name with no skill key (Fossil) plans nothing, as in the game.
const premiereOk = n => n >= PREMIERE_MIN && n <= PREMIERE_MAX;
function premierePlan(maps, focus, keywords) { // maps [{id, n}] -> map number -> [skill keys it premieres]
  const plan = new Map(), by = {};
  maps.slice().sort((a, b) => a.n - b.n).forEach(({id, n}) => [].concat(focus[n] || [], keywords[id] || []).forEach(k => { if (!plan.has(k)) plan.set(k, n); }));
  plan.forEach((n, k) => (by[n] = by[n] || []).push(k)); return by;
}
function gameFocusSkills() { const m = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8').match(/^const MAP_FOCUS_SKILLS = (\{[^\n]*\});/m); return Function('return ' + m[1])(); }

function run(o = {}) {
  const maxmap = o.maxmap == null ? 40 : o.maxmap;
  const cardsRaw = readJson(path.join(ROOT, 'canonical/cards.json')), cards = Array.isArray(cardsRaw) ? cardsRaw : (cardsRaw.cards || Object.values(cardsRaw));
  const byId = {}; cards.forEach(c => { byId[c.id] = c; });
  const sheet = readJson(path.join(ROOT, 'canonical/map-skills.json')).maps, pools = readJson(path.join(ROOT, 'canonical/map-pools.json')).maps;
  const maps = Object.entries(sheet).map(([id, v]) => ({id, n: v.number, name: v.name})).filter(m => m.n != null && m.n <= maxmap).sort((a, b) => a.n - b.n);
  const out = {P1: [], P1cap: [], P2: [], P3: [], P4: []}, firstMap = {};
  maps.forEach(m => ((pools[m.id] || {}).cards || []).forEach(id => { if (firstMap[id] == null) firstMap[id] = m.n; }));
  // P1 over every card on a Maps 0-maxmap main list, at its first map
  Object.entries(firstMap).forEach(([id, n]) => { const c = byId[id]; if (!c) return; const k = skillCount(c);
    if (k === MAX_SKILLS) out.P1cap.push({map: n, band: band(n), id});
    if (k > MAX_SKILLS) out.P1.push({map: n, band: band(n), id, count: k, skills: BB.skillCountParts(c.effects || {}).map(p => p.k).join(' ')}); });
  // P2 on each map's list, and on its road fights (decks and leaders together)
  const B = o.noFights ? null : require(path.join(ROOT, 'tools/lib_bramble.js'));
  maps.forEach(m => {
    animalRepeats((pools[m.id] || {}).cards || [], byId).forEach(r => out.P2.push(Object.assign({map: m.n, band: band(m.n), where: 'list'}, r)));
    const gm = B && B.MAPS.find(x => x.id === m.id); if (!gm) return;
    // a shown leader (elites and up lead shown; a plain skirmish's leader is unshown, LEAD-1 / LEAD-3) counts as special too
    const ids = [], leads = new Set(); (gm.nodes || []).forEach(nd => { ids.push(...Object.keys(nd.deck || {})); (nd.leaders || []).forEach(l => { ids.push(l); if (nd.kind !== 'skirmish') leads.add(l); }); });
    animalRepeats(ids, byId, leads).filter(r => r.special.length >= 2).forEach(r => out.P2.push(Object.assign({map: m.n, band: band(m.n), where: 'fights'}, r)));
  });
  // P3: the deck sets: PRO + BPRO (canonical/pro-skirmishes.json), the reference ladder's map leaders, and an account's decks (--decks)
  const pro = readJson(path.join(ROOT, 'canonical/pro-skirmishes.json')).maps, proLeads = [];
  Object.values(pro).forEach(e => { if (e.map != null && e.map <= maxmap) ['pro', 'bpro'].forEach(k => (e[k] || []).forEach(d => proLeads.push((d.leaders || [])[0]))); });
  out.P3.push(Object.assign({set: 'PRO + BPRO, Maps 0-' + maxmap}, leaderShare(proLeads.filter(Boolean))));
  const lad = readJson(path.join(ROOT, 'docs/balance/ref/ref-ladder.json')).ladder || {};
  // the ladder models a real player, who leads with his best leader: reported, not judged (PHIL1-3)
  out.P3.push(Object.assign({set: 'reference ladder, one leader a map', reportOnly: true}, leaderShare(Object.values(lad).filter(v => !v.side).map(v => v.leader)), {over: false}));
  if (o.decks) { const d = readJson(o.decks); const arr = d.decks || d; out.P3.push(Object.assign({set: path.basename(path.dirname(o.decks)) + '/' + path.basename(o.decks)}, leaderShare(arr.map(x => x.leader || x.leader_id)))); }
  // P4: premieres a map, the game's plan (sheet rows + map keywords)
  if (!o.noPremieres) { const by = premierePlan(maps, gameFocusSkills(), readJson(path.join(ROOT, 'canonical/map-keywords.json')).keywords);
    out.P4plan = by; maps.forEach(m => { const k = by[m.n] || []; if (!premiereOk(k.length)) out.P4.push({map: m.n, band: band(m.n), count: k.length, skills: k.join(' ')}); }); }
  return out;
}

// the leader x focus table of an optimiser's final stage (DECKS1 /home/claude/decks1/state/final.json: rows "focus|leader" -> {f, se, n})
function leaderTable(file) {
  const rows = readJson(file).rows || readJson(file), by = {};
  Object.entries(rows).forEach(([k, v]) => { const [focus, lead] = k.split('|'); const a = by[focus] = by[focus] || {}; if (!a[lead] || a[lead].f < v.f) a[lead] = v; });
  return Object.entries(by).map(([focus, a]) => { const s = Object.entries(a).sort((x, y) => y[1].f - x[1].f), [l1, v1] = s[0], [l2, v2] = s[1] || ['-', {f: 0, se: 0}];
    const gap = v1.f - v2.f, noise = 1.96 * Math.hypot(v1.se || 0, v2.se || 0); return {focus, best: l1, f: v1.f, next: l2, gap, noise, clear: gap > noise}; });
}

if (require.main === module) {
  const a = process.argv.slice(2), arg = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
  if (a[0] === 'leaders') {
    const t = leaderTable(a[1]), wins = {};
    t.forEach(r => { wins[r.best] = (wins[r.best] || 0) + 1; console.log(`${r.focus.padEnd(10)} ${r.best.padEnd(24)} ${(100 * r.f).toFixed(1)}  next ${r.next.padEnd(24)} +${(100 * r.gap).toFixed(1)} (noise ${(100 * r.noise).toFixed(1)}) ${r.clear ? 'clear' : 'within noise'}`); });
    console.log('best leader by focus:', JSON.stringify(wins), '| clear wins:', t.filter(r => r.clear).map(r => r.focus + ':' + r.best).join(' ') || 'none');
    process.exit(0);
  }
  const out = run({maxmap: arg('--maxmap') == null ? 40 : +arg('--maxmap'), decks: arg('--decks')});
  if (a.includes('--json')) { console.log(JSON.stringify(out, null, 1)); process.exit(0); }
  const split = l => `0-20: ${l.filter(x => x.band === '0-20').length}, 21-40: ${l.filter(x => x.band === '21-40').length}`;
  console.log(`P1 cards over ${MAX_SKILLS} skills (Tide, Natural Leader count 0): ${split(out.P1)}`);
  out.P1.forEach(x => console.log(`  Map ${x.map} ${x.id} ${x.count} (${x.skills})`));
  console.log(`   at the cap (${MAX_SKILLS}): ${split(out.P1cap)}`);
  console.log(`P2 an animal on 2+ special cards (list or fights) or ${MAX_SAME_ANIMAL + 2}+ cards (list): ${split(out.P2)}`);
  out.P2.forEach(x => console.log(`  Map ${x.map} ${x.where}: ${x.animal} x${x.cards.length} (${x.cards.join(', ')}${x.special.length ? '; special ' + x.special.join(', ') : ''})`));
  console.log(`P3 one leader on more than ${LEADER_SHARE * 100}% of an account or optimised set (sets of 5+; PHIL1-3):`);
  out.P3.forEach(x => console.log(`  ${x.reportOnly ? 'info' : x.over ? 'OVER' : 'ok  '} ${x.set}: ${x.top} leads ${x.k} of ${x.of}`));
  console.log(`P4 maps outside ${PREMIERE_MIN}-${PREMIERE_MAX} premieres (the game's plan: sheet rows + map keywords): ${split(out.P4)}`);
  out.P4.forEach(x => console.log(`  Map ${x.map}: ${x.count} (${x.skills})`));
}
module.exports = {run, skillCount, isSpecial, animalRepeats, leaderShare, premiereOk, premierePlan, leaderTable, MAX_SKILLS, LEADER_SHARE, PREMIERE_MAX};
