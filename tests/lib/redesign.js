// 2026-11-18 (TESTFIX): the cards the owner's redesign (OWN-1117-3: FOLD6, SKAUD1/2, CONTENT13) or a later dated edit re-set on purpose.
// An old test that pins a card's earlier stats, skills or list accepts these; every other card keeps its pin.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const DIFF = J('tests/lib/redesign-changed.json'), CHANGED = new Set(DIFF.changed.concat(DIFF.added, DIFF.removed)), DIFF_ADDED = new Set(DIFF.added);
const R3 = J('docs/design/redesign3-2026-11-17.json'), MADE_OBTAINABLE = new Set(R3.clearUnattainable);
// 2026-11-19 (TESTFIX6): DATAFIX's (11-18) moves on the main lists (tools/datafix_2026_11_18.js: JJ28 defenders, opt2, N221's MAP-tier cap;
// a card it moved to SPECIAL is a remove here). Applied after FOLD6's.
const DATAFIX_LISTS = [['mw', 'add', 'cypress-root-lurker'], ['m7', 'add', 'fiddler-crab-swarm'], ['m2', 'remove', 'dolphin-knight'],
  ...['ur-elk', 'cinder-hornet', 'pumice-beetle'].map(id => ['m21', 'remove', id]),
  ...['glacier-yak', 'fumarole-ibex', 'obsidian-scorpion', 'ash-cloud-condor', 'ravenous-wolverine'].map(id => ['m22', 'remove', id]),
  ...['pack-mule', 'lodge-engineer'].map(id => ['m23', 'remove', id])].map(([map, op, id]) => ({ map, op, id }));
// 2026-11-20 (TESTFIX8): DEC19-DATA (11-19, LIST1-1 a): Malachite Golem takes Granite Ox Golem's place on Basalt Foundry (m3/m9). Applied last.
const DEC19_LISTS = [{ map: 'm3', sub: 'm9', op: 'remove', id: 'granite-ox-golem' }, { map: 'm3', sub: 'm9', op: 'add', id: 'malachite-golem' }];
// 2026-11-22 (NOC7, owner 13:22 SGT): Moonlit Hare leaves Maps 1 and 2 (off every list), the Glow-worm Cluster joins Map 7 (Nocturnal moves there). Applied last.
const NOC7_LISTS = [{ map: 'mf', op: 'remove', id: 'moonlit-hare' }, { map: 'mb', op: 'remove', id: 'moonlit-hare' }, { map: 'mu', op: 'add', id: 'glowworm-cluster' }];
R3.lists = R3.lists.concat(DATAFIX_LISTS, DEC19_LISTS, NOC7_LISTS);
// FOLD6's list moves, and CONTENT13's new cards (on no list before it): '<map>' or '<map>/<sub>' -> ids added there
const LIST_ADDS = {}; R3.lists.filter(l => l.op === 'add').forEach(l => { const k = l.sub ? l.map + '/' + l.sub : l.map; (LIST_ADDS[k] = LIST_ADDS[k] || new Set()).add(l.id); });
const listAdded = (map, id, sub) => !!(LIST_ADDS[sub ? map + '/' + sub : map] && LIST_ADDS[sub ? map + '/' + sub : map].has(id)) || DIFF_ADDED.has(id);
// a list as FOLD6 left it: its remove / add ops applied to an earlier expectation (CONTENT13's new cards added where the live list has them)
function withListMoves(map, sub, list, live) {
  const ops = R3.lists.filter(l => l.map === map && (l.sub || null) === (sub || null)), out = list.slice(); // in order: FOLD6's, then DATAFIX's
  ops.forEach(o => { const i = out.indexOf(o.id); if (o.op === 'remove' && i >= 0) out.splice(i, 1); else if (o.op === 'add' && i < 0) out.push(o.id); });
  (live || []).filter(id => DIFF_ADDED.has(id) && !out.includes(id)).forEach(id => out.push(id));
  return out;
}
const BY_ID = Object.fromEntries(J('canonical/cards.json').map(c => [c.id, c]));
// a creatorNote line dated on or after `since` (FOLD5's owner edits, SKAUD1, and the balance passes after it write one)
const notedSince = (c, since) => (((c && c.creatorNote) || '').match(/\b2026-\d\d-\d\d\b/g) || []).some(d => d >= since);
// since: the date of the pin being checked; a card edited (with a note) after it moved on
function redesigned(idOrCard, since = '2026-11-16') {
  const id = typeof idOrCard === 'string' ? idOrCard : idOrCard && idOrCard.id;
  return CHANGED.has(id) || notedSince(BY_ID[id], since);
}
// 2026-11-19 (TESTFIX6): LVL10 moved skills a card learns later into levelSkills; "does this card carry X" reads its skills by Level 10
const BB = require(path.join(ROOT, 'bramblewood-budget.js'));
const skillsAt10 = idOrCard => { const c = typeof idOrCard === 'string' ? BY_ID[idOrCard] : idOrCard; return c ? BB.levelEffectsAt(c, 10) : {}; };
// 2026-12-03 (TESTFIX25): SHAPE1 (owner 12-03 08:25) reshaped every card in play, BUDGET3b / BUFF1 / BUFF1b (owner 07:41, 15:18) re-fit or buffed
// some again; each wrote a dated line "A/H -> A'/H'". A pin on a card's earlier Level 1 stats accepts the stats the last such line names
function shapedTo(idOrCard) {
  const c = typeof idOrCard === 'string' ? BY_ID[idOrCard] : idOrCard;
  const lines = ((c && c.creatorNote) || '').split(/(?=2026-12-03 \()/).filter(s => /^2026-12-03 \(/.test(s));
  const last = lines.map(s => /(\d+)\/(\d+) -> (\d+)\/(\d+)/.exec(s.replace(/\(Level 10 [^)]*\)/g, ''))).filter(Boolean).pop();
  return (!!last && c.attack === +last[3] && c.health === +last[4]) || restatedTo(c);
}
// 2026-12-08 (TESTFIX39): the re-fits after SHAPE1 write the same dated "A/H -> A'/H'" line (ROAD55's "lists travel, then fit" re-fit after MAPORDER3,
// BIOME2-C's placements, 12-05 / 12-06): a pin on the Level 1 stats accepts the stats the last such line dated 12-04 or later names
function restatedTo(c) {
  const lines = ((c && c.creatorNote) || '').split(/(?=2026-12-\d\d \()/).filter(s => /^2026-12-(0[4-9]|[12]\d|3[01]) \(/.test(s));
  const last = lines.map(s => /(\d+)\/(\d+) -> (\d+)\/(\d+)/.exec(s.replace(/\(Level 10 [^)]*\)/g, ''))).filter(Boolean).pop();
  return (!!last && c.attack === +last[3] && c.health === +last[4]) || pipelineRefitTo(c);
}
// 2026-12-16 (TESTDEBT3): the pipeline's price re-fits (tools/pipeline/refit.js "SPEED1 refit", PRICE6's "PRICE6 re-fit (decision PRICE6-1)", the writer's
// default "SKILL2 re-fit"; owner 12-06 11:43: re-pricing follows the measures) are written by tools/skill2_apply_cards_2026_10_31.py as "<date> <label>: A/H -> A/H".
// Until 12-16 it stamped every line "2026-10-31" whatever the day; since then the day it runs. Such a line counts when it is the note's last "A/H -> A/H":
// a new stamp as it stands, an old 10-31 stamp only after a November / December line (notes only append, so it was written later: PRICE6's 12-15 re-fits).
function pipelineRefitTo(c) {
  const note = (c && c.creatorNote) || '', re = /(20\d\d-\d\d-\d\d) (?:SPEED1 refit|SKILL2 re-fit|PRICE6 re-fit \(decision PRICE6-1\)): (\d+)\/(\d+) -> (\d+)\/(\d+)/g;
  let m, last = null; while ((m = re.exec(note))) last = m;
  if (!last) return false;
  if (last[1] === '2026-10-31' && !/2026-1[12]-\d\d/.test(note.slice(0, last.index))) return false;
  if (/\d+\/\d+ -> \d+\/\d+/.test(note.slice(last.index + last[0].length).replace(/\(Level 10 [^)]*\)/g, ''))) return false;
  return c.attack === +last[4] && c.health === +last[5];
}
// 2026-12-08 (TESTFIX39): BIOME2-B (12-05) made The Glimmer Depths, The Deep Dark, The Long Burrow and the Ice Floes side maps: their list is
// map-pools.json maps[<parent>].submaps[<id>] (an id array), not maps[<id>]. A map's list, main or side (cards, then SPECIAL), or [] if none
const POOLS = J('canonical/map-pools.json').maps;
function poolList(mapId) {
  const p = POOLS[mapId]; if (p) return (p.cards || []).concat(p.special || []);
  const par = Object.values(POOLS).find(x => (x.submaps || {})[mapId]); return par ? par.submaps[mapId].slice() : [];
}
// 2026-12-08 (TESTFIX39): NAME1 (owner 12-06 03:04) renamed 182 first-sighting cards and wrote "(NAME1): ... was <old name>." on each;
// a doc or decision written before it names the card by that old name
function oldName(idOrCard) {
  const c = typeof idOrCard === 'string' ? BY_ID[idOrCard] : idOrCard;
  const m = /\(NAME1\)[^.]*?; was ([^.;]+)\./.exec((c && c.creatorNote) || ''); return m ? m[1].trim() : null;
}
// 2026-12-08 (TESTFIX39): BIOME2-B / BIOME2-C (owner BIOME2-1/2/3 a, 12-05 / 12-06) moved or placed cards by biome, each with a dated
// "(BIOME2-B) ... placed on" / "(BIOME2-C): moved: ..." / "(BIOME2-C): placed on ..." line on the card
const biomeMoved = idOrCard => { const c = typeof idOrCard === 'string' ? BY_ID[idOrCard] : idOrCard;
  return /2026-12-0[56] \(BIOME2-[BC]\)[^.]*?(: moved:|placed on )/.test((c && c.creatorNote) || ''); };
// 2026-12-04 (TESTFIX26): the Level 1 number of `key` the card's last 2026-12-03 dated line names ("harden 1 -> 2, L7 3", "daunt 3, L4 6 ... -> 3, L10 4"),
// or null: a pin on a skill number SHAPE1 / BUFF1 / BUFF1b moved off 1 accepts that number on that card only
function skillShapedTo(idOrCard, key) {
  const c = typeof idOrCard === 'string' ? BY_ID[idOrCard] : idOrCard;
  const lines = ((c && c.creatorNote) || '').split(/(?=2026-12-03 \()/).filter(s => /^2026-12-03 \(/.test(s));
  const re = new RegExp('(?:^|[;:] )' + key + ' [^;]*?-> (\\d+)');
  const last = lines.map(s => re.exec(s)).filter(Boolean).pop();
  return last ? +last[1] : null;
}
// 2026-12-04 (TESTFIX26): FIXC1 (12-03) re-derived each pack card's stored source.tier from its map's band (tests/rw5's rule: Maps 0-6 / 7-13 / 14-20 / later);
// a pin on an older tier accepts that one
function bandTierOf(mapId) {
  const G = require(path.join(ROOT, 'tools', 'lib_bramble.js')).G, byId = id => G.CONQUEST_MAPS.find(m => m.id === id);
  const unlock = id => { const m = byId(id); if (!m) return null; if (!m.sub) return G.mapNumberOf(id); const a = m.entry && m.entry.afterMapCleared; return Math.max(G.mapNumberOf(id) || 0, a ? unlock(a) || 0 : 0); };
  const n = unlock(mapId); return n == null ? null : G.packTierOfMapNumber(n); // 2026-12-18 (FIXB-DATA): PACKS3b's schedule
}
// 2026-12-12 (SKMAP1-CARDS, owner 12-12 01:56 "assign the cards, redesign, balance"): the 0-40 skill plan swapped skills on ~245 cards, each with a dated
// line "2026-12-12 (SKMAP1-CARDS, ...): <why> (effects {before} -> {after})". skmap1Swapped(id, key): that line took `key` off the card (it held it before,
// not after) and the card holds none of it now, so a pin on that skill reads the plan's line; skmap1Line(id) the line's {before, after, why}.
function skmap1Lines(idOrCard) {
  const c = typeof idOrCard === 'string' ? BY_ID[idOrCard] : idOrCard, note = (c && c.creatorNote) || '', out = [];
  let i = 0; while ((i = note.indexOf('(SKMAP1-CARDS, owner 12-12 01:56): ', i)) >= 0) {
    const e = note.indexOf('(effects ', i); if (e < 0) break; const objAt = k => { let d = 0, j = k; for (; j < note.length; j++) { if (note[j] === '{') d++; else if (note[j] === '}' && !--d) break; } return [note.slice(k, j + 1), j + 1]; };
    try { const [b, j1] = objAt(e + 9), [a, j2] = objAt(note.indexOf('{', j1)); out.push({ before: JSON.parse(b), after: JSON.parse(a), why: note.slice(i + 34, e).trim() }); i = j2; } catch (err) { i = e + 9; } }
  return out;
}
function skmap1Swapped(idOrCard, key) {
  const c = typeof idOrCard === 'string' ? BY_ID[idOrCard] : idOrCard; if (!c) return false;
  return skmap1Lines(c).some(l => key in l.before && !(key in l.after)) && !(key in (c.effects || {}));
}
module.exports = { skmap1Lines, skmap1Swapped, redesigned, MADE_OBTAINABLE, CHANGED, LIST_ADDS, listAdded, withListMoves, card: id => BY_ID[id], skillsAt10, shapedTo, skillShapedTo, bandTierOf,
  restatedTo, pipelineRefitTo, poolList, oldName, biomeMoved };
