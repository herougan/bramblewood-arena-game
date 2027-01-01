#!/usr/bin/env node
// 2026-12-24 (packages CHEST4 + LOOT1, owner 12-24 15:49 / 15:53 / 16:03): the slot show of every dungeon chest, the loot magnet, kill drops.
//   1. pure rules (FX.V's CHEST4 block and the game's LOOT1 block run in Node): the climb's length by rarity (below Epic 0.5-1 s, Epic-Unique ~2 s,
//      Legendary+ ~4 s), slowing near the end, the three teases; the plan: Epic+ mixed in the first cells, the rest sorted, the reveal lowest first,
//      the pitch rule (a function of rarity and streak: ten Uniques end higher than nine Commons and one Unique); kill drops: 30%, 1-2 Leaves, 1 in 200
//      an Iron Shard, 6 a fight, only the enemy's units that fall for good, only map fights; paid once; files, decision, texts, Lab, CHANGELOG
//   2. the built page: the open chest round its NxM grid, no slot count, only the slots won (empty cells bare), the show stepped frame by frame
//      (pop in, climb colours, tags, sort, reveal order, the big win), sounds at the plan's pitches, skip / keys, reduced motion, Low, None, the fit
//      at 390 x 844, 1366 x 768, 844 x 390; a real map fight (Auto) drops loot on the board, the magnet gathers it, the wallet and the results show it;
//      a notice claim's rush is the magnet
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const V = rd('bramblewood-fx-v.js'), app = rd('arena_app.js'), tpl = rd('arena_template.html'), TXT = rd('bramblewood-texts.js');

// ---- 1. pure rules
const c4src = V.slice(V.indexOf('const C4_EPIC = 5'), V.indexOf("// the closed chest's pixel and a slot's size"));
const M = {}; const C = new Function('M', c4src + '\nreturn {c4Plan, C4_LADDER, c4Wear, c4Rank, c4Rng, C4_STOP};')(M);
const rng = C.c4Rng(12345);
// the climb
const byRank = {}; for(let r = 0; r <= 13; r++){ byRank[r] = []; for(let k = 0; k < 300; k++) byRank[r].push(M.chestClimb(r, rng)); }
let climbOk = true, lenOk = true, slowOk = true, burstOk = true, holdOk = true; const teases = {low: new Set(), high: new Set()};
for(let r = 0; r <= 13; r++) byRank[r].forEach(c=>{
  const p = c.pings; if(p.length !== r || (r && p[r - 1] !== c.len) || p.some((t, j)=> j && t <= p[j - 1])) climbOk = false;
  const lo = r < 5 ? [500, 1300] : r < 8 ? [1800, 2200] : [3790, 4310]; if(c.len < lo[0] || c.len > lo[1]) lenOk = false;
  (r >= 5 ? teases.high : teases.low).add(c.tease);
  const iv = p.map((t, j)=> t - (j ? p[j - 1] : 0));
  if(c.tease === 'none' && iv.some((x, j)=> j && x + 1 < iv[j - 1])) slowOk = false; // eased: each wait at least the one before
  if(c.tease === 'burst'){ const m = Math.min(4, r - 1); if(iv.slice(-(m - 1)).some(x=> Math.abs(x - 50) > 1) || iv[r - m] < 50 + c.hold - 1 || c.hold < .3*c.len) burstOk = false; }
  if(c.tease === 'last' && !(iv[r - 1] >= c.hold)) holdOk = false; if(c.tease === 'second' && !(iv[1] >= c.hold)) holdOk = false; });
ok(climbOk, 'a climb: one ping a rank, rising, the last at its length');
ok(lenOk, `its length by rarity: below Epic 0.5-1 s (+0.3 s with a tease), Epic-Unique about 2 s, Legendary+ about 4 s (${[0, 4, 5, 7, 8, 13].map(r=> r + ':' + Math.min(...byRank[r].map(c=> c.len)) + '-' + Math.max(...byRank[r].map(c=> c.len))).join(' ')})`);
ok(slowOk, 'it slows as it nears its own rarity (each wait at least the last)');
ok(['second', 'last', 'burst', 'none'].every(t=> teases.high.has(t)) && !teases.low.has('burst') && teases.low.has('last') && teases.low.has('second'), `teases: a pause before the 2nd or the last ping, or a long hold then a rush (Epic+); low slots only the pauses (${[...teases.high]} / ${[...teases.low]})`);
ok(burstOk && holdOk, 'the rush: a hold of a third of the climb, then the last 2-4 ranks 50 ms apart; a pause sits before the 2nd / last ping');
{ const red = [0, 3, 8, 13].map(r=> M.chestClimb(r, rng, true)); ok(red.every(c=> c.tease === 'none' && c.len <= 540), 'reduced motion: short, no teases'); }
// the plan: start cells, reveal order, pitch
const ranks = [9, 8, 6, 5, 3, 2, 1, 1, 0, 0];
let mixed = 0, startOk = true, revOk = true, greatOk = true;
for(let s = 0; s < 200; s++){ const P = C.c4Plan(ranks, {red: false, lo: false, burst: 1800, rnd: C.c4Rng(s)});
  if(P.start.slice(0, 4).sort().join() !== '0,1,2,3' || P.start.slice(4).some((c, i)=> c !== i + 4)) startOk = false; if(P.start.slice(0, 4).join() !== '0,1,2,3') mixed++;
  if(P.rev.some((t, i)=> i && t >= P.rev[i - 1]) || Math.min(...P.rev) <= Math.max(...P.land) || (P.moved && Math.min(...P.rev) < P.sortAt + P.sortMs)) revOk = false;
  if(!P.great || P.rev[0] - P.hit !== C.C4_STOP || P.hit - P.rev[1] < 380) greatOk = false;
  if(P.app.some((a, i)=> P.app.some((b, j)=> P.start[j] === P.start[i] + 1 && b <= a))) startOk = false; }
ok(startOk && mixed > 150, `the Epic+ slots start mixed in the first cells (${mixed}/200 not in order), the rest sorted after them; they pop in cell by cell`);
ok(revOk, 'the items show lowest rarity first, highest last, after every slot has landed and the sort has played');
ok(greatOk, 'a Legendary+ top: a held breath (380 ms), the hit-stop (220 ms), then it shows');
{ const P = C.c4Plan([4, 3, 2, 1], {red: false, burst: 1800, rnd: C.c4Rng(1)}), Q = C.c4Plan([7, 7], {red: true, burst: 0, rnd: C.c4Rng(1)});
  ok(!P.great && !P.moved && !Q.great && !Q.moved && Q.start.join() === '0,1', 'no big win below Legendary or under reduced motion; nothing to sort below Epic or under reduced motion'); }
{ const gaps = C.c4Plan(new Array(16).fill(0), {burst: 1000, rnd: C.c4Rng(2)}).app.slice().sort((a, b)=> a - b), g = gaps.slice(1).map((t, i)=> t - gaps[i]);
  ok(g.every(x=> x >= 40 && x <= 140) && g[g.length - 1] >= g[0] && gaps[15] - gaps[0] <= 1001, `the slots pop in quickly, a touch slower towards the last (${g[0]}..${g[g.length - 1]} ms, ${gaps[15] - gaps[0]} ms for 16)`); }
// the pitch rule
ok(M.chestPitch(0, 0) === 1 && Math.abs(M.chestPitch(12, 0) - 2) < 1e-9 && [...Array(13).keys()].every(r=> M.chestPitch(r + 1, 0) > M.chestPitch(r, 0)), 'pitch: a semitone a rank (Common 1, an octave at rank 12)');
ok(Math.abs(M.chestPitch(7, 1)/M.chestPitch(7, 0) - Math.pow(2, .25/12)) < 1e-9 && M.chestPitch(7, 40) === M.chestPitch(7, 12), 'the streak: a quarter semitone for each Rare+ before it in a row, at most +3');
{ const ten = C.c4Plan(new Array(10).fill(7), {burst: 1800, rnd: C.c4Rng(3)}), nine = C.c4Plan([7, 0, 0, 0, 0, 0, 0, 0, 0, 0], {burst: 1800, rnd: C.c4Rng(3)});
  const lastTen = ten.pitch[ten.rev.indexOf(Math.max(...ten.rev))], uniq = nine.pitch[0];
  ok(lastTen > uniq && ten.streak.slice().sort((a, b)=> a - b).join() === '0,1,2,3,4,5,6,7,8,9' && nine.streak[0] === 0, `ten Uniques in a row end higher (${lastTen.toFixed(4)}) than nine Commons and one Unique (${uniq.toFixed(4)})`); }
ok(C.c4Wear('#111111') !== '#111111' && C.c4Wear('#facc15') === '#facc15' && C.c4Rank({tier: 3}) === 8 && C.c4Rank({rank: 11, tier: 0}) === 11, 'a near-black rarity glows (Daemonic), others wear their colour; an item without a rank takes its tier\'s');
// the game's side: ranks, the one face, Materia, the ladder
{ const rk = new Function(app.slice(app.indexOf('const ROAD_RARITY_STEPS'), app.indexOf('\n', app.indexOf('function roadRarityStep('))) + '\nreturn roadRarityStep;')();
  ok(['starter', 'common', 'uncommon', 'quest', 'rare', 'epic', 'questunique', 'legendary', 'devlegendary', 'daemonic'].map(rk).join() === '0,0,1,1,2,5,7,8,8,13' && /rank: roadRarityStep\(rarity\)/.test(app), 'a chest item\'s rank is its step on the road\'s ladder (roadRarityStep): a special rarity counts as the one it stands for'); }
{ const items = app.slice(app.indexOf('function chest1Items(r){'), app.indexOf('function chest1Play(items)'));
  ok((items.match(/chest4Face\('/g) || []).length === 4 && !/<img /.test(items) && /r\.materia/.test(items) && /materia: m\.conquestMateriaEarned/.test(app), 'every chest face comes from chest4Face (currency, card, Materia with its count, egg); a fight\'s Materia shows in its chest');
  ok(/labels: \{aria: TX\('ui\.ar3-chest'\)[^}]*kinds, ladder\}/.test(app), 'chest1Play passes the ladder\'s translated names'); }
// kill drops (the LOOT1 block)
const lsrc = app.slice(app.indexOf('// LOOT1:BEGIN'), app.indexOf('// LOOT1:END'));
const paid = [], shards = []; let rushArgs = null;
const Lb = new Function('chest1NodeOf', 'fxLevel', 'CURRENCY_META', 'chest4Face', 'fx9CamHost', 'reducedMotion', 'SoundKit', 'grantCurrency', 'unlockCardForPlayer', 'rewardRush',
  lsrc + '\nreturn {LOOT1, loot1Roll, loot1Eligible, loot1Gather};')(m=> m.conquestNode, ()=> 'high', {gold: {glyph: 'L', label: 'Maple Leaves'}}, ()=> '', ()=> true, ()=> false, {}, (k, v)=> paid.push([k, v]), id=> shards.push(id), (r, rw, o)=>{ rushArgs = [rw, o]; return Promise.resolve(); });
const fight = o=> Object.assign({mode: 'conquest', conquestNode: {kind: 'skirmish', mapId: 'm2', nodeId: '1-1'}}, o || {});
const deaths = (k, o)=> Array.from({length: k}, (_, i)=> Object.assign({type: 'death', side: 'B', uid: 'u' + i}, o || {}));
{ let drops = 0, kills = 0, gold = 0, sh = 0, max = 0; const r = C.c4Rng(99);
  for(let f = 0; f < 4000; f++){ const m = fight(); Lb.loot1Roll(m, deaths(5), r); kills += 5; if(m.loot1){ drops += m.loot1.drops.length; gold += m.loot1.gold; sh += m.loot1.shards; max = Math.max(max, m.loot1.drops.length); } }
  ok(Math.abs(drops/kills - .3) < .015, `30% of kills drop loot (${(100*drops/kills).toFixed(1)}%)`);
  ok(gold/drops > 1.4 && gold/drops < 1.6, `a drop is 1 or 2 Maple Leaves (mean ${(gold/drops).toFixed(2)})`);
  ok(sh > 0 && sh/drops < .012, `1 drop in 200 also an Iron Shard (${sh} in ${drops})`); }
{ const m = fight(); Lb.loot1Roll(m, deaths(40), ()=> 0); ok(m.loot1.drops.length === 6, 'at most 6 drops a fight');
  const m2 = fight(); Lb.loot1Roll(m2, [{type: 'death', side: 'A', uid: 'a'}, {type: 'death', side: 'B', uid: 'b', revives: true}, {type: 'hit', side: 'B', uid: 'c'}, {type: 'death', side: 'B'}], ()=> 0); ok(!m2.loot1 || !m2.loot1.drops.length, 'only the enemy\'s units that fall for good drop (not yours, not one that revives)');
  const no = [fight({adminTest: true}), fight({towerReplay: true}), fight({coop: true}), fight({raidFull: true}), fight({rewardDuplicate: true}), fight({conquestNode: {kind: 'tutorial'}}), fight({mode: 'rogue'}), fight({mode: 'pvp'}), fight({mode: 'raid'}), fight({conquestNode: null})];
  no.forEach(x=> Lb.loot1Roll(x, deaths(10), ()=> 0)); ok(no.every(x=> !x.loot1), 'no drops in the tutorial, an Admin test, a cleared Spire floor, co-op, raids, PvP or the Expedition'); }
(async()=>{
  { const m = fight(); Lb.loot1Roll(m, deaths(3), ()=> 0); m.loot1.drops[1].shard = true; m.loot1.shards = 1; paid.length = 0; shards.length = 0;
    const r1 = await Lb.loot1Gather(m), r2 = await Lb.loot1Gather(m); Lb.loot1Roll(m, deaths(3), ()=> 0);
    ok(r1 === true && r2 === false && paid.length === 1 && paid[0][0] === 'gold' && paid[0][1] === m.loot1.gold && shards.join() === 'iron-shard' && m.conquestMateriaEarned['iron-shard'] === 1 && m.loot1.drops.length === 3,
      `the fight's end pays the drops once (Leaves, the shard as Materia won), nothing rolls after (${JSON.stringify([paid, shards])})`); }
  { const m = fight(); Lb.loot1Roll(m, deaths(3), ()=> 0); m.rewardDuplicate = true; paid.length = 0; const r = await Lb.loot1Gather(m); ok(r === false && !paid.length && !m.loot1.paid, 'a stale copy of a fight (rewardDuplicate) never pays its drops again'); }
  ok(/await loot1Gather\(m\); \}catch\(e\)\{ console\.warn\('loot1', e\); \} if\(matchState !== m\) return; \}/.test(app), 'a Quit while the magnet runs ends the round there (no chest or results over the map)');
  ok(/fightSafe\(\(\)=> loot1Roll\(m, events\), 'loot1Roll'\)/.test(app) && (app.match(/fightSafe\(\(\)=> loot1Spawn\(m, /g) || []).length === 4 && /loot1Spawn\(m, ev\.uid, boardCardEl\(ev\.uid\), true\)/.test(app) && /if\(m\.over && m\.loot1 && !m\.loot1\.paid\)\{ try\{ await loot1Gather\(m\); \}/.test(app) && !/fightGrant\([^)]*loot1/.test(app), 'the hooks: a round\'s deaths roll, a dying card marks its drop\'s spot before its death plays and shows it as it leaves (the felling blow\'s late deaths too), the fight\'s end gathers; never the server-paid fight reward');
  ok(/"results\.loot1-tip": "Dropped by enemies you defeated"/.test(TXT) && ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].every(c=>{ const p = JSON.parse(rd('lang/' + c + '.json')); return p['Dropped by enemies you defeated'] && p['Unique'] && !['Propre', 'Eigen', 'Propia', 'Própria', 'Esclusiva'].includes(p['Unique']); }), 'the results\' drop text in 12 packs; "Unique" reads as the rarity');
  { const D = JSON.parse(rd('docs/decisions.json')), list = Array.isArray(D) ? D : (D.decisions || D.items || []), d = list.find(x=> x.id === 'LOOT1-1');
    ok(d && /DONE/i.test(d.status || '') && /30%/.test(JSON.stringify(d)), 'decision LOOT1-1 is recorded as DONE with its numbers'); }
  ok(/(^|\n)## 2026-12-24 Package CHEST4/.test(rd('docs/CHANGELOG.md')) && /tests\/chest4-2026-12-24\.js/.test(rd('tests/run-all.sh')) && /package CHEST4/.test(rd('docs/effects-catalogue.md')), 'CHANGELOG, run-all.sh, catalogue');
  { const man = rd('tools/effects-lab/manifest/chest4.js'), inv = JSON.parse(rd('docs/effects-inventory-2026-10-15.json')); let parses = true; try{ new Function(man); }catch(e){ parses = false; }
    ok(parses && /id:'chest-show'/.test(man) && /id:'loot-magnet'/.test(man) && inv.some(e=> e.id === 'chest-show' && e.lab === 'chest4.js') && inv.some(e=> e.id === 'loot-magnet' && e.lab === 'chest4.js'), 'the Lab: chest-show and loot-magnet entries, their inventory rows'); }
  { const sec = V.slice(V.indexOf('// 10. CHEST1'), V.indexOf('// 10b. DOPA1')); ok(!/filter\s*:|mix-blend-mode|requestAnimationFrame|setInterval/.test(sec), 'section 10: no filter, no blend mode, no frame loop or interval (one timeline)'); }

  // ---- 2. the built page
  function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg'};
  const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); localStorage.setItem('bw_sfxVolume','0');"
    + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield','pl-need','pl-do','pl-after']));";
  // a boss floor's haul as the game builds it: Leaves, Dust, Gold Leaves, Ore, Materia and Rare / Epic / Heroic / Legendary cards
  const LOOT = `window.__loot = (big)=>{ const defs = Object.values(getCardDefs()).filter(d=> d.art && !d.test && d.cardType !== 'materia'), card = r=> (defs.find(d=> d.rarity === r) || {}).id;
    const it = chest1Items(big ? {gold: 240, dust: 90, gems: 6, metal: 2, cards: [card('rare'), card('epic'), card('heroic'), card('legendary')], materia: {'iron-shard': 2, 'river-pearl': 1}} : {gold: 46, dust: 69, gems: 2}); it.slots = true; return it; };
    window.__lab = {skip: 'Tap to skip', collect: 'Collect', kinds: {wood: TX('ui.chest3-wood'), iron: TX('ui.chest3-iron'), gilded: TX('ui.chest3-gilded'), bramble: TX('ui.chest3-bramble')}, ladder: ROAD_RARITY_STEPS.map(k=> ({name: _t(rarityDef(k).label), color: rarityDef(k).color}))};`;
  const GONE = `(()=> ({open: !!document.querySelector('.fxv-chest'), inert: [...document.body.children].filter(e=> e.inert).length, state: FX.V.chestState().open, timers: FX.V.chestState().timers}))()`;
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(vp, reduce)=>{ const pg = await b.newPage({viewport: vp || {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof chest1Play === 'function' && window.FX && FX.V && FX.V.chestSlots && typeof loot1Gather === 'function', null, {timeout: 120000});
    await pg.evaluate(LOOT); await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ switchTab('play'); }catch(e){} }); await pg.waitForTimeout(600); return pg; };
  try{
    const pg = await open();
    // a. the gilded show, its timeline paused and stepped
    const g = await pg.evaluate(()=>{ FX.V.chestSlots(__loot(true), {kind: 'gilded', level: 'high', dwell: 0, seed: 7, labels: __lab}); const st = FX.V.chestState(), p = st.plan, r = document.querySelector('.fxv-chest');
      st.anims.forEach(a=> a.pause()); const go = t=> st.anims.forEach(a=>{ try{ a.currentTime = t; }catch(e){} });
      const toks = [...r.querySelectorAll('.c4-slot')], cells = [...r.querySelectorAll('.c3-cell')], frame = r.querySelector('.c4-box'), cs = e=> getComputedStyle(e), op = e=> +cs(e).opacity;
      const lad = __lab.ladder.map(x=> x.color), colOf = e=> cs(e).color, rgb = h=>{ const v = parseInt(h.slice(1), 16); return `rgb(${v >> 16}, ${(v >> 8) & 255}, ${v & 255})`; };
      const out = {p: {ranks: p.ranks, kind: p.kind, rows: p.rows, cols: p.cols, moved: p.moved, great: p.great, start: p.start}, n: toks.length, cells: cells.length,
        empty: cells.filter(c=> c.classList.contains('is-empty')).every(c=> !c.children.length && cs(c).backgroundImage === 'none' && cs(c).boxShadow === 'none' && cs(c).backgroundColor === 'rgba(0, 0, 0, 0)'),
        text: r.textContent.replace(/\s+/g, ' '), lid: (r.querySelector('.c4-lid .c3-name') || {}).textContent, label: r.getAttribute('aria-label')};
      go(p.burst - 40); out.before = {frame: op(frame), toks: Math.max(...toks.map(op))};
      go(p.burst + 250); out.opened = {frame: op(frame), toks: Math.max(...toks.map(op))}; go(p.burst + 345); out.opened.scale = cs(frame).scale;
      const first = toks.findIndex((t, i)=> p.start[i] === 0), second = toks.findIndex((t, i)=> p.start[i] === 1);
      go(p.ins[first] + 70); out.pop1 = {first: op(toks[first]), second: op(toks[second])};
      go(Math.max(...p.ins) + 250); out.allIn = toks.every(t=> op(t) === 1) && toks.every(t=> colOf(t) === rgb(lad[0]));
      const top = 0, c0 = p.climbs[top]; go(p.s[top] + c0.pings[4] + 5); out.atEpic = {col: colOf(toks[top]), tag: op(toks[top].querySelector('.c4-tags > b'))};
      go(Math.max(...p.lands) + 10); out.landed = toks.map((t, i)=> colOf(t) === rgb(p.ranks[i] === 13 ? '#e0163c' : lad[p.ranks[i]]) || p.ranks[i] >= 10);
      out.mid = p.moved ? (go(p.sortAt + p.sortMs + 5), toks.map(t=> cs(t).translate).filter(v=> !/^(none|0px|0px 0px)$/.test(v)).join('|') || true) : true;
      const order = p.flips.map((t, i)=> [t, i]).sort((a, b)=> a[0] - b[0]).map(x=> x[1]);
      out.revAsc = order.every((i, k)=> !k || p.ranks[i] >= p.ranks[order[k - 1]]);
      go(p.flips[order[3]] + 100); out.partway = toks.map(t=> op(t.querySelector('.c2-front')) > .9 ? 1 : 0).join('');
      if(p.great){ go(p.hit + 30); const im = r.querySelector('.c4-impact'); out.impact = {imp: op(im), sil: r.querySelector('.c4-sil').getBoundingClientRect().width > 20, front0: op(toks[0].querySelector('.c2-front'))};
        go(p.flips[0] + 120); out.boom = {wave: op(r.querySelector('.c4-wave')), front0: op(toks[0].querySelector('.c2-front')), rays: op(r.querySelector('.c4-rays'))}; }
      go(p.total); out.end = {fronts: toks.every(t=> op(t.querySelector('.c2-front')) === 1), tags: toks.map(t=> [...t.querySelectorAll('.c4-tags > b')].filter(b=> op(b) > .5).map(b=> b.textContent).join('')), go: op(r.querySelector('.fxv-chest-go'))};
      out.nodes = r.querySelectorAll('*').length; out.anims = st.anims.length; FX.V.chestStop(); return out; });
    ok(g.p.kind === 'gilded' && g.p.rows === 3 && g.p.cols === 4 && g.cells === 12 && g.n === 10 && g.empty, `a 3x4 inside, 10 slots won, the 2 empty cells bare (${JSON.stringify([g.cells, g.n, g.empty])})`);
    ok(!/\b\d+\s*\/\s*\d+\b/.test(g.text) && !/slots?/i.test(g.text) && g.lid === g.label && g.lid.length > 4, `no slot count anywhere; the chest's name on its lid (${g.lid})`);
    ok(g.before.frame === 0 && g.before.toks === 0 && g.opened.frame === 1 && (g.opened.scale === '1' || g.opened.scale === 'none') && g.opened.toks === 0, `the open chest grows out of the burst, empty (${JSON.stringify([g.before, g.opened])})`);
    ok(g.pop1.first === 1 && g.pop1.second === 0 && g.allIn, `the slots pop in one by one, all Common grey to start (${JSON.stringify(g.pop1)})`);
    ok(g.atEpic.tag === 1 && g.landed.every(Boolean), `each climbs to its own rarity's colour; the Epic+ names show as it climbs (${JSON.stringify(g.atEpic)})`);
    ok(g.p.moved && g.mid === true && g.revAsc && g.partway === '0000001111', `the Epic+ slots slide into order, then the items show lowest first (${g.partway} ${JSON.stringify([g.p.moved, g.mid, g.revAsc, g.p.start])})`);
    ok(g.p.great && g.impact && g.impact.imp === 1 && g.impact.sil && g.impact.front0 === 0 && g.boom.wave > 0 && g.boom.front0 === 1 && g.boom.rays > 0, `the Legendary last: an impact frame with its silhouette, then it shows with a shockwave and rays (${JSON.stringify([g.impact, g.boom])})`);
    ok(g.end.fronts && g.end.go === 1 && g.end.tags.slice(0, 3).join() === [g.p.ranks[0], g.p.ranks[1], g.p.ranks[2]].map(r=> __rn(r)).join() && g.end.tags.slice(3).every(t=> !t), `settled: all shown, Collect, the Epic+ keep their rarity's name (${g.end.tags.slice(0, 4)})`);
    ok(g.nodes <= 400 && g.anims <= 400, `bounded: ${g.nodes} nodes, ${g.anims} animations`);
    // b. the sounds: a wooden chest in real time; each reveal at the plan's pitch, lowest first
    const snd = await pg.evaluate(async()=>{ const S = SoundKit, log = []; FX.V.sound('lootPop', 0); await new Promise(r=> setTimeout(r, 50)); const keep = S.chestReveal; S.chestReveal = Object.assign((r, m)=> log.push([r, m]), {__gated: true}); /* 2027-01-01 (TESTDEBT18): what the chest asks for, not what the sound kit lets through: on a loaded runner two late timers ring within its 45 ms and it drops the second (cueGate, by design; sfx2 checks it) */
      const items = [chest1Item('🍁', 'common', 40, 'Leaves'), chest1Item('✨', 'rare', 12, 'Dust'), chest1Item('🍂', 'uncommon', 3, 'Gold Leaves')]; items.slots = true;
      const pr = FX.V.chestSlots(items, {kind: 'wood', level: 'high', dwell: 0, seed: 4, labels: __lab}), p = FX.V.chestState().plan; for(let i = 0; i < 300 && log.length < 3; i++) /* 2026-12-25 (TESTFIX-NIGHT, CHEST4-FLAKE): timers run late on a loaded 2-core runner; ends at the third sound */ await new Promise(r=> setTimeout(r, i ? 100 : p.settle)); FX.V.chestStop(); await pr; S.chestReveal = keep;
      return {log, want: p.flips.map((t, i)=> [t, p.ranks[i], p.pitch[i]]).sort((a, b)=> a[0] - b[0]).map(x=> [x[1], x[2]])}; });
    ok(JSON.stringify(snd.log) === JSON.stringify(snd.want) && snd.log.map(x=> x[0]).join() === '0,1,2', `the reveals ring lowest first at the plan's pitches (${JSON.stringify(snd.log)})`);
    // c. Esc / tap: skip to all shown and sorted, then close; Collect closes; nothing left
    for(const how of ['Escape', 'tap', 'collect']){
      await pg.evaluate(()=>{ window.__res = null; chest1Play(__loot(true)).then(v=> window.__res = v); }); await pg.waitForTimeout(2600);
      if(how === 'Escape') await pg.keyboard.press('Escape'); else for(let k = 0; k < 4; k++){ await pg.evaluate(()=>{ const r = document.querySelector('.fxv-chest'); r.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true})); window.dispatchEvent(new PointerEvent('pointerup')); }); if(k === 2) await pg.waitForFunction(()=>{ const s = FX.V.chestState(); return s.anims[0].currentTime > s.plan.burst + 80; }); } // 2027-01-02 (OPEN1): three taps open it, the next one skips
      await pg.waitForTimeout(350);
      const s = await pg.evaluate(()=>{ const r = document.querySelector('.fxv-chest'), toks = [...r.querySelectorAll('.c4-slot')], p = FX.V.chestState().plan;
        return {settled: r.classList.contains('is-settled'), up: toks.every(t=> +getComputedStyle(t.querySelector('.c2-front')).opacity === 1), home: toks.every(t=>{ const v = getComputedStyle(t).translate; return v === 'none' || /^0px( 0px)?$/.test(v); }),
          sorted: p.ranks.every((x, i)=> !i || x <= p.ranks[i - 1]), sr: r.querySelector('.c2-sr').textContent, timers: FX.V.chestState().timers}; });
      if(how === 'Escape') await pg.keyboard.press('Escape'); else if(how === 'tap') await pg.evaluate(()=> document.querySelector('.fxv-chest').dispatchEvent(new PointerEvent('pointerdown', {bubbles: true}))); else await pg.evaluate(()=> document.querySelector('.fxv-chest-go').click());
      await pg.waitForTimeout(600); const gn = await pg.evaluate(GONE), res = await pg.evaluate(()=> window.__res);
      ok(s.settled && s.up && s.home && s.sorted && s.sr.includes('+240') && !gn.open && gn.inert === 0 && !gn.state && gn.timers === 0 && res === true, `${how}: skips to everything shown in order, then closes; nothing left (${JSON.stringify([s, gn, res])})`); }
    // d. Low: no impact frame, a flash; Effects None: no chest
    const low = await pg.evaluate(()=>{ FX.V.chestSlots(__loot(true), {kind: 'gilded', level: 'low', dwell: 0, seed: 7, labels: __lab}); const st = FX.V.chestState(), r = document.querySelector('.fxv-chest');
      const has = sel=> st.anims.some(a=> a.effect && a.effect.target === r.querySelector(sel)); const o = {great: st.plan.great, impact: has('.c4-impact'), flash: has('.c4-flash'), bits: r.querySelectorAll('.c4-bit').length}; FX.V.chestStop(); return o; });
    ok(low.great && !low.impact && low.flash && low.bits <= 30, `Effects Low: no impact frame, a white flash, half the sparks (${JSON.stringify(low)})`);
    await pg.evaluate(()=>{ localStorage.setItem('bramblewood_fx_level', 'none'); applyFxLevel(); });
    const none = await pg.evaluate(async()=>{ const v = await chest1Play(__loot(true)); return {v, open: !!document.querySelector('.fxv-chest')}; }); ok(none.v === false && !none.open, 'Effects None: no chest (the results as before)');
    await pg.evaluate(()=>{ localStorage.setItem('bramblewood_fx_level', 'high'); applyFxLevel(); });
    // e. the notice claim's rush is the magnet: the icons litter round the claim, then fly in farthest first; the tally ends on the right number
    const mag = await pg.evaluate(async()=>{ const before = myCurrencies.gold || 0; grantCurrency('gold', 300); grantCurrency('dust', 120); const seen = new Set(), pos = [];
      const ob = new MutationObserver(ms=> ms.forEach(r=> r.addedNodes.forEach(nd=>{ if(nd.nodeType === 1 && nd.classList.contains('rr-ico')) seen.add(nd); }))); ob.observe(document.body, {childList: true});
      const t0 = performance.now(), pr = rewardRush({left: 180, top: 500, width: 40, height: 40}, {gold: 300, dust: 120});
      for(let i = 0; i < 80 && !document.querySelector('.rr-pull'); i++) await new Promise(r=> setTimeout(r, 25)); // the magnet's pulse: every icon has landed
      const litter = [...seen].filter(e=> e.isConnected).map(e=>{ const q = e.getBoundingClientRect(); return Math.hypot(q.left + q.width/2 - 200, q.top + q.height/2 - 520); });
      const pulses = document.querySelectorAll('.rr-pull').length; await pr; const t1 = performance.now(); ob.disconnect();
      const rows = [...document.querySelectorAll('.rr-tally .rr-row')].map(r=> [r.dataset.rr, r.querySelector('b').textContent.replace(/[^0-9]/g, '')]);
      return {n: seen.size, on: litter.length, litter: litter.length ? litter.reduce((a, x)=> a + x, 0)/litter.length : -1, far: litter.length ? Math.max(...litter) : -1, pulses, left: [...seen].filter(e=> e.isConnected).length, ms: Math.round(t1 - t0), rows, gold: String(myCurrencies.gold), dust: String(myCurrencies.dust)}; });
    ok(mag.n >= 10 && mag.on === mag.n && mag.litter > 40 && mag.far < 260 && mag.pulses >= 1 && mag.left === 0 && mag.rows.some(r=> r[0] === 'gold' && r[1] === mag.gold) && mag.rows.some(r=> r[0] === 'dust' && r[1] === mag.dust) && mag.ms < 4500,
      `a claim's loot litters round it, the tally pulses, all are pulled in, the rows end on the wallet (${JSON.stringify(mag)})`);
    const lvl = await pg.evaluate(async()=>{ const seen = new Set(); let pulse = 0; const ob = new MutationObserver(ms=> ms.forEach(r=> r.addedNodes.forEach(nd=>{ if(nd.nodeType !== 1) return; if(nd.classList.contains('rr-ico')) seen.add(nd); if(nd.classList.contains('rr-pull')) pulse++; }))); ob.observe(document.body, {childList: true});
      const out = {};
      for(const l of ['low', 'none']){ seen.clear(); pulse = 0; localStorage.setItem('bramblewood_fx_level', l); applyFxLevel(); grantCurrency('gold', 900); grantCurrency('dust', 600);
        await rewardRush({left: 180, top: 500, width: 40, height: 40}, {gold: 900, dust: 600}, {big: true}); const g = document.querySelector('.rr-tally [data-rr="gold"] b');
        out[l] = {icons: seen.size, pulse, gold: g ? g.textContent.replace(/[^0-9]/g, '') === String(myCurrencies.gold) : false}; }
      ob.disconnect(); localStorage.setItem('bramblewood_fx_level', 'high'); applyFxLevel(); return out; });
    ok(lvl.low.icons <= 16 && lvl.low.icons >= 4 && lvl.low.pulse === 0 && lvl.low.gold && lvl.none.icons === 0 && lvl.none.pulse === 0 && lvl.none.gold, `the magnet at Effects Low: 16 icons at most, no pulse; at None: nothing flies, the numbers change (${JSON.stringify(lvl)})`);
    // f. a real map fight on Auto: drops on the board where units fell, the magnet at the end, the wallet and the results
    const fx = await pg.evaluate(async()=>{ adminModeEnabled = true; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); saveEnergyState({current: 60, lastRegenAt: Date.now()}); window.playDialogue = async ()=>({});
      try{ skipTriggerLesson(); }catch(e){} Object.entries(myDeckCounts).forEach(([id, k])=>{ for(let i = 0; i < k; i++) unlockCardForPlayer(id, 'test'); });
      LOOT1.chance = 1; // the test's lever: every kill drops (the rule is 30%)
      const mp = CONQUEST_MAPS.find(x=> (x.nodes || []).some(nd=> nd.key === '1-1')); if(matchState) try{ endMatch(); }catch(e){} matchState = null; forcedNextSeed = 4242;
      switchTab('play'); startConquestMatch(mp.id, '1-1', {skipEnergyCost: true, noOpener: true}); await new Promise(r=> setTimeout(r, 2600));
      for(let i = 0; i < 50 && !matchState; i++){ const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 100)); }
      try{ skipTriggerLesson(); }catch(e){} document.querySelectorAll('.dialogue-overlay').forEach(x=> x.hidden = true);
      const m = matchState; if(!m) return {err: 'no match', tab: currentTab, dlg: !!document.querySelector('.dialogue-overlay:not([hidden])')}; m.speedMult = 3; m.autoplay = true; try{ autoplayStep(); }catch(e){}
      let drops = 0; for(let i = 0; i < 600 && matchState === m && !m.over; i++){ await new Promise(r=> setTimeout(r, 100)); drops = Math.max(drops, document.querySelectorAll('#battlefieldInner > .loot1-drop').length); if(drops >= 2 && m.round >= 3) break; }
      const L = m.loot1, before = myCurrencies.gold || 0, now = document.querySelectorAll('.loot1-drop').length, cam = document.querySelectorAll('#battlefieldInner > .loot1-drop.fx9-cam').length;
      if(!m.over) await adminAutoWin(); for(let i = 0; i < 150 && !(L && L.paid && !document.querySelector('.rr-ico')); i++) await new Promise(r=> setTimeout(r, 100));
      let wl = false; for(let i = 0; i < 100 && !wl; i++){ await new Promise(r=> setTimeout(r, 100)); [document.querySelector('.fxv-chest'), document.querySelector('.rr-stage')].forEach(c=>{ if(c){ c.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true})); c.click(); } }); wl = !!document.querySelector('.winloss-overlay .rw-loot1'); }
      const chip = document.querySelector('.winloss-overlay .rw-loot1'), out = {drops, now, cam, kills: L ? L.drops.length : 0, gold: L ? L.gold : 0, paid: !!(L && L.paid), gained: (myCurrencies.gold || 0) - before, left: document.querySelectorAll('.loot1-drop').length, chip: chip ? chip.textContent : null, tip: chip ? chip.dataset.tip : null};
      LOOT1.chance = .3; try{ endMatch(); }catch(e){} adminModeEnabled = false; return out; });
    if(process.env.CHEST4_VERBOSE) console.log('  fight', JSON.stringify(fx), '\n  magnet', JSON.stringify(mag), '\n  gilded', JSON.stringify(g.p));
    ok(fx.drops >= 1 && fx.now >= 1 && fx.cam === fx.now && fx.kills >= fx.drops && fx.paid && fx.left === 0, `a real fight: each enemy that fell left its drop on the board (riding the camera), all gathered at the end (${JSON.stringify(fx)})`);
    ok(fx.chip && fx.chip.includes('+' + fx.gold) && /defeated/.test(fx.tip || '') && fx.gold >= fx.kills && fx.gold <= 2*fx.kills, `the results list the drops (${fx.chip})`);
    await pg.close();
    // g. reduced motion: open from the start, sorted, only opacity and colour change, short
    const rg = await open(null, true);
    const red = await rg.evaluate(async()=>{ chest1Play(__loot(true)); await new Promise(r=> setTimeout(r, 60)); const st = FX.V.chestState(), r = document.querySelector('.fxv-chest'), props = new Set();
      st.anims.forEach(a=> a.effect.getKeyframes().forEach(k=> Object.keys(k).forEach(p=>{ if(!['offset', 'easing', 'composite', 'computedOffset'].includes(p)) props.add(p); })));
      const o = {level: st.plan.level, props: [...props].sort().join(','), frame: +getComputedStyle(r.querySelector('.c4-box')).opacity, rig: +getComputedStyle(r.querySelector('.fxv-chest-rig')).opacity, settle: st.plan.settle, moved: st.plan.moved, great: st.plan.great, impact: !!r.querySelector('.c4-impact')};
      await new Promise(x=> setTimeout(x, o.settle + 200)); o.up = [...r.querySelectorAll('.c2-front')].every(e=> +getComputedStyle(e).opacity === 1); FX.V.chestStop(); return o; });
    ok(red.level === 'reduced' && red.props === 'color,opacity' && red.frame === 1 && red.rig === 0 && red.settle <= 1400 && !red.moved && !red.great && !red.impact && red.up, `reduced motion: the open chest from the start, sorted, only fades and colour steps, done in ${red.settle} ms (${JSON.stringify(red)})`);
    await rg.close();
    // h. the fit: every kind full, the open chest (lid to hasp) and Collect on screen and apart
    for(const vp of [{width: 390, height: 844}, {width: 1366, height: 768}, {width: 844, height: 390}]){
      const lp = await open(vp);
      const fit = await lp.evaluate(()=> ['wood', 'iron', 'gilded', 'bramble'].map(k=>{ const nn = {wood: 3, iron: 6, gilded: 12, bramble: 16}[k], it = []; for(let i = 0; i < nn; i++) it.push(chest1Item('🍁', i % 3 ? 'common' : 'rare', 10 + i, 'Leaves')); it.slots = true;
        FX.V.chestSlots(it, {kind: k, level: 'high', dwell: 0, labels: __lab}); const st = FX.V.chestState(); st.anims.forEach(a=> a.finish()); const r = document.querySelector('.fxv-chest'), q = s=> r.querySelector(s).getBoundingClientRect();
        const lid = q('.c4-lid'), bx = q('.c4-box'), hasp = q('.c4-hasp'), go = q('.fxv-chest-go'), ts = parseFloat(r.style.getPropertyValue('--ts')), cells = [...r.querySelectorAll('.c3-cell')].map(c=> c.getBoundingClientRect());
        const o = {k, ts, top: Math.round(lid.top), bottom: Math.round(go.bottom), left: Math.round(bx.left), right: Math.round(bx.right), apart: hasp.bottom <= go.top + 1, inside: cells.every(c=> c.left >= bx.left && c.right <= bx.right && c.top >= bx.top && c.bottom <= bx.bottom)};
        FX.V.chestStop(); return o; }));
      ok(fit.every(f=> f.top >= 0 && f.bottom <= vp.height && f.left >= 0 && f.right <= vp.width && f.apart && f.inside && f.ts >= (vp.height < 560 ? 26 : 36)), `${vp.width} x ${vp.height}: the open chest, its grid inside it, and Collect fit and do not overlap (${JSON.stringify(fit)})`);
      await lp.close(); }
    ok(errs.length === 0, 'no page errors ' + errs.slice(0, 2).join(' | '));
  }catch(e){ ok(false, 'threw ' + (e.stack || e)); }
  await b.close(); srv.close();
  console.log(fail ? `chest4: ${fail} of ${n} checks failed` : `chest4: ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
function __rn(r){ return ['Common', 'Uncommon', 'Rare', 'Very Rare', 'Super Rare', 'Epic', 'Heroic', 'Unique', 'Legendary', 'Mythic', 'Ancient', 'Divine', 'Void', 'Daemonic'][r]; }
