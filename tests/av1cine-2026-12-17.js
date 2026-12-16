#!/usr/bin/env node
// 2026-12-17 (package AV1-CINE): FX8's eleven cinematic sequences play in real fights (arena_app.js AV1CINE block, bramblewood-cinematic.js).
//   1. files: every effect has a trigger; the game calls BramblewoodCinematic only from the AV1CINE block; the seen key follows the account (a union)
//   2. scripted fights in a real page: a Thunderstorm's first strike plays Lightning in the upkeep (full the first time; its events wait for the
//      climax), its omen shows in round 1; the Cold Snap's omen shows in round 2 (Wait 1 of its clock) and Blizzard plays in round 3's upkeep;
//      a Starfall Owl at Wait 1 shows the Meteor omen and its Meteor plays the sequence in the combat
//   3. each of the 11 from its event: full the first time, the short cut after (under half as long), once per fight
//   4. Effects None, 3x speed: no sequence, no omen; 2x: the short cut; the same seeded fight ends each round the same with and without them
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const NAMES = ['meteor', 'eclipse', 'lightning', 'tidalWave', 'earthquake', 'eruption', 'blizzard', 'aurora', 'wildfire', 'swarm', 'stampede'];
// one event of each trigger kind (the engine's shapes)
const EVENTS = {meteor: {type: 'meteor', side: 'B'}, eclipse: {type: 'bossGimmick', gimmick: 'inkCloud'}, lightning: {type: 'fieldTick', field: 'thunderstorm'},
  tidalWave: {type: 'tsunami', side: 'B'}, earthquake: {type: 'fieldTick', field: 'landslide'}, eruption: {type: 'fieldTick', field: 'ashRain'},
  blizzard: {type: 'bossGimmick', gimmick: 'coldSnap'}, aurora: {type: 'bossGimmick', gimmick: 'hareNap'}, wildfire: {type: 'fieldTick', field: 'wildfireSweep'},
  swarm: {type: 'bossGimmick', gimmick: 'gannetDive'}, stampede: {type: 'overwhelmHQ', side: 'B', dmg: 3}};

// 1. files
const app = rd('arena_app.js'), blk = app.slice(app.indexOf('// AV1CINE:BEGIN'), app.indexOf('// AV1CINE:END'));
ok(blk.length > 1000, 'the AV1CINE block is in arena_app.js');
ok(!app.replace(blk, '').includes('BramblewoodCinematic'), 'the game calls BramblewoodCinematic only from the AV1CINE block');
ok(/PROGRESS_KEYS\.push\('bramblewood_cine_seen_v1'\); PROGRESS_MERGE_KEYS\['bramblewood_cine_seen_v1'\] = PROGRESS_MERGE_KEYS\['bramblewood_arena_discovered'\]/.test(app), 'the seen effects follow the account, merged as a union');
ok(/av1CinePlay\(ev, m\); if\(a\.on\)\{ await a\.climax; if\(matchState !== m \|\| m\._rrGen !== gen\) return; \} \}/.test(app) && /av1CineUpkeep\(drawEvents, m\)/.test(app) && /av1CineOmenSync\(m\)/.test(app), 'wired: the combat replay, the upkeep, the arrivals and the redraw');
{ const i = app.indexOf("if(pIdx < 0 && events.some(ev=> ev.type==='death')) pIdx = "), j = app.indexOf('{ const c = av1CineArrivalIdx(events, m); if(c >= 0 && (pIdx < 0 || c < pIdx)) pIdx = c; }');
  ok(i > 0 && j > i && j - i < 400, "the player's play: an arrival's sequence holds from the earlier of its event and the death rule's (a trap that kills before the quake keeps its order)"); }
ok(/tests\/av1cine-2026-12-17\.js/.test(rd('tests/run-all.sh')), 'listed in tests/run-all.sh');
ok(/AV1-CINE/.test(rd('docs/effects-catalogue.md')) && /AV1-CINE/.test(rd('docs/CHANGELOG.md')) && /AV1-CINE/.test(rd('docs/sfx-cue-sheet.md')), 'catalogue, CHANGELOG and cue sheet entries');

// 2-4. in a page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ console.log('  playwright not found'); process.exit(1); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','pl-need','pl-do','pl-after'])); localStorage.setItem('bramblewood_fx_auto','off'); if(!localStorage.getItem('bramblewood_fx_level')) localStorage.setItem('bramblewood_fx_level','high');";
(async()=>{
  const http = require('http');
  const srv = await new Promise(res=>{ const s = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p); if(!f.startsWith(ROOT)){ r.writeHead(403); r.end(); return; }
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); }); s.listen(0, '127.0.0.1', ()=> res(s)); });
  const b = await pw().chromium.launch({executablePath: fs.existsSync(EXE) ? EXE : undefined});
  const pg = await b.newPage({viewport: {width: 390, height: 844}}); const errs = []; pg.on('pageerror', e=> errs.push(String(e)));
  await pg.addInitScript(SKIP);
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html', {waitUntil: 'domcontentloaded', timeout: 120000});
  await pg.waitForFunction("typeof startConquestMatch === 'function' && typeof BramblewoodCinematic === 'object'", null, {timeout: 120000}); await pg.waitForTimeout(1200);
  await pg.evaluate(()=>{ adminModeEnabled = true; try{ skipTriggerLesson(); }catch(e){} FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id, k])=>{ for(let i = 0; i < k; i++) unlockCardForPlayer(id, 'test'); });
    saveEnergyState({current: 60, lastRegenAt: Date.now()}); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; window.playDialogue = async ()=>({});
    // what the fight shows: each sequence's name, cut flag and start; each omen's name
    window.__cine = []; window.__omen = [];
    new MutationObserver(ms=> ms.forEach(r=> r.addedNodes.forEach(nd=>{ if(nd.nodeType !== 1) return;
      if(nd.classList.contains('cn-root')) window.__cine.push({name: nd.dataset.cine, cut: nd.dataset.cut, t: performance.now(), logLen: matchState ? matchState.log.length : -1});
      if(nd.classList.contains('cn-omen')) window.__omen.push({name: nd.dataset.cine, round: matchState && matchState.round, held: nd.classList.contains('is-held')}); }))).observe(document.body, {childList: true, subtree: true}); });
  const start = (key, seed)=> pg.evaluate(async([key, seed])=>{ const mp = CONQUEST_MAPS.find(x=> (x.nodes || []).some(nd=> nd.key === key)); if(matchState) try{ endMatch(); }catch(e){} matchState = null;
    if(seed != null) forcedNextSeed = seed; switchTab('play'); startConquestMatch(mp.id, key, {skipEnergyCost: true, noOpener: true}); await new Promise(r=> setTimeout(r, 2600));
    try{ skipTriggerLesson(); }catch(e){} const h = document.getElementById('toastHost'); if(h) h.remove(); window.showToast = ()=>{}; document.querySelectorAll('.dialogue-overlay').forEach(x=> x.hidden = true);
    return !!(matchState && matchState.conquestNode); }, [key, seed]);
  const round = ()=> pg.evaluate(async()=>{ const m = matchState; await resolveRound(); for(let i = 0; i < 200 && matchState === m && m.resolving; i++) await new Promise(r=> setTimeout(r, 100)); return {round: m.round, resolving: m.resolving}; });

  // 2a. a Thunderstorm fight (Map 2, 1-A-2): the omen in round 1, Lightning in round 2's upkeep, full, the strike's events after the climax
  ok(await start('1-A-2', 4242), '1-A-2 starts');
  let o = await pg.evaluate(()=> ({due: av1CineOmenDue(matchState), omen: (document.querySelector('#battlefieldEl > .cn-omen') || {dataset: {}}).dataset.cine, seen: localStorage.getItem('bramblewood_cine_seen_v1')}));
  ok(o.due === 'lightning' && o.omen === 'lightning', 'Thunderstorm, round 1: the Lightning omen is on the board ' + JSON.stringify(o));
  const t0 = await pg.evaluate(()=> performance.now());
  await round();
  o = await pg.evaluate(()=> ({cine: window.__cine.slice(), seen: JSON.parse(localStorage.getItem('bramblewood_cine_seen_v1') || '[]'), log: matchState.log.filter(e=> e.type === 'fieldTick' && e.field === 'thunderstorm').length,
    omenLeft: document.querySelectorAll('#battlefieldEl > .cn-omen[data-cine="lightning"]').length, played: [...(matchState._av1Played || [])]}));
  const L = o.cine.find(c=> c.name === 'lightning');
  ok(L && L.cut === '' && o.seen.includes('lightning') && o.log >= 1 && o.played.includes('lightning'), 'Thunderstorm, round 2: the full Lightning plays in the upkeep, and it is now seen ' + JSON.stringify({L, seen: o.seen, log: o.log}));
  ok(o.omenLeft === 0, 'the omen gave way to its sequence');
  await round(); o = await pg.evaluate(()=> window.__cine.filter(c=> c.name === 'lightning').length);
  ok(o === 1, 'once a fight: round 3\'s strike keeps its own look (' + o + ' sequences)');

  // 2b. the Cold Snap (Map 0, 0-4, every 3rd round): no omen in round 1, the omen in round 2 (Wait 1), Blizzard in round 3's upkeep
  await pg.evaluate(()=>{ window.__cine.length = 0; window.__omen.length = 0; });
  ok(await start('0-4', 777), '0-4 starts');
  o = await pg.evaluate(()=> ({due: av1CineOmenDue(matchState), n: document.querySelectorAll('#battlefieldEl > .cn-omen').length}));
  ok(o.due === null && o.n === 0, 'Cold Snap, round 1: no omen yet ' + JSON.stringify(o));
  await round();
  await pg.evaluate(()=>{ const m = matchState, so = m.sideOf || (id=> id === 1 ? 'A' : 'B'); [1, 2].forEach(p=> m.engine.debugSpawnCard(m.players, so, p, 'ant-scout', 'left', m.stats, [])); renderMatchUI(); }); // a unit a side for the snap to freeze
  o = await pg.evaluate(()=> ({round: matchState.round, due: av1CineOmenDue(matchState), omen: (document.querySelector('#battlefieldEl > .cn-omen') || {dataset: {}}).dataset.cine}));
  ok(o.round === 2 && o.due === 'blizzard' && o.omen === 'blizzard', 'Cold Snap, round 2 (Wait 1 of its clock): the Blizzard omen ' + JSON.stringify(o));
  await pg.evaluate(()=> renderMatchUI()); o = await pg.evaluate(()=> ({omen: document.querySelectorAll('#battlefieldEl > .cn-omen.is-held[data-cine="blizzard"]').length, shown: window.__omen.filter(x=> x.name === 'blizzard' && !x.held).length}));
  ok(o.omen === 1 && o.shown === 1, 'a redraw keeps the omen, held, without a second fade or cue ' + JSON.stringify(o));
  await round();
  o = await pg.evaluate(()=> ({cine: window.__cine.map(c=> c.name), gim: matchState.log.filter(e=> e.type === 'bossGimmick' && e.gimmick === 'coldSnap').length}));
  ok(o.gim >= 1 && o.cine.includes('blizzard'), 'Cold Snap, round 3: Blizzard plays as the boss acts ' + JSON.stringify(o));

  // 2c. a Starfall Owl at Wait 1: the Meteor omen, then its Meteor plays the sequence in the combat
  await pg.evaluate(()=>{ window.__cine.length = 0; });
  ok(await start('1-A-2', 99), 'a fight for the Owl starts');
  o = await pg.evaluate(()=>{ const m = matchState; m._av1Played = new Set(['lightning']); const ev = []; m.engine.debugSpawnCard(m.players, m.sideOf || (id=> id === 1 ? 'A' : 'B'), 2, 'starfall-owl', 'left', m.stats, ev);
    const c = m.engine.allBoardCards(m.players[2]).find(x=> x.defId === 'starfall-owl'); if(c) c.wait = 1; renderMatchUI();
    return {due: av1CineOmenDue(m), omen: (document.querySelector('#battlefieldEl > .cn-omen') || {dataset: {}}).dataset.cine}; });
  ok(o.due === 'meteor' && o.omen === 'meteor', 'a Starfall Owl at Wait 1: the Meteor omen ' + JSON.stringify(o));
  await round();
  o = await pg.evaluate(()=> ({cine: window.__cine.map(c=> c.name), met: matchState.log.filter(e=> e.type === 'meteor').length}));
  ok(o.met === 1 && o.cine.includes('meteor'), 'its Meteor plays the sequence in the combat ' + JSON.stringify(o));

  // 3. each effect from its event: full the first time, the short cut after, once a fight
  const lens = await pg.evaluate(async([NAMES, EVENTS])=>{ const m = matchState, out = {};
    for(const k of NAMES){
      const len = a=>{ const tl = a.p && a.p.timeline; if(!tl) return null; const from = a.plan === 'cut' ? Math.max(0, tl.labels.climax - 1) : 0; return ((tl.labels.end != null ? tl.labels.end : tl.duration()) - from) / tl.timeScale(); };
      localStorage.setItem('bramblewood_cine_seen_v1', '[]'); m._av1Played = new Set(); m.speedMult = 1;
      const a1 = av1CinePlay(EVENTS[k], m); const root1 = document.querySelector('#battlefieldEl > .cn-root'); const r1 = {on: a1.on, plan: a1.plan, name: root1 && root1.dataset.cine, len: len(a1)}; if(a1.p) a1.p.stop(); await a1.done;
      const again = av1CinePlay(EVENTS[k], m).on; // the same fight: no second sequence
      m._av1Played = new Set(); const a2 = av1CinePlay(EVENTS[k], m); const r2 = {on: a2.on, plan: a2.plan, len: len(a2)}; if(a2.p) a2.p.stop(); await a2.done;
      out[k] = {r1, r2, again};
    }
    return out; }, [NAMES, EVENTS]);
  console.log('  full / cut (s): ' + NAMES.map(k=> k + ' ' + (lens[k].r1.len || 0).toFixed(1) + '/' + (lens[k].r2.len || 0).toFixed(1)).join(', '));
  for(const k of NAMES){ const x = lens[k];
    ok(x.r1.on && x.r1.plan === 'full' && x.r1.name === k && x.r1.len > 4, k + ': its event plays the full sequence the first time (' + (x.r1.len || 0).toFixed(2) + ' s)');
    ok(x.r2.on && x.r2.plan === 'cut' && x.r2.len > 1 && x.r2.len < x.r1.len * .5, k + ': the short cut after (' + (x.r2.len || 0).toFixed(2) + ' s)');
    ok(x.again === false, k + ': once a fight'); }

  // 3b. in your turn (an enemy's arrival in PvP, your own play) the sequence lets taps and drops through; in the round's fight it takes a tap to skip
  o = await pg.evaluate(async EV=>{ const m = matchState, r = {}, pe = ()=>{ const el = document.querySelector('#battlefieldEl > .cn-root'); return el ? getComputedStyle(el).pointerEvents : null; };
    const hit = ()=>{ const b = document.getElementById('battlefieldEl').getBoundingClientRect(), el = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!(el && el.closest('.cn-root')); };
    for(const res of [false, true]){ m._av1Played = new Set(); m.resolving = res; const a = av1CinePlay(EV, m); r[res ? 'fight' : 'turn'] = {pe: pe(), hit: hit()}; if(a.p) a.p.stop(); await a.done; }
    m.resolving = false; return r; }, EVENTS.tidalWave);
  ok(o.turn.pe === 'none' && !o.turn.hit && o.fight.pe === 'auto' && o.fight.hit, 'in your turn the sequence lets taps and drops through; in the fight it takes a tap ' + JSON.stringify(o));

  // 4. the settings
  o = await pg.evaluate(async EV=>{ const m = matchState, r = {};
    localStorage.setItem('bramblewood_cine_seen_v1', '[]'); m._av1Played = new Set();
    localStorage.setItem('bramblewood_fx_level', 'none'); r.none = av1CinePlay(EV, m).on; r.noneRoot = document.querySelectorAll('#battlefieldEl > .cn-root').length;
    m._av1Played = new Set(); m.round = 1; renderMatchUI(); r.noneOmen = document.querySelectorAll('#battlefieldEl > .cn-omen').length + (av1CineOmenDue(m) ? 1 : 0);
    localStorage.setItem('bramblewood_fx_level', 'high'); m._av1Played = new Set(); m.speedMult = 3; r.x3 = av1CinePlay(EV, m).on; r.x3Omen = av1CineOmenDue(m);
    m._av1Played = new Set(); m.speedMult = 2; const a = av1CinePlay(EV, m); r.x2 = a.plan; if(a.p) a.p.stop(); await a.done; m.speedMult = 1;
    return r; }, EVENTS.lightning);
  ok(o.none === false && o.noneRoot === 0 && o.noneOmen === 0, 'Effects None: no sequence, no omen ' + JSON.stringify(o));
  ok(o.x3 === false && o.x3Omen === null && o.x2 === 'cut', '3x: none; 2x: the short cut ' + JSON.stringify(o));

  // the same seeded fight, with and without the sequences: every round ends the same (the effects are visual only)
  const fight = async lvl=>{ await pg.evaluate(l=>{ localStorage.setItem('bramblewood_fx_level', l); localStorage.setItem('bramblewood_cine_seen_v1', '[]'); }, lvl); await start('1-A-2', 31337);
    const snaps = []; for(let i = 0; i < 2; i++){ await round(); snaps.push(await pg.evaluate(()=>{ const m = matchState; return JSON.stringify([m.round, m.players[1].hq.hp, m.players[2].hq.hp,
      [1, 2].map(p=> m.engine.allBoardCards(m.players[p]).map(c=> c.defId + ':' + c.hp + ':' + (c.wait|0)).sort()), m.log.filter(e=> e.type === 'hit' || e.type === 'fieldTick').length]); })); }
    return {snaps, cine: await pg.evaluate(()=> (matchState._av1Played ? [...matchState._av1Played] : []))}; };
  const A = await fight('none'), B = await fight('high');
  ok(A.snaps.join() === B.snaps.join() && B.cine.includes('lightning'), 'the same fight ends each round the same with the sequences (High) and without (None) ' + JSON.stringify({A: A.snaps, B: B.snaps, cine: B.cine}));
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
  await b.close(); srv.close();
  console.log(fail ? `av1cine: ${fail} of ${n} failed` : `av1cine: all ${n} passed`);
  process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('  x crashed', e && e.stack || e); process.exit(1); });
