#!/usr/bin/env node
// 2026-12-01 (package MAPORDER1-E; owner SKILLVAR1-1 a, SKILLVAR1-2 a, NEWCARDS3-1 a, SKILLDIST1-3 a): the varied skill lines into canonical/cards.json.
//   node tools/skillvar1_apply_2026_12_01.js held [--apply]    the NEWCARDS3 cards that waited for Wound / Excavate (Wolfsbane Harrier, Map 22 Special;
//        Naked Mole-rat Digger, Map 35 Special) and Stonedrop Vulture's Crack 2 (docs/design/newcards3-2026-11-30.json)
//   node tools/skillvar1_apply_2026_12_01.js lines [--apply]   docs/design/skillvar1-2026-12-01.json: L1 effects and levelSkills (L5 / L10), the 14 Health
//        cuts (SKILLVAR1-2), then each changed card's levelBonus re-fit by the LVL10 generator (tools/lvl10/gen_2026_11_18.js analyse / realize,
//        85-100% at every level). Starters stay as they are (CARDMAP1); the magical cards SKILLVAR1-3 replaced keep theirs. A light flag the line
//        drops from levelSkills (Dry, Keen Sense) stays. Owner-edited cards are re-fitted too (SKILLVAR1-1 a: "re-fit levelBonus"; their steps of the
//        old line's skills no longer match it).
//   node tools/skillvar1_apply_2026_12_01.js refit [--apply]   the cards of docs/balance/maporder1d/pending-budget-2026-12-01.json (and the lines
//        that end over budget on a card in play): skills first (the priciest growable skill one step down, else the second skill to Level 2), then stats
//        in the card's own Attack : Health shape,
//        until both caps fit at Level 1 and at the card's own level; the file is emptied.
// Record: docs/balance/maporder1d/maporder1e-2026-12-01.json.
'use strict';
require('./lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); process.chdir(ROOT);
const CMD = process.argv[2], APPLY = process.argv.includes('--apply'), STAMP = '2026-12-01 (MAPORDER1-E)';
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const CARDS_F = 'canonical/cards.json', POOLS_F = 'canonical/map-pools.json', PEND_F = 'docs/balance/maporder1d/pending-budget-2026-12-01.json';
const REC_F = path.join(ROOT, 'docs', 'balance', 'maporder1d', 'maporder1e-2026-12-01.json'), rec = fs.existsSync(REC_F) ? JSON.parse(fs.readFileSync(REC_F, 'utf8')) : {};
const writeRec = () => fs.writeFileSync(REC_F, JSON.stringify(rec, null, 1) + '\n');
const writeCards = c => fs.writeFileSync(path.join(ROOT, CARDS_F), JSON.stringify(c, null, 2).replace(/[\u007f-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
const S = o => JSON.stringify(o || {}), clone = o => JSON.parse(JSON.stringify(o));
const note = (c, t) => { c.creatorNote = (c.creatorNote ? c.creatorNote + ' ' : '') + `${STAMP}: ${t}`; };
const SC = require('./skill_costs.js'), SCN = SC.make(J('canonical/skill-costs.json')), lvOf = SC.levelOf;
const fits = c => SCN.budget(c, { level: 1 }).ok && SCN.budget(c, { level: lvOf(c) }).ok;
const pct = c => { const b = SCN.budget(c, { level: 1 }); return Math.round(1000 * Math.max(b.x1 / b.N, b.x2 / b.N2)) / 10; };

// the LVL10 generator's growth for one card (styles ranked against every eligible card, as its own run does)
let GEN = null, STYLE = null; const OBTAIN = J('canonical/card-obtain-maps.json').maps || {};
function refitLevels(cards, c, mapHint) { // mapHint: the design's map for a card with no obtain map yet (its map is not built)
  GEN = GEN || require('./lvl10/gen_2026_11_18.js');
  if (!GEN.eligible(c)) return false;
  const probe = Object.assign({}, c, { levelSkills: c.levelSkills || {} }); // an empty levelSkills keeps the generator from moving the line's skills off Level 1
  if (OBTAIN[c.id] == null && mapHint > 0 && require('./lib_map_pools.js').budgetHold(c.id) === 'unplaced') probe.obtainMap = mapHint; // out of play: its map is not built
  if (!STYLE) STYLE = GEN.assignStyles(cards.filter(GEN.eligible).map(GEN.analyse));
  const a = GEN.analyse(probe); let r = GEN.realize(a, STYLE(a));
  // the generator gives up when a later levelSkills arrival lands on its skill steps (Thorn Shrike's Bleed at 5 over Pounce 5 at 4): then stats only (style A)
  const T = SC.make(J('canonical/skill-costs.json')), b = GEN.baseLevel(probe), over = lb => { const r1 = T.budgetAt(Object.assign({}, probe, { levelBonus: lb }), Math.max(1, b), b), f1 = r1.x1 / r1.N, g1 = r1.x2 / r1.N2;
    for (let L = Math.max(2, b + 1); L <= 10; L++) { const x = T.budgetAt(Object.assign({}, probe, { levelBonus: lb }), L, b), x0 = T.budgetAt(Object.assign({}, probe, { levelBonus: {} }), L, b); if (x0.x1 > x0.N + 0.01) continue; if (x.x1 > Math.max(x.N, x.N * f1) + 0.01 || x.x2 > Math.max(x.N2, x.N2 * g1) + 0.01) return true; } return false; };
  if (over(r.levelBonus)) { const rA = GEN.realize(a, 'A'); if (!over(rA.levelBonus)) r = rA; }
  c.levelBonus = r.levelBonus; // {} when the line's later skills take all the growth: no stat steps (an absent table would read the old Forge curve)
  return true;
}

if (CMD === 'held') {
  const NC = J('docs/design/newcards3-2026-11-30.json'), cards = J(CARDS_F), byId = Object.fromEntries(cards.map(c => [c.id, c])), pools = J(POOLS_F), P = pools.maps;
  const LB = require('./lib_bramble.js'), F3 = J('docs/design/field3-2026-12-01.json'), crypto = require('crypto'), log = [], changes = [];
  const fights = loc => ((LB.MAPS.find(m => m.id === loc) || {}).nodes || []).filter(n => n.deck && Object.keys(n.deck).length && !/tutorial|raid/.test(n.kind || 'skirmish'));
  ['wolfsbane-harrier', 'naked-mole-rat-digger'].forEach(id => {
    if (byId[id]) { log.push(id + ' exists'); return; }
    const s = NC.cards.find(x => x.id === id), pl = NC.placement.find(x => x.id === id), loc = pl.mapId;
    if (cards.some(c => c.numericId === s.numericId)) throw new Error('numericId clash ' + s.numericId);
    const c = Object.assign({}, clone(s), { uuid: crypto.randomUUID() }); delete c.awaitingSource; delete c.unattainable;
    const fl = fights(loc), withIt = fl.filter(n => n.deck[id]), fb = ((F3[pl.map] || {}).boss || {}).node, nd = withIt[withIt.length - 1] || fl.find(n => n.key === fb) || fl[fl.length - 1];
    c.source = { kind: 'map', id: loc, node: nd.key };
    c.creatorNote = (s.creatorNote || '').replace(/proposal only\. /, '').replace(/ Uses a skill not built yet \(SKILLDIST1-3\); priced with an estimate \([^)]*\)\./, '') + ` ${STAMP}: added (NEWCARDS3-1 a, owner 12-01 07:48) once ${Object.keys(s.effects).join(' / ')} was built; map-only, won from ${loc} ${nd.key} (PACKS2); no art yet: the card shows its icon.`;
    cards.push(c); byId[id] = c;
    if (!P[loc].special.includes(id) && !P[loc].cards.includes(id)) { P[loc].special.push(id); changes.push(`${STAMP.slice(0, 10)} MAPORDER1-E NEWCARDS3 ${loc} SPECIAL +${id} (map-only; ${Object.keys(s.effects).join(' / ')} built)`); }
    log.push(`${id}: appended, ${loc} Special, won from ${nd.key}, ${pct(c)}% at Level 1`); });
  const ed = NC.edits.find(x => x.id === 'stonedrop-vulture'), v = byId['stonedrop-vulture'];
  if (S(v.effects) === S(ed.was.effects)) { v.effects = clone(ed.set.effects); note(v, `NEWCARDS3-1 a (owner 12-01 07:48): Crack 2 on its drop (was ${S(ed.was.effects)}), now Crack is built.`); log.push(`stonedrop-vulture: Crack 2, ${pct(v)}%`); }
  else log.push('stonedrop-vulture: effects differ from the edit\'s "was", left: ' + S(v.effects));
  console.log(log.join('\n'));
  if (APPLY) { pools._changes = pools._changes.concat(changes); writePoolsLike(pools); writeCards(cards); rec.held = { log, changes }; writeRec(); console.log('written'); }
}

// tools/cardmap1_apply_2026_12_01.js writePools, the same layout
function writePoolsLike(d) {
  const idsJ = a => '[' + a.map(x => JSON.stringify(x)).join(', ') + ']';
  const L = ['{', ' "_about": ' + JSON.stringify(d._about) + ',', ' "_changes": [', d._changes.map(c => '  ' + JSON.stringify(c)).join(',\n'), ' ],', ' "maps": {'];
  const ks = Object.keys(d.maps);
  ks.forEach((k, i) => { const m = d.maps[k], subs = Object.keys(m.submaps || {}); L.push('  ' + JSON.stringify(k) + ': {', '   "cards": ' + idsJ(m.cards) + ',');
    if (!subs.length) L.push('   "submaps": {},'); else { L.push('   "submaps": {'); subs.forEach((x, j) => L.push('    ' + JSON.stringify(x) + ': ' + idsJ(m.submaps[x]) + (j < subs.length - 1 ? ',' : ''))); L.push('   },'); }
    L.push('   "special": ' + idsJ(m.special || []), '  }' + (i < ks.length - 1 ? ',' : '')); });
  L.push(' }', '}'); fs.writeFileSync(path.join(ROOT, POOLS_F), L.join('\n') + '\n');
}

if (CMD === 'lines') {
  const SV = J('docs/design/skillvar1-2026-12-01.json'), cards = J(CARDS_F), byId = Object.fromEntries(cards.map(c => [c.id, c]));
  const BB = require('../bramblewood-budget.js'), LIGHT = new Set((BB.TWO_SKILL_LIGHT || []).concat(['dry', 'keenSense', 'darksight', 'mountainClimber']));
  const rows = [], skipped = [];
  Object.keys(SV).filter(k => k !== '_about').forEach(id => { const v = SV[id], c = byId[id];
    if (!c) { skipped.push(id + ': not in cards.json'); return; }
    if (/^starter/.test(v.combo || '')) { skipped.push(id + ': starter, unchanged'); return; }
    if (/^MAGICAL/.test(v.flag || '')) { skipped.push(id + ': magical, replaced (SKILLVAR1-3)'); return; }
    const fx = clone(v.toEffects || {}), ls = clone(v.toLevelSkills || {});
    const kept = new Set([...Object.keys(fx), ...Object.values(ls).flatMap(o => Object.keys(o))]);
    Object.entries(c.levelSkills || {}).forEach(([L, o]) => Object.keys(o).forEach(k => { if (LIGHT.has(k) && !kept.has(k)) { (ls[L] = ls[L] || {})[k] = o[k]; } }));
    const cut = /^BUDGET:.*Health (\d+) -> (\d+)/.exec(v.flag || ''), h = cut && c.health === +cut[1] ? +cut[2] : c.health;
    const lsOut = Object.keys(ls).length ? ls : undefined;
    if (S(fx) === S(c.effects) && S(lsOut) === S(c.levelSkills) && h === c.health) return;
    const was = { effects: c.effects, levelSkills: c.levelSkills, health: c.health, pct: pct(c) };
    c.effects = fx; if (lsOut) c.levelSkills = lsOut; else delete c.levelSkills; c.health = h;
    refitLevels(cards, c, v.map);
    note(c, `SKILLVAR1-1 a line (owner 12-01): ${v.to.l1.join(', ') || 'vanilla'}${v.to.l5.length ? '; by L5 ' + v.to.l5.join(', ') : ''}${v.to.l10.length ? '; by L10 ' + v.to.l10.join(', ') : ''} (was ${S(was.effects)}${was.levelSkills ? ' + ' + S(was.levelSkills) : ''})` + (h !== was.health ? `; Health ${was.health} -> ${h} (SKILLVAR1-2 a)` : '') + '; levelBonus re-fit (LVL10 generator).');
    rows.push({ id, l1: v.to.l1.join(', '), cut: h !== was.health ? `${was.health} -> ${h}` : undefined, pct: was.pct + ' -> ' + pct(c), fits: fits(c) }); });
  console.log(rows.length, 'cards changed;', rows.filter(r => r.cut).length, 'Health cuts;', rows.filter(r => !r.fits).length, 'over budget after:', rows.filter(r => !r.fits).map(r => r.id + ' ' + r.pct).join(', '));
  if (APPLY) { writeCards(cards); rec.lines = { rows, skipped }; writeRec(); console.log('written'); }
}

if (CMD === 'levels') {
  // the levelBonus re-fit again for every card the lines or the re-fit changed (the design's map stands in for a map not built yet)
  const SV = J('docs/design/skillvar1-2026-12-01.json'), cards = J(CARDS_F), byId = Object.fromEntries(cards.map(c => [c.id, c]));
  const ids = [...new Set((rec.lines ? rec.lines.rows : []).map(r => r.id).concat((rec.refit || []).filter(r => r.stats).map(r => r.id)))], out = [];
  ids.forEach(id => { const c = byId[id]; if (!c) return; const was = JSON.stringify(c.levelBonus); refitLevels(cards, c, (SV[id] || {}).map); if (JSON.stringify(c.levelBonus) !== was) out.push(id); });
  console.log(out.length, 'tables changed:', out.join(' '));
  if (APPLY) { writeCards(cards); rec.levels = out; writeRec(); console.log('written'); }
}

if (CMD === 'refit') {
  const cards = J(CARDS_F), byId = Object.fromEntries(cards.map(c => [c.id, c])), PEND = J(PEND_F);
  const BB = require('../bramblewood-budget.js'), LIGHT = new Set(BB.TWO_SKILL_LIGHT || []);
  GEN = require('./lvl10/gen_2026_11_18.js');
  const LP = require('./lib_map_pools.js'); // a line over budget on a card in play (not pending, not unplaced: Frostfen 24 and Deep Jungle 37-40 wait for their maps)
  const ids = PEND.cards.map(r => r.id).concat((rec.lines ? rec.lines.rows : []).filter(r => !r.fits && LP.budgetHold(r.id) === '').map(r => r.id)).filter((x, i, a) => a.indexOf(x) === i);
  const out = [];
  ids.forEach(id => { const c = byId[id]; if (!c) { out.push({ id, what: 'not in cards.json' }); return; }
    const was = { a: c.attack, h: c.health, fx: S(c.effects), ls: S(c.levelSkills), pct: pct(c) }, steps = [];
    for (let guard = 0; guard < 40 && !fits(c); guard++) {
      // 1. skills: the priciest growable Level 1 skill one step down (never below 1)
      const parts = (SCN.budget(c, { level: 1 }).parts || []).filter(p => p[0] === 'skill' && !LIGHT.has(p[1])).sort((x, y) => y[2] - x[2]);
      let done = false;
      for (const p of parts) { const k = p[1], v = (c.effects || {})[k];
        const dn = typeof v === 'number' && v > 1 ? v - 1 : (v && typeof v === 'object' && typeof v.v === 'number' && v.v > 1) ? Object.assign({}, v, { v: v.v - 1 }) : null;
        if (dn == null) continue; c.effects = Object.assign({}, c.effects, { [k]: dn }); steps.push(`${k} ${typeof v === 'number' ? v : v.v} -> ${typeof dn === 'number' ? dn : dn.v}`); done = true; break; }
      if (done) continue;
      // 2. a second counted skill leaves Level 1 for Level 2
      const counted = Object.keys(c.effects || {}).filter(k => !LIGHT.has(k) && !(BB.PARAMS || []).includes(k));
      if (counted.length >= 2 && parts.length >= 2) { const k = parts[parts.length - 1][1]; if (k in (c.effects || {})) { const fx = Object.assign({}, c.effects), val = fx[k]; delete fx[k]; c.effects = fx;
        c.levelSkills = Object.assign({}, c.levelSkills || {}); c.levelSkills['2'] = Object.assign({}, c.levelSkills['2'] || {}, { [k]: val }); steps.push(`${k} to Level 2`); continue; } }
      // 3. stats: the smallest cut that fits, scored by the fill it keeps and the card's own Attack : Health shape (Attack stays at least 1 if it had one)
      const r = was.a / Math.max(1, was.h), A0 = c.attack, H0 = c.health; let best = null;
      for (let da = 0; da <= A0; da++) for (let dh = 0; dh < H0; dh++) { if (!da && !dh) continue; if (A0 >= 1 && A0 - da < 1) continue;
        c.attack = A0 - da; c.health = H0 - dh; if (!fits(c)) continue; const f = pct(c) / 100, dev = Math.abs(c.attack / c.health - r) / Math.max(r, 0.1), cost = (1 - f) + 0.5 * dev + (f < 0.85 ? 1 : 0); // under the band only when nothing else fits
        if (!best || cost < best.cost) best = { da, dh, cost }; }
      c.attack = A0; c.health = H0;
      if (!best) break;
      c.attack -= best.da; c.health -= best.dh; for (let k = 0; k < best.da; k++) steps.push('Attack -1'); for (let k = 0; k < best.dh; k++) steps.push('Health -1'); }
    if (!steps.length) { out.push({ id, what: 'fits already', pct: was.pct + ' -> ' + pct(c) }); return; }
    refitLevels(cards, c);
    const sum = steps.reduce((m, s) => { m[s] = (m[s] || 0) + 1; return m; }, {}), txt = Object.keys(sum).map(s => sum[s] > 1 ? `${s} x${sum[s]}` : s).join(', ');
    note(c, `re-fit to its map's budget (MAPORDER1-D pending list; design first: skills, then stats): ${txt}; ${was.a}/${was.h} -> ${c.attack}/${c.health}, ${was.pct}% -> ${pct(c)}%; levelBonus re-fit.`);
    out.push({ id, what: txt, stats: `${was.a}/${was.h} -> ${c.attack}/${c.health}`, pct: was.pct + ' -> ' + pct(c), fits: fits(c) }); });
  out.forEach(r => console.log(`${r.id}: ${r.what}${r.stats ? ' (' + r.stats + ')' : ''} ${r.pct || ''}${r.fits === false ? ' STILL OVER' : ''}`));
  if (APPLY) { writeCards(cards); PEND.about += ` ${STAMP}: emptied, every card re-fitted (tools/skillvar1_apply_2026_12_01.js refit; record maporder1e-2026-12-01.json).`; PEND.cards = [];
    fs.writeFileSync(path.join(ROOT, PEND_F), JSON.stringify(PEND, null, 1) + '\n'); rec.refit = out; writeRec(); console.log('written'); }
}
