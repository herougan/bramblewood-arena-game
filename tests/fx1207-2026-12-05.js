#!/usr/bin/env node
// 2026-12-05 (package FX1207; plan docs/design/fx45-2026-12-04.md, F6 heavyMetal, F7): the last two Maps 0-40 skills without a look, from two cosmetic engine events:
// Heavy Metal (stone / metal {bonus}: addOre's extra) and Mountain Climber (climb {side, uid, defId, hazard}: climbsPast, when its skill lets a hazard pass it by).
//   1. files: the engine pieces, the FX1206 rows / cues / branches, no filter / blend mode / loop, the CSS, the Lab entries, the hub rows and its list, no log line
//   2. the engine: each hazard emits climb for a Mountain Climber only (not a Relict, not a unit a Resist or Flying spared first); the same fights with events off end
//      on the same board with the same number of RNG draws; an ore gain carries bonus = the Heavy Metal units, and nothing without one
//   3. the built page at 390 px, through renderVfxForEvent: each look draws at Effects High with its cue once; the same event object again draws nothing; a second
//      hazard the same round on the same climber draws nothing, the next round again; Low no more; None nothing; an ore gain without bonus nothing
//   4. reduced motion: no node, a 250 ms static flash on the pip and the cue
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); return !!c; };

// ---- 1. files
const EN = rd('bramblewood-engine.js'), A = rd('arena_app.js'), T = rd('arena_template.html'), man = rd('tools/effects-lab/manifest/fx1207.js');
ok(/function climbsPast\(c, side, hazard, events\)\{ const y = climbs\(c\); if\(y && recordEvents && events && effectsOf\(c\)\.mountainClimber\) events\.push\(\{type:'climb', side, uid:c\.uid, defId:c\.defId, hazard\}\); return y; \}/.test(EN), 'engine: climbsPast pushes climb only with events on, for a Mountain Climber, and returns climbs()');
ok((EN.match(/climbsPast\(c, sideOf\(/g) || []).length === 13, 'engine: the 13 hazard checks ask climbsPast (Frigid, Scorching, the volcano ground (Scorched Ground, Eruption, Wildfire), comets, lava, petrify, Landslide, Icefall, Avalanche, the Landslide skill, Earthquake; + Stalactites, Timberfall, TILES1-FIELDS20 2026-12-14): ' + (EN.match(/climbsPast\(c, sideOf\(/g) || []).length);
ok((EN.match(/bonus:\((got|st) - .{1,20}?\) \|\| undefined/g) || []).length === 4, 'engine: the 4 stone / metal events after addOre carry bonus'); // 2026-12-30: 5 until SKILLS2 folded Gain Stone into Gain
const blk = A.slice(A.indexOf('// FX1206:BEGIN'), A.indexOf('// FX1206:END'));
ok(/heavyMetal: \{sk:\['heavyMetal', '\.ico-heavy-metal'\], c:'#[0-9a-f]{6}', cue:'heavyClank'/.test(blk) && /climb: +\{sk:\['mountainClimber', '\.ico-mountainclimber'\], c:'#[0-9a-f]{6}', cue:'climbScuff'/.test(blk), 'app: the FX1206 table has the heavyMetal and climb rows');
ok(/heavyClank\(P\)\{/.test(blk) && /climbScuff\(P\)\{/.test(blk) && !/heavyClank\(P\)\{[^\n]*(new Audio|\.mp3|\.ogg)/.test(blk), 'app: the two cues are SoundKit primitives (tone / noise / sweep)');
ok(/else if\(\(T === 'stone' \|\| T === 'metal'\) && ev\.bonus > 0\) kind = 'heavyMetal';/.test(blk) && /else if\(T === 'climb' && ev\.uid != null\)/.test(blk), 'app: fx1206Vfx reads the two events');
ok(/if\(kind === 'heavyMetal'\)\{ pop\(0\);/.test(blk) && /if\(kind === 'climb'\)\{ const c = box\(a\);/.test(blk), 'app: fx1206Look draws both');
ok(!/filter\s*:|mix-blend-mode|infinite|iterations/.test(blk), 'app: the block keeps no filter, no blend mode, no loop');
ok(!/\.animate\(\[[^\]]*\b(width|height|left|top|margin)\s*:/.test(blk) && !/(\{|, )(width|height|left|top|margin):[^}]*offset/.test(blk), 'app: keyframes move transform / scale / opacity only');
{ const css = T.slice(T.indexOf('/* 2026-12-05 (package FX1207)'), T.indexOf('/* 2026-11-13 (package FX9, owner 23:47 #6)'));
  ok(/\.fx1206-tick\{/.test(css) && /\.fx1206-hold\{/.test(css) && /\.fx1206-climber\{/.test(css) && !/filter\s*:|mix-blend-mode|animation\s*:/.test(css), 'CSS: the tick, footholds and climber; no filter, blend mode or CSS animation'); }
ok(/\n  if\(ev && ev\.type === 'climb'\) return null;/.test(A), 'app: climb prints no battle-log line (no raw "climb")');
ok((()=>{ try{ new Function(man); return true; }catch(e){ console.log('   ', e.message); return false; } })(), 'the Lab manifest parses');
const IDS = {heavyMetal:'fun-fx1207-heavymetal', mountainClimber:'fun-fx1207-climb'};
{ const ids = [...man.matchAll(/'(fun-fx1207-[a-z]+)'/g)].map(m=> m[1]), hub = JSON.parse(rd('tools/hub/skill_anims.json')).anims;
  ok(Object.values(IDS).every(i=> ids.includes(i)), 'one Lab entry a look (manifest/fx1207.js)');
  ok(Object.entries(IDS).every(([k, id])=> hub.some(a=> a.id === id && a.skills.includes(k))), 'the hub table has both rows'); }
ok(/Package FX1207/.test(rd('docs/CHANGELOG.md')) && /package FX1207/.test(rd('docs/effects-catalogue.md')) && /tests\/fx1207-2026-12-05\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG, catalogue, run-all.sh');
{ const none = JSON.parse(require('child_process').execSync(`python3 -c "import sys, json; sys.path.insert(0, 'tools/hub'); import skill_anims as s; print(json.dumps([x['k'] for x in s.build('.')['none']]))"`, {cwd: ROOT}).toString());
  ok(!none.includes('heavyMetal') && !none.includes('mountainClimber'), 'the hub lists neither as without a look (' + none.length + ' left' + (none.length ? ': ' + none.join(', ') : '') + ')'); }

// ---- 2. the engine
const H = require('./lib/harness.js'), E = H.Engine;
const U = (id, effects, o)=> Object.assign({id, name:id, attack:1, health:40, wait:0, cost:0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {'x7-wall': U('x7-wall', {}, {attack:0, health:500}), 'x7-climb': U('x7-climb', {mountainClimber:true}), 'x7-relict': U('x7-relict', {relict:true}),
  'x7-hot': U('x7-hot', {mountainClimber:true, resist:['heat', 'fire']}, {resist:['heat', 'fire']}), 'x7-fly': U('x7-fly', {mountainClimber:true, flying:true}),
  'x7-quake': U('x7-quake', {earthquake:2}), 'x7-ava': U('x7-ava', {avalanche:2}), 'x7-slide': U('x7-slide', {landslide:2}, {health:1, attack:0}),
  'x7-hm': U('x7-hm', {heavyMetal:true}), 'x7-smelter': U('x7-smelter', {heavyMetal:true, delivery:1, deliveryRes:'metal'}, {attack:4, health:14}) /* 2026-12-10 (RDTEST): the Ore-Smelter Mole's old kit (RD34 took Heavy Metal off it) */, 'x7-ore': U('x7-ore', {triggers:[{on:'perTurn', do:'gain', resource:'stone', amount:1}, {on:'perTurn', do:'gain', resource:'metal', amount:1}]})});
const so = id=> id === 1 ? 'A' : 'B', all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
function put(e, P, pid, id, slot, evs){ const pl = P[pid]; e.debugSpawnCard(P, so, pid, id, 'left', {}, evs);
  const c = all(pl).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); c.slot = slot;
  const cs = all(pl); pl.row.center = cs.filter(x=> x.slot === 0); pl.row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); pl.row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot);
  e.syncSlots(pl); return c; }
// a fight: rules / field, each side's units by slot, k rounds; events on or off. Returns the events, the board and the RNG draws.
function fight(o, rec){ const r = E.mulberry32(o.seed || 7); let draws = 0;
  const e = E.makeSimEngine(defs, ()=>{ draws++; return r(); }, Object.assign({recordEvents: rec !== false, battleMode:'open', rules: o.rules || {}}, o.field ? {field:o.field} : {}));
  const P = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}, ev = [], u = {};
  [1, 2].forEach(pid=> (o[pid] || []).forEach((id, i)=>{ if(id) u[pid + ':' + (i - 1)] = put(e, P, pid, id, i - 1, ev); }));
  for(let rd = 1; rd <= (o.rounds || 3); rd++){ if(rd > 1) e.roundStart(P, rd, so, {}, ev); if(o.combat !== false && e.resolveCombat(P, so, {}, ev, rd % 2 ? 2 : 1)) break; }
  const board = [1, 2].map(pid=> ({hq:P[pid].hq.hp, stone:P[pid].stone || 0, metal:P[pid].metal || 0, cards: all(P[pid]).map(c=> [c.defId, c.hp, c.atk, c.wait, c.frozen || 0, !!c.petrified, c.slot])}));
  return {ev, board, draws, u, P}; }
// hazard: [name, fight, the hazard the climb names]. The climber is A's centre unit; walls stand beside it and opposite
const W = 'x7-wall';
const HAZ = [
  ['Frigid', {field:'frozen', rules:{frostCount:3}, combat:false, 1:[W, 'x7-climb', W], 2:[W, W, W]}, 'frozen'],
  ['Scorching', {field:'heatwave', rules:{heatLevel:3}, combat:false, 1:[W, 'x7-climb', W], 2:[W, W, W]}, 'heatwave'],
  ['Scorched Ground', {rules:{eruption:2}, combat:false, 1:[W, 'x7-climb', W], 2:[W, W, W]}, 'scorched'],
  ['Wildfire Front', {rules:{wildfire:true}, combat:false, 1:[W, 'x7-climb', W], 2:[W, W, W]}, 'wildfire'],
  ['the volcano (comets, petrify, lava)', {rules:{volcano:'high', eruption:2}, rounds:6, combat:false, 1:[W, 'x7-climb', W], 2:[W, W, W]}, 'comet'],
  ['Landslide', {rules:{landslide:true}, rounds:10, combat:false, 1:[W, 'x7-climb', W], 2:[W, W, W]}, 'landslide'],
  ['Icefall', {rules:{icefall:100}, combat:false, 1:[W, 'x7-climb', W], 2:[W, W, W]}, 'icefall'],
  ['Earthquake', {rounds:1, combat:false, 1:[W, 'x7-climb', W], 2:[null, 'x7-quake', null]}, 'earthquake'],
  ['Avalanche', {rounds:1, combat:false, 1:[W, 'x7-climb', W], 2:[null, 'x7-ava', null]}, 'avalanche'],
  ['the Landslide skill', {rounds:3, 1:[W, 'x7-climb', W], 2:[null, 'x7-slide', null]}, 'landslide'],
];
HAZ.forEach(([name, o, hz])=>{ const f = fight(o), cl = f.ev.filter(x=> x.type === 'climb'), me = f.u['1:0'];
  ok(cl.some(x=> x.hazard === hz && x.uid === me.uid && x.defId === 'x7-climb' && x.side === 'A'), `engine: ${name}: climb {side A, the climber's uid, defId, hazard ${hz}} (${cl.map(x=> x.hazard + '@' + x.uid).join(', ') || 'none'})`);
  ok(cl.every(x=> x.defId === 'x7-climb'), `engine: ${name}: only the Mountain Climber climbs`);
  const off = fight(o, false);
  ok(JSON.stringify(off.board) === JSON.stringify(f.board) && off.draws === f.draws, `engine: ${name}: events on or off, the same board and RNG draws (${f.draws} / ${off.draws})`); });
{ const f = fight({field:'heatwave', rules:{heatLevel:3}, combat:false, 1:['x7-relict', 'x7-hot', W], 2:[W, W, W]});
  ok(!f.ev.some(x=> x.type === 'climb'), 'engine: a Relict (climbs, not a Mountain Climber) and a heat-proof climber under Scorching emit no climb'); }
{ const f = fight({rounds:1, combat:false, 1:[W, 'x7-fly', W], 2:[null, 'x7-quake', null]});
  ok(!f.ev.some(x=> x.type === 'climb'), 'engine: a flying climber under Earthquake emits no climb (Flying spared it first)'); }
// Heavy Metal
{ const f = fight({rounds:3, 1:[W, 'x7-ore', 'x7-hm'], 2:[W, 'x7-ore', W]}), A1 = f.ev.filter(x=> (x.type === 'stone' || x.type === 'metal') && x.side === 'A'), B1 = f.ev.filter(x=> (x.type === 'stone' || x.type === 'metal') && x.side === 'B');
  ok(A1.length >= 2 && A1.every(x=> x.bonus === 1), `engine: Heavy Metal: each of your stone / metal gains says bonus 1 (${A1.map(x=> x.type + '+' + x.amount + '/b' + x.bonus).join(', ')})`);
  ok(B1.length >= 2 && B1.every(x=> x.bonus === undefined) && B1.every(x=> JSON.stringify(x).indexOf('bonus') < 0), 'engine: no Heavy Metal on that side: no bonus');
  const s = A1.filter(x=> x.type === 'stone').reduce((t, x)=> t + x.amount + x.bonus, 0); ok(f.board[0].stone === s, `engine: amount + bonus is the Stone gained (${s} / ${f.board[0].stone})`);
  const two = fight({rounds:2, 1:['x7-hm', 'x7-ore', 'x7-hm'], 2:[W, W, W]}); ok(two.ev.filter(x=> x.type === 'stone').every(x=> x.bonus === 2), 'engine: two Heavy Metal units: bonus 2');
  const off = fight({rounds:3, 1:[W, 'x7-ore', 'x7-hm'], 2:[W, 'x7-ore', W]}, false); ok(JSON.stringify(off.board) === JSON.stringify(f.board) && off.draws === f.draws, 'engine: Heavy Metal: events on or off, the same board and draws'); }
// the real cards: a Map 16 climber under its own map's Scorching, the Heavy Metal carrier's Delivery {Metal}
{ const f = fight({field:'heatwave', rules:{heatLevel:3}, combat:false, 1:[W, 'fumarole-ibex', W], 2:[W, W, W]}); ok(f.ev.some(x=> x.type === 'climb' && x.defId === 'fumarole-ibex'), 'engine: Fumarole Ibex climbs under Scorching');
  // 2026-12-10 (RDTEST): no real card carries Heavy Metal since the redesign; a Heavy Metal carrier's own Delivery {Metal} is read on x7-smelter (the mole's old kit)
  const g = fight({rounds:4, 1:[W, 'x7-smelter', W], 2:[W, W, W]}); ok(g.ev.some(x=> x.type === 'metal' && x.bonus === 1 && x.defId === 'x7-smelter'), 'engine: a Heavy Metal carrier\'s own Delivery {Metal} says bonus 1 (x7-smelter, the Ore-Smelter Mole\'s old kit)'); }

// ---- 3. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');});"
  + "saveEnergyState({current:60, lastRegenAt:Date.now()}); try{ refreshEnergyHud(); }catch(e){} window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
// FX1206's board: window.__board(mine, theirs) lays our units out (new uids each time) and renders
// 2026-12-10 (RDTEST): no card carries Heavy Metal since the redesign (RD34: no SKDIST3 home on Maps 0-40; the Ore-Smelter Mole is Armor + Delivery now): the scene's moles
// get it back page-side as a live edit (the mole's old kit), before the match builds its defs; the look is the skill's, not the card's
const OPEN = `(async()=>{ adminModeEnabled = true; liveCards['ore-smelter-mole'] = Object.assign({}, CARD_DEFS_BASELINE['ore-smelter-mole'], {effects: Object.assign({}, CARD_DEFS_BASELINE['ore-smelter-mole'].effects, {heavyMetal: true})}); invalidateCardDefs(); switchTab('play'); startConquestMatch('m6', '17-8'); await new Promise(r=> setTimeout(r, 2600));
  const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 500));
  window.__board = async(mine, theirs)=>{ const m = matchState, e = m.engine; m.resolving = true; const uids = {};
    [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; });
    const put = (pid, list)=> list.forEach(([id, slot])=>{ const c = e.makeBoardCard(id); c.wait = 0; c.hp = c.maxHp = 9; c.slot = slot;
      const pl = m.players[pid]; (slot === 0 ? pl.row.center : slot < 0 ? pl.row.left : pl.row.right).push(c); uids[pid + ':' + slot] = c.uid; });
    put(1, mine); put(2, theirs); m.replayCards = null; renderMatchUI(); const t0 = performance.now(); await new Promise(r=> setTimeout(r, 1000));
    // 2026-12-15 (TESTFIX1215B): and until the new cards are down: their drop-in ends in a landing that draws .fx1206 dust (vfx7Land, 3 nodes at High);
    // on a slow runner a late landing fell into the next count (CI 12-15: 8 then 20 nodes for two dispatches of one climb)
    while((enteringTimelines.size || boardAnimationsBusy()) && performance.now() - t0 < 15000) await new Promise(r=> setTimeout(r, 50));
    window.__u = uids; return uids; };
  window.__cnt = 0; window.__fl = 0; window.__flOn = []; window.__snd = [];
  new MutationObserver(ms=> ms.forEach(x=>{
    if(x.type === 'childList') x.addedNodes.forEach(a=>{ if(a.classList && a.classList.contains('fx1206')) window.__cnt++; });
    else if(x.target.classList && x.target.classList.contains('fxv-f12-flash') && !/fxv-f12-flash/.test(x.oldValue || '')){ window.__fl++; const s = x.target.querySelector('[data-ik]') || x.target.closest('[data-ik]'); window.__flOn.push(s ? s.getAttribute('data-ik') : ''); } }))
    .observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true});
  Object.keys(FX1206_CUES).forEach(k=>{ const f = SoundKit[k]; if(typeof f === 'function') SoundKit[k] = (...a)=>{ window.__snd.push(k); return f(...a); }; });
  return true; })()`;
const U2 = k=> `window.__u['${k}']`, R = ev=> `renderVfxForEvent(${ev})`;
// yours: Gravel Mole (a stone source), Ore Smelter Mole (Heavy Metal), Fumarole Ibex (Mountain Climber); theirs: Ore Smelter Mole, Chamois Leaper (Mountain Climber)
const BOARD = [[['gravel-mole', -1], ['fumarole-ibex', 0], ['ore-smelter-mole', 1]], [['ore-smelter-mole', -1], ['chamois-leaper', 0]]];
const EVENTS = [ // [name, the event, ms, cue, the pip the flash lands on]
  ['Heavy Metal: your stone gain with its +1 (stone {bonus})', `{type:'stone', side:'A', defId:'gravel-mole', uid:${U2('1:-1')}, amount:1, bonus:1, cause:'delivery'}`, 1100, 'heavyClank', 'heavy-metal'],
  ['Heavy Metal: the enemy\'s metal gain with its +1 (metal {bonus})', `{type:'metal', side:'B', defId:'ore-smelter-mole', uid:${U2('2:-1')}, amount:2, bonus:1, cause:'delivery'}`, 1100, 'heavyClank', 'heavy-metal'],
  ['Mountain Climber: Scorching passes your climber by (climb)', `{type:'climb', side:'A', uid:${U2('1:0')}, defId:'fumarole-ibex', hazard:'heatwave'}`, 1200, 'climbScuff', 'mountainclimber'],
  ['Mountain Climber: a Landslide passes the enemy climber by (climb)', `{type:'climb', side:'B', uid:${U2('2:0')}, defId:'chamois-leaper', hazard:'landslide'}`, 1200, 'climbScuff', 'mountainclimber'],
];
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(reduce)=>{ const pg = await b.newPage({viewport: {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && typeof fx1206Vfx === 'function' && window.FX && FX.V, null, {timeout: 120000}); await pg.evaluate(OWNJS); await pg.evaluate(OPEN); return pg; };
  const board = pg=> pg.evaluate(([mine, theirs])=> window.__board(mine, theirs), BOARD);
  const level = (pg, l)=> pg.evaluate(l=>{ localStorage.setItem('bramblewood_fx_level', l); applyFxLevel(); }, l);
  // run js (a new round unless same), wait, let the count settle; returns {n: nodes, fl: flashes, on: the pips flashed, snd: cues}
  const count = async(pg, js, ms, same)=>{ await pg.evaluate(same=>{ document.querySelectorAll('.fx1206').forEach(e=> e.remove()); Object.assign(window, {__cnt:0, __fl:0, __flOn:[], __snd:[]}); if(!same) matchState.round = (matchState.round || 1) + 1; }, !!same);
    await pg.evaluate(js); await pg.waitForTimeout(ms);
    return pg.evaluate(async()=>{ const nap = ()=> new Promise(r=> setTimeout(r, 50)); let last = window.__cnt + window.__fl, since = performance.now();
      while(performance.now() - since < 400){ await nap(); const v = window.__cnt + window.__fl; if(v !== last){ last = v; since = performance.now(); } }
      return {n: window.__cnt, fl: window.__fl, on: window.__flOn.slice(), snd: window.__snd.slice()}; }); };
  try{
    const pg = await open(false); await board(pg);
    ok(await pg.evaluate(()=> logText({type:'climb', side:'A', uid:1, defId:'fumarole-ibex', hazard:'heatwave'}) === null), 'page: climb has no battle-log line');
    ok(await pg.evaluate(()=> !!fx1206Pip(boardCardEl(window.__u['1:1']), 'heavyMetal') && !!fx1206Pip(boardCardEl(window.__u['1:0']), 'climb')), 'page: the looks find the 🤘 and 🧗 pips');
    for(const [name, ev, ms, cue] of EVENTS){
      await board(pg); await level(pg, 'high'); const h = await count(pg, R(ev), ms);
      ok(h.n > 0, `${name}: draws at Effects High (${h.n} nodes)`);
      ok(h.snd.filter(s=> s === cue).length === 1, `${name}: its cue ${cue} plays once (${h.snd.join(',') || 'none'})`);
      await board(pg); // 2026-12-08 (TESTFIX38): VFXD's ore glints add one per gain on the same card (k of 5), so the second event starts on a fresh board (new uids) like the first
      const twice = await count(pg, `(()=>{ const ev = ${ev}; renderVfxForEvent(ev); renderVfxForEvent(ev); })()`, ms);
      ok(twice.n === h.n && twice.snd.filter(s=> s === cue).length === 1, `${name}: one look an event object (${h.n} then ${twice.n} for two dispatches)`);
      await board(pg); await level(pg, 'low'); const l = await count(pg, R(ev), ms);
      ok(l.n > 0 && l.n < h.n, `${name}: Effects Low draws less (${l.n} of ${h.n})`);
      await board(pg); await level(pg, 'none'); const z = await count(pg, R(ev), ms);
      ok(z.n === 0 && z.fl === 0 && !z.snd.length, `${name}: nothing at Effects None (${z.n} nodes, ${z.fl} flashes, ${z.snd.join(',') || 'no cue'})`); }
    await level(pg, 'high'); await board(pg);
    const plain = await count(pg, R(`{type:'stone', side:'A', defId:'gravel-mole', uid:${U2('1:-1')}, amount:1, cause:'delivery'}`), 900);
    ok(plain.n === 0 && !plain.snd.includes('heavyClank'), `an ore gain without bonus draws nothing (${plain.n})`);
    const climbEv = h=> `{type:'climb', side:'A', uid:${U2('1:0')}, defId:'fumarole-ibex', hazard:'${h}'}`;
    await count(pg, R(climbEv('wildfire')), 1100); const again = await count(pg, R(climbEv('comet')), 900, true);
    ok(again.n === 0 && !again.snd.length, `a second hazard the same round passing the same climber by draws nothing (${again.n})`);
    const next = await count(pg, R(climbEv('comet')), 1100); ok(next.n > 0, `the next round it climbs again (${next.n})`);
    await pg.close();
    // ---- 4. reduced motion: no node, a 250 ms flash on the skill's pip, the cue
    const rm = await open(true);
    for(const [name, ev, ms, cue, pip] of EVENTS){
      await board(rm); const r = await count(rm, R(ev), ms);
      ok(r.n === 0 && r.fl >= 1 && r.on.includes(pip), `${name}: reduced motion: no node, a static flash on the ${pip} pip (${r.n} nodes, flashes on ${r.on.join(',') || 'none'})`);
      ok(r.snd.includes(cue), `${name}: reduced motion keeps the cue (${r.snd.join(',') || 'none'})`); }
    await board(rm);
    ok(await rm.evaluate(async uid=>{ const el = boardCardEl(uid); fx1206Flash(el, 'climb'); const on = !!el.querySelector('.fxv-f12-flash'); await new Promise(r=> setTimeout(r, 450)); return on && !el.querySelector('.fxv-f12-flash'); }, await rm.evaluate(()=> window.__u['1:0'])), 'the flash is gone after 250 ms');
    ok(await count(rm, `(()=>{ const a = boardCardEl(${U2('1:1')}), c = boardCardEl(${U2('1:0')}); fx1206Look('heavyMetal', a, null, {}); fx1206Look('climb', c, null, {}); })()`, 300).then(r=> r.n === 0), 'the looks called directly draw nothing with reduced motion');
    await rm.close();
  }catch(e){ ok(false, 'page run: ' + (e && e.stack || e)); }
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close();
  console.log(`fx1207-2026-12-05: ${n - fail}/${n} ok`); process.exit(fail ? 1 : 0);
})();
