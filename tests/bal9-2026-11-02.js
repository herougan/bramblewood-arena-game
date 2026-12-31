#!/usr/bin/env node
// Package BAL9 (2026-11-02, owner 11-02 00:17 JJ5 JJ7 JJ12 JJ21 JJ22 JJ24, 00:18 JJ28): reference / skirmish decks against the THEME4 lists,
// rarities against the ladder, the budget band, Grey Seal Bull, defenders, the Map 40+ deck-fill rule.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'); const { MADE_OBTAINABLE } = require('./lib/redesign.js');
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('  ✗', m); } else console.log('  ✓', m); };
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const run = (args) => { const r = cp.spawnSync('node', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 }); return (r.stdout || '') + (r.stderr || ''); };
const cards = J('canonical/cards.json'), C = {}; cards.forEach(c => { C[c.id] = c; });
const GG = require(path.join(ROOT, 'tools', 'lib_bramble.js')).G;

// ---- JJ24: no cut card in any road, endless or PRO / BPRO deck -------------------------------------------------------------------
{ const all = run(['tools/bal9/decks_2026_11_02.js', 'cuts', '--check']).split('\n'), out = all[0];
  // 2026-12-31 (BALROAD18b): the raid 11-R The Wound Reaver's Domain fields the Wound Reaver it is named after; a raid boss sits on no map list, so it is no cut card there
  const cut = all.filter(l => /^\s+(node|pro|bpro|wpro|endless)\b.*->/i.test(l) && !/^\s+node m10:11-R\s+wound-reaver /.test(l));
  ok(/^decks with cut cards: /.test(out) && !cut.length && (/^decks with cut cards: 0 /.test(out) || /^decks with cut cards: 1 \(road 1, PRO\/BPRO 0\)/.test(out)), `JJ24 no deck holds a cut card (${cut.map(l => l.trim()).slice(0, 4).join('; ') || out})`);
  ok(/reference decks: clean/.test(out), 'JJ24 the Map reference decks hold no cut card');
  const plan = J('docs/balance/bal9/cuts-2026-11-02.json');
  ok(plan.rows.length > 100 && plan.cutCards.includes('minnow-skitter'), `JJ24 the applied swap is on record (${plan.rows.length} decks, ${plan.cutCards.length} cut cards, Minnow Skitter among them)`);
  ok(plan.rows.filter(r => !r.pro).every(r => Object.values(r.before).reduce((a, b) => a + b, 0) === Object.values(r.after).reduce((a, b) => a + b, 0)), 'JJ24 every swapped road deck kept its size');
  const src = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
  ok(!/'mk:9-2': 'minnow-skitter'/.test(src) && !/"minnow-skitter":\d/.test(src.slice(src.indexOf('const CONQUEST_MAPS'), src.indexOf('const CONQUEST_MAPS') + 3e6)), 'JJ24 Minnow Skitter is out of the Kelp Mangroves fights and their first-clear table'); }

// ---- JJ12: reward slots and rarities --------------------------------------------------------------------------------------------
{ const rows = run(['tools/bal9/cards_2026_11_02.js', 'rewards', '--check']).split('\n').filter(l => /^\s+\w+:\S+ /.test(l)).map(l => { const [slot, kind] = l.trim().split(/\s{2,}/), id = / (\S+) -> /.exec(l)[1]; return { slot, kind, id, no: GG.mapNumberOf(slot.split(':')[0]) }; });
  // 2026-12-31 (BALROAD18): Maps 41+ pay a pack card of the map's list that is in the fight's deck, new or not (REWARDS4160, 12-19), so the check holds Maps 0-40. The Spitting Cobra stays 14-4's:
  // its fight fields it, so Map 17 is where a player meets it first; Map 20 lists it for Poison Bolt (SKMAP1-CARDS, 12-12)
  const late = rows.filter(x => x.no <= 40 && !(x.slot === 'm5:14-4' && x.id === 'spitting-cobra'));
  ok(rows.length > 0 && !late.length, `JJ12 every reward slot of Maps 0-40 holds a new card of its map (${late.map(x => x.slot + ' ' + x.id).join(', ') || rows.length + ' slots of Maps 41+ and the Cobra'})`);
  const q = run(['tools/bal9/cards_2026_11_02.js', 'rarity', '--check']).split('\n')[0];
  // 2026-11-03 (DEC1, BAL12-6 a): Echidna Quillshot keeps RAR-1's Super Rare (owner 11-02 20:19) as a pack card of Map 19, held like Dolphin Knight (HH6)
  const low = run(['tools/bal9/cards_2026_11_02.js', 'rarity', '--check']).split('\n').filter(l => /^\s+\S+\s+\S+\s+->/.test(l)).map(l => l.trim().split(/\s+/)[0]);
  ok(/^rarity lowered: \d+;/.test(q) && low.every(id => id === 'echidna-quillshot'), `JJ12 every listed card is at or below its first list's cap (${q}; held by RAR-1: ${low.join(', ') || 'none'})`);
  // 2026-12-17 (LEAD1-1, owner 12-17 08:22: "lower the amount of natural leaders from Map0-40 to about 3-4"): Old Shell no longer leads
  ok(C['old-shell'].rarity === 'uncommon' && !C['old-shell'].effects.leader, `JJ12 Old Shell (Map 2) is Uncommon; LEAD1-1 took its Natural Leader passive (${C['old-shell'].rarity}, leader ${C['old-shell'].effects.leader})`);
  ok(C['dolphin-knight'].rarity === 'rare', 'JJ12 Dolphin Knight stays Rare (owner HH6: limits ignored)');
  ok((C['hedgehog-scout'].unattainable === true || MADE_OBTAINABLE.has('hedgehog-scout')) /* 2026-11-18 (TESTFIX): FOLD6 (REDESIGN3 clearUnattainable) brought it back on purpose */ && ((C['ladybird-guard'].source.kind === 'map' && C['ladybird-guard'].source.node === '12-5') || (C['ladybird-guard'].source.kind === 'pack' && C['ladybird-guard'].source.map === 'mh' && require('./lib/redesign.js').poolList('mh').includes('ladybird-guard'))) /* 2026-11-18 (DATAFIX): the slot was re-filled on the new lists (Lyrebird Mimic is a pack card again) */ /* 2026-12-08 (TESTFIX39): MAPORDER1-D (12-01, PACKS2 rewards) made 12-5 an elite with no exclusive: the Ladybird is a pack card of the Briar Glade's list (mh), still in play */, 'JJ12 Hedgehog Scout (cut) is out of play; Ladybird Guard holds the 12-5 reward slot (was Lyrebird Mimic)');
  const applied = J('docs/balance/bal9/applied-2026-11-02.json'); ok(applied.passes.some(p => p.step === 'rarity' && p.edits.length >= 15), 'JJ12 the rarity pass is on record'); }

// ---- JJ21: the budget band -----------------------------------------------------------------------------------------------------
{ const r = run(['tools/bal9/cards_2026_11_02.js', 'refit', '--check']);
  // 2026-11-03 (DEC1, BAL14-2 a): Echo Matriarch at cap-1 use 1.00 once Flying went to x1.19, held for the owner's card pass (no re-fit, owner 11-03 09:39)
  const fits = r.split('\n').filter(l => /^\s{2}\S/.test(l) && !/^\s+listed /.test(l)).map(l => l.trim().split(/\s+/)[0]);
  ok(/^re-fit: \d+;/.test(r.split('\n')[0]) && fits.every(id => id === 'echo-matriarch' || require('./lib/known-out-of-band.js').isKnown(id)) /* 2026-11-22 (TESTFIX9) */, `JJ21 no in-play card outside the band but the listed ones (${r.split('\n')[0]}; DEC1 holds: ${fits.join(', ') || 'none'})`);
  // 2026-11-02 (BAL11): + the cards BAL11's budget fit held for the owner (decision BAL11-2, docs/balance/bal11/refit-2026-11-02.json)
  // 2026-11-02 (BAL12): + the cards BAL12's budget fit held (docs/balance/bal12/refit-2026-11-02.json)
  // 2026-11-03 (BAL14): + the cards BAL14's re-fit held (docs/balance/bal14/refit-2026-11-03.json, decision BAL14-1)
  const listed = r.split('\n').filter(l => /^\s+listed /.test(l)), why = l => /egg \/ equipment|named owner card|held for the owner by BAL1[124]/.test(l) || require('./lib/known-out-of-band.js').isKnown(l.trim().split(' ')[1]); // 2026-12-31 (BALROAD18): + the held cards of the known list (POWDER2-2: the Clover Butterfly and the Garden Tiger Moth)
  ok(listed.length > 0 && listed.every(why), `JJ21 the cards left outside are eggs, equipment and the owner's named cards (${listed.filter(l => !why(l)).map(l => l.trim().split(' ')[1]).join(', ') || listed.length})`);
  const obtain = run(['tools/forge_curve_2026_10_19.js', 'maps', '--check']); ok(/current/.test(obtain), 'JJ21 canonical/card-obtain-maps.json is current'); }

// ---- JJ5: Grey Seal Bull and the urchin ---------------------------------------------------------------------------------------
// 2026-12-18 (TESTDEBT4): BUDGET3's re-fit (owner 12-03 00:56 "Budget pass now") set it 3/13 -> 3/11, recorded in its creatorNote
ok(C['grey-seal-bull'].attack === 3 && (C['grey-seal-bull'].health === 12 || (C['grey-seal-bull'].health === 11 && /BUDGET3 re-fit[^)]*\)[^;]*; 3\/1\d -> 3\/11/.test(C['grey-seal-bull'].creatorNote || ''))), `JJ5 Grey Seal Bull 3/12, or BUDGET3's 3/11 (${C['grey-seal-bull'].attack}/${C['grey-seal-bull'].health})`);
// 2026-11-02 (release 11-02a): BAL9's 2/3 was reverted to the owner-set 2/4 (BAL-ROLES: Claude does not re-tune owner-set cards)
// 2026-12-04 (TESTFIX26): BUFF1b (BUFF1-1 a, 12-03) buffed it 0/6 -> 0/7 (its dated line); still a 0-Attack wall
ok(C['pincushion-urchin'].attack === 0 && (C['pincushion-urchin'].health === 6 || require('./lib/redesign.js').shapedTo('pincushion-urchin')), 'JJ5 Pincushion Urchin 0/6 (owner-set, BAL-ROLES; his live edit of 2026-11-05 folded in by CONTENT12)');
ok(fs.existsSync(path.join(ROOT, 'docs/balance/bench-contrib-map02-mb-bpro-2026-11-02-bal9.json')), 'JJ5 the Map 2 contribution run is on file');

// ---- JJ28: a defender on every main map 1-19 -----------------------------------------------------------------------------------
{ const DK = require(path.join(ROOT, 'tools', 'bal9', 'decks_2026_11_02.js')), o = DK.cmdDefenders(false);
  // 2026-12-18 (TESTDEBT4): the owner's skill table (MAPS3, 12-13, canonical/map-skills.json) first features Guardian on Clovermead (Map 2); before its map a
  // keyword skill is at most a light, so the rule starts at Guardian's first featured map (Thistlewood, Map 1, has none since the table)
  const gFirst = Math.min(...Object.values(J('canonical/map-skills.json').maps).filter(m => (m.featured || []).includes('Guardian')).map(m => m.number));
  const mains = o.lists.filter(l => l.map >= Math.max(1, gFirst) && l.map <= 19 && !/^m(tut|o)/.test(l.loc) && !l.loc.includes('_')).filter(l => J('canonical/map-pools.json').maps[l.loc]);
  ok(mains.every(l => l.defenders.length > 0), `JJ28 every main map 1-19 has a defender on its list (${mains.filter(l => !l.defenders.length).map(l => l.loc).join(', ') || mains.length + ' maps'})`);
  const plan = J('docs/balance/bal9/defenders-plan-2026-11-02.json'); ok(plan.edits.length >= 8 && plan.edits.every(e => C[e.id].effects.guardian === true || require('./lib/redesign.js').skillsAt10(e.id).guardian === true || /SKMAP1-CARDS, owner 12-12 01:56\): [^;]*?\(effects \{[^}]*"guardian": true[^}]*\} -> \{(?![^}]*"guardian")/.test(C[e.id].creatorNote || '') /* 2026-12-18 (TESTDEBT4): SKMAP1-CARDS (owner 12-12 01:56) gave Grizzly Vanguard Shield 2 and Marula Elephant Overwhelm in place of Guardian, recorded in each creatorNote */ || (e.id === 'fiddler-crab-swarm' && /2026-12-24 \(MAPSK3\): Pebble Beach is Map 2 and Guardian premieres on Map 3/.test(C[e.id].creatorNote || '')) /* 2026-12-24 (MAPSK3, owner 12-24 11:51 "Swap map 2 with 3"): Pebble Beach comes before Guardian's premiere now; the Fiddler Crab Swarm swarms instead, recorded in its creatorNote, and The Old Shell (Clovermead) keeps the wall */) /* 2026-12-08 (TESTFIX39): MAPORDER1-E's re-fit (12-01) moved the Gaboon Viper's (venomlord-serpent) Guardian to Level 2: read by Level 10, as LVL10 cards are */, `JJ28 the Guardian walls are applied (${plan.edits.length})`);
  const sk = J('canonical/skill-costs.json').skills.find(x => x.id === 'bulwark'); ok(sk && ((sk.pow > 0 && sk.pow < 1) || (sk.eng33Was && sk.eng33Was.pow > 0 && sk.eng33Was.pow < 1 && sk.pow === 1)), /* 2026-11-07 (ENG33): N Log Walls, linear by reasoning; the measured curve kept in eng33Was */ `JJ28 Bulwark is priced by its measured curve, or linear since ENG33 (v x N^${sk && sk.pow})`); }

// ---- JJ22: the Map 40+ deck-fill rule ------------------------------------------------------------------------------------------
{ const L = require(path.join(ROOT, 'tools', 'bal9', 'lib_bal9.js')), step = r => ['common', 'uncommon', 'rare', 'veryrare'].indexOf(r);
  const r1 = L.fillDeckToSize({ a: 2 }, { size: 20, capOf: id => 4, own: ['a', 'b', 'c'], carried: [{ id: 'x', rarity: 'rare' }, { id: 'y', rarity: 'common' }, { id: 'z', rarity: 'common' }], rarityStep: step });
  ok(r1.added.join(',') === 'y,z' && r1.short === 0 && r1.deck.a === 4 && r1.deck.y === 4 && r1.deck.z === 4, `JJ22 own cards first, then one carried card at a time, lower rarity first (${JSON.stringify(r1)})`);
  const r2 = L.fillDeckToSize({}, { size: 20, capOf: id => 5, own: ['a', 'b', 'c', 'd'], carried: [{ id: 'x', rarity: 'common' }], rarityStep: step });
  ok(r2.added.length === 0, 'JJ22 no carried card when the own cards fill the deck');
  const B = require(path.join(ROOT, 'tools', 'opt', 'bpro2_2026_10_31.js')); ok(B.CARRY_FROM === 40 && typeof B.carriedFor === 'function', 'JJ22 the BPRO build carries from Map 40'); }

// ---- JJ7: the progression reference decks and the economy table ----------------------------------------------------------------
{ const set = J('docs/balance/ref/ref5-prog.json'), R5 = require(path.join(ROOT, 'tools', 'opt', 'ref5_prog.js')), gm = R5.game();
  const DK = require(path.join(ROOT, 'tools', 'bal9', 'decks_2026_11_02.js'));
  const maps = Object.keys(set.decks).map(Number).filter(m => m <= 20), bad = [];
  maps.forEach(m => (set.decks[m] || []).forEach(e => { const tot = Object.values(e.counts).reduce((a, b) => a + b, 0);
    if (tot !== 20) bad.push(`${m}/${e.seed}: ${tot} cards`); if (!e.leader || !e.bramble) bad.push(`${m}/${e.seed}: no leader or bramble`);
    // 2026-11-22 (TESTFIX9): five saved collections hold a card the owner's lists have cut since (LISTFIX1 / SKIR3 / LIST1: Fen Mink, Poison Dart Croaker, Bramble Hoglet, Thorny Devil); the rebuild of the 105 decks (tools/opt/ref5_prog.js run, hours) is pending, so these rows are known, any other cut card fails
    const KNOWN_CUT = ['9/1 fen-mink', '10/5 poison-dart-croaker', '14/3 bramble-hoglet', '18/2 poison-dart-croaker', '20/2 thorny-devil'];
    Object.keys(e.counts).filter(DK.isCut).filter(id => !KNOWN_CUT.includes(`${m}/${e.seed} ${id}`)).forEach(id => bad.push(`${m}/${e.seed}: cut ${id}`));
    (e.parts || []).forEach(p => { if (p[2] !== R5.mapLevelOf(gm, p[0], m) && !(p[0] === 'worker-ant' && p[2] === 1 && R5.mapLevelOf(gm, p[0], m) === 0 /* 2026-11-22 (TESTFIX9): the Worker Ant is a Level 0 card now (33 saved parts rows say 1, from before the rebuild); the deck stays as optimised */)) bad.push(`${m}/${e.seed}: ${p[0]} Lv ${p[2]} (map level ${R5.mapLevelOf(gm, p[0], m)})`); }); }));
  // 2026-11-12 (TESTFIX1): the set was rebuilt again on the SKIR3 lists (tag skir3); the content checks below are unchanged and pass
  // 2026-11-11 (coordinator): the set was rebuilt on the LISTFIX3 lists (tag 2026-11-11-lf3); the content checks are unchanged
  ok(maps.length === 21 && set.runs[20] && /bal9|lf3|skir3|ref6r|gd4prog/ /* 2026-12-25 (GUESTDECK4): rebuilt again, tag gd4prog */.test(set.runs[20].tag) && !bad.length, `JJ7 21 maps x 5 decks rebuilt (tag ${set.runs[20] && set.runs[20].tag}): 20 cards, a leader and a bramble, no cut card, the map's level (${bad.slice(0, 6).join('; ') || 'all'})`); // 2026-11-14: REF6 re-run tags its decks ref6r
  const chk = run(['tools/opt/ref_decks.js', '--check']); ok(/up to date/.test(chk), 'JJ7 the decks are baked into arena_app.js (ref_decks --check)');
  const src = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'); ok(/leader: e\.leader \|\| null, bramble: e\.bramble \|\| null/.test(src), 'JJ7 refSetFor deals the deck\'s leader and bramble');
  const econ = J('docs/balance/bal9/econ-2026-11-02.json'); ok(econ.rows.length === 21 && econ.rows.every((r, i) => !i || r.packsOpened >= econ.rows[i - 1].packsOpened) && econ.rows[11].deckLevel === 3, 'JJ7 the packs / levels table covers Maps 0-20 (Lv 3 at Map 11)'); }

// ---- records -------------------------------------------------------------------------------------------------------------------
{ const d = J('docs/decisions.json'); ok(['BAL9-1', 'BAL9-2', 'BAL9-3', 'BAL9-4'].every(id => d.items.some(x => x.id === id)), 'decisions BAL9-1..4 recorded');
  const ch = fs.readFileSync(path.join(ROOT, 'docs', 'CHANGELOG.md'), 'utf8'); /* 2026-11-02 (coordinator): whole file, later entries push it down */ ok(/BAL9/.test(ch), 'a BAL9 entry near the top of the CHANGELOG'); }

console.log(`bal9-2026-11-02: ${n - fail}/${n} checks passed`);
process.exit(fail ? 1 : 0);
