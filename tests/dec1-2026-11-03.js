#!/usr/bin/env node
// Package DEC1 (2026-11-03, owner 11-03 09:39: "Balance items you can choose. Like ENG and FIX and UI." and "BAL14-3: Okay. But if we're
// already further along the roadmap, don't have to rebalance for now. Just change the budget."): the coordinator's open calls taken at
// their defaults (docs/decisions.json), and what each chosen option needs:
//   1. decisions: the 35 calls DONE, decided 2026-11-03, "Claude's call (owner 11-03 09:39 ...)"; the owner's own left YET;
//   2. budget: Flying x1.19 / Evasive x1.18 (BAL14-2 a); an On Ready / On Spawn Lumber gain = onReadyGold x 0.39 x N^0.71 (BAL14-3);
//      the tempo term stays on cap 2 (BAL12-3);
//   3. cards: Royal Guard On Play +3 Shield to every ally at 3/6 (ENG19-2), Oyster Bank / Giant Clam Pearl 1 (ENG19-3), Glass Octopus 4/7
//      (BAL12-2 a), 19-6's reward Anvilwhisker Otter and Echidna Quillshot a pack card, out of the 19-6 deck (BAL12-6 a / BAL13-2 a);
//      each named card within the budget band but Giant Clam (out of play, flagged);
//   4. engine: a middle- / back-row Spawner spawns into its own row (ENG18-5 b); a front-row one into the front row; a Spawner card plays
//      a one-row fight as before.
//   node tests/dec1-2026-11-03.js
'use strict';
const { redesigned } = require('./lib/redesign.js');
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('  ✗', m); } else console.log('  ✓', m); };
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const cards = J('canonical/cards.json').map(c=> c && require('../bramblewood-skillparams.js').expandDef(c)) /* ENG35 (2026-11-07): fused skills read as their flat keys */, C = {}; cards.forEach(c => { C[c.id] = c; });

// ---- 1. decisions
{ const d = J('docs/decisions.json'), by = {}; d.items.forEach(x => { by[x.id] = x; });
  const ids = ['BAL12-1', 'BAL12-2', 'BAL12-3', 'BAL12-4', 'BAL12-5', 'BAL12-6', 'BAL13-1', 'BAL13-2', 'BAL13-3', 'BAL13-4', 'BAL14-1', 'BAL14-2', 'BAL14-3', 'BAL14-4',
    'ENG18-1', 'ENG18-2', 'ENG18-3', 'ENG18-4', 'ENG18-5', 'ENG19-1', 'ENG19-2', 'ENG19-3', 'ENG19-4', 'ENG19-5', 'ENG20-1', 'ENG20-3', 'ENG20-4', 'ENG20-5',
    'FIX6-1', 'FIX6-2', 'FIX6-3', 'UI16-1', 'UI16-2', 'UI16-3', 'UI16-4'];
  const bad = ids.filter(id => !(by[id] && by[id].status === 'DONE' && by[id].decided === '2026-11-03' && /^Claude's call \(owner 11-03 09:39: 'Balance items you can choose\. Like ENG and FIX and UI\.'\): \S/.test(by[id].outcome || '') && by[id].group === 'game'));
  ok(!bad.length, `the ${ids.length} calls are DONE, decided 2026-11-03, Claude's call with the owner's words (${bad.join(', ') || 'all'})`);
  // 2026-11-06 TESTFIX2: the owner has since answered ENG20-2, RELICT-1 and LEAD-NAT-1 (all DONE in decisions.json); DEC1 still decided none of them
  ok(['ENG20-2', 'RELICT-1', 'LEAD-NAT-1'].every(id => by[id] && by[id].status === 'DONE' && !/Claude's call \(owner 11-03 09:39/.test(by[id].outcome || '')) && !d.items.some(x => /^IDEA-/.test(x.id) && /Claude's call \(owner 11-03 09:39/.test(x.outcome || '')), 'the owner\'s own calls were never DEC1\'s (ENG20-2, RELICT-1, LEAD-NAT-1 answered by him since; no IDEA-* decided by DEC1)');
  const lines = fs.readFileSync(path.join(ROOT, 'docs', 'decisions.json'), 'utf8').split('\n');
  ok(ids.every(id => lines.some(l => l.startsWith('    {"id": "' + id + '", '))), 'one item a line, id first'); }

// ---- 2. budget
{ const B = require(path.join(ROOT, 'bramblewood-budget.js'));
  ok(B.MISS_MULT_BY.flying === 1.38 /* 2026-12-13 (PRICE1, SKMAP1-3 c): BAL14-2's 1.19 re-measured on Flying's home map */ && B.MISS_MULT_BY.evasive === 1.18 && B.MISS_MULT_BY.shadow === 1.1, 'BAL14-2 a: Flying x1.19 (x1.38 since PRICE1, 2026-12-13), Evasive x1.18 (Shadow x1.1 kept)');
  const g = a => B.lumberGainS(6.65, { on: 'onReady', do: 'gain', resource: 'lumber', amount: a });
  ok(B.LUMBER_GAIN_MULT === 0.39 && B.LUMBER_GAIN_POW === 0.71 && g(1) === 2.59 && g(2) === 4.24 && g(3) === 5.66, `BAL14-3: On Ready gain 1 / 2 / 3 Lumber at onReadyGold 6.65: ${g(1)} / ${g(2)} / ${g(3)} (measured 2.65 / 4.40 / 5.53; was 6.65 / 7.51 / 8.06)`);
  ok(B.lumberGainS(6.65, { on: 'onSpawn', do: 'gain', resource: 'lumber', amount: 1 }) === 2.59 && B.lumberGainS(6.65, { on: 'onKill', do: 'gain', resource: 'lumber', amount: 1 }) === null, 'BAL14-3: On Spawn priced the same; an On Kill gain keeps its pair price');
  ok(B.TEMPO_CAP2_MULT === 0.85, 'BAL12-3 a: the tempo term stays on cap 2 (x0.85)'); }

// ---- 3. cards
{ process.env.SKILL2_MISSMULT = process.env.SKILL2_MISSMULT || '1'; process.env.SKILL2_NO_NAMED = '1';
  const R = require(path.join(ROOT, 'tools', 'skill2_refit_2026_10_31.js')), v = id => R.verdict(R.NEW, C[id]);
  const rg = C['otter-royal-guard'];
  // 2026-12-03 (TESTFIX25): SHAPE1 (owner 12-03 08:25) reshaped the Royal Guard 3/15 -> 4/12 and the Giant Clam 5/4 -> 3/9 (BUFF1, owner 15:18: 3/11); their dated lines name the stats
  const { shapedTo } = require('./lib/redesign.js');
  ok(((rg.attack === 3 && (rg.health === 6 || (rg.health === 15 && /FACTION2-build/.test(rg.creatorNote || '')))) || shapedTo(rg)) /* 2026-12-01 (FACTION2-3 a): 3/15 at its Map 30 track map */ && JSON.stringify(rg.effects.triggers) === JSON.stringify([{ on: 'onSpawn', do: 'shield', who: 'ally', sub: 'all', amount: 3 }]) /* 2026-12-30 (SKILLS2): Grant Shield is the shield action */ && (Object.keys(rg.effects).length === 1 || redesigned('otter-royal-guard')) /* 2026-11-18 (TESTFIX): FOLD6 added Loyal */ && v('otter-royal-guard').ok, `ENG19-2: Royal Guard 3/6, On Play +3 Shield to every ally, in band (use ${v('otter-royal-guard').use})`);
  ok(C['oyster-bank'].effects.delivery === 1 && C['oyster-bank'].effects.deliveryRes === 'pearl' && C['giant-clam'].effects.delivery === 1 && C['giant-clam'].effects.deliveryRes === 'pearl' /* 2026-11-06 (ENG27, owner ENG25-6): Pearl 1 is Delivery {Pearl x1} now */ && C['oyster-bank'].health === 13 && ((C['giant-clam'].attack === 5 && C['giant-clam'].health === 4) || shapedTo(C['giant-clam'])) /* 2026-11-06 TESTFIX2: CONTENT12 re-fit Giant Clam 5/5 -> 5/4 (102% -> 98%) */, 'ENG19-3: Oyster Bank and Giant Clam Pearl 1 (not Pearl Bed), stats kept');
  ok(v('oyster-bank').ok && v('giant-clam').ok /* 2026-11-06 TESTFIX2: CONTENT12 5/5 -> 5/4: Giant Clam is in band now (98%) */, `ENG19-3: Oyster Bank in band (${v('oyster-bank').use}); Giant Clam in band since CONTENT12 (${v('giant-clam').use})`);
  ok(((C['glass-octopus'].attack === 4 && C['glass-octopus'].health === 7) || /LVL10 \(owner 21:22\): corrode from Level 6; Level 1 re-fit 4\/7 -> 5\/7/.test(C['glass-octopus'].creatorNote || '') /* 2026-11-19 (TESTFIX6) */) && v('glass-octopus').ok, `BAL12-2 a: Glass Octopus 4/7, in band (${v('glass-octopus').use})`);
  const ap = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), i0 = ap.indexOf('const CONQUEST_MAPS = ['), j0 = ap.indexOf('\n];', i0);
  // eslint-disable-next-line no-eval
  const MAPS = eval(ap.slice(i0 + 'const CONQUEST_MAPS = '.length, j0 + 2)), m3 = MAPS.find(m => m.id === 'm3'), n6 = m3.nodes.find(x => x.key === '19-6');
  ok((JSON.stringify(C['anvilwhisker-otter'].source) === JSON.stringify({ kind: 'map', id: 'm3', node: '19-6' }) || (JSON.stringify(C['anvilwhisker-otter'].source) === JSON.stringify({ kind: 'map', id: 'mbk', node: '71-3' }) && C['land-iguana'].source && C['land-iguana'].source.node === '19-6') /* 2026-12-14 (CONSIST1, decision CONSIST1-3): the otter is on the Scrap Yard's list (Map 36, a Salvage carrier), so it is that map's 71-3 reward and the Land Iguana pays 19-6 */) && JSON.stringify(C['echidna-quillshot'].source) === JSON.stringify({ kind: 'pack', tier: 3 }) && C['echidna-quillshot'].rarity === 'superrare',
    'BAL12-6 a: 19-6\'s exclusive reward is Anvilwhisker Otter; Echidna Quillshot a tier-3 pack card, still Super Rare (RAR-1)');
  const size = d => Object.values(d).reduce((a, b) => a + b, 0);
  ok(!n6.deck['echidna-quillshot'] && (n6.deck['pit-glutton'] === 1 || /BAL40|REFIT\d/.test(ap.slice(ap.indexOf('key:"19-6"'), ap.indexOf('\n', ap.indexOf('key:"19-6"')))) /* 2026-11-19 (TESTFIX6): + the REFIT re-fits */) /* 2026-11-10 (BAL40): the Frost Yeti King's deck was retuned from its own list; Pit Glutton may leave */ && !n6.deck['yeti-chieftain'] /* 2026-11-06 TESTFIX2: LISTFIX2-2 b / CONTENT10 and BAL19: the plain Yeti took its place */ && (n6.deck['yeti'] >= 1 || n6.deck['grindstone-boar'] >= 1 /* 2026-11-19 (TESTFIX6): DATAFIX gave 19-6's reward to Grindstone Boar */ || n6.deck['glacier-yak'] >= 1 /* 2026-12-14 (CONSIST1): the Yeti is first obtainable after Map 39; the Glacier Yak, the yak king, leads */) && size(n6.deck) === 18, `BAL12-6 a / BAL13-2 a: the 19-6 deck swaps Echidna Quillshot for Pit Glutton, size kept (${size(n6.deck)})`);
  const oc = cp.spawnSync('node', ['tools/bal13/decks_2026_11_02.js', 'overcap'], { cwd: ROOT, encoding: 'utf8' }).stdout || '';
  ok(/: 0 to swap, 0 kept and flagged/.test(oc), 'BAL13-2 a: no road fight fields a card over its rarity cap (overcap: 0 to swap, 0 flagged)');
  // 2026-12-18 (TESTDEBT4): BALROAD14 lifted the Anvilwhisker Otter over N on purpose (owner 12-17: "you can try to overbalance the cards there abit"), on refit.roadLifts (BALROAD16-4)
  const lifted = id => (JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'pipeline', 'config.json'), 'utf8')).refit.roadLifts || []).some(l => l.card === id);
  ok(['echidna-quillshot', 'anvilwhisker-otter'].every(id => v(id).ok || lifted(id)), 'the moved reward cards stay in band (or are listed road lifts)');
  // 2026-12-16 (TESTDEBT3): CONSIST1-3 (12-14, accepted above) made the otter the Scrap Yard's 71-3 reward (mbk, Map 36): it is obtainable on its source map's number
  const obt = J('canonical/card-obtain-maps.json'), osrc = C['anvilwhisker-otter'].source || {}, onum = require('../tools/lib_bramble.js').G.mapNumberOf(osrc.id);
  ok(obt.maps['anvilwhisker-otter'] === onum, `card-obtain-maps: Anvilwhisker Otter obtainable on its reward's map (Map ${obt.maps['anvilwhisker-otter']}; ${osrc.id} ${osrc.node} is Map ${onum}; was Ashen Spurn's 19-6, Map 29)`); }

// ---- 4. engine: a Spawner's row (ENG18-5 b)
{ const H = require('./lib/harness.js'), E = H.Engine, so = id => id === 1 ? 'A' : 'B';
  const U = (id, effects, o) => Object.assign({ id, name: id, attack: 0, health: 500, wait: 0, cost: 0, effects: effects || {} }, o || {});
  const defs = Object.assign({}, H.loadCardDefs(), { 'dc-tok': U('dc-tok', {}, { health: 3 }), 'dc-spawner': U('dc-spawner', { spawner: 'dc-tok' }) });
  const all = pl => [...pl.row.left, ...pl.row.center, ...pl.row.right];
  const rowsOf = pl => [all(pl)].concat((pl.reserve || []).map(rw => Object.values(rw)));
  const mk = o => { const e = E.makeSimEngine(defs, E.mulberry32(7), Object.assign({ recordEvents: true, battleMode: 'open' }, o || {})); return { e, P: { 1: e.newPlayer(1, {}, { health: 200 }), 2: e.newPlayer(2, {}, { health: 200 }) } }; };
  const front = (e, P, id) => { e.debugSpawnCard(P, so, 1, id, 'left', {}, []); const c = all(P[1]).reduce((a, x) => (!a || x.uid > a.uid) ? x : a, null); c.slot = 0; P[1].row.left = []; P[1].row.right = []; P[1].row.center = [c]; e.syncSlots(P[1]); return c; };
  const ROWS = ['front', 'middle', 'back'];
  [0, 1, 2].forEach(ar => { const { e, P } = mk({ reserveRows: 2, reserveActs: true }); const s = ar === 0 ? front(e, P, 'dc-spawner') : e.fillReserve(P[1], ar, 0, 'dc-spawner'); s.wait = 0;
    const ev = []; e.resolveCombat(P, so, {}, ev, 1); e.resolveCombat(P, so, {}, ev, 1); const rows = rowsOf(P[1]);
    const where = rows.map((rw, i) => rw.filter(c => c.defId === 'dc-tok').length);
    const spEv = ev.filter(x => x.type === 'spawn' && x.kind === 'spawner');
    ok(where[ar] >= 1 && where.every((k, i) => i === ar || !k) && spEv.length >= 1 && spEv.every(x => ar ? x.row === ar : x.row == null),
      `[${ROWS[ar]}] a Spawner's unit comes up in its own row, the event names the row (tokens a row: ${where.join('/')})`); });
  { const { e, P } = mk(); const s = front(e, P, 'dc-spawner'); s.wait = 0; const ev = []; e.resolveCombat(P, so, {}, ev, 1);
    const toks = all(P[1]).filter(c => c.defId === 'dc-tok'); ok(toks.length >= 1 && toks.every(c => Math.abs(c.slot) === 1), `one-row fight: the token beside it, as before (slots ${toks.map(c => c.slot).join(',')})`); }
}

console.log(`dec1-2026-11-03: ${fail ? fail + ' of ' + n + ' failed' : 'all ' + n + ' passed'}`);
process.exit(fail ? 1 : 0);
