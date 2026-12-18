#!/usr/bin/env node
// 2026-11-02 (package BAL13, owner 19:56): (1) no Beetle Battering-Ram / Siege Rhino / Hercules Beetle in a road or PRO / BPRO / WPRO deck of a
// map before the one it is priced for (BAL11-3 b; a fight's own first-clear card excepted), the swapped decks keep their size; (2) the reference
// ladder: every PRO entry has 10 legal decks from its map-true pool, ranked weak to strong, checked by tools/opt/ref_decks.js and not baked;
// (3) the summary tool's output (docs/balance/bal13/summary-<date>.md / .json) holds the three parts and the 15% flag; (4) no deck over its
// copy cap under RAR-1 (coordinator 20:19); (5) the card flags file. (Item 4, the strong retune, was dropped by the owner at 20:19.) No games.
'use strict';
const path = require('path'), fs = require('fs'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('  ✗', m); } };
const B = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = B.G;
const DK = require(path.join(ROOT, 'tools', 'bal13', 'decks_2026_11_02.js')), LD = require(path.join(ROOT, 'tools', 'bal13', 'ladder_2026_11_02.js'));
const O = require(path.join(ROOT, 'tools', 'opt', 'deckopt.js')), gm = O.loadGame(ROOT);
const pro = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'pro-skirmishes.json'), 'utf8'));
const tot = d => Object.values(d).reduce((t, k) => t + k, 0);

// 1. the late-priced cards
// 2026-11-22 (TESTFIX9): a late-priced card is fine in a fight whose own list (the node's theme map) carries it: the owner's lists put Siege Rhino on Maps 15 (ml) and 16 (mt), and the
// Map 11 Pinewood Taiga floors draw from mt. The tool's LATE table (tools/bal13) still reads its BAL11 pricing, so the test drops those rows.
const lateRows = (rows, G, root) => { const mp = JSON.parse(fs.readFileSync(path.join(root, 'canonical', 'map-pools.json'), 'utf8')), M = mp.maps || mp;
  return rows.filter(r => { const mm = G.CONQUEST_MAPS.find(x => x.id === r.loc), nd = mm && (mm.nodes || []).find(x => x.key === r.key), th = (nd && nd.theme) || r.loc, s = JSON.stringify(M[th] || {});
    return !r.moves.every(v => s.includes('"' + v.out + '"')); }); };
// 2026-12-18 (TESTDEBT4): PROLIST-1 (owner 11-22 09:56) lets a PRO deck use the map's list plus what a player holds by then (deck1Pools' rule), and BALROAD1
// (12-14) applied DECK1's PRO decks under it: Siege Rhino is held by Maps 18-19 (The Canopy, The Singing Dunes), so a PRO row whose card the rule allows is dropped too
const D1 = require(path.join(ROOT, 'tools', 'opt', 'deck1_2026_10_30.js')), heldRows = rows => rows.filter(r => { if (!r.pro || r.pro.kind !== 'pro') return true;
  const m = G.CONQUEST_MAPS.find(x => x.id === r.loc), rule = m && D1.deck1Pools(gm, m).rule; return !(rule && r.moves.every(v => rule(v.out) == null)); });
const p = DK.plan(); p.rows = heldRows(lateRows(p.rows, G, ROOT)); ok(p.rows.length === 0, 'no deck holds a late-priced card before its map: ' + p.rows.map(r => r.where).join(', '));
ok(p.kept.every(k => /first-clear|leader/.test(k.why)), 'the only late copies left are a fight\'s own first-clear card or an explicit leader: ' + p.kept.map(k => k.where + ' ' + k.card).join(', '));
const late = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'balance', 'bal13', 'late-cards-2026-11-02.json'), 'utf8'));
ok(late.rows.length >= 7, 'the applied plan lists the swapped decks (' + late.rows.length + ')');
late.rows.forEach(r => ok(tot(r.after) === tot(r.before), r.where + ': size kept (' + tot(r.before) + ')'));
// 2026-11-03 (package BAL14): a BPRO / WPRO deck of the five maps BAL14 searched again (mb m2 m7 m5 my) is a new deck: one without a late card needs no bal13 note
// 2026-11-16 (TESTFIX5): SKIR1 phase B rebuilt the PRO / BPRO / WPRO decks from the 11-11 lists; a deck BAL13 changed that is gone (14-A-BPRO-3) has nothing left to check
late.rows.filter(r => r.pro && (pro.maps[r.loc][r.pro.kind] || []).some(y => y.id === r.pro.id)).forEach(r => { const x = (pro.maps[r.loc][r.pro.kind] || []).find(y => y.id === r.pro.id);
  ok(x && (/BAL13/.test(x.bal13 || '') || (['mb', 'm2', 'm7', 'm5', 'my'].includes(r.loc) && !Object.keys(x.deck).some(id => ['beetle-battering-ram', 'siege-rhino', 'hercules-beetle'].includes(id)))), r.where + ': dated bal13 note'); ok(x && Object.keys(x.deck).length <= 6 && Object.values(x.deck).every(k => k <= 4), r.where + ': 6/4 rule'); });
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
// FIX12 (2026-11-10): BAL33 (BAL28-2 b) swapped The Canopy's slots 1 and 3, so the Dart Frogs deck BAL13 changed is 14-A-3 now (was 14-A-1)
const BAL33_MOVED = {'my:14-A-1': '14-A-3'};
late.rows.filter(r => !r.pro).forEach(r => ok(new RegExp(`key:"${BAL33_MOVED[r.loc + ':' + r.key] || r.key}"[^\\n]*BAL13, owner 19:56 on BAL11-3 b`).test(app), r.where + ': dated comment on the deck'));

// 2. the reference ladder
const set = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'balance', 'ref', 'ref-ladder.json'), 'utf8'));
ok(set.id === 'ladder' && set.ladder && !set.decks && set.bake && set.byMapId, 'ref-ladder.json: id "ladder", a per-map "ladder" by map id, baked (owner 22:15)');
// 2026-11-05 (BAL16): Maps 21-24 got PRO entries (REFDECK-1); the ladder covers Maps 0-20 and their side maps (the protocol's 36)
Object.keys(pro.maps).filter(id => pro.maps[id].map <= 20).forEach(id => { const L = set.ladder[id]; ok(!!L, id + ': has a ladder'); if (!L) return;
  const map = G.CONQUEST_MAPS.find(m => m.id === id), pool = LD.poolOf(gm, map);
  ok(L.decks.length >= 10, `${id}: ${L.decks.length} decks (at least 10)`);
  // 2026-11-07 (package BAL24, owner BAL21-3): Maps 0-20 hold simulated players' decks ("bal24-sim"): 20 cards from that player's collection
  // (random pack cards, no map-true filter); tests/bal24-2026-11-07.js checks them in full
  const sim = L.source === 'bal24-sim', seeds = sim ? Object.values(JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'balance', 'bal24', 'pools', id + '.json'), 'utf8')).maps)[0].seeds : null;
  L.decks.forEach(d => ok(sim ? Object.values(d.counts).reduce((t, k) => t + k, 0) === 20 && Object.keys(d.counts).every(c => seeds[d.player].pool.includes(c)) : LD.legal(gm, d.counts, pool), `${id} rank ${d.rank}: 20 cards, the caps, every card in the map-true pool (BAL24: the player's collection)`));
  ok(L.decks.every((d, i) => d.rank === i + 1 && (i === 0 || d.selectWin >= L.decks[i - 1].selectWin)), id + ': ranked weak to strong');
  ok(L.decks[L.decks.length - 1].selectWin > L.decks[0].selectWin, id + ': a spread (rank 10 over rank 1)');
  ok(L.decks.every(d => d.name && gm.D[d.name.lead] && d.counts[d.name.lead] && d.name.tactic && d.title), id + ': every deck has a name from its make-up (lead card in the deck, a tactic word)');
  ok(new Set(L.decks.map(d => d.title)).size === L.decks.length, id + ': the names differ within the map');
  ok(L.decks.every(d => d.leader && gm.D[d.leader]), id + ': every deck names its leader (owner 21:37)'); });
// the game deals it (owner 22:15): "Reference (Random)" = the ladder, one of the map's decks uniformly, its name in the label; side maps their own
ok(G.REF_DECK_SETS.ladder && G.REF_DECK_SETS.ladder.perMap && G.REF_DECK_SETS.ladder.byMapId && G.refSetIds()[0] === 'ladder', 'arena_app.js bakes the ladder first (the default "Reference (Random)")');
{ const tx = fs.readFileSync(path.join(ROOT, 'bramblewood-texts.js'), 'utf8'); ok(/"ui\.bal13-ref-deck":/.test(tx) && /"ui\.bal13-deck-name":/.test(tx) && /"ui\.bal13-tactic-band":/.test(tx), 'the name texts are in bramblewood-texts.js');
  for (const id of ['mf', 'mp', 'm6']) { const m = G.CONQUEST_MAPS.find(x => x.id === id), n = m.nodes.find(x => x.deck), L = set.ladder[id], seen = new Set();
    for (let i = 0; i < 400; i++) { let x = (i + 0.5) / 400; const r = G.refSetFor('ladder', id, n, { rnd: () => x }); seen.add(r.pick); if (i === 0) ok(r.deckMap === id && /: /.test(r.label) && r.leader === L.decks[0].leader, id + ': refSetFor deals the map\'s own ladder with its name and leader (' + r.label + ')'); }
    ok(seen.size === L.decks.length, `${id}: the random pick reaches every deck (${seen.size} of ${L.decks.length}, uniform: floor(rnd x n))`);
    const r3 = G.refSetFor('ladder-3', id, n); ok(JSON.stringify(r3.deck) === JSON.stringify(L.decks[2].counts), id + ': ladder-3 is rank 3'); } }
const rd = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'opt', 'ref_decks.js'), '--check'], { encoding: 'utf8' });
ok(rd.status === 0, 'tools/opt/ref_decks.js --check passes (the ladder baked): ' + (rd.stdout || '').split('\n').filter(l => /problem|out of date/.test(l)).join('; '));
ok(/ladder \(Reference ladder/.test(rd.stdout || ''), 'ref_decks.js lists the ladder');

// 3. the summary
// 2026-11-05 (BAL17): a same-day re-run is summary-<date>b.json (as summary-2026-11-03b), so the newest may carry a letter
const sums = fs.readdirSync(path.join(ROOT, 'docs', 'balance', 'bal13')).filter(f => /^summary-\d{4}-\d\d-\d\d[a-z]?\.json$/.test(f)).sort();
ok(sums.length > 0, 'a summary JSON in docs/balance/bal13/');
if (sums.length) { const s = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'balance', 'bal13', sums[sums.length - 1]), 'utf8')), md = fs.readFileSync(path.join(ROOT, 'docs', 'balance', 'bal13', sums[sums.length - 1].replace(/json$/, 'md')), 'utf8');
  ok(s.totals && s.totals.fights > 200 && s.totals.green <= s.totals.within10 && s.totals.beyond20 === s.totals.beyond20Fights.length, 'summary totals: fights, green, within 10, beyond 20 (+ the list)');
  ok(s.maps.length === Object.keys(set.ladder).length, `summary: every ladder map (${s.maps.length})`);
  ok(s.maps.every(m => m.road && 'weakest' in m.road && 'strongest' in m.road && m.wpro && m.bpro), 'summary: (a) vs WPRO / BPRO and (b) weakest / strongest per map');
  ok(s.strongCap === 0.15 && Array.isArray(s.overStrongCap) && /Map ref vs BPRO-1 \| Flag/.test(md), 'summary: the 15% flag against the strongest deck');
  ok(s.settings.games > 0 && s.settings.roadGames > 0, 'summary: games per pairing stated');
  ok(s.settings.leaders === true && /\*\*Leaders:\*\*/.test(md) && s.maps.every(m => m.leader), 'summary: played with leaders, each map\'s leader named (owner 21:37)');
  ok(/## Road totals/.test(md) && /## Per map/.test(md) && /## Fights more than 20 points off/.test(md), 'summary markdown: the three sections'); }
const ep = fs.readFileSync(path.join(ROOT, 'docs', 'evaluation-protocol.md'), 'utf8');
ok(/summary_2026_11_02\.js/.test(ep) && /ref-ladder\.json/.test(ep), 'docs/evaluation-protocol.md documents the summary and the ladder');

// 4. RAR-1 copy caps (the 13 cards one rarity up, hard-coded in the tool until BAL12's cards.json lands): no road / PRO deck over a copy cap
const t = DK.trimPlan(); ok(t.rows.length === 0, 'no deck over its RAR-1 copy cap: ' + t.rows.map(r => r.where).join(', '));
ok(Object.keys(DK.RAR1).length === 13, 'RAR-1: 13 cards');
const tr = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'balance', 'bal13', 'rar1-trim-2026-11-02.json'), 'utf8'));
tr.rows.forEach(r => ok(tot(r.after) === tot(r.before), r.where + ': size kept after the trim'));
// 2026-11-05 (BAL16): a trimmed PRO deck that BAL16 replaced (its id gone from the map's list) is under the entry's history
tr.rows.filter(r => r.pro && ((pro.maps[r.loc] || {})[r.pro.kind] || []).some(y => y.id === r.pro.id && !(y.source && y.source.package === 'BAL16'))).forEach(r => { const x = (pro.maps[r.loc][r.pro.kind] || []).find(y => y.id === r.pro.id); ok(x && Object.keys(x.deck).length <= 6 && Object.values(x.deck).every(k => k <= 4), r.where + ': 6/4 rule after the trim'); });
// 5. the card flags for the fights more than 20 points off (flags only)
ok(fs.existsSync(path.join(ROOT, 'docs', 'balance', 'bal13', 'card-flags-2026-11-02.md')), 'docs/balance/bal13/card-flags-2026-11-02.md');
ok(/at most 15%/.test(ep) && /owner 2026-11-02 20:19/.test(ep), 'docs/evaluation-protocol.md records the 15% cap against the strongest deck');

console.log(`bal13: ${n - fail}/${n} checks passed`);
process.exit(fail ? 1 : 0);
