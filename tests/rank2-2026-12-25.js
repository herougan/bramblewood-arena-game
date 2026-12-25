#!/usr/bin/env node
// 2026-12-25 (package RANK2, release gate G6): the ranks as the page keeps them (bramblewood-rank-ui.js over bramblewood-rank.js):
//   A. no browser: placement (3 fights, the 4th), the climb and its reasons, promotion, the demotion guards, the monthly reset, the merge of two
//      devices, a broken save, the server path (one report, a lost network, offline, too fast), the SQL's constants = canonical/ranks.json, the board's tie order;
//      a small population through tools/rank/sim.js (the same module). RANK2_PG=1 also runs supabase/proposed/rank2-check/check_local.sh.
//   B. the Ranking page's states in the built game at 390: placement, ranked, no server yet, loading, error, empty, group, world; the Expedition's
//      profile and end screen; RANK2_SHOTS=<dir> writes pictures.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process'), ROOT = path.join(__dirname, '..');
let n = 0, fail = 0; const ok = (c, m)=>{ n++; if(!c) fail++; console.log((c ? '  ok   ' : '  FAIL ') + m); };
const read = f=> fs.readFileSync(path.join(ROOT, f), 'utf8'), RK = require(path.join(ROOT, 'bramblewood-rank.js')), CFG = JSON.parse(read('canonical/ranks.json'));
const app = read('arena_app.js'), ui = read('bramblewood-rank-ui.js'), block = ui.slice(ui.indexOf('// RANK2:BEGIN'), ui.indexOf('// RANK2:END'));

function page(over){
  const mem = {}, moments = [], calls = [];
  const c = Object.assign({BramblewoodRank: RK, PROGRESS_KEYS: [], PROGRESS_MERGE_KEYS: {}, myRating: 1500, RANK_MEAN: 1500, sbClient: null, signed: false, currentTab: '', console, Math, Date, JSON, Object, Array, String, Number, setTimeout,
    localStorage: {getItem: k=> k in mem ? mem[k] : null, setItem: (k, v)=>{ mem[k] = String(v); }}, _t: x=> x, TX: (k, v)=> k + (v ? JSON.stringify(v) : ''), escapeHtml: String, escapeAttr: String,
    dopaRankNote: (a, b, big)=> moments.push([a.label, b.label, big]), rpcMissing: e=> e && e.code === 'PGRST202', document: {getElementById: ()=> null}}, over || {});
  c.isSignedIn = ()=> c.signed; vm.createContext(c); vm.runInContext(block + '\nthis.api = {rankLoad, rankSave, rankState, rankFinish, rankOpen, rankOutHTML, rankMerge, rankParse, rankLabel, rankAtLeastName, rankRunDone, rankFlush, rankPoolRating, rankFromRating};', c);
  return {c, mem, moments, calls, a: c.api, save: ()=> JSON.parse(mem.bramblewood_rank_v1 || '{}')};
}
const plain = x=> JSON.parse(JSON.stringify(x)), sum = o=> o.why.reduce((a, w)=> a + w[1], 0);

async function units(){
  console.log('A. the rank on this device');
  { const p = page(), a = p.a; let o = a.rankFinish('collection', 'm1', 1); ok(o.a.lv === 0 && o.a.n === 1 && o.a.max === 3 && /ui\.rank2-place/.test(a.rankOutHTML(o)), 'fight 1: placement 1/3, no points shown');
    a.rankFinish('collection', 'm2', 1); o = a.rankFinish('collection', 'm3', 1); ok(o.a.lv > 0 && p.save().collection.pts <= 499, `three wins place (${a.rankLabel('collection')}), never above Grove`);
    ok(p.moments.length === 1 && p.moments[0][0] === '?' && p.moments[0][2] === true, 'the placement plays the big moment once');
    const q = page(); q.a.rankFinish('collection', 'm1', 1); q.a.rankFinish('collection', 'm2', 1); o = q.a.rankFinish('collection', 'm3', -1); ok(o.a.lv === 0 && o.a.max === 4 && o.a.final, 'win, win, loss: one final fight decides');
    q.a.rankFinish('collection', 'm4', 0); ok(q.save().collection.placement.games.length === 3, 'a draw moves nothing'); }
  const at = (pts, extra, p)=>{ p = p || page(); p.a.rankSave({last: {}, open: {}, wait: {}, collection: Object.assign(RK.newState('collection', new Date().toISOString().slice(0, 7)), {pts, placement: null, held: RK.tierOf(pts)}, extra)}); return p; };
  { let p = at(355), o = p.a.rankFinish('collection', 'x', 1); ok(o.d === Math.round(p.save().collection.pts) - 355 && o.d > 0 && sum(o) === o.d && o.why.map(w=> w[0]).join() === 'win,climb', `a win at Thicket: +${o.d} = ${JSON.stringify(o.why)}`);
    p = at(655); o = p.a.rankFinish('collection', 'x', -1); ok(o.d < 0 && sum(o) === o.d && o.why[0][0] === 'loss' && o.why[1][0] === 'high', `a loss at Elderwood: ${o.d} = ${JSON.stringify(o.why)}`);
    p = at(355, {streak: 2}); o = p.a.rankFinish('collection', 'x', 1); ok(sum(o) === o.d && o.why.some(w=> w[0] === 'bonus' && w[1] === 13), 'the third win in a row names its bonus');
    p = at(395); o = p.a.rankFinish('collection', 'x', 1); ok(o.b.lv === 4 && o.a.lv === 5 && p.moments[0][2] === true && /Grove/.test(p.moments[0][1]), 'promotion to Grove plays the big moment');
    o = p.a.rankFinish('collection', 'y', -1); o = p.a.rankFinish('collection', 'z', -1); ok(o.a.lv === 5 && p.save().collection.pts >= 400 && o.why.some(w=> w[0] === 'guard' && w[1] > 0), 'the shield after a promotion holds the tier, and says so');
    p = at(601); o = p.a.rankFinish('collection', 'x', -1); ok(o.a.tier === 7 && o.a.step === 1 && p.save().collection.pts < 600, 'one loss under the floor: the shown tier holds'); for(let i = 0; i < 4; i++) o = p.a.rankFinish('collection', 'l' + i, -1); ok(o.a.tier === 6, 'a real slide demotes, one tier');
    p = at(302, {floor: 300}); for(let i = 0; i < 6; i++) o = p.a.rankFinish('collection', 'l' + i, -1); ok(p.save().collection.pts === 300, 'Thicket once reached is a floor this month'); }
  { const last = m=>{ const d = new Date(); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - m, 1)).toISOString().slice(0, 7); }, res = pts=>{ const st = at(pts, {season: last(1)}).a.rankState('collection'); return st.pts == null ? '?' : RK.tierOf(st.pts); };
    ok([1050, 855, 755, 655, 555, 455, 355, 255, 155, 55].map(res).join() === '5,5,5,4,4,3,2,1,?,?', 'the monthly reset: 8-10 to 5, 6-7 to 4, 5 to 3, 4 to 2, 3 to 1, 1-2 to placement');
    const p = page(); p.a.rankSave({last: {}, open: {}, wait: {}, expedition: Object.assign(RK.newState('expedition', last(3)), {pts: 755, placement: null, held: 8})}); ok(p.a.rankState('expedition').pts === 755, 'the Expedition never resets'); }
  { const p = page(), run = {id: 'abc@170', wins: 7, fights: 9}; p.a.rankRunDone(run); ok(run.rank.a.n === 1 && p.save().expedition.placement.games[0].wins === 7, 'an ended run counts its wins'); p.a.rankRunDone(run); ok(p.save().expedition.placement.games.length === 1, 'and once');
    const none = {id: 'q', wins: 0, fights: 0}; p.a.rankRunDone(none); ok(!none.rank, 'a run left before its first fight moves nothing'); }
  { const old = page({myRating: 1770}); ok(old.a.rankState('collection').placement.prior.mu === 600 && old.a.rankPoolRating() > 1500, 'an old rating is the placement\'s first guess');
    const p = at(805); ok(p.a.rankAtLeastName('Thicket') && !p.a.rankAtLeastName('Starwood'), 'rank cosmetics read the new ladder by name');
    const A = JSON.stringify({collection: Object.assign(RK.newState('collection', '2026-12'), {pts: 500, placement: null, games: 4})}), B = JSON.stringify({collection: Object.assign(RK.newState('collection', '2026-12'), {pts: 400, placement: null, games: 9})});
    ok(JSON.parse(p.a.rankMerge(A, B)).collection.pts === 400 && JSON.parse(p.a.rankMerge(B, A)).collection.pts === 400, 'two devices: the copy with more games wins, both ways');
    ok(['', 'x', '[]', '{"collection":{"kind":"collection","season":"2026-12","pts":"no"}}', '{"collection":7,"last":[],"wait":3}'].every(x=>{ const o = p.a.rankParse(x); return !o.collection && o.last && o.wait; }), 'a broken save reads as empty'); }

  console.log('A2. with the server');
  const srv = answers=>{ const p = page({signed: true}); p.log = []; p.c.sbClient = {rpc: (fn, args)=>{ p.log.push([fn, args]); const x = answers[fn]; return Promise.resolve(typeof x === 'function' ? x(args) : x || {data: null, error: {code: 'PGRST202'}}); }}; return p; }, tick = ()=> new Promise(r=> setTimeout(r, 5));
  const st = Object.assign(RK.newState('collection', new Date().toISOString().slice(0, 7)), {pts: 555, placement: null, held: 6});
  { const p = srv({rank_start: {data: {status: 'open'}}, rank_report: {data: Object.assign({status: 'done', state: Object.assign({}, st, {pts: 566})}, {elo: 11.7, drift: -1.25, bonus: 0, delta: 11})}}); p.c.sbClient.rpc = (rpc=> (fn, a)=> rpc(fn, a).then(x=> fn === 'rank_start' ? {data: {status: 'open', state: st}} : x))(p.c.sbClient.rpc); at(905, {}, p);
    await p.a.rankOpen('collection', 'mabc', '00000000-0000-0000-0000-000000000001'); await p.a.rankOpen('collection', 'mabc'); let got = null; const first = p.a.rankFinish('collection', 'mabc', 1, 900, o=> got = o); ok(first.note === 'counting', 'while it waits: "Counting the points"'); await tick();
    ok(got && got.b.lv === 6 && got.d === 11 && p.save().collection.pts === 566 && p.log.filter(x=> x[0] === 'rank_start').length === 1, 'the server\'s rank takes over the device\'s (905) at the start, its answer is the rank after; one start a fight');
    ok(p.log.every(([, a])=> Object.keys(a).every(k=> ['p_kind', 'p_ref', 'p_opponent', 'p_outcome'].includes(k))), 'the client sends no points at all'); }
  { let down = true; const p = srv({rank_start: {data: {status: 'open'}}, rank_report: ()=> down ? {data: null, error: {message: 'network'}} : {data: {status: 'done', state: Object.assign({}, st, {pts: 543}), elo: -13, drift: 0, bonus: 0, delta: -12}}}); at(555, {}, p);
    await p.a.rankOpen('collection', 'mnet1'); let got; p.a.rankFinish('collection', 'mnet1', -1, null, o=> got = o); await tick(); ok(got.note === 'wait' && p.save().wait.collection.ref === 'mnet1' && p.save().collection.pts === 555, 'a report the network lost is kept'); down = false; await p.a.rankFlush('collection'); ok(p.save().collection.pts === 543 && !p.save().wait.collection && p.save().last.collection.d === -12, 'and sent later, once'); }
  { const p = srv({rank_start: {data: null, error: {message: 'network'}}}); at(555, {}, p); const s = p.save(); s.srv = 1; p.mem.bramblewood_rank_v1 = JSON.stringify(s); await p.a.rankOpen('collection', 'moff1'); ok(p.a.rankFinish('collection', 'moff1', -1).note === 'offline' && p.save().collection.pts === 555, 'started without the server: the rank stays as it is'); }
  { const p = srv({rank_start: {data: {status: 'open'}}, rank_report: {data: {status: 'done', already: true, state: Object.assign({}, st, {pts: 566}), elo: 11.7, drift: -1.25, bonus: 0, delta: 11}}}); at(555, {}, p); const s = p.save(); s.wait.collection = {ref: 'mlost', outcome: 1}; p.mem.bramblewood_rank_v1 = JSON.stringify(s); await p.a.rankFlush('collection'); ok(p.save().collection.pts === 566 && p.save().last.collection.d === 11 && !p.save().wait.collection, 'an answer lost on the way back is read again, not counted again');
    const q = srv({rank_start: {data: {status: 'open', state: RK.newState('collection', st.season)}}, rank_report: {data: {status: 'done', state: Object.assign(RK.newState('collection', st.season), {placement: {games: [{opp: 425, s: 0}], prior: {mu: 400, sd: 250}}}), placed: false}}}); at(905, {}, q); await q.a.rankOpen('collection', 'mfirst'); let got; q.a.rankFinish('collection', 'mfirst', -1, null, o=> got = o); await tick(); ok(got.a.n === 1 && got.d == null && !q.moments.length, 'the first fight after the server opens is placement 1/3, never a drop'); }
  { const p = srv({}); at(355, {}, p); await p.a.rankOpen('collection', 'mloc1'); const o = p.a.rankFinish('collection', 'mloc1', 1); ok(o.d > 0, 'signed in, the SQL not applied: the rank on this device goes on'); }
  { const p = srv({rank_start: {data: {status: 'open'}}, rank_report: {data: {status: 'done', refused: 'fast'}}}); at(355, {}, p); await p.a.rankOpen('collection', 'mfast'); let got; p.a.rankFinish('collection', 'mfast', 1, null, o=> got = o); await tick(); ok(got.note === 'fast' && p.save().collection.pts === 355, 'a win the server calls too quick is said, not counted'); }

  console.log('A3. the SQL, the simulation, the wiring');
  const sql = read('supabase/proposed/20261225_rank2.sql'), m = /values \(1,\s*'(\{.*\})'::jsonb,\s*\n/.exec(sql), strip = c=>{ const o = plain(c); delete o.note; delete o.ladder.names; delete o.ladder.top.name; return o; };
  ok(m && JSON.stringify(JSON.parse(m[1])) === JSON.stringify(strip(CFG)), 'rank_config.cfg is canonical/ranks.json without its names');
  ok((sql.match(/order by o\.pts desc, o\.reached_at, o\.profile_id/g) || []).length === 3 && /\(o\.reached_at, o\.profile_id\) < \(r\.reached_at, r\.profile_id\)/.test(sql), 'ties: more points, then who got there first, then the id, on every board');
  ok(/revoke all on public\.rank_config, public\.player_ranks/.test(sql) && !/create policy/.test(sql) && !/grant (select|insert|update|delete)/i.test(sql), 'no client reads or writes a rank table');
  const sim = cp.spawnSync('node', [path.join(ROOT, 'tools/rank/sim.js'), '--kind', 'collection', '--players', '500', '--days', '180', '--seed', '3'], {encoding: 'utf8', timeout: 240000}); ok(sim.status === 0 && /Heartwood|T6|6:/.test(sim.stdout), 'tools/rank/sim.js runs a population through the same module');
  ok(/rankOpen\('collection', matchUidOf\(matchState\)/.test(app) && /rankFinish\('collection', matchUidOf\(m\)/.test(app) && /rankRunDone\(s\.run\)/.test(app) && /rankOpen\('expedition', run\.id\)/.test(app), 'a stranger fight and an Expedition run open and close their event');
  if(process.env.RANK2_PG){ const r = cp.spawnSync('bash', [path.join(ROOT, 'supabase/proposed/rank2-check/check_local.sh')], {encoding: 'utf8', timeout: 300000}); ok(/RANK2 PASS/.test(r.stdout), 'the proposal on a local Postgres: ' + (r.stdout || '').trim().split('\n').pop()); }
}

async function browser(){
  console.log('B. in the built game');
  const K = require('./lib/music2kit.js'), {chromium} = K.playwright(), exe = K.chromium(), shots = process.env.RANK2_SHOTS;
  const b = await chromium.launch({headless: true, executablePath: exe, args: ['--no-sandbox']});
  try{ for(const [w, h] of shots ? [[390, 844], [1366, 860]] : [[390, 844]]){
    const pg = await b.newPage({viewport: {width: w, height: h}}), errs = []; pg.on('pageerror', e=> errs.push(e.message));
    await pg.route(/^https?:\/\/(?!localhost)/, r=> r.abort()); // nothing live
    await pg.addInitScript(()=>{ if(sessionStorage.seeded) return; sessionStorage.seeded = 1; localStorage.setItem('bramblewood_arena_tutorial_done', '1'); localStorage.setItem('bramblewood_tutorial2_done_v1', '1'); localStorage.setItem('bramblewood_arena_profile', JSON.stringify({name: 'Fern'})); });
    await pg.goto('file://' + path.join(ROOT, 'index.html')); await pg.waitForFunction(()=> typeof switchTab === 'function' && typeof renderRanking === 'function' && typeof BramblewoodRank === 'object', null, {timeout: 60000}); await pg.evaluate(()=> FEATURE_SPOTS.forEach(x=> unlockFeature(x.key))); await pg.waitForTimeout(1500);
    const shot = async name=>{ if(!shots) return; await pg.evaluate(()=>{ document.querySelectorAll('#splashScreen, #factionScreen, .name-prompt-overlay, .toast, #dialogueDock, .fxv-dp').forEach(e=> e.style.display = 'none'); }); await pg.waitForTimeout(400); await pg.screenshot({path: path.join(shots, `${name}-${w}.png`), fullPage: true}); };
    const show = async o=> pg.evaluate(o=>{ const month = new Date().toISOString().slice(0, 7), st = BramblewoodRank.newState('collection', month);
      if(o.pts != null) Object.assign(st, {pts: o.pts, placement: null, held: BramblewoodRank.tierOf(o.pts), soft: o.soft ? {step: BramblewoodRank.stepIndex(o.pts)} : null}); if(o.games) st.placement.games = o.games;
      window.isSignedIn = ()=> !!o.signed; try{ isSignedIn = window.isSignedIn; }catch(e){}
      rankSave({last: o.last ? {collection: o.last} : {}, open: {}, wait: {}, collection: st}); rankMissing = !!o.missing; rankHomeErr = {collection: !!o.err}; rankHome = o.home ? {collection: o.home} : {}; rankHomeAt = {collection: o.busy ? 'busy' : Date.now()}; rankTab = o.tab || 'group';
      currentTab === 'ranking' ? renderRanking() : switchTab('ranking'); rankHomeAt = {collection: o.busy ? 'busy' : Date.now()};
      const v = document.getElementById('view-ranking'), small = [...v.querySelectorAll('button')].filter(x=> x.getClientRects().length && x.getBoundingClientRect().height < 43.5).map(x=> x.textContent.trim());
      return {t: v.innerText, small, over: document.documentElement.scrollWidth > innerWidth + 1, li: v.querySelectorAll('.uwr-ladder li').length, me: v.querySelectorAll('.uwr-list .is-me, .uwr-podium .is-me').length}; }, o);
    const names = ['Hazel', 'Sorrel', 'Bracken', 'Fern', 'Alder', 'Teasel', 'Rowan', 'Moss', 'Juniper', 'Clover', 'Linden'], row = (i, top)=>{ const pts = Math.round((top || 588) - i * 14), r = RK.rankOf(pts); return {n: i + 1, name: names[i % 11], pts, shown: {lv: r.top ? 11 : r.tier, tier: r.tier, step: r.step, top: r.top}, me: i === 3}; };
    const home = {top: 1, me: {place: 4}, world: names.map((_, i)=> row(i, 1010)), group: {tier: 6, rows: names.map((_, i)=> row(i))}};
    let r = await show({missing: true, games: [{opp: 425, s: 1}]}); ok(/Placement 1\/3/.test(r.t) && /not open yet/.test(r.t) && /Guest/.test(r.t) && r.li === 11, `${w}: a guest in placement; the boards say they are not open yet`); ok(!r.small.length && !r.over, `${w}: every button 44 px, nothing wider than the screen ${JSON.stringify(r.small)}`); await shot('ranking-placement');
    r = await show({missing: true, games: [{opp: 425, s: 1}, {opp: 465, s: 1}, {opp: 495, s: 0}]}); ok(/One final fight decides/.test(r.t), 'the 4th fight is announced');
    r = await show({missing: true, pts: 380, soft: true}); ok(/Acorn/.test(r.t) && !/380/.test(r.t), 'the soft display: plain Acorn, the points kept back');
    r = await show({signed: true, busy: true, pts: 546}); ok(/Loading the board/.test(r.t), 'loading');
    r = await show({signed: true, err: true, pts: 546}); ok(/Couldn't load/.test(r.t) && /Retry|try again/i.test(r.t), 'an error with a retry, never "no one"'); await shot('ranking-error');
    r = await show({signed: true, pts: 546, home: {world: [], group: null, me: {place: null}, top: 1}, tab: 'world'}); ok(/Be the first/.test(r.t), 'an empty board');
    r = await show({signed: true, home: {world: [], group: null, me: {place: null}, top: 1}}); ok(/Finish placement/.test(r.t), 'the group waits for placement');
    r = await show({signed: true, pts: 546, home, last: {b: {lv: 6, tier: 6, step: 4}, a: {lv: 6, tier: 6, step: 5}, d: 12, why: [['win', 13], ['high', -1]]}}); ok(/Heartwood 5/.test(r.t) && /54 to Elderwood/.test(r.t) && /▲\s*12/.test(r.t) && /Win \+13/.test(r.t) && /High tier −1/.test(r.t) && r.me === 1, 'ranked: tier, points to the next, the last fight and why, your row in the group'); await shot('ranking-group');
    await pg.click('[data-rank2-tab="world"]'); const wt = await pg.evaluate(()=> document.querySelector('.uwr-podium').innerText + '|' + document.querySelector('.uwr-podium .uwr-dot').title); ok(/1010/.test(wt) && /Evergreen #1/.test(wt), 'the World tab: the top band numbered'); await shot('ranking-world');
    // the Expedition: its profile and a run's end
    const ex = await pg.evaluate(async()=>{ const s = rankLoad(), st = BramblewoodRank.newState('expedition', new Date().toISOString().slice(0, 7)); s.expedition = Object.assign(st, {pts: 455, placement: null, held: 5}); rankSave(s);
      homeGo('play', 'expedition'); await new Promise(r=> setTimeout(r, 2500)); expView = 'profile'; renderExpeditionSubTab(document.getElementById('playSubBody')); await new Promise(r=> setTimeout(r, 300)); const e = document.querySelector('.rank2-ex'); return e ? e.innerText : ''; });
    ok(/Grove 6/.test(ex) && /455 points/.test(ex), `the Expedition's profile shows its own rank (${ex.replace(/\n/g, ' ')})`); await shot('expedition-profile');
    const end = await pg.evaluate(async()=>{ expeditionStartRun((R, now)=> R.newRun('rank2seed', null, now, R.LOOP_V, dungeonDayIndex(), {unlocked: expUnlocked(expeditionLoad().meta), ranked: false}));
      expeditionUpdate(s=>{ Object.assign(s.run, {wins: 8, losses: 3, fights: 11, hearts: 0, over: 'fell', leader: 'wandering-traveller', pending: null}); return true; }); expView = 'play'; renderExpeditionSubTab(document.getElementById('playSubBody')); await new Promise(r=> setTimeout(r, 400));
      const e = document.querySelector('.rank2-res'); return {t: e ? e.innerText : '', rank: expeditionLoad().run.rank, pts: rankState('expedition').pts}; });
    ok(/Grove/.test(end.t) && end.rank && end.rank.d > 0 && Math.abs(end.pts - 455 - end.rank.d) <= 1, `a run's end shows the change (${end.t.replace(/\n/g, ' ')})`); await shot('expedition-end');
    // a real stranger fight, forced to a win at the end of its round: its results name the change, one placement fight is spent
    await pg.evaluate(async()=>{ window.isSignedIn = ()=> false; const s = rankLoad(), st = BramblewoodRank.newState('collection', new Date().toISOString().slice(0, 7)); s.collection = Object.assign(st, {pts: 388, placement: null, held: 4, floor: 300, streak: 2}); s.last = {}; rankSave(s); rankMissing = true;
      startMatch('pvp'); for(let i = 0; i < 80 && !(matchState && matchState.mode === 'pvp' && document.querySelector('#view-play .hq, .battlefield')); i++) await new Promise(r=> setTimeout(r, 150)); await new Promise(r=> setTimeout(r, 3500)); });
    const open = await pg.evaluate(()=>{ const o = rankLoad().open.collection; return {mode: matchState && matchState.mode, same: !!o && !!matchState && o.ref === matchState.matchUid, how: o && o.how}; });
    ok(open.mode === 'pvp' && open.same && open.how === 'local', 'a stranger fight opens its event ' + JSON.stringify(open));
    await pg.evaluate(async()=>{ const m = matchState; m.players[2].hq.shield = 0; m.players[2].hq.hp = 0; m.forcedWinner = 1; const w = await resolveRoundCore(m, []); m.over = true; m.winner = w == null ? 1 : w; renderPlay(); });
    await pg.waitForSelector('.winloss-card .rank2-res', {timeout: 20000}); await pg.waitForTimeout(1200); const res = await pg.evaluate(()=>({t: document.querySelector('.winloss-card .rank2-res').innerText, pts: rankState('collection').pts, big: null})); ok(/Grove 1|Grove 2/.test(res.t) && /Win \+/.test(res.t) && /Bonus \+/.test(res.t) && res.pts > 400, `its results: ${res.t.replace(/\n/g, ' ')}`);
    if(shots) await pg.screenshot({path: path.join(shots, `results-${w}.png`)}); await pg.waitForFunction(()=> FX.V.dopaState().open, null, {timeout: 12000}).catch(()=>{}); ok(await pg.evaluate(()=> FX.V.dopaState().kind) === 'rankUp', 'the promotion\'s moment plays over the results'); await pg.waitForTimeout(2600); if(shots) await pg.screenshot({path: path.join(shots, `rankup-${w}.png`)});
    if(shots) await pg.evaluate(()=>{ FX.V.dopaStop(); endMatch(); homeGo('play', 'arena'); }), await pg.waitForTimeout(1200), await shot('arena');
    ok(!errs.length, 'no page error ' + errs.slice(0, 2).join(' | ')); await pg.close();
  } } finally { await b.close(); }
}
(async()=>{ await units(); if(!process.env.RANK2_NO_BROWSER) await browser(); console.log(fail ? `rank2: ${fail} of ${n} FAILED` : `rank2: ${n} checks passed`); process.exit(fail ? 1 : 0); })().catch(e=>{ console.log(e.stack); process.exit(1); });
