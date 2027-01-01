#!/usr/bin/env node
// 2026-12-09 (package SECDB1-CLIENT): the client side of SECDB1 #9 and #4 (live since 12-09 17:4x). Static: both live roles report through
// report_live_match_result_v2 (host in resolveRoundCore, peer when a snapshot first says over), friendly stays on v1, the host's Elo guess is
// gone, the two texts exist in all 12 packs. vm: the SECDB1C_LIVE block against a fake server (waiting -> one retry after 125 s, cancelled by a
// new match or pagehide; the rating comes from the answer; disputed; draw; rpcMissing -> v1 for the host only) and cloudPushCardLevels in
// chunks of 100 that stops at a P0001 refusal and sends the rest next save.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const fnSrc = name=>{ let i = src.indexOf(`\nfunction ${name}(`); if(i < 0) i = src.indexOf(`\nasync function ${name}(`); if(i < 0) throw new Error('no function ' + name);
  let d = 0, j = src.indexOf('{', src.indexOf(')', i)); for(let k = j; k < src.length; k++){ const ch = src[k]; if(ch === '{') d++; else if(ch === '}'){ d--; if(!d) return src.slice(i, k + 1); } } return ''; };
const between = (a, b)=>{ const i = src.indexOf(a), j = src.indexOf(b, i); if(i < 0 || j < 0) throw new Error('no block ' + a); return src.slice(i, j + b.length); };
const flush = ()=> new Promise(r=> setImmediate(r));

// ---------------------------------------------------------------- static
const hostBranch = between("} else if(m.mode==='liveRanked' && m.liveRole==='host'){\n", 'm.rewardRecorded = true;').replace(/\/\/.*$/gm, ''); // code only
const friendly = between("} else if(m.mode==='liveRanked' && m.liveRole==='host' && m.liveFriendly){", "} else if(m.mode==='liveRanked' && m.liveRole==='host'){\n");
ok(/liveReportResult\(m\);/.test(hostBranch) && !/updateRatingForRaid|cloudPushRating\(\)|myRating\s*=/.test(hostBranch), 'host (resolveRoundCore): ranked reports through liveReportResult, no local Elo, no cloudPushRating');
ok(/'report_live_match_result'/.test(friendly) && /p_player1_new_rating: null, p_player2_new_rating: null/.test(friendly), 'friendly: the host still closes it through v1, no ratings (unchanged)');
const snap = fnSrc('liveTakeState'); // 2027-01-02 (MULTI2): the part of applyLiveStateSnapshot that puts the board in place
ok(/const wasOver = m\.over;/.test(snap) && /if\(m\.over && !wasOver && !m\.liveFriendly\) liveReportResult\(m\);/.test(snap) && snap.indexOf('liveReportResult') > snap.indexOf('m.winner = snapshot.winner'), 'peer (applyLiveStateSnapshot): reports once when a ranked snapshot first says over, after the winner is read');
const block = between('// SECDB1C_LIVE:BEGIN', '// SECDB1C_LIVE:END');
ok(/'report_live_match_result_v2'/.test(block) && /LIVE_REPORT_RETRY_MS = 125000/.test(block) && !/updateRatingForRaid/.test(block), 'the block calls v2, retries at 125 s and has no client Elo');
ok((src.match(/m\.liveRatingDelta\s*=/g) || []).length === 1 && (src.match(/m\.liveRankAfter\s*=/g) || []).length === 1 && /m\.liveRatingDelta = Math\.round\(r - myRating\)/.test(fnSrc('liveTakeRating')), 'the rating shown is set in one place only (liveTakeRating, from the server)');
ok(/liveReportCancel\(\); \/\/ 2026-12-09 \(package SECDB1-CLIENT\): a new match/.test(src) && /addEventListener\('pagehide', liveReportCancel\)/.test(block), 'a new live match and pagehide cancel the retry');
ok(/const liveHTML = liveResultHTML\(m\);/.test(fnSrc('matchStatsHTML')) && /live-result/.test(fnSrc('liveResultHTML')) && /results\.secdb1-waiting/.test(fnSrc('liveResultHTML')) && /results\.secdb1-disputed/.test(fnSrc('liveResultHTML')), 'the results card draws the live line from liveResultHTML (waiting / disputed / rating)');
const push = fnSrc('cloudPushCardLevels');
ok(/const CHUNK = 100;/.test(push) && /send\.slice\(i, i \+ CHUNK\)/.test(push) && /return part\(i \+ CHUNK\)/.test(push), 'card push: 100 rows a write, the next only after one lands');
{ const tx = fs.readFileSync(path.join(ROOT, 'bramblewood-texts.js'), 'utf8');
  const en = {'results.secdb1-waiting': "Waiting for your opponent's result", 'results.secdb1-disputed': 'Result disputed: no rating change'};
  for(const k of Object.keys(en)){
    ok(tx.includes(`"${k}": ${JSON.stringify(en[k])}`), 'TX ' + k + ' in bramblewood-texts.js');
    const miss = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].filter(c=>{ const p = JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', c + '.json'), 'utf8')); return !p[en[k]]; });
    ok(!miss.length, k + ' in all 12 packs' + (miss.length ? ' (missing ' + miss.join(', ') + ')' : ''));
  } }

// ---------------------------------------------------------------- vm: the live report
function liveCtx(){
  const calls = [], timers = new Map(), listeners = {}; let tid = 0, answers = [], saved = 0;
  const ctx = {console: {warn(){}, log(){}}, Promise, Number, Math, isFinite, JSON,
    setTimeout: (fn, ms)=>{ const id = ++tid; timers.set(id, {fn, ms}); return id; }, clearTimeout: id=> timers.delete(id),
    window: {addEventListener: (ev, fn)=>{ (listeners[ev] = listeners[ev] || []).push(fn); }},
    saveRatingLocal: ()=>{ saved++; }, rankForRating: r=> ({label: 'tier@' + r}), liveResultHTML: ()=> ''};
  ctx.sbClient = {
    rpc: (name, args)=>{ calls.push({name, args}); const a = answers.shift() || {data: {status: 'waiting'}}; return Promise.resolve(a); },
    from: t=> ({select: ()=> ({eq: (c, v)=> ({maybeSingle: ()=>{ calls.push({name: 'select:' + t, args: {[c]: v}}); return Promise.resolve({data: {rating: ctx.profileRating}}); }})})})};
  vm.runInNewContext('var cloudUserId = "u1", myRating = 1500, matchState = null;\n' + fnSrc('rpcMissing') + '\n' + block +
    '\nthis.report = liveReportResult; this.cancel = liveReportCancel; this.st = ()=> ({myRating, matchState, timer: liveReportTimer}); this.setMatch = m=>{ matchState = m; }; this.setRating = r=>{ myRating = r; };', ctx);
  return {ctx, calls, timers, listeners, answer: (...a)=>{ answers = answers.concat(a); }, saved: ()=> saved};
}
const hostM = over=> Object.assign({mode: 'liveRanked', liveRole: 'host', liveMatchId: 'm-1', liveMySeat: 1, liveOpponentId: 'u2', winner: 1}, over || {});
const fire = T=>{ const [id, t] = [...T.timers.entries()].pop(); T.timers.delete(id); t.fn(); };

(async ()=>{
  { // host: waiting, then the retry settles 'single' with the server's ratings
    const T = liveCtx(), m = hostM(); T.ctx.setMatch(m);
    T.answer({data: {status: 'waiting'}}); await T.ctx.report(m);
    ok(T.calls.length === 1 && T.calls[0].name === 'report_live_match_result_v2' && T.calls[0].args.p_match_id === 'm-1' && T.calls[0].args.p_winner_id === 'u1' && Object.keys(T.calls[0].args).length === 2, 'host: v2 with (match, winner = me), no rating arguments');
    ok(m.liveResultNote === 'waiting' && T.timers.size === 1 && [...T.timers.values()][0].ms === 125000 && T.ctx.st().myRating === 1500, 'waiting: the line says so, one retry set for 125 s, rating untouched');
    await T.ctx.report(m); ok(T.calls.length === 1, 'a second call for the same match sends nothing');
    T.answer({data: {status: 'done', note: 'single', winner_id: 'u1', player1_rating: 1537, player2_rating: 1463}});
    fire(T); await flush(); await flush();
    ok(T.calls.length === 2 && T.calls[1].name === 'report_live_match_result_v2', 'the retry calls v2 again');
    ok(T.ctx.st().myRating === 1537 && m.liveRatingDelta === 37 && m.liveRankAfter.label === 'tier@1537' && T.saved() === 1 && m.liveResultNote === 'single', 'the rating is the server\'s (1537, +37: not a K-24 Elo step), saved locally');
    ok(T.timers.size === 0, 'no more retries'); }
  { // the retry answers waiting again: no third call
    const T = liveCtx(), m = hostM(); T.ctx.setMatch(m);
    await T.ctx.report(m); fire(T); await flush(); await flush();
    ok(T.calls.length === 2 && T.timers.size === 0 && m.liveResultNote === null, 'retry once only: a second waiting sets no new timer'); }
  { // peer, agreed at once; the opponent won
    const T = liveCtx(), m = hostM({liveRole: 'peer', liveMySeat: 2, liveOpponentId: 'u9', winner: 1}); T.ctx.setMatch(m);
    T.answer({data: {status: 'done', note: 'agreed', winner_id: 'u9', player1_rating: 1512, player2_rating: 1488}}); await T.ctx.report(m);
    ok(T.calls[0].args.p_winner_id === 'u9' && T.ctx.st().myRating === 1488 && m.liveRatingDelta === -12 && T.timers.size === 0, 'peer: reports the opponent as winner, takes player2_rating (1488, -12)'); }
  { // disputed
    const T = liveCtx(), m = hostM(); T.ctx.setMatch(m);
    T.answer({data: {status: 'done', note: 'disputed', winner_id: null, player1_rating: null, player2_rating: null}}); await T.ctx.report(m);
    ok(m.liveResultNote === 'disputed' && !m.liveRankAfter && T.ctx.st().myRating === 1500 && T.saved() === 0, 'disputed: the line says so, no rating change'); }
  { // draw
    const T = liveCtx(), m = hostM({winner: 0}); T.ctx.setMatch(m);
    T.answer({data: {status: 'done', note: 'agreed', winner_id: null}}); await T.ctx.report(m);
    ok(T.calls[0].args.p_winner_id === null && T.ctx.st().myRating === 1500 && !m.liveRankAfter, 'draw: winner null, no rating change'); }
  { // settled by the other side first ('already'): this player's rating is read from the server
    const T = liveCtx(), m = hostM(); T.ctx.setMatch(m); T.ctx.profileRating = 1519;
    T.answer({data: {status: 'waiting'}}, {data: {status: 'done', note: 'agreed', winner_id: 'u1', already: true}});
    await T.ctx.report(m); fire(T); await flush(); await flush(); await flush();
    ok(T.calls.some(c=> c.name === 'select:profiles' && c.args.id === 'u1') && T.ctx.st().myRating === 1519 && m.liveRatingDelta === 19, 'already settled: own rating read from profiles (1519, +19)'); }
  { // a new match before the retry: nothing sent
    const T = liveCtx(), m = hostM(); T.ctx.setMatch(m);
    await T.ctx.report(m); T.ctx.setMatch({mode: 'conquest'}); fire(T); await flush();
    ok(T.calls.length === 1, 'a new match started: the retry sends nothing'); }
  { // left the results (no match): the retry still goes
    const T = liveCtx(), m = hostM(); T.ctx.setMatch(m);
    await T.ctx.report(m); T.ctx.setMatch(null); fire(T); await flush();
    ok(T.calls.length === 2, 'back on the menu (no match): the retry still goes'); }
  { // pagehide cancels
    const T = liveCtx(), m = hostM(); T.ctx.setMatch(m);
    await T.ctx.report(m); (T.listeners.pagehide || []).forEach(f=> f());
    ok((T.listeners.pagehide || []).length === 1 && T.timers.size === 0 && T.ctx.st().timer === null, 'pagehide clears the retry'); }
  { // rpcMissing: host falls back to v1, peer does not
    const miss = {data: null, error: {code: 'PGRST202', message: 'Could not find the function'}};
    const T = liveCtx(), m = hostM(); T.ctx.setMatch(m); T.answer(miss, {data: null, error: null}); await T.ctx.report(m);
    ok(T.calls.length === 2 && T.calls[1].name === 'report_live_match_result' && T.calls[1].args.p_winner_id === 'u1' && T.calls[1].args.p_player1_new_rating === null && T.calls[1].args.p_player2_new_rating === null && T.ctx.st().myRating === 1500, 'old server (rpcMissing): the host reports through v1, no local rating change');
    const P = liveCtx(), pm = hostM({liveRole: 'peer', liveMySeat: 2}); P.ctx.setMatch(pm); P.answer(miss); await P.ctx.report(pm);
    ok(P.calls.length === 1 && pm.liveResultNote === null, 'old server: the peer sends nothing more'); }

  // ---------------------------------------------------------------- vm: card push in chunks
  { const log = []; let refuseAt = 0;
    const db = {from: t=> ({upsert: rows=>{ log.push(rows.map(r=> r.card_id)); const refused = refuseAt && log.length === refuseAt;
      return Promise.resolve(refused ? {error: {code: 'P0001', message: 'hourly cards_new_day limit reached'}} : {error: null}); }})};
    const ctx = {sbClient: db, console, Promise, Set, Map, Array, Object, JSON, Number,
      isSignedIn: ()=> true, cloudSyncSettled: ()=> true, cloudCopiesOf: ()=> [], cloudCopiesColumnMissing: ()=> false,
      myUnlockedCardIds: new Set(Array.from({length: 250}, (_, i)=> 'c' + i)), myCardLevels: {}, copyModelReady: false};
    vm.runInNewContext('var cloudUserId = "u1", cloudCopiesColumn = null;\n' + between('// NET1_CARDS:BEGIN', '// NET1_CARDS:END') + '\n' + push + '\nthis.push = cloudPushCardLevels; this.sent = net1CardSent;', ctx);
    refuseAt = 2; await ctx.push();
    ok(log.length === 2 && log[0].length === 100 && log[1].length === 100, 'P0001 on the 2nd chunk: stops there (2 writes of 100, the 3rd not sent)');
    ok(ctx.sent().size === 100 && ctx.sent().has('c0') && !ctx.sent().has('c100'), 'only the landed chunk counts as held; the refused and unsent rows stay queued');
    refuseAt = 0; log.length = 0; await ctx.push();
    ok(log.length === 2 && log[0].length === 100 && log[1].length === 50 && log[0][0] === 'c100' && ctx.sent().size === 250, 'the next save sends the other 150 (100 + 50)');
    log.length = 0; await ctx.push(); ok(log.length === 0, 'then nothing is left to send'); }
})().catch(e=>{ fail++; console.log('  x threw ' + e.stack); }).then(()=>{
  console.log((fail ? 'FAIL' : 'ok') + ' secdb1c-2026-12-09: ' + (n - fail) + '/' + n);
  process.exit(fail ? 1 : 0);
});
