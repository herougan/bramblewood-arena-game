// 2026-12-16 (package ROGUE4 = ROGUE2 stage 3): the Expedition's fight (arena_app.js ROGUE2_FIGHT block) on the real cards, road and engine:
// a fight settles into the run (Health carried, Shells, the picks; a loss ends the run, counted once); a fight closed mid-way follows the one
// rule (resumed from its snapshot, else counted lost, never fought again); a run touches no main-game wallet (ECON2B-1: the generic payers leave
// mode 'rogue' out; the fight writes nothing but the Expedition save); the save's merge key is registered after the module loads (the page's
// order: the app, then the module); a bad weekly-pick id is refused. Also: the army's copies (run levels and boons), the foe's strength share
// (EX.FOE), applyPerkRanks = the Wildpaths' perks. Reads arena_app.js, bramblewood-rogue.js, bramblewood-ghosts.js, tools/lib_bramble.js,
// bramblewood-engine.js, canonical/cards.json, canonical/map-pools.json, assemble_arena.py.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const R = require(path.join(ROOT, 'bramblewood-rogue.js')), Gh = require(path.join(ROOT, 'bramblewood-ghosts.js'));
globalThis.BramblewoodRogue = R; globalThis.BramblewoodGhosts = Gh;
const B = require(path.join(ROOT, 'tools/lib_bramble.js')), G = B.G, E = B.E;

let fails = 0, checks = 0;
function ok(cond, msg){ checks++; if(!cond){ fails++; console.log('FAIL ' + msg); } }
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
const defs = B.CARD_DEFS_BASELINE, MAINS = G.CONQUEST_MAPS.filter(m=> !m.sub);
const POOLS = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/map-pools.json'), 'utf8')).maps;
const poolOf = id=> [...new Set([].concat((POOLS[id] || {}).cards || [], (POOLS[id] || {}).special || []))];
const ctx = {defs, road: R.roadFrom(MAINS, poolOf)};

// ---- the app's run functions, cut from arena_app.js, on a stub page (localStorage, the screens) with the real fight setup (lib_bramble)
function store(){ const m = new Map(), writes = []; return {writes, getItem: k=> m.has(k) ? m.get(k) : null, setItem: (k, v)=>{ writes.push(k); m.set(k, String(v)); }, removeItem: k=> m.delete(k), keys: ()=> [...m.keys()]}; }
const NAMES = ['expeditionCtx', 'expeditionLoad', 'expeditionUpdate', 'expeditionFightRule', 'expeditionFightLost', 'startExpeditionFight', 'settleExpeditionFight', 'expeditionPickOk', 'expeditionClaimPick'];
function page(ls, over){
  const spy = {unlock: [], resumed: 0, rendered: 0};
  const env = Object.assign({localStorage: ls, referenceBaseDefs: ()=> defs, mainConquestMaps: ()=> MAINS, mapPoolIds: poolOf, dungeonDayIndex: ()=> 20437, CONQUEST_MAPS: G.CONQUEST_MAPS,
    loadResumeSnapshot: ()=> null, resumeAbandonedMatchNow: ()=>{ spy.resumed++; return true; }, expeditionFightSetup: G.expeditionFightSetup, expeditionDeal: G.expeditionDeal,
    makeSimEngine: E.makeSimEngine, getCardDefs: G.getCardDefs, seededRng: s=> Gh.mulberry32(s), matchUidOf: m=> m.matchUid || (m.matchUid = 'mTest' + (++page.n)),
    renderPlay: ()=>{ spy.rendered++; }, showVersusOpener: ()=>{}, HERO_ID: 'hero', unlockCardForPlayer: (id, src)=>{ spy.unlock.push([id, src]); return true; }}, over || {});
  const body = 'let matchState = null, currentMatchSeed = null, lastBoardSig = null, knownBoardUids = null;\n' + NAMES.map(B.grab).join('\n') +
    '\nreturn {' + NAMES.join(', ') + ', get matchState(){ return matchState; }, set matchState(v){ matchState = v; }};';
  return Object.assign(new Function(...Object.keys(env), body)(...Object.values(env)), {spy});
}
page.n = 0;
const KEY = R.KEY, save = ls=> JSON.parse(ls.getItem(KEY));
// a run standing at the first fight of Act 1 (its first row-1 fight lane)
function runAtFight(seed, starter){
  const run = R.newRun(seed, starter || 'skyward', 1000), lane = R.reachable(run).find(s=> s.kind === 'fight').lane;
  ok(R.enter(ctx, run, lane, 1001) && run.pending.k === 'fight', 'a run enters its first fight'); return run;
}
// the engine plays the match the page built (the sim's loop: your seat as the road's reference player), as resolveRound would
function playOut(m){
  const P = m.players, sideOf = m.sideOf; let over = false;
  for(let r = 1; r <= E.DRAW_ROUND_CAP && !over; r++){
    m.engine.setSuddenDeath(r >= E.SUDDEN_DEATH_ROUND, r >= E.SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1); [1, 2].forEach(p=>{ P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; });
    if(r > 1) m.engine.roundStart(P, r, sideOf, m.stats, []);
    m.engine.setAiLevel(1); m.engine.aiTakeTurn(P, sideOf, 1, m.stats, []); m.engine.setAiLevel(m.aiLevel); m.engine.aiTakeTurn(P, sideOf, 2, m.stats, []);
    over = m.engine.resolveCombat(P, sideOf, m.stats, [], r % 2 === 0 ? 1 : 2); if(over) break;
    m.engine.draw(P[1], 1, 'A', m.stats, []); m.engine.draw(P[2], 1, 'B', m.stats, []);
  }
  const a = P[1].hq.hp <= 0, b = P[2].hq.hp <= 0; m.winner = over ? (a && b ? 0 : a ? 2 : 1) : 0; m.over = true;
}

// ---- 1. a fight starts, plays and settles into the run (win: Health carried, Shells, the picks; loss: the run ends, counted once)
let won = 0, lost = 0;
for(let i = 0; i < 12 && (!won || !lost); i++){
  const ls = store(), run = runAtFight('settle' + i, ['riverbank', 'skyward', 'bogland'][i % 3]); ls.setItem(KEY, JSON.stringify({meta: R.newMeta(), run})); ls.writes.length = 0;
  const P = page(ls); ok(P.startExpeditionFight() === 'started', 'the waiting fight starts');
  const m = P.matchState, s0 = save(ls);
  ok(m && m.mode === 'rogue' && m.rogue.run === run.id && m.leaderDefId === null && s0.run.pending.live === m.matchUid, 'a rogue match, no Leader, the run marks the fight as live');
  ok(Object.keys(m.players[1].deck.concat(m.players[1].hand.map(h=> h.defId)).reduce((o, id)=> (o[id] = 1, o), {})).every(id=> /~rg\d+$/.test(id)), 'your side fights with the run\'s own copies (~rg), not the collection');
  ok(m.players[1].hq.hp === run.hp && m.players[1].hq.maxHp === run.maxHp, 'your bramble at the run\'s Health (' + m.players[1].hq.hp + '/' + m.players[1].hq.maxHp + ')');
  ok(P.startExpeditionFight() === false, 'a second start while the fight is on does nothing');
  playOut(m); const hp = Math.max(0, m.players[1].hq.hp), out = P.settleExpeditionFight(m), s1 = save(ls);
  ok(out && out.won === (m.winner === 1), 'the result settles once: ' + JSON.stringify(out));
  ok(P.settleExpeditionFight(m) === null && JSON.stringify(save(ls)) === JSON.stringify(s1), 'a second settle changes nothing');
  ok(ls.writes.every(k=> k === KEY), 'the fight writes only the Expedition save: ' + [...new Set(ls.writes)].join(', '));
  if(m.winner === 1){ won++;
    ok(s1.run.hp === Math.min(run.maxHp, hp) && s1.run.shells >= R.EX.SHELLS.fight[0] && s1.run.pending.k === 'steps' && s1.run.pending.steps[0].t === 'card', 'a win carries Health (' + s1.run.hp + '), pays Shells (' + s1.run.shells + ') and offers cards');
  } else { lost++;
    ok(s1.run.over === 'fell' && s1.run.hp === 0 && s1.run.counted && s1.meta.n.runs === 1, 'a loss (or a draw) ends the run, counted once (finishRun)'); }
}
ok(won && lost, 'the twelve first fights saw a win and a loss (' + won + ' / ' + lost + ')');

// ---- 2. a fight closed mid-way: one rule (resume from its snapshot, else lost; never started again)
{ const rule = (run, snap)=> page(store()).expeditionFightRule(run, snap), r0 = runAtFight('rule1');
  ok(rule(r0, null) === 'start', 'a waiting fight not yet started: start');
  const r1 = JSON.parse(JSON.stringify(r0)); r1.pending.live = 'mX';
  ok(rule(r1, {mode: 'rogue', matchUid: 'mX'}) === 'resume', 'started, its snapshot there: resume');
  ok(rule(r1, null) === 'lost' && rule(r1, {mode: 'rogue', matchUid: 'mY'}) === 'lost' && rule(r1, {mode: 'conquest', matchUid: 'mX'}) === 'lost', 'started, no snapshot of it: lost');
  ok(rule(Object.assign({}, r1, {pending: null}), null) === null && rule(Object.assign({}, r1, {over: 'fell'}), null) === null, 'no fight waiting: nothing');
  // the page: start, then a refresh (a new page on the same storage)
  const ls = store(); ls.setItem(KEY, JSON.stringify({meta: R.newMeta(), run: r0}));
  const P1 = page(ls); ok(P1.startExpeditionFight() === 'started', 'started'); const uid = P1.matchState.matchUid, before = ls.getItem(KEY);
  const snapOf = u=> ({mode: 'rogue', matchUid: u, players: {}});
  const P2 = page(ls, {loadResumeSnapshot: ()=> snapOf(uid)}); ok(P2.startExpeditionFight() === 'resumed' && P2.spy.resumed === 1 && ls.getItem(KEY) === before, 'after a refresh with its snapshot: resumed, the run untouched');
  const P3 = page(ls, {loadResumeSnapshot: ()=> snapOf('mOther')}); ok(P3.startExpeditionFight() === 'lost' && P3.spy.resumed === 0 && P3.spy.rendered === 0, 'after a refresh whose snapshot is another fight\'s: lost, not started again');
  const s = save(ls); ok(s.run.over === 'fell' && s.run.counted && s.meta.n.runs === 1, 'the run ends and is counted');
  ok(page(ls).startExpeditionFight() === false, 'nothing to start after that');
  const ls2 = store(); const r2 = JSON.parse(JSON.stringify(r0)); r2.pending.live = 'mGone'; ls2.setItem(KEY, JSON.stringify({meta: R.newMeta(), run: r2}));
  const P4 = page(ls2, {resumeAbandonedMatchNow: ()=> false, loadResumeSnapshot: ()=> snapOf('mGone')}); ok(P4.startExpeditionFight() === 'lost', 'a snapshot that fails to load: lost'); }
// the resume path keeps the run's seed and field (arena_app.js resumeAbandonedMatchNow), and the mode is resumable
ok(/snap\.rogue \? seededRng\(hashStr\(snap\.rogue\.seed \+ ':' \+ \(snap\.round \|\| 1\)\)\)/.test(app) && /\(snap\.rogue && snap\.rogue\.rules\)/.test(app), 'a resumed Expedition fight uses the stop\'s seed and the run\'s field');
const setOf = name=> new Set(vm.runInNewContext(app.match(new RegExp('const ' + name + ' = (new Set\\(\\[[^\\]]*\\]\\))'))[1].replace(/\/\*[\s\S]*?\*\//g, '')));
ok(setOf('RESUMABLE_MODES').has('rogue') && /const RESUME_FIELDS = \[[^\]]*'rogue'/.test(app), 'rogue is resumable and its fields saved');

// ---- 3. no main-game wallet (ECON2B-1): the generic end-of-fight payers leave mode 'rogue' out
ok(!setOf('QUEST_COUNTING_MODES').has('rogue'), 'no XP, quest counters or recent opponents');
ok(setOf('COS2_UNCOUNTED').has('rogue'), 'no profile stats or skirmish cosmetics (cos2FightEnd)');
ok(!setOf('ENEMY_BEHAVIOUR_MODES').has('rogue') && !setOf('ITEM_PVE_MODES').has('rogue'), 'no draw offers (a draw would end the run) and no field-kit items from the main game');
ok(setOf('FORFEIT_MODES').has('rogue'), 'a forfeit is a loss');
{ const line = app.split('\n').find(l=> /recordMatchResult\(m\.winner, m\.mode\)/.test(l)); ok(line && /m\.mode!=='rogue'/.test(line), 'no win / loss ledger (recordMatchResult)'); }
{ const line = app.split('\n').find(l=> /heroAwardBattle\(m\)/.test(l) && /includes\(m\.mode\)/.test(l)); ok(line && /'rogue'\]\.includes/.test(line), 'no Hero XP'); }
{ const line = app.split('\n').find(l=> /\) logMatchHistory\(m\);/.test(l)); ok(line && /m\.mode!=='rogue'/.test(line), 'no match history row (no server calls)'); }
ok(/function recordCardStatsForMatch\(m\)\{[\s\S]{0,200}m\.mode === 'rogue'/.test(app), 'no card records');
ok(/function noteSighted\(defIds\)\{\n  if\(!defIds \|\| \(matchState && \(matchState\.fxLib \|\| matchState\.mode === 'rogue'\)\)\) return;/.test(app), 'no Codex sightings (spec 12)');
ok(/function settleBlossoms\(m\)\{\n  if\(!m \|\| m\.blossomsSettled \|\| m\.mode !== 'conquest'/.test(app), 'no Briar Blossoms (conquest only)');
ok(/m\.winner = \(m\.forcedWinner!=null\)[^\n]*\n    if\(m\.mode === 'rogue'\) settleExpeditionFight\(m\);/.test(app), 'the result goes into the run as soon as it is decided');
ok(/if\(mode==='rogue'\)\{ endMatch\(\); return; \}/.test(app), 'the results\' button never plays the same stop again');

// ---- 4. the save's merge key: registered after the module loads (the page's order: the app script, then the module at its end)
ok(/app_src \+= "\\n" \+ open\(SCRATCH \+ "bramblewood-rogue\.js"/.test(fs.readFileSync(path.join(ROOT, 'assemble_arena.py'), 'utf8')), 'the build puts the module after the app');
(async ()=>{
  const reg = B.grab('expeditionRegisterSave'), line = 'Promise.resolve().then(expeditionRegisterSave);';
  ok(app.includes(reg + '\n' + line), 'the app registers on a microtask, not at once');
  const sb = {console}; vm.createContext(sb);
  vm.runInContext('var PROGRESS_KEYS = [], PROGRESS_MERGE_KEYS = {}; var early = false;\n' + reg + '\n' + line + '\nearly = PROGRESS_KEYS.length > 0;\n' + fs.readFileSync(path.join(ROOT, 'bramblewood-rogue.js'), 'utf8'), sb);
  ok(sb.early === false && typeof sb.BramblewoodRogue === 'object', 'nothing registered while the script runs; the module is there by its end');
  await new Promise(r=> setImmediate(r));
  ok(sb.PROGRESS_KEYS.includes(KEY) && sb.PROGRESS_MERGE_KEYS[KEY] === sb.BramblewoodRogue.mergeSave, 'after load: the key is in the progress blob with its merge');
  ok(vm.runInContext('expeditionRegisterSave() && PROGRESS_KEYS.filter(k=> k === "' + KEY + '").length === 1', sb), 'registering again adds no second key');
  const sb2 = {console}; vm.createContext(sb2); vm.runInContext('var PROGRESS_KEYS = [], PROGRESS_MERGE_KEYS = {};\n' + reg + '\nvar r = expeditionRegisterSave();', sb2);
  ok(sb2.r === false && !sb2.PROGRESS_KEYS.length, 'without the module nothing is registered (no crash)');
  // a guest's run survives the pull into an account that has none (the merge the pull runs)
  const guest = JSON.stringify({meta: R.newMeta(), run: runAtFight('guest')}), merged = JSON.parse(sb.PROGRESS_MERGE_KEYS[KEY](guest, JSON.stringify({meta: R.newMeta(), run: null})));
  ok(merged.run && merged.run.id === JSON.parse(guest).run.id, 'a guest\'s run is kept by the pull\'s merge');
  ok(/if\(m != null && m !== mine\)\{ localStorage\.setItem\(k, m\); expeditionSaveChanged\(k\); \}/.test(app) && /merge\(localStorage\.getItem\(k\), v\) : v\); expeditionSaveChanged\(k\);/.test(app), 'a pull or union that changes the save tells the open screen to read it again');
  finish();
})();

// ---- 5. the week's pick: a bad id is refused (the pick stays), a good one granted once
{ const ls = store(), meta = R.newMeta(), P = page(ls), put = o=>{ meta.pick = {week: 2919, o}; ls.setItem(KEY, JSON.stringify({meta, run: null})); };
  put(['bee-swarmling', 'no-such-card', 'wandering-traveller']); // a token, an unknown id, a Leader
  [0, 1, 2, 3, -1, 'x'].forEach(i=> ok(P.expeditionClaimPick(i) === null, 'pick ' + i + ' (' + meta.pick.o[i] + ') refused'));
  ok(!P.spy.unlock.length && save(ls).meta.pick && save(ls).meta.pick.o.length === 3, 'nothing granted, the pick still waits');
  put(['hero', 'constructor', 'kittiwake-flock']);
  ok(P.expeditionClaimPick(0) === null && P.expeditionClaimPick(1) === null && !P.spy.unlock.length, 'the Hero and a prototype key refused');
  ok(P.expeditionPickOk('kittiwake-flock') && !P.expeditionPickOk('alpha-howler') && !P.expeditionPickOk('__proto__'), 'a run card passes; a Leader and a prototype key do not');
  ok(P.expeditionClaimPick(2) === 'kittiwake-flock' && P.spy.unlock.length === 1 && P.spy.unlock[0][1] === 'expedition', 'a good id is granted once, through unlockCardForPlayer');
  const s = save(ls); ok(s.meta.pick === null && s.meta.n.pickWeek === 2919 && P.expeditionClaimPick(2) === null && P.spy.unlock.length === 1, 'the week is claimed; no second grant'); }

// ---- 6. the army's copies, the foe's share, the relics as perks
{ const run = runAtFight('army'); run.levels['kittiwake-flock'] = 3; run.patches['kittiwake-flock'] = {atk: 2, hp: 2, add: {thorns: 2}};
  G.resetOverlay(); const f = G.expeditionFightSetup(run), d = G.getCardDefs()['kittiwake-flock~rg3'], st = G.statsAtLevel(defs['kittiwake-flock'], 3);
  ok(f.mine['kittiwake-flock~rg3'] === run.army['kittiwake-flock'] && d && d.attack === st.attack + 2 && d.health === st.health + 2 && d.effects.thorns === 2 && d.derivedFrom === 'kittiwake-flock', 'a card fights at the run\'s level for it, with its boon (' + (d && d.attack + '/' + d.health) + ')');
  const keep = R.EX.FOE; R.EX.FOE = {fight: 1}; G.resetOverlay(); const f1 = G.expeditionFightSetup(run);
  ok(Object.keys(f1.enemyDeck).every(id=> !/~fo/.test(id)), 'EX.FOE 1: the foe as the road builds it');
  R.EX.FOE = {fight: [0.5, 1, 1]}; G.resetOverlay(); const h = G.expeditionFightSetup(run), defs2 = G.getCardDefs(); R.EX.FOE = keep;
  ok(Object.keys(h.enemyDeck).every(id=> /~fo50$/.test(id)) && Object.keys(h.enemyDeck).every(id=>{ const w = defs2[id], b = defs2[id.replace(/~fo50$/, '')]; return b.health == null || w.health === Math.max(1, Math.round(b.health * 0.5)); }), 'EX.FOE: the foe\'s units at the share (Act 1 of a per-act list)');
  ok(h.sc.character.health === Math.max(1, Math.round(f1.sc.character.health * 0.5)) && h.sc.shield === (f1.setup.hq.shieldLayers || []).reduce((a, v)=> a + Math.max(1, Math.round(v * 0.5)), 0), 'EX.FOE: and its bramble (Health and Shield)'); }
{ const src = B.grab('applyWildpathPerks'); ok(/^function applyWildpathPerks\(engine, pl, stats\)\{ applyPerkRanks\(wildpathRanks\(\), engine, pl, stats\); \}$/.test(src), 'the Wildpaths call applyPerkRanks with their own ranks (unchanged)');
  const eng = E.makeSimEngine(defs, Gh.mulberry32(1), {}), pl = eng.newPlayer(1, {'kittiwake-flock': 10}, {id: 'castle', health: 40}); eng.draw(pl, 3, 'A', {}, []);
  G.applyPerkRanks({r1: 3, b1: 2, b2: 1, t7: 1, r6: 1}, eng, pl, {});
  ok(pl.hq.maxHp === 46 && pl.lumber === 2 && pl.hand.length === 4 && pl.perks.crown && pl.perks.ward, 'relic ranks give the perks (Deep Foundations +6, Forager, Keen Eye, Crown of Thorns, Unmoving)');
  const run = R.newRun('rel', 'skyward', 1); run.relics = ['r1', 'oldMap']; ok(JSON.stringify(R.relicRanks(run)) === '{"r1":3}', 'an app-only relic gives no perk'); }

function finish(){ console.log((fails ? 'FAIL' : 'ok') + ' rogue4: ' + checks + ' checks, ' + fails + ' failed'); process.exit(fails ? 1 : 0); }
