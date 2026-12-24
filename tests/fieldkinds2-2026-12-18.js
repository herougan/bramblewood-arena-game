#!/usr/bin/env node
// 2026-12-18 (package FIELDKINDS2; owner picked placement A, decision FIELDKINDS2-1): the field kinds are on the road. Checks:
//   1. the data: canonical/map-fields.json carries docs/balance/fieldkinds2m/placement.json exactly (tools/fieldkinds2m/apply.py --check), it is
//      tools/field3_apply.py's output (which folds the placement in), 'fieldKinds' is among its keys, and fightRules hands each fight its list;
//   2. no both-sides kind sits on a fight where it fits no card on either side (the fight's CPU deck, the Map reference, the map's 8 Fave decks);
//   3. fieldKindCanHold: storm, night, wind, tide / ebb (a Moonpull or Tsunami card starts the tide), rain / heat (a weather card or Rainmaker);
//   4. the engine's trims: a status is Wet only (Stun / Freeze went), count / odds / once are gone (a round entry acts on every matching unit);
//   5. texts: each placed kind has its name and rule (TX ui.fk-<id>-name / ui.fk-<id>) in all 12 packs, the owner's two wordings word for word,
//      and the app's look table names it; the log keys too;
//   6. the app: the Environment rows (fieldKindRows: one per kind, a `when` kind only where it can hold, known from the start), the card that
//      lights (fieldTickRowKey on fieldTick field 'fieldKind' and on Lumber tagged with a kind), the log lines (fkLogText) and the look (fkVfx,
//      kept out of the generic field tick);
//   7. the Expedition (its fights are road fights through fightRules): Maps 1-20 fights with kinds set up with them and play through.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const B = require('../tools/lib_bramble.js'), G = B.G, E = B.E, F = require('../tools/eval2/fave_decks.js'), H = require('./lib/harness.js');
const T = require('../bramblewood-texts.js');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } return !!c; };
const R = f=> fs.readFileSync(path.join(ROOT, f), 'utf8'), app = R('arena_app.js');

// ---- 1. the data
ok(cp.spawnSync('python3', [path.join(ROOT, 'tools/fieldkinds2m/apply.py'), '--check']).status === 0, '1. canonical/map-fields.json carries placement.json exactly (apply.py --check)');
ok(cp.spawnSync('python3', [path.join(ROOT, 'tools/field3_apply.py'), '--check']).status === 0, '1. canonical/map-fields.json is tools/field3_apply.py\'s output (the placement folded in)');
const MF = JSON.parse(R('canonical/map-fields.json')), P = JSON.parse(R('docs/balance/fieldkinds2m/placement.json'));
ok(MF.keys.includes('fieldKinds'), '1. fieldKinds is among map-fields.json keys (a listed fight clears its node\'s)');
const fights = []; // every fight that carries field kinds: {mid, map, key, node, list}
for(const mid of Object.keys(MF.maps)){ const mm = MF.maps[mid], map = G.CONQUEST_MAPS.find(m=> m.id === mid); if(!map) continue;
  for(const key of Object.keys(mm.fights)){ const list = mm.fights[key].rules.fieldKinds; if(!list) continue; const node = map.nodes.find(x=> x.key === key);
    if(!ok(node, `1. ${mid} ${key} exists`)) continue; fights.push({mid, map: mm.map, key, node, list});
    ok(JSON.stringify(G.fightRules(mid, node).fieldKinds) === JSON.stringify(list), `1. ${mid} ${key}: fightRules hands the fight its field kinds`); } }
ok(fights.length >= 150 && fights.every(f=> f.map <= 40), `1. ${fights.length} fights on Maps 0-40 carry field kinds`);
const used = [...new Set(fights.flatMap(f=> f.list))].sort();
ok(used.length >= 20 && used.every(id=> E.FIELD_KINDS[id]), `1. ${used.length} catalogue kinds are placed: ${used.join(', ')}`);
ok(!fights.some(f=> f.mid === 'm1') && !fights.some(f=> f.mid === 'mw'), '1. Map 0 (beaverLumber) and Map 6 (kelpCover) carry none: they fit no card there');
ok(P.maps.filter(m=> m.fieldkinds2).length === 7, '1. the placement notes each map a kind left (7 maps)');

// ---- 2. a both-sides kind fits a card on one side at least
{ const misses = [];
  for(const f of fights){ const defs = G.getCardDefs(), ref = G.referenceDeckFor(f.mid, f.node), M = F.mapFor(F.load(), ref.mapNo);
    const ids = [...new Set([...Object.keys(f.node.deck || {}), ...Object.keys(ref.deck || {}), ...M.decks.flatMap(d=> Object.keys(d.counts || {}))])];
    E.fieldKindEntries(f.list).filter(e=> e.side === 'both').forEach(e=>{ if(!ids.some(id=> E.fieldKindMatch(defs[id], e.match))) misses.push(`${f.key} ${e.id}`); }); }
  ok(!misses.length, `2. every both-sides kind fits a card of the fight's CPU deck, the Map reference or the Fave decks${misses.length ? ': not ' + misses.join(', ') : ''}`); }

// ---- 3. fieldKindCanHold
{ const C = (id, r, defs)=> E.fieldKindCanHold(E.FIELD_KINDS[id], r, defs), D = G.getCardDefs(), card = f=> Object.values(D).find(d=> d && !d.token && f(d));
  ok(C('homeArmor', {}) && C('emberKin', {phase: 'day'}), '3. a kind with no `when` always can');
  ok(!C('stormFlyers', {}) && C('stormFlyers', {thunderstorm: 1}), '3. storm: only in a Thunderstorm fight');
  ok(!C('wolfMoon', {}) && !C('wolfMoon', {phase: 'day'}) && !C('wolfMoon', {phase: 'off'}) && C('wolfMoon', {phase: 'cycle'}) && C('wolfMoon', {phase: 'night'}) && !C('wolfMoon', {phase: 'cycle', crushingDepths: true}), '3. night: a cycle or a night fight, not by day, not in the mist or the depths');
  ok(!C('seabirdGust', {}) && C('seabirdGust', {wind: 'windy'}) && C('seabirdGust', {sandstorm: true}) && C('seabirdGust', {tunnelWind: true}), '3. wind: a windy fight (Sandstorm and Tunnel Wind too)');
  const wave = card(d=> (d.effects || {}).tsunami), tide = card(d=> (d.effects || {}).tide && !(d.effects || {}).moonpull && !(d.effects || {}).tsunami);
  ok(!C('kelpCover', {}) && C('kelpCover', {tide: true}) && C('kelpCover', {permaTide: true}) && C('kelpCover', {}, [wave]) && C('kelpCover', {}, [{effects: {moonpull: true}}]) && !C('kelpCover', {}, [tide]), `3. tide: the fight's tide, a Tsunami card (${wave && wave.id}) or a Moonpull one; a Tide card (${tide && tide.id}) does not start it`);
  ok(C('crabShell', {highTide: true}) && !C('crabShell', {permaTide: true}) && !C('crabShell', {rapids: true, permaTide: true}), '3. ebb: never under Perma-tide or River Rapids');
  ok(!C('frogChorus', {}) && C('frogChorus', {field: 'rain'}) && C('frogChorus', {}, [D['spring-rain']]) && C('frogChorus', {}, [D['rainmaker-frog']]), '3. rain: the fight\'s Rain, a Spring Rain card, a Rainmaker');
  ok(!C('desertHardy', {}) && C('desertHardy', {field: 'heatwave'}) && C('desertHardy', {}, [D['heatwave']]), '3. heat: Scorching, or a Heatwave card'); }

// ---- 4. the engine's trims (FIELDKINDS1 review)
{ const D0 = H.loadCardDefs(), sideOf = id=> id === 1 ? 'A' : 'B';
  const scene = (fk, id)=>{ const e = E.makeSimEngine(Object.assign({}, D0), E.mulberry32(3), {recordEvents: true, rules: {fieldKinds: fk}}), P2 = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}, ev = [];
    e.debugSpawnCard(P2, sideOf, 1, id, 'left', {}, ev); return {e, P: P2, ev, c: H.boardCards(P2[1])[0]}; };
  const s = scene([{side: 'away', on: 'spawn', match: {}, status: {wet: 1, stun: 2, freeze: 1, poison: 1}}], 'bog-shrew');
  ok(s.c.water > 0 && !s.c.stunned && !s.c.frozen && !s.c.poison, '4. a status entry lands Wet only (Stun, Freeze, Poison went: no placement used them)');
  const tk = s.ev.find(x=> x.type === 'fieldTick' && x.field === 'fieldKind');
  ok(tk && JSON.stringify(tk.status) === '{"wet":1}', '4. its fieldTick says Wet');
  const src = R('bramblewood-engine.js'), blk = src.slice(src.indexOf('const FK = fieldKindEntries('), src.indexOf('// Perma-tide (2026-10-14'));
  ok(!/\.once\b|\.odds\b|\.count\b|fkOnceDone|\bstone\b|e\.vs\b|e\.of\b/.test(blk) && !/rnd\(\)/.test(blk), '4. count / odds / once, vs / of and Stone are gone, and the field kinds draw no random number'); }

// ---- 5. texts
{ const L = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'], packs = {}; L.forEach(c=> packs[c] = JSON.parse(R('lang/' + c + '.json')));
  const peel = s=> String(s).replace(/^[^\p{L}\p{N}{+]+/u, '');
  const keys = used.flatMap(id=> ['ui.fk-' + id + '-name', 'ui.fk-' + id]).concat(['ui.fk-tunnelers-codex', 'ui.fk-float-quick'], ['lumber', 'lumber-you', 'lumber-foe', 'heal', 'dmg', 'atkhp', 'hp', 'wait', 'wet', 'quick'].map(k=> 'ui.fk-log-' + k));
  const miss = keys.filter(k=> !T.TEXT[k]), unpacked = keys.filter(k=> T.TEXT[k] && L.some(c=> !packs[c][peel(T.TEXT[k])]));
  ok(!miss.length, `5. every placed kind has its name and rule, and the log keys exist (${keys.length})${miss.length ? ': missing ' + miss.join(', ') : ''}`);
  ok(!unpacked.length, `5. each in all 12 packs${unpacked.length ? ': not ' + unpacked.join(', ') : ''}`);
  ok(T.TEXT['ui.fk-beaverLumber'] === 'Beavers get 1 Lumber on spawn.' && T.TEXT['ui.fk-homeArmor'] === 'Enemy units gain +1 Armor.', '5. the owner\'s two wordings, word for word');
  const one = used.filter(id=> E.FIELD_KINDS[id].side !== 'both').filter(id=> !/^(Enemy|Your|The enemy)\b|enemy units/.test(T.TEXT['ui.fk-' + id]));
  ok(!one.length, `5. a one-sided kind says whose units ("Enemy" / "Your")${one.length ? ': not ' + one.join(', ') : ''}`);
  const hit = used.filter(id=> E.FIELD_KINDS[id].on === 'hit' && E.FIELD_KINDS[id].as !== 'target').filter(id=> !/skills too/.test(T.TEXT['ui.fk-' + id]));
  ok(!hit.length, `5. an attacker's hit kind says skills count too (the measure ran so: damageCardFlat's flatAtt)${hit.length ? ': not ' + hit.join(', ') : ''}`); }

// ---- 6. the app
const ctx = {TX: T.TX, fieldKindEntries: E.fieldKindEntries, fieldKindCanHold: E.fieldKindCanHold, getCardDefs: ()=> G.getCardDefs(), console};
vm.createContext(ctx); ['FIELD_KIND_LOOK', 'fieldKindRows', 'fieldKindDefsOf', 'fkIcon', 'fkLogText', 'fieldTickRowKey'].forEach(nm=> vm.runInContext(B.grab(nm).replace(/^const /, 'var '), ctx));
ok(used.every(id=> ctx.FIELD_KIND_LOOK[id]), '6. the look table names every placed kind (icon, card colour)');
{ const r25 = G.fightRules('msr', B.byKey('msr', '63-2')), rows = ctx.fieldKindRows(r25);
  ok(rows.map(x=> x.key).join() === 'fk-homeArmor,fk-awayWet' && rows[0].name === 'Fortified' && rows[0].short === 'Enemy units gain +1 Armor.' && rows[1].fkOn === 'spawn', `6. Map 25 63-2: two rows, Fortified and Sea Spray (${rows.map(x=> x.key)})`);
  const r2 = G.fightRules('mq', B.byKey('mq', '1-A-1')), r2s = G.fightRules('mq', B.byKey('mq', '1-A-2'));
  ok(!r2.thunderstorm && ctx.fieldKindRows(r2).length === 0 && r2s.thunderstorm && ctx.fieldKindRows(r2s).length === 1, '6. stormFlyers shows on Map 2 only where a Thunderstorm plays (1-A-2), not on 1-A-1');
  const r4 = G.fightRules('mp', B.byKey('mp', '2-A-1'));
  ok(!ctx.fieldKindRows(r4).length && ctx.fieldKindRows(r4, ctx.fieldKindDefsOf({'spring-rain': 1})).length === 1, '6. frogChorus on a dry fight shows once a deck holds Spring Rain');
  const tun = ctx.fieldKindRows({fieldKinds: ['tunnelers']})[0];
  ok(tun && /rodents/.test(tun.text) && !/rodents/.test(tun.short), '6. Soft Earth\'s detail names the burrowers; its card face stays short'); }
{ const rk = ev=> ctx.fieldTickRowKey(ev, {});
  ok(rk({type: 'fieldTick', field: 'fieldKind', fk: 'homeMend'}) === 'fk-homeMend' && rk({type: 'lumber', fieldKind: 'homeTithe', side: 'B', amount: 1}) === 'fk-homeTithe' && rk({type: 'lumber', cause: 'windfall'}) === 'windfall', '6. the card that lights: a fieldTick of a kind, Lumber tagged with one');
  // 2026-12-25 (FK2FIX): a re-pin of the Quick line: TESTDEBT5 (8dc41b4d7) words the key `quick` as "Speed 2" (QUICK-2, Quick is benched).
  const nm = id=> '🦫 ' + id, L = ev=> (ctx.fkLogText(ev, nm) || {}).text;
  ok(L({type: 'lumber', fieldKind: 'beaverLumber', uid: 4, defId: 'beaver-builder', side: 'A', amount: 1}) === '🦫 Beaver Dams: 🦫 beaver-builder brings 1 Lumber.', '6. log: a Beaver brings Lumber');
  ok(L({type: 'lumber', fieldKind: 'homeTithe', side: 'B', amount: 1}) === '🪵 War Chest: the enemy gets 1 Lumber.', '6. log: the enemy\'s tithe');
  ok(L({type: 'fieldTick', field: 'fieldKind', fk: 'homeMend', hook: 'round', uid: 3, defId: 'x', heal: 1}) === '💚 Mending Ground: 🦫 x heals 1.', '6. log: a heal');
  ok(L({type: 'fieldTick', field: 'fieldKind', fk: 'tunnelers', hook: 'spawn', uid: 3, defId: 'x', atk: 1, hp: 1}) === '🕳️ Soft Earth: 🦫 x arrives +1/+1.' && L({type: 'fieldTick', field: 'fieldKind', fk: 'awayWet', hook: 'spawn', uid: 3, defId: 'x', status: {wet: 1}}) === '💧 Sea Spray: 🦫 x arrives Wet.'
    && L({type: 'fieldTick', field: 'fieldKind', fk: 'meadowDash', hook: 'spawn', uid: 3, defId: 'x', grant: ['quick']}) === '🐇 Meadow Dash: 🦫 x arrives at Speed 2.' && L({type: 'fieldTick', field: 'fieldKind', fk: 'stormFlyers', hook: 'round', uid: 3, defId: 'x', dmg: 1}) === '🌩️ Charged Skies: 🦫 x takes 1 damage.', '6. log: +1/+1, Wet, Speed 2, lightning');
  ok(L({type: 'lumber', cause: 'windfall', amount: 1}) === undefined && L({type: 'fieldTick', field: 'rain', heal: 1}) === undefined, '6. log: other lines stay theirs'); }
ok(/'wildfireSweep', 'fieldKind' \/\* FIELDKINDS2: fkVfx \*\/\]\.includes\(ev\.field\)/.test(app) && /try\{ fkVfx\(ev\); \}catch\(e\)\{\}/.test(app), '6. the look: fkVfx plays it, the generic field tick does not');
ok(/\{ const fk = fkLogText\(ev, nm\); if\(fk\) return fk; \}/.test(app) && /fieldKindRows\(r, defs\)\.forEach\(row=> rows\.push\(row\)\)/.test(app), '6. wired: the log chain and fieldConditionRows');
ok(/function fieldRowState\(key\)\{ if\(key === 'boon' \|\| \/\^fk-\/\.test\(key\)\)/.test(app), '6. a field kind\'s row is known from the start (a deck can be built for it)');
ok(/ev\.type === 'lumber' && ev\.rule && !ev\.fieldKind && r\.lumberEvery/.test(app), '6. a Beaver\'s Lumber does not teach the Timber Fair row (Maps 11 / 12 have both)');
ok(/fieldConditionRows\(fr \|\| \{\}, fr && fr\.fieldKinds \? matchFieldKindDefs\(m\) : null\)/.test(app) && /fieldKindDefsOf\(node\.deck, myDeckCounts\)/.test(app), '6. the fight and the preview pass the decks (a `when` a card can bring)');

// ---- 7. the Expedition: its fights are road fights through fightRules (Maps 1-20), so the both-sides kinds play there too; a run's fight on one hands
//         the engine its kinds and plays through, the weakened foe copies ('<id>~fo<k>') fitting as their cards do
{ const Rg = require('../bramblewood-rogue.js'); globalThis.BramblewoodRogue = Rg; globalThis.BramblewoodGhosts = require('../bramblewood-ghosts.js');
  const MAINS = G.CONQUEST_MAPS.filter(m=> !m.sub), POOLS = JSON.parse(R('canonical/map-pools.json')).maps, poolOf = id=> [...new Set([].concat((POOLS[id] || {}).cards || [], (POOLS[id] || {}).special || []))];
  const run = Rg.newRun('fk2', 'skyward', 1000), lane = Rg.reachable(run).find(x=> x.kind === 'fight').lane; Rg.enter({defs: B.CARD_DEFS_BASELINE, road: Rg.roadFrom(MAINS, poolOf)}, run, lane, 1001);
  const sideOf = id=> id === 1 ? 'A' : 'B', seen = {}; let played = 0, errs = [];
  for(const f0 of fights.filter(f=> f.map >= 1 && f.map <= 20 && G.CONQUEST_MAPS.find(m=> m.id === f.mid && !m.sub))){
    run.pending.foe = {id: f0.mid, node: f0.key}; G.resetOverlay(); let f = null; try{ f = G.expeditionFightSetup(run); }catch(e){ errs.push(f0.key + ' setup: ' + e.message); continue; }
    if(!f || f.node !== f0.node || JSON.stringify(f.rules.fieldKinds) !== JSON.stringify(f0.list)){ errs.push(f0.key + ': not its kinds'); continue; }
    try{ const e = E.makeSimEngine(G.getCardDefs(), E.mulberry32(77), {recordEvents: true, battleMode: f.mode, rules: f.rules, aiLevel: f.cpu}), st = {}, ev = [], P = G.expeditionDeal(e, f, run, st, ev);
      for(let r = 1; r <= 30; r++){ [1, 2].forEach(p=>{ P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; }); if(r > 1) e.roundStart(P, r, sideOf, st, ev);
        e.aiTakeTurn(P, sideOf, 1, st, ev); e.aiTakeTurn(P, sideOf, 2, st, ev); if(e.resolveCombat(P, sideOf, st, ev, r % 2 ? 2 : 1)) break; e.draw(P[1], 1, 'A', st, ev); e.draw(P[2], 1, 'B', st, ev); }
      played++; ev.filter(x=> (x.type === 'fieldTick' && x.field === 'fieldKind') || (x.type === 'lumber' && x.fieldKind)).forEach(x=>{ const k = x.fk || x.fieldKind; seen[k] = (seen[k] || 0) + 1; }); }
    catch(e){ errs.push(f0.key + ' play: ' + e.message); } }
  G.resetOverlay();
  ok(!errs.length && played >= 60, `7. ${played} Expedition fights on Maps 1-20 field kinds set up with their kinds and play through${errs.length ? ': ' + errs.slice(0, 4).join('; ') : ''}`);
  ok(['beaverLumber', 'tunnelers', 'stormFlyers', 'desertHardy'].every(k=> seen[k] > 0), `7. and the kinds act there (arrival and round) (${JSON.stringify(seen)})`); }

console.log(fail ? `fieldkinds2: ${fail} of ${n} checks failed` : `fieldkinds2: all ${n} checks passed`);
process.exit(fail ? 1 : 0);
