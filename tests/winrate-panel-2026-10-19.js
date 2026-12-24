#!/usr/bin/env node
// 2026-10-19 (package W2, owner: "Sometimes checking the win-rate of a map hangs on skirmish 2 onwards. Does your comparison deck become
// stronger as we progress throughout the maps? It has to match progression."). The skirmish editor's "This map, new-player win rate"
// panel, run headlessly from arena_app.js itself (tools/lib_bramble.js evaluates the game's own functions):
//   1. checkSkirmishCurve finishes every map's fights (the endless dungeons too) inside a time budget, with no throw and no "!";
//   2. a fight whose deck names an unknown card (the hang: the engine threw in costOfCard and the old loop had no catch) gets "!" with
//      the reason, and the fights after it are still checked;
//   3. the map budget and the fight budget stop the check (⏱ / a partial result) instead of letting it run on;
//   4. the reference deck follows the road: a late map's deck and card level beat Map 0's starter deck on the same fights, and the
//      deck / level never step back along the main maps;
//   5. the panel and tools/skirmish_pass.js agree: the tool measures with the game's simulateReferenceFight and reads the decks from
//      WINRATE_REF_DECKS, and the panel's chip is the same number as simulateReferenceFight over the same games;
//   6. an editor draft (a copy of the node) fights like the node itself (the enemy at its road level, the map's rules).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const B = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = B.G;
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), tool = fs.readFileSync(path.join(ROOT, 'tools', 'skirmish_pass.js'), 'utf8');
let fail = 0, checks = 0; const ok = (c, m)=>{ checks++; if(!c){ fail++; console.log('  ✗', m); } };
const T0 = Date.now(), TOTAL_MS = 240000; // the whole test's budget
const fightsOf = m=> m.nodes.filter(n=> n.deck && n.kind !== 'tutorial'); // what the panel checks (skirmishCurveHTML / runSkirmishCurveCheck)
const fast = ()=> Promise.resolve();
const withTimeout = (p, ms, what)=> Promise.race([p, new Promise((_, rej)=> setTimeout(()=> rej(new Error('hung: ' + what)), ms))]);

(async ()=>{
  // 1. every map, every fight, inside a budget (2 games a fight here; the panel plays 30)
  let fights = 0, slowest = [0, ''];
  for(const m of G.CONQUEST_MAPS){
    if(m.reserved || m.tower) continue;
    const list = fightsOf(m); if(!list.length) continue;
    const t = Date.now(); let res = null;
    try{ res = await withTimeout(G.checkSkirmishCurve(m.id, list, {games: 2, pause: fast, budgetMs: 60000}), 90000, m.id); }
    catch(e){ ok(false, `${m.id}: ${e.message}`); continue; }
    const ms = Date.now() - t; if(ms > slowest[0]) slowest = [ms, m.id];
    ok(res.length === list.length, `${m.id}: ${res.length} of ${list.length} fights came back`);
    res.forEach((r, i)=>{ fights++;
      ok(!r.mark, `${m.id} ${r.key}: marked ${r.mark} (${r.why})`);
      ok(r.v != null && r.v >= 0 && r.v <= 1 && r.games === 2, `${m.id} ${r.key}: no win rate (${JSON.stringify(r)})`); });
  }
  ok(fights > 300, `only ${fights} fights checked`);
  console.log(`  ${fights} fights on every map checked, slowest map ${slowest[1]} ${slowest[0]} ms, ${((Date.now() - T0) / 1000).toFixed(0)} s so far`);

  // 2. one broken fight: "!" with the reason, the check moves on
  { const m0 = G.CONQUEST_MAPS.find(m=> m.id === 'm1'), list = fightsOf(m0).slice();
    const broken = JSON.parse(JSON.stringify(list[1])); broken.deck = Object.assign({'no-such-card-w2': 2}, broken.deck); G.NODE_MAP_HINT.set(broken, 'm1'); list[1] = broken;
    let threw = null; try{ G.simulateReferenceFight('m1', broken, 1); }catch(e){ threw = e; }
    ok(threw && /no-such-card-w2/.test(threw.message), 'an unknown card in a deck is reported by the setup');
    const seen = []; const res = await withTimeout(G.checkSkirmishCurve('m1', list, {games: 3, pause: fast, onFight: (i, r)=> seen.push(i)}), 30000, 'broken m1');
    ok(res[1].mark === '!' && /no-such-card-w2/.test(res[1].why) && res[1].v == null, `the broken fight shows "!" with the reason (${JSON.stringify(res[1])})`);
    ok(res[0].v != null && res[2].v != null && res[3].v != null && !res[2].mark && !res[3].mark, 'the fights after the broken one are still checked');
    ok(seen.join(',') === '0,1,2,3', 'every chip is painted, in order: ' + seen.join(',')); }

  // 3. the budgets: a fake clock that moves 1 s a call
  { const m = G.CONQUEST_MAPS.find(x=> x.id === 'mc'), list = fightsOf(m); let clock = 0; const now = ()=> (clock += 1000);
    G.skirmishCurveSimCache.clear();
    const res = await withTimeout(G.checkSkirmishCurve('mc', list, {games: 30, pause: fast, now, budgetMs: 20000, fightMs: 5000}), 30000, 'budget');
    ok(res.length === list.length, 'the budgeted check still answers for every fight');
    ok(res.some(r=> r.mark === '⏱') && res.filter(r=> r.mark === '⏱').every(r=> /Click again/.test(r.why)), 'fights past the map budget show ⏱ and say why');
    ok(res.some(r=> r.partial && r.games < 30 && /of 30 games/.test(r.why)), 'a fight past its own budget gives a partial result and says how many games');
    ok(G.skirmishCurveSimCache.size === res.filter(r=> r.v != null && !r.partial && !r.cached).length, 'only whole results are cached, never a partial one');
    let cancelledAt = -1; const res2 = await G.checkSkirmishCurve('mc', list, {games: 2, pause: fast, cancelled: ()=> cancelledAt >= 0, onFight: i=>{ if(i === 1) cancelledAt = i; }});
    ok(res2.length === 2, 'a cancelled check (editor closed / a newer check) stops: ' + res2.length); }

  // 4. the reference deck follows the road
  { const mains = G.CONQUEST_MAPS.filter(m=> !m.sub && !m.reserved && fightsOf(m).length);
    let lastDeck = -1, lastLv = 0, mono = true;
    mains.forEach(m=>{ const r = G.referenceDeckFor(m.id, fightsOf(m)[0]); if(r.deckMap < lastDeck || r.level < lastLv) mono = false; lastDeck = r.deckMap; lastLv = r.level;
      const size = Object.values(r.deck).reduce((a, b)=> a + b, 0); // a road deck is a full 20; 2026-12-24 (GUESTDECK2): so is Map 0's, the Map 0 collection (the 14-card starting deck + the tutorial's 6 faction cards; was the old 18-card Otter starter)
      ok(size === 20, `${m.id}: the reference deck has ${size} cards`); });
    ok(mono, 'the reference deck and card level never step back along the main maps');
    const r0 = G.referenceDeckFor('m1', fightsOf(G.CONQUEST_MAPS.find(m=> m.id === 'm1'))[0]), last = mains[mains.length - 1], rL = G.referenceDeckFor(last.id, fightsOf(last)[0]);
    ok(r0.stage === 'starter' && r0.level === 0, 'Map 0 plays the starter deck at its own level (2026-10-19, LV: the Forge opens on Map 11, so Lv 0)');
    ok(rL.stage === 'road' && rL.deckMap >= 10 && rL.level > r0.level, `the last map (${last.id}) plays a late road deck (Map ${rL.deckMap}) at a higher level (${rL.level})`);
    ok(JSON.stringify(rL.deck) !== JSON.stringify(r0.deck), 'the late deck is not the starter deck');
    // the same fights (Maps 8 and 12, 12 games each), played by both decks: the late one must win clearly more
    const probe = G.CONQUEST_MAPS.filter(m=> m.id === 'm4' || m.id === 'mh').flatMap(m=> fightsOf(m).map(n=> [m.id, n]));
    const score = (deck, level)=> probe.reduce((t, [mid, n])=> t + G.simulateReferenceFight(mid, n, 12, {deck, level, seed0: 4100}).win, 0) / probe.length;
    const s0 = score(r0.deck, r0.level), sL = score(rL.deck, rL.level);
    console.log(`  Maps 8 and 12: Map 0's deck at Lv ${r0.level} wins ${(s0 * 100).toFixed(0)}%, ${last.id}'s (Map ${rL.deckMap} deck) at Lv ${rL.level} ${(sL * 100).toFixed(0)}%`);
    ok(sL >= s0 + 0.15, 'the late reference deck is clearly stronger than Map 0\'s'); }

  // 5. the panel and the tool agree
  ok(/G\.simulateReferenceFight\(f\.map, node, games/.test(tool), 'tools/skirmish_pass.js measures with the game\'s simulateReferenceFight');
  ok(/G\.referenceDeckFor\(f\.map, f\.n\)/.test(tool) && !/function playerDeck\(/.test(tool) && !/difficulty-curve\.json/.test(tool), 'the tool takes its decks and levels from the game, not its own copy');
  { let rep = null; try{ rep = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'balance', 'skirmish-pass-decks.json'), 'utf8')); }catch(e){}
    ok(rep && rep.road, 'docs/balance/skirmish-pass-decks.json is there');
    if(rep && rep.road) Object.keys(G.WINRATE_REF_DECKS.road).forEach(k=>{ const a = rep.road[k] && Object.fromEntries(rep.road[k].cards.map(c=> [c.id, c.n]));
      ok(a && JSON.stringify(a) === JSON.stringify(G.WINRATE_REF_DECKS.road[k]), `Map ${k}: the report's deck is the game's deck`); }); }
  for(const [mid, key] of [['m1', '0-2'], ['mf', '1-3'], ['m10', '11-2']]){
    const n = B.byKey(mid, key); G.skirmishCurveSimCache.clear();
    const [p] = await G.checkSkirmishCurve(mid, [n], {games: 30, pause: fast}), t = G.simulateReferenceFight(mid, n, 30);
    ok(p.v === t.win, `${mid} ${key}: the panel's ${p.v} is the tool's ${t.win}`); }

  // 6. an editor draft is the same fight as its node
  for(const [mid, key] of [['mu', '7-2'], ['m10', '11-2']]){
    const n = B.byKey(mid, key), d = JSON.parse(JSON.stringify(n)); G.NODE_MAP_HINT.set(d, mid);
    ok(G.roadEnemyLevel(d) === G.roadEnemyLevel(n) && G.roadEnemyLevel(n) > 0, `${mid} ${key}: the draft's enemy fights at its road level`);
    ok(G.simulateReferenceFight(mid, d, 6).wins === G.simulateReferenceFight(mid, n, 6).wins, `${mid} ${key}: the draft plays like the node`); }

  // 7. the road curve (2026-10-19, R2; owner 20:39: "...it starts at 90%, and drops to 60%. Then at the boss fight, <50%."): every
  //    main map's fights in road order go 90% -> 60% before the boss (elites on the line at their place), the map's last fight is its boss
  //    (30-49%, Map 0's 45%), and the chips are green inside the fight's band, blue above, red below
  // 2026-12-03 (package ROAD50, owner 08:25: "...the win rate of the reference decks cannot tend towards 0. Maybe hang around 20-30% at Map 50
  //    onwards and half that for boss fights..."): Maps 0-20 keep the numbers below; a Map 21+ map's line is roadCurveLine at its map number
  //    (checked against the owner's anchors further down), the boss's band its target +/- 8 there, never under 5%. The endless dungeons
  //    (The Long Burrow is a main map, Map 35, since MAPORDER) are off the curve, so they are left out here.
  { const mains = G.CONQUEST_MAPS.filter(m=> !m.sub && !m.reserved && !m.endless && fightsOf(m).length); let lineOk = true, bossOk = true, monoOk = true; const bad = [];
    mains.forEach(m=>{ const list = fightsOf(m).filter(n=> !/raidboss/.test(n.kind || '')), ender = list.find(n=> n.ender) || list[list.length - 1];
      const L = G.roadCurveLine(G.nodeMapNumber(ender)), late = L.x > 0, first = late ? L.first : .90, last = late ? L.last : .60; // ROAD50: Map 21+ on its map's line
      const bands = list.map(n=> [n, G.skirmishTargetBand(m.id, n)]);
      bands.forEach(([n, b])=>{ if(!b.curve){ lineOk = false; bad.push(m.id + ' ' + n.key + ' off'); } });
      const eb = G.skirmishTargetBand(m.id, ender);
      if(!(eb.role === 'boss' && (late ? Math.abs(eb.t - L.boss) < 1e-9 && Math.abs(eb.lo - Math.max(.05, eb.t - .08)) < 1e-9 && Math.abs(eb.hi - (eb.t + .08)) < 1e-9 // ROAD50
        : eb.lo === .30 && eb.hi === .49 && eb.t < .5 && eb.t >= .4))){ bossOk = false; bad.push(m.id + ' boss ' + eb.t); }
      const line = bands.filter(([n, b])=> b.role === 'skirmish' || b.role === 'elite');
      if(line.length){ const [n0, b0] = line[0], [nL, bL] = line[line.length - 1];
        if((Math.abs(b0.t - first) > 1e-9 && !(Number(n0.curveTarget) > 0)) || (Math.abs(bL.t - last) > 1e-9 && !(Number(nL.curveTarget) > 0))){ lineOk = false; bad.push(m.id + ' ends ' + b0.t + '/' + bL.t); }
        line.forEach(([n, b], i)=>{ if(i && b.t > line[i - 1][1].t + 1e-9 && !(Number(n.curveTarget) > 0)) monoOk = false; // BAL35-1 a's own targets aside
          // 2026-11-16 (TESTFIX5): BAL35-1 a (11-10): a fight's own curveTarget replaces its place on the line (Thistlewood 1-3 / 1-4 at 85 / 80)
          const ovT = Number(n.curveTarget), want = ovT > 0 && ovT < 1 ? ovT : Math.round((first - Math.round((first - last) * 1000) / 1000 * i / Math.max(1, line.length - 1)) * 1000) / 1000;
          if(Math.abs(b.t - want) > 1e-9){ lineOk = false; bad.push(m.id + ' ' + n.key + ' ' + b.t + ' want ' + want); } // a straight line, elites on it
          if(Math.abs(b.hi - Math.min(1, b.t + .08)) > 1e-9 || Math.abs(b.lo - Math.max(.05, b.t - .08)) > 1e-9) lineOk = false; }); } });
    ok(lineOk, 'every main-map fight is on the road curve: Maps 0-20 90% for the first, 60% for the last before the boss (elites too), Map 21+ its map\'s line, green ±8: ' + bad.slice(0, 4).join('; '));
    ok(monoOk, 'the curve only falls along a map');
    ok(bossOk, 'every main map\'s last fight is its boss fight: Maps 0-20 target 40-45%, green 30-49%; Map 21+ its map\'s boss target +/- 8');
    // ROAD50: the line at Maps 20, 35 and 50 against the owner's anchors (Map 20 = today's; Map 50: 30 / 20 / 18 / 12; logit-linear between), flat past 50
    { const lg = v=> Math.log(v / (1 - v)), mid = (a, b)=> Math.round(1000 / (1 + Math.exp(-(lg(a) + lg(b)) / 2))) / 1000, same = (L, w)=> ['first', 'last', 'miniboss', 'boss'].every((k, i)=> Math.abs(L[k] - w[i]) < 1e-9);
      // 2026-12-18 (REF4160, SERIES1-1): Maps 41-60 read their series line (checked below), so ROAD50's flat end is read past every series
      const PAST = Math.max(50, ...(G.ROAD_CURVE_SERIES || []).map(s=> s.to + 1)), L20 = G.roadCurveLine(20), L35 = G.roadCurveLine(35), L50 = G.roadCurveLine(PAST), L80 = G.roadCurveLine(PAST + 20);
      ok(same(L20, [.90, .60, .50, .40]) && L20.bossLo === .30 && L20.bossHi === .49, 'ROAD50: Map 20 keeps 90 / 60, the mini-boss 50, the boss 40 (30-49)');
      ok(same(L35, [mid(.90, .30), mid(.60, .20), mid(.50, .18), mid(.40, .12)]) && L35.first < .70 && L35.boss > .20, `ROAD50: Map 35 sits halfway on the logit scale (${L35.first} / ${L35.last} / ${L35.miniboss} / ${L35.boss})`);
      ok(same(L50, [.30, .20, .18, .12]) && same(L80, [.30, .20, .18, .12]), `ROAD50: Map ${PAST} (past every series) is 30 / 20, the mini-boss 18, the boss 12, and flat after it`);
      // REF4160: a series falls linearly by map from its first map's anchors to its last map's, green +/- 8 (Maps 41-60: 80 -> 75, 55 -> 50, 45 -> 40, 35 -> 30, REF4160-1)
      (G.ROAD_CURVE_SERIES || []).forEach(S=>{ const a = G.roadCurveLine(S.from), z = G.roadCurveLine(S.to), mid = G.roadCurveLine(S.from + 10), k4 = ['first', 'last', 'miniboss', 'boss'];
        ok(same(a, k4.map(k=> S[k][0])) && same(z, k4.map(k=> S[k][1])) && k4.every(k=> Math.abs(mid[k] - Math.round((S[k][0] + (S[k][1] - S[k][0]) * 10 / (S.to - S.from)) * 1000) / 1000) < 1e-9) && a.x > 0
          && Math.abs(a.bossHi - (a.boss + .08)) < 1e-9 && G.roadCurveLine(S.from - 1).series == null, `REF4160: Maps ${S.from}-${S.to} read their series line (${a.first} -> ${z.first} first, ${a.boss} -> ${z.boss} boss)`); });
      // the 5% floor: Map 50's boss band is 5-20 (12 - 8 would be 4), on a real fight read as Map 50 (Goldfeather Keep's boss, a draft with shieldMap 50)
      const m24 = G.CONQUEST_MAPS.find(m=> m.id === 'm24'), fl = G.roadCurveFights(m24), e = fl.find(n=> n.ender) || fl[fl.length - 1], d = Object.assign(JSON.parse(JSON.stringify(e)), {shieldMap: PAST}); /* REF4160: past every series */ G.NODE_MAP_HINT.set(d, 'm24');
      const db = G.skirmishTargetBand('m24', d); ok(L50.bossLo === .05 && db.role === 'boss' && db.t === .12 && db.lo === .05 && Math.abs(db.hi - .20) < 1e-9, `ROAD50: the band never goes under 5% (Map ${PAST}'s boss: ${db.lo}-${db.hi})`); }
    ok(G.skirmishTargetBand('m1', B.byKey('m1', '0-4')).t === .45, 'Map 0\'s Frost Vanguard keeps a gentler 45%');
    // 2026-12-03 (ROAD50): The Sundered Peak is Map 32 since MAPORDER, so its mini-boss reads Map 32's line (was 50%: Maps 0-20's mini-boss)
    { const mb = G.skirmishTargetBand('m11', B.byKey('m11', '20-9')), w = G.roadCurveLine(G.mapNumberOf('m11')).miniboss;
      ok(mb.t === w && w < .5 && mb.role === 'miniboss', `a boss before the map's last fight (20-9) is a mini-boss on its map's line (${mb.t})`); }
    ok(!G.skirmishTargetBand('mtut', B.byKey('mtut', 'T-3')).curve, 'the Tutorial\'s come-back-later fights keep their older targets');
    // 2026-10-19 (BF2): a side map's targets sit ROAD_CURVE_SIDE_DR (0.19 logits) a map ahead under its parent's: a first skirmish's 90% is 88.2%
    const SIDE90 = 1 / (1 + Math.exp(-(Math.log(.9 / .1) - G.ROAD_CURVE_SIDE_DR)));
    // 2026-10-19 (package LV): the Old Bramble and the Eye of the Volcano are on the curve (the Eye's boss fight is its Heart of the Mountain)
    // 2026-12-03 (ROAD50): the Eye of the Volcano is a main map (Map 31) since MAPORDER: its last fight is its boss and 20-A-1 opens Map 31's line (was SIDE90)
    { const meL = G.roadCurveFights(G.CONQUEST_MAPS.find(m=> m.id === 'me')), meE = meL.find(n=> n.ender) || meL[meL.length - 1];
      ok(G.skirmishTargetBand('mo', B.byKey('mo', '0-B-4')).role === 'boss' && G.skirmishTargetBand('me', meE).role === 'boss' && G.skirmishTargetBand('me', B.byKey('me', '20-A-1')).t === G.roadCurveLine(G.mapNumberOf('me')).first, 'the Old Bramble and the Eye of the Volcano are on the curve'); }
    // 2026-10-21 (package TT): package RP opens Clovermead after Map 5 and counts its fights as Map 5 (shieldMap 5: enemy level, Shield and
    // your reference deck, as Lilypad Reach), so it is no longer a map ahead of your deck and keeps the main curve's 90%; the Pale Desert
    // (counts as Map 19 on the Map 18 deck) still shows the step
    { const q1 = G.skirmishTargetBand('mq', B.byKey('mq', '1-A-1')), pd1 = G.skirmishTargetBand('mpd', B.byKey('mpd', '18-A-1'));
      // 2026-11-16 (TESTFIX5): Clovermead opens after Map 12 now (shieldMap 12) and the Pale Desert counts as Map 19 on the Map 19 deck (PREF-3), so neither is a map ahead;
      // the Eye of the Volcano (20-A, counts as Map 21 on the Map 20 deck) still shows the step
      const mqMap = G.CONQUEST_MAPS.find(m=> m.id === 'mq'), e1 = G.skirmishTargetBand('me', B.byKey('me', '20-A-1'));
      // 2026-12-04 (TESTFIX26): MAPORDER1-B (11-30) made Clovermead main Map 2 (no shieldMap): its fights count as its own map number
      ok(q1.t === .9 && !q1.ahead && G.fightMapNumber(B.byKey('mq', '1-A-1')) === (mqMap.shieldMap || G.mapNumberOf('mq')) &&G.skirmishTargetBand('mq', B.byKey('mq', '1-A-5')).role === 'boss', `Clovermead counts as Map ${mqMap.shieldMap || G.mapNumberOf('mq')} with that map's deck: the main curve (${q1.t})`);
      // 2026-12-03 (ROAD50): the Eye (Map 31, a main map) is no longer a map ahead: it sits on Map 31's line; the side step itself is tests/side-maps-2026-10-19.js's
      // 2026-12-18 (TESTDEBT4): MAPS3 (12-13) numbered the Eye Map 55: it reads its own map's line (was Map 31's)
      ok(pd1.t === .9 && !pd1.ahead && !e1.ahead && e1.t === G.roadCurveLine(G.mapNumberOf('me')).first && e1.t < SIDE90, `the Pale Desert keeps the main curve's 90% (${pd1.t}); the Eye of the Volcano reads its map's line (Map ${G.mapNumberOf('me')}: ${e1.t})`); }
    const n1 = B.byKey('mc', '3-1'), nB = B.byKey('mc', '3-7'), cls = (mid, n, v)=>{ G.skirmishCurveCache[mid + ':' + n.key] = v; const h = G.skirmishCurveChipHTML(mid, n, ''); return (/se-curve-chip (\w*)/.exec(h) || [])[1]; };
    ok(cls('mc', n1, .90) === 'ok' && cls('mc', n1, .83) === 'ok' && cls('mc', n1, .80) === 'hard' && cls('mc', n1, .99) === 'easy', 'the first fight: 82-98% green, under red, over blue');
    ok(cls('mc', nB, .45) === 'ok' && cls('mc', nB, .30) === 'ok' && cls('mc', nB, .55) === 'easy' && cls('mc', nB, .25) === 'hard', 'the boss: 30-49% green, 50%+ blue, under 30% red');
    ok(/target ~40% \(green 30–49%, the boss fight\)/.test(G.skirmishCurveChipHTML('mc', nB, '')), 'the chip\'s title gives the target and the green band');
    // 2026-12-03 (ROAD50): the legend is this map's line (roadCurveLine); Maps 0-20 still read 90% -> 60%, the boss 30-49% (Map 20's line, checked above)
    ok(/road curve: \$\{pc\(L\.first\)\}% for the first fight down to \$\{pc\(L\.last\)\}% before the boss, the boss \$\{pc\(L\.bossLo\)\}–\$\{pc\(L\.bossHi\)\}%/.test(app) && /const L = roadCurveLine\(/.test(app), 'the legend explains the curve, from the map\'s line'); }

  // the panel's wiring in the skirmish editor
  ok(/cb\.onclick = \(\)=>\{ read\(\); runSkirmishCurveCheck\(mapId, draft\); \}/.test(app), '"Check the whole map" runs runSkirmishCurveCheck');
  ok(/data-curve-key=/.test(app) && /se-curve-chip\.err/.test(fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8')), 'chips are found by key and "!" has its style');
  { const ed = app.slice(app.indexOf('function openSkirmishEditor('), app.indexOf('function openSkirmishEditor(') + 60000); ok(!/expectedPlayerDeck\(/.test(ed.slice(0, ed.indexOf('\nfunction ', 10))), 'the skirmish editor no longer plays expectedPlayerDeck'); }

  const secs = (Date.now() - T0) / 1000;
  ok(secs * 1000 < TOTAL_MS, `the test ran ${secs.toFixed(0)} s (budget ${TOTAL_MS / 1000} s)`);
  console.log(fail ? `FAIL ${fail} of ${checks}` : `ok: ${checks} checks (${secs.toFixed(0)} s)`);
  process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('  ✗ threw:', e && e.stack); process.exit(1); });
