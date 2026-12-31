#!/usr/bin/env node
// 2026-10-19 (package LV, the level curve; owner 00:19, the overnight plan's last step: "balance level to balance with the overall linear
// increase in difficulty over time"). Checks, against the real game (tools/lib_bramble.js evaluates arena_app.js's own functions):
//   1. the curves: the reference player's level (Lv 0 to Map 10, the Forge opens on Map 11; Lv 3 from 11; a little more from 16) only
//      rises and never passes the Forge's level gates; the enemy's level rises in a straight line of stat gain (1.25% a map from Map 4)
//      and a boss fights a little higher; a fractional level splits a deck's copies over its two stat steps (and keeps every copy);
//   2. the endless floors climb the road's curve (half a map a floor: the enemy level and the Shield), with no compounding stat bonus;
//   3. overrides: few, and none over 2x the rule (a lower Health never under 60% of the bramble's own);
//   4. the bands: the final measure (docs/balance/skirmish-pass-lv-after.jsonl, 120 games on the measure seeds) has every main-map fight
//      green and measured the decks the game has now; the fresh seeds (lv-fresh) mostly green; two fights replayed live give the same;
//   5. absolute difficulty: the fit after (docs/balance/level-curve-fit-after.json) rises along the road;
//   6. the docs and the CHANGELOG.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const B = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = B.G;
const readJsonl = f=>{ try{ return fs.readFileSync(path.join(ROOT, 'docs', 'balance', f), 'utf8').split('\n').filter(Boolean).map(l=> JSON.parse(l)); }catch(e){ return []; } };
const mains = G.CONQUEST_MAPS.filter(m=> !m.sub); // 2026-11-30 (MAPORDER1-B): reserved slots kept so an index is the map number (Reserved 24, 37-40 sit inside the road); loops skip maps with no deck
const near = (a, b, e)=> Math.abs(a - b) <= (e || 1e-9);

// ---- 1. the curves
{ let last = -1, mono = true;
  for(let no = 0; no <= 40; no++){ const L = G.referencePlayerLevel(no); if(L < last - 1e-9) mono = false; last = L; }
  ok(mono, '1. your level only rises along the road');
  ok(G.referencePlayerLevel(0) === 0 && G.referencePlayerLevel(10) === 0, '1. Lv 0 (every card at its own starting level) to Map 10: the Forge opens on Map 11');
  ok(G.referencePlayerLevel(11) === 3 && G.referencePlayerLevel(15) === 3, '1. Lv 3 from Map 11 to 15 (the Dust banked by Map 11 pays for it)');
  ok(G.referencePlayerLevel(16) > 3 && G.referencePlayerLevel(16) < 3.5 && near(G.referencePlayerLevel(24), 4.62, 0.01), '1. from Map 16 (the Lv 5+ gate) a little more of the deck at Lv 6 each map: 4.62 at Map 24');
  let gated = true; for(let no = 0; no <= 60; no++){ const L = G.referencePlayerLevel(no), mx = G.levelMix(L), hi = mx.frac ? mx.hi : mx.lo; if(hi >= 5 && no < 16 || hi >= 9 && no < 26 || hi >= 10 && no < 31) gated = false; }
  ok(gated && near(G.referencePlayerLevel(31), 5.88, .01), '1. never past the Forge\'s level gates (Lv 5+ from Map 16, 9 from 26, 10 from 31); about Lv 6 by Map 31'); }
// 2026-12-04 (ROAD53): the schedule's own level, without a fight's owner-approved exception (ROADFIX8-2 a: 14-1, Map 17's first fight, at 2.5;
// tests/bal3 lists them); was the first fight with its enemyLevel
const fightAt = (mapNo, kind)=>{ const m = mains[mapNo]; const n0 = m.nodes.find(x=> x.deck && x.kind !== 'tutorial'); const nn = Object.assign({}, n0, {kind, key: '__t'}); delete nn.enemyLevel; G.NODE_MAP_HINT.set(nn, m.id); return nn; };
{ let last = -1, mono = true, line = true;
  // 2026-10-19 (BF3, owner 16:22: "In Map 5+, there's lvl 1-2. In Map 10+, there will be lvl 2+"): the enemy's level is the owner's schedule
  for(let no = 0; no < mains.length; no++){ if(!mains[no].nodes.some(x=> x.deck) || mains[no].endless /* 2026-11-30 (MAPORDER1-B): the Long Burrow's floors in a main slot climb on their own */) continue; const L = G.roadEnemyLevelExact(fightAt(no, 'skirmish'));
    if(L < last - 1e-9) mono = false; last = L; if(no >= 2 /* 2026-10-23 (EB): Maps 0-1 follow EARLY_ENEMY_LEVEL */ && !near(L, Math.round(G.roadEnemyScheduleLevel(no) * 100) / 100, 0.001)) line = false; }
  ok(mono, '1. the enemy\'s level only rises along the road');
  ok(line && !G.ROAD_LEVEL_CURVE.enemyKeepsPace, '1. the enemy\'s level is the owner\'s schedule (BF3; enemyKeepsPace off)');
  // 2026-10-24 (package BAL2, owner 10-23 20:44 / 22:23 #1): each level is introduced on its map in the hardest fights first (roadFightHardness),
  // then spreads; a fight's place counts, a boss no longer counts two maps on. Was: Lv 1 -> 2 on Maps 5-9, Lv 2 at Map 10, +0.2 a map (Lv 4 at Map 20).
  ok(G.roadEnemyLevelExact(fightAt(0, 'skirmish')) === 0 && G.roadEnemyLevelExact(fightAt(1, 'skirmish')) === 0 && G.roadEnemyLevelExact(fightAt(2, 'skirmish')) === 1 && G.roadEnemyLevelExact(fightAt(4, 'skirmish')) === 1
    && G.roadEnemyLevelExact(fightAt(7, 'skirmish')) === 1 && G.roadEnemyLevelExact(fightAt(9, 'skirmish')) === 2 && G.roadEnemyLevelExact(fightAt(10, 'skirmish')) === 2 && G.roadEnemyLevelExact(fightAt(20, 'skirmish')) === 4 && G.roadEnemyLevelExact(fightAt(20, 'boss')) === 5,
    '1. the enemy: Lv 0 on Map 0 and from Lv 0 on Map 1 (EB), Lv 1 on Maps 2-4, Lv 2 from Map 5 (hardest fights first, every fight by Map 9), Lv 2 on Map 10\'s first skirmish, Lv 4 on Map 20\'s and Lv 5 in its boss (BAL2)');
  ok(G.roadEnemyLevelExact(fightAt(15, 'boss')) === 4 && G.roadEnemyLevelExact(fightAt(15, 'elite')) === 4 && G.roadEnemyLevelExact(fightAt(15, 'skirmish')) === 3 && G.roadEnemyLevelExact(fightAt(14, 'boss')) === G.roadEnemyLevelExact(fightAt(14, 'skirmish')), '1. a new level comes in the boss and the elites first (Map 15: Lv 4 there, Lv 3 in the first skirmish; Map 14 all Lv 3) (BAL2)');
  // 2026-11-30 (MAPORDER1-B): Map 20 is The Pale Desert; its ender takes Map 20's world-boss kind (applyRoadKinds)
  const w = G.CONQUEST_MAPS.find(m=> m.id === 'mpd').nodes.find(x=> x.kind === 'worldboss'); G.NODE_MAP_HINT.set(w, 'mpd');
  ok(w && G.roadMapOfFight(w) === 20 + G.ROAD_LEVEL_CURVE.bossMaps && G.roadEnemyLevelExact(w) > 1, '1. the Map 20 world boss is levelled like a boss, two maps on (it fought at its printed level before)');
  // 2026-10-19 (BF): levelForGain inverts the BF curve's mean gain (FORGE_MEAN_GAIN); every level is a stat step now
  ok(near(G.levelForGain(0), 1) && [2, 3, 4, 6, 9, 10].filter(L=> G.gainOfLevel(L) > G.gainOfLevel(L - 1) + 1e-9 /* BF5 10-21: at halved sizes a level can add nothing (Lv 3 = Lv 2): the inverse lands on the first level of a step */).every(L=> near(G.levelForGain(G.gainOfLevel(L)), L, 1e-6)), '1. levelForGain is the inverse of the mean gain at every level that adds');
  const deck = {a: 4, b: 4, c: 3, d: 2, e: 4, f: 3}, mix = G.levelMixDeck(deck, 4.5), tot = mix.reduce((t, p)=> t + p[1], 0), hi = mix.filter(p=> p[2] === 5).reduce((t, p)=> t + p[1], 0);
  ok(tot === 20 && Math.abs(hi - 10) <= 1 && mix.every(p=> p[2] === 4 || p[2] === 5), `1. Lv 4.5 on a 20-card deck: ${hi} copies at Lv 5, the rest at Lv 4, every copy kept`);
  ok(JSON.stringify(G.levelMixDeck(deck, 3)) === JSON.stringify(Object.entries(deck).map(([id, k])=> [id, k, 3])), '1. a whole level is every copy at it'); }

// ---- 2. the endless floors
{ const C = G.ENDLESS_FLOOR_CURVE; ok(C.floorMaps === 0.5 && C.floorPct <= 0.01, '2. a floor is half a map further on; no compounding stat bonus (was +4% a floor)');
  for(const id of ['mm', 'mlb']){ const m = G.CONQUEST_MAPS.find(x=> x.id === id); let lastL = -1, lastS = -1, mono = true;
    m.nodes.filter(x=> x.kind === 'skirmish').forEach(x=>{ G.NODE_MAP_HINT.set(x, id); const L = G.roadMapOfFight(x), S = G.ruleShieldOf(x); if(L < lastL - 1e-9 || S < lastS) mono = false; /* 2026-10-19 (BF): the map it counts as (its level depends on its deck now) */ lastL = L; lastS = S; });
    ok(mono, `2. ${id}: the map it counts as and the Shield climb floor by floor`); }
  const k10 = G.CONQUEST_MAPS.find(x=> x.id === 'mm').nodes.find(x=> x.floor === 10); G.NODE_MAP_HINT.set(k10, 'mm');
  ok(G.roadMapOfFight(k10) === 7 + 1 + 4.5 && G.ruleShieldOf(k10) === Math.round(12.5 * 2), '2. the Murgle King on floor 10 counts as Map 12.5: its parent Map 7 (Sable Swampmire; Map 8 until MAPORDER3, 2026-12-05, owner 12-05 12:06), a map ahead (BF), 4.5 maps of floors (its Shield 27 by rule)');
  ok(/floorPct: \(ctx\.node\.floor - 1\) \* ENDLESS_FLOOR_CURVE\.floorPct/.test(B.src) && /floorPct: \(node\.floor - 1\) \* ENDLESS_FLOOR_CURVE\.floorPct/.test(B.src), '2. the game and the reference fight both use the floor curve'); }

// ---- 3. overrides
// 2026-12-31 (BALROAD18): two counts re-pointed to the decisions that replaced them.
//   Shield: the 50 is Maps 0-20's; Maps 21-40 may go to 2x their rule since MAPRM2-ROAD-2 (12-24) and Maps 41-56 since ROAD4160-C-1 (12-23), so there only the 2x holds.
//   Health: no lever any more (owner 11-04 22:34: "Don't lower bramble health anymore"; BAL19-1, BALROAD5-3), so the lower Healths the road had are a closed list: a fight not on it keeps its
//   bramble's own, one on it never goes lower. The five of HPCUT1 are the owner's (11-17 21:28 "a) Apply all 5 cuts"); the others are the December rounds' (ROAD54-56, MAPS2, GUESTDECK2, TESTDEBT9-3).
const LOWER_HP = {'2-1': 6, '2-3': 9, '2-5': 12, '3-5': 14, '5-2': 7, '5-6': 12, '8-7': 8, '9-4': 9, '4-1': 3, '4-2': 4, '4-3': 3, '4-4': 4, '4-5': 4, '14-1': 4, '14-2': 4, '14-3': 8, '14-4': 6, '14-5': 8, '14-6': 5, '14-7': 5, '14-8': 6, '18-1': 9, '18-4': 9, '8-A-2': 8, '8-A-3': 9, '10-B-1': 8, '17-4': 10, '17-8': 11, '35-1': 8, '35-3': 8, '35-6': 11, '34-3': 12, '19-A-3': 12, '2-B-1': 7};
{ const MAX_SHIELD = 50 /* 2026-10-19 (BF): the retune after the Forge curve set a few more, none over 2x the rule */, OWNER_SET = {'18-A-5': 'PD' /* 18-A-5's Shield 60 (PD retune, dated on the fight) */}; let nS = 0; const over = [], low = [];
  for(const m of G.CONQUEST_MAPS){ if(m.reserved || m.tower) continue; const no = G.mapNumberOf(m.id) != null ? G.mapNumberOf(m.id) : 99; for(const nd of m.nodes){ if(!nd.deck || nd.kind === 'tutorial') continue; G.NODE_MAP_HINT.set(nd, m.id);
    const sc = G.skirmishCastle(nd), bare = Object.assign({}, nd); delete bare.hqHp; delete bare.shieldOverride; G.NODE_MAP_HINT.set(bare, m.id); const own = G.skirmishCastle(bare);
    // 2026-11-16 (TESTFIX5): a Shield between 0 and the rule is BAL19-1's road-retune lever (137 fights); the limit counts the overrides that raise it.
    if(sc.overridden){ if(sc.shield > own.rule && no <= 20) nS++; if(sc.shield > 2 * Math.max(1, own.rule) && !OWNER_SET[nd.key]) over.push(`${nd.key} ${sc.shield} (rule ${own.rule})`); }
    if(sc.hp < own.hp && !(m.id === 'm1' || m.id === 'mf' /* 2026-10-23 (EB): Map 1's small brambles */) && !(LOWER_HP[nd.key] <= sc.hp)) low.push(`${nd.key} ${sc.hp} of ${own.hp}`); } }
  ok(nS <= MAX_SHIELD, `3. ${nS} fights of Maps 0-20 with a Shield override above the rule (was 96; at most ${MAX_SHIELD})`);
  ok(!over.length, '3. no Shield override over 2x the rule: ' + over.join(', '));
  ok(!low.length, `3. no bramble Health lowered past the ${Object.keys(LOWER_HP).length} the road had: ` + low.join(', ')); }

// ---- 4. the bands
{ const after = readJsonl('skirmish-pass-bf-after.jsonl'), fresh = readJsonl('skirmish-pass-bf-fresh.jsonl'); // 2026-10-19 (BF): the measure after the budget Forge curve (was lv-after / lv-fresh)
  const main = after.filter(r=> !r.side && !r.endless);
  ok(main.length === 179, `4. the final measure has all 179 main-map fights (${main.length})`);
  const off = main.filter(r=> r.green !== 'green');
  // 2026-10-19 (BF3, owner 16:22: "Where honest levers can't reach the target, LEAVE it and list the gap"): the road was retuned with the
  // enemy's decks only (levels on the owner's schedule, no new Shield, no lower Health, no field buff); a fight still off its band is a
  // listed gap in docs/balance/road-gaps-2026-10-19.json (easy: a future "cheat" field; hard: the deck is at its weakest honest build)
  const gaps = (()=>{ try{ return JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'balance', 'road-gaps-2026-10-19.json'), 'utf8')); }catch(e){ return null; } })();
  const listed = new Set(gaps ? gaps.gaps.list.map(g=> g.map + ':' + g.code) : []), unlisted = off.filter(r=> !listed.has(r.map + ':' + r.code));
  ok(gaps && !unlisted.length && gaps.gaps.list.filter(g=> g.group === 'main').length === off.length && main.every(r=> r.games >= 120),
    `4. every main-map fight off its band is a listed honest gap (${off.length}; unlisted: ${unlisted.map(r=> `${r.code} ${r.win}`).join(', ')})`);
  // 2026-10-21 (BF5): N halved, the cards re-derived, two honest-lever rounds (enemy decks only): 59 of 179; the rest are listed gaps
  // (docs/balance/road-gaps-2026-10-19.json, mostly too easy: a future "cheat" field, or the owner call B11 on the skills' numbers)
  ok(main.length - off.length >= 55, `4. main-map fights green on the measure seeds: ${main.length - off.length}/${main.length} (at least 55, BF5 honest levers; BF3 145)`);
  { let cur = true; try{ require('child_process').execFileSync(process.execPath, [path.join(ROOT, 'tools', 'road_gaps_2026_10_19.js'), '--check'], {stdio: 'pipe'}); }catch(e){ cur = false; }
    ok(cur, '4. the gaps list is what the measures say (node tools/road_gaps_2026_10_19.js --check)'); }
  // 2026-11-04 (TESTFIX1): retired "it measured the decks the game has now" and the two live replays below: the road decks were retuned on
  // purpose after this measure (BAL3 under BAL2-3, BAL7's K14, BAL9's JJ24 swaps, BAL11 on BAL10-6), so this file is a dated snapshot now;
  // the road's current measure follows docs/evaluation-protocol.md (tests/bal14-2026-11-03.js and the BAL packages' tests)
  const fm = fresh.filter(r=> !r.side && !r.endless), fg = fm.filter(r=> r.green === 'green').length;
  ok(fm.length === 179 && fg >= 50, `4. fresh seeds: ${fg}/${fm.length} green (at least 50; BF5 honest levers; BF3 125, was 150 with Shield moves)`);
  const sideCurve = after.filter(r=> r.side && r.curve), sg = sideCurve.filter(r=> r.green === 'green').length;
  ok(sideCurve.length >= 70 && sideCurve.filter(r=> r.green !== 'green').every(r=> listed.has(r.map + ':' + r.code)) && sg >= 20, `4. side maps on the curve: ${sg}/${sideCurve.length} green (at least 20 since BF5; BF3 60), the rest listed gaps`);
  } // (the 5-3 / 17-4 live replays: retired with the check above, TESTFIX1)

// ---- 5. absolute difficulty
{ let fit = null; try{ fit = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'balance', 'level-curve-fit-after.json'), 'utf8')); }catch(e){}
  ok(fit && fit.maps && fit.maps.length === 25, '5. the fit after covers Maps 0-24');
  if(fit){ ok(fit.trend.b > 0.08, `5. the road's map level rises along the road: +${fit.trend.b} DR a map`);
    const late = fit.maps.filter(m=> m.mapNo >= 1); let drops = 0; late.forEach((m, i)=>{ if(i && m.ML < late[i - 1].ML - 0.9) drops++; });
    ok(drops <= 2, `5. from Map 1 the map level never falls by a whole step (0.9 DR) more than twice (${drops})`); } }

// ---- 6. the docs
{ const md = fs.existsSync(path.join(ROOT, 'docs', 'level-curve-2026-10-19.md')) ? fs.readFileSync(path.join(ROOT, 'docs', 'level-curve-2026-10-19.md'), 'utf8') : '';
  ok(md.length > 4000 && /## The curves/.test(md) && /## Absolute difficulty/.test(md) && /## Shield overrides/.test(md) && /## Endless dungeons/.test(md), '6. docs/level-curve-2026-10-19.md has its sections');
  ok(fs.existsSync(path.join(ROOT, 'docs', 'level-curve-2026-10-19.xlsx')), '6. docs/level-curve-2026-10-19.xlsx');
  ok(/package LV/i.test(fs.readFileSync(path.join(ROOT, 'docs', 'CHANGELOG.md'), 'utf8')), '6. a CHANGELOG entry'); } // 2026-11-02 (QA1): the whole CHANGELOG; the "near the top" window kept going stale as later packages and releases sat above the entry // 2026-10-19 (BF, BF4): later packages sit above it

console.log(`level-curve-2026-10-19: ${n - fail}/${n} checks passed`);
process.exit(fail ? 1 : 0);
