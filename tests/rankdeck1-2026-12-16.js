#!/usr/bin/env node
// 2026-12-16 (package RANKDECK1, SECREV2 follow-up M3): checks, without a browser:
//   1. Ghosts.validateDeck(defs, deck, leaders, live): illegal decks are refused (token, test card, hero card, over a copy cap, over a rank cap,
//      over size, bad counts, a "constructor" key); live allows 19 cards (publicDeck drops an honest sender's hero and its slot); without live
//      the ghosts' rule is unchanged (exactly 20, a hero card is not refused there)
//   2. honest decks pass the live check: THEMED_GHOSTS, the PvP test decks (canonical/pvp-test-decks.json), the reference decks (Reference-2,
//      the owner's saved main deck; ref-pool; ref5-prog; the reference ladder), each with its leader
//   3. the page (RANKDECK1 block + enterLiveMatch + startLiveRankedMatch run in a sandbox): host and peer each check the other's deck and leader;
//      an illegal one never reaches the engine, abandons the match on the server, sends 'abandon' (on joining and to a late side's 'look'),
//      clears the Standard format and shows the toast; an honest one starts as before
//   4. the text exists in the TEXT table and all 12 packs
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const H = require('./lib/harness.js');
const ROOT = H.ROOT;
const G = require(path.join(ROOT, 'bramblewood-ghosts.js'));
const src = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
let fail = 0, pass = 0; const ok = (c, m)=>{ if(c) pass++; else { fail++; console.log('  ✗', m); } };
const between = (a, b)=>{ const i = src.indexOf(a), j = src.indexOf(b, i); if(i < 0 || j < 0) throw new Error('no block ' + a); return src.slice(i, j + b.length); };
const fn = (name, pre)=>{ const i = src.indexOf(`\n${pre || ''}function ${name}(`); if(i < 0) throw new Error('no function ' + name);
  let d = 0; const j = src.indexOf('{', src.indexOf(')', i)); for(let k = j; k < src.length; k++){ const ch = src[k]; if(ch === '{') d++; else if(ch === '}'){ d--; if(!d) return src.slice(i, k + 1); } } throw new Error('unclosed ' + name); };
const json = f=> JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));

// ---------------------------------------------------------------- 1. validateDeck
const base = H.loadCardDefs();
const defs = Object.assign({}, base, {hero: {id: 'hero', name: 'My Hero', hero: true, rarity: 'common', attack: 2, health: 3, cost: 1, effects: {}}}); // the page's own hero def (heroDef)
const all = Object.keys(base).sort(), of = f=> all.filter(id=> f(base[id]));
const commons = of(d=> !d.token && !d.test && (d.rarity || 'common') === 'common' && d.attack != null);
const token = of(d=> d.token)[0], test = of(d=> d.test)[0], legend = of(d=> !d.token && !d.test && d.rarity === 'legendary');
ok(commons.length >= 8 && token && test && legend.length >= 4, `card picks: ${commons.length} commons, token ${token}, test ${test}, ${legend.length} legendaries`);
const honest = {}; commons.slice(0, 4).forEach(id=> honest[id] = 5); // 20 cards, 5 copies of four commons
const with_ = (extra, drop)=>{ const d = Object.assign({}, honest); if(drop) d[commons[0]] -= drop; return Object.assign(d, extra); };
const errs = (deck, leaders, live)=> G.validateDeck(defs, deck, leaders || [], live === undefined ? true : live);
ok(errs(honest).length === 0 && errs(honest, [], false).length === 0, 'an honest 20-card deck passes, live or not');
ok(errs(with_({}, 1)).length === 0, 'live: 19 cards pass (an honest sender\'s hero slot, dropped by publicDeck)');
ok(errs(with_({}, 1), [], false).length === 1, 'not live (ghosts): 19 cards still fail, as before');
ok(errs(with_({}, 2)).some(e=> /18 cards/.test(e)), 'live: 18 cards fail');
ok(errs(with_({[token]: 1}, 1)).some(e=> e.includes(token)), 'a token card is refused: ' + errs(with_({[token]: 1}, 1)).join('; '));
ok(errs(with_({[test]: 1}, 1)).some(e=> e.includes(test)), 'a test card is refused');
ok(errs(with_({hero: 1}, 1)).some(e=> /hero can't/.test(e)), 'a hero card is refused (live)');
ok(errs(with_({hero: 1}, 1), [], false).length === 0, 'not live, a hero card is not refused (the ghosts\' rule is unchanged)');
{ const e6 = errs({[commons[0]]: 5, [commons[1]]: 5, [commons[2]]: 4, [commons[4]]: 6}); ok(e6.length === 1 && /over its common limit/.test(e6[0]), 'over a copy cap (6 Commons) is refused: ' + e6.join('; ')); }
ok(errs(with_({[commons[4]]: 1})).some(e=> /21 cards/.test(e)), 'over size (21 cards) is refused');
const four = {}; legend.slice(0, 4).forEach(id=> four[id] = 1);
ok(errs(with_(four, 4)).some(e=> /legendary cards, the deck limit is 3/.test(e)), 'over a rank cap (4 Legendaries) is refused');
const three = {}; legend.slice(0, 3).forEach(id=> three[id] = 1);
ok(errs(with_(three, 3)).length === 0 && errs(with_(three, 3), [legend[3]]).some(e=> /deck limit is 3/.test(e)), 'the leader counts toward the rank cap (3 Legendaries + a Legendary leader)');
ok(errs(with_({[commons[4]]: 4294967297}, 1)).some(e=> /over its common limit/.test(e)) && errs(with_({[commons[4]]: 4294967297}, 1), [], false).length > 0,
  'a count of 2^32+1 is not read as 1 (it was: deck[id]|0), live or not');
ok(errs(with_({[commons[4]]: 5, [commons[5]]: -5})).some(e=> /bad count/.test(e)), 'a negative count is refused (it hid 5 copies from the size check)');
ok(errs(with_({[commons[4]]: 1.5}, 1)).some(e=> /bad count/.test(e)) && errs(with_({[commons[4]]: 'x'}, 1)).some(e=> /bad count/.test(e)), 'fractional and non-numeric counts are refused');
ok(errs(with_(JSON.parse('{"constructor": 1}'), 1)).some(e=> /unknown card constructor/.test(e)), '"constructor" is no card');
ok(errs(with_({[commons[4]]: 0})).length === 0, 'a zero count is harmless');

// ---------------------------------------------------------------- 2. honest decks pass the live check
const honestSets = [];
G.THEMED_GHOSTS.forEach(g=> honestSets.push(['themed ' + (g.name || g.id || g.stage), g.deck, g.leaders]));
json('canonical/pvp-test-decks.json').decks.forEach(d=> honestSets.push(['pvp ' + d.id, d.cards, d.leader ? [d.leader] : []]));
const ref2 = json('docs/balance/ref/ref2-owner-main-deck-2026-10-25.json'); honestSets.push(['ref2 (owner main deck)', ref2.counts, ref2.leader ? [ref2.leader] : []]);
const pool = json('docs/balance/ref/ref-pool.json').decks; Object.keys(pool).forEach(m=> honestSets.push(['ref-pool map ' + m, pool[m], []]));
const prog = json('docs/balance/ref/ref5-prog.json').decks; Object.keys(prog).forEach(m=> (prog[m] || []).forEach(d=> honestSets.push([`ref5-prog map ${m} seed ${d.seed}`, d.counts, []])));
const lad = json('docs/balance/ref/ref-ladder.json').ladder; Object.keys(lad).forEach(k=> (lad[k].decks || []).forEach(d=> honestSets.push([`ladder ${k} #${d.rank}`, d.counts, lad[k].leader ? [lad[k].leader] : []])));
// A few reference decks are older than their cards' rarity (ref-pool 2026-10-28, two ladder decks 2026-11-19: 5 copies of a card that is
// Uncommon now, 2 of a Super Rare): today's deck builder blocks them and the ghosts' check refuses them too. They must fail on copy caps only.
const live = ([, deck, leaders])=> G.validateDeck(defs, deck, leaders, true), ghost = ([, deck, leaders])=> G.validateDeck(defs, deck, leaders);
const legal = honestSets.filter(s=> !ghost(s).length), stale = honestSets.filter(s=> ghost(s).length);
const bad = legal.filter(s=> live(s).length);
ok(legal.length >= 500 && bad.length === 0, `${legal.length} honest decks pass the live check (${bad.length} newly refused: ${bad.slice(0, 3).map(s=> s[0] + ': ' + live(s).join(', ')).join(' | ')})`);
// 2026-12-31 (BALROAD18b): 16 (was 12): BALROAD18-1 made 19 road cards Rare (3 copies, not 4), so three more of these old decks are over a copy cap
ok(stale.length <= 16 && stale.every(s=> live(s).length && live(s).concat(ghost(s)).every(e=> /is over its \w+ limit of \d$/.test(e))),
  `${stale.length} stale reference decks fail on copy caps only, live and as ghosts alike: ${stale.map(s=> s[0]).join(', ')}`);
// a hero owner's public deck: 19 cards (the hero gone) passes; the hero still in it is refused
const heroOwner = Object.assign({}, json('canonical/pvp-test-decks.json').decks[0].cards); heroOwner[Object.keys(heroOwner)[0]] -= 1;
ok(G.validateDeck(defs, heroOwner, [], true).length === 0 && G.validateDeck(defs, Object.assign({hero: 1}, heroOwner), [], true).length > 0, 'a hero owner\'s 19-card public deck passes; with the hero left in, refused');

// ---------------------------------------------------------------- 3. the page
const calls = [];
const mkSb = ()=>{ const sb = {chans: [], rpc(name, args){ calls.push(['rpc', name, args]); return Promise.resolve({data: null, error: null}); },
  from(){ const q = {select(){ return q; }, eq(){ return q; }, maybeSingle(){ return Promise.resolve({data: {display_name: 'Rival'}}); }}; return q; },
  channel(name, cfg){ const c = {name, cfg, handlers: {}, sent: [], subscribed: null, removed: false,
    on(t, f, h){ c.handlers[f.event] = h; return c; }, subscribe(cb){ c.subscribed = cb; return c; }, send(m){ c.sent.push(m.event); return Promise.resolve(); }};
    sb.chans.push(c); return c; },
  removeChannel(c){ c.removed = true; }}; return sb; };
const page = (opts)=>{
  const ctx = {console: {warn: m=> calls.push(['warn', m]), log(){}}, Promise, Object, Number, Math, String, Array, JSON,
    timers: [], setTimeout(f, ms){ ctx.timers.push([f, ms]); return 1; }, clearTimeout(){},
    DECK_SIZE: 20, Ghosts: G, getCardDefs: ()=> opts.defs, sbClient: mkSb(), cloudUserId: 'me', myDeckCounts: Object.assign({}, honest), myCharacterId: 'castle',
    standardMatchActive: false, _stdDefsCache: {}, liveQueueing: true, liveQueuePollTimer: null,
    Registry: {battleMode: ()=> null, defaultBattleMode: ()=> 'open'}, loadStandardDeck: ()=> Object.assign({}, honest), nextMatchRng: ()=> Math.random,
    publicDeck: c=>{ const o = Object.assign({}, c || {}); delete o.hero; return o; },
    makeSimEngine(){ throw new Error('STARTED'); }, // an honest deck reaches the engine; nothing past it is needed here
    showToast(m, k){ calls.push(['toast', m, k]); }, TX: k=> 'TX:' + k, renderArenaSubTabIfOpen(){ calls.push(['render']); },
    // the sender's side (review fix 1): the page's own size / rank checks are stubbed, the copy-limit message is the existing one
    HERO_ID: 'hero', deckCopyProblemText: p=> `COPY:${p.id}:${p.n}:${p.cap}`, deckTotal: c=> Object.values(c || {}).reduce((a, b)=> a + (typeof b === 'number' ? b : 0), 0),
    deckRankOkOrWarn: ()=> true, deckLeaderIds: ()=> [], matchLeaderId: ()=> null, isSignedIn: ()=> true, requireSignIn(){}, myRating: 1500};
  vm.createContext(ctx);
  vm.runInContext([fn('liveKnownDeck'), between('// RANKDECK1:BEGIN', '// RANKDECK1:END'), fn('startLiveRankedMatch'), fn('enterLiveMatch', 'async '),
    fn('findLiveRankedMatch', 'async '), fn('pollLiveQueue', 'async '), fn('cancelLiveRankedQueue')].join('\n'), ctx);
  return ctx;
};
const row = (mine, theirs, extra)=> Object.assign({id: 'm-1', status: 'active', player1_id: 'me', player2_id: 'them', host_id: 'me', ranked: true, settings: {},
  player1_deck: mine, player2_deck: theirs, player1_leader: null, player2_leader: null, player1_rating: 1500, player2_rating: 1500}, extra || {});
const run = async (r, d)=>{ calls.length = 0; const ctx = page({defs: d || defs}); let started = false;
  try{ await ctx.enterLiveMatch(r); }catch(e){ if(String(e && e.message) === 'STARTED') started = true; else throw e; }
  return {ctx, started, sb: ctx.sbClient, calls: calls.slice()}; };
(async ()=>{
  const illegal = with_({[token]: 1}, 1);
  for(const seat of [1, 2]){ // seat 1 hosts here (host_id me), seat 2 is the peer: each checks the other's deck
    const r = seat === 1 ? row(honest, illegal) : row(illegal, honest, {player1_id: 'them', player2_id: 'me', host_id: 'them'});
    const o = await run(r), who = seat === 1 ? 'the host' : 'the peer';
    ok(!o.started, `${who} refuses the other's illegal deck before the engine starts`);
    ok(o.calls.some(c=> c[0] === 'rpc' && c[1] === 'abandon_live_match' && c[2].p_match_id === 'm-1'), `${who}: the match is abandoned on the server (no rating)`);
    const ch = o.sb.chans[0]; ok(ch && ch.name === 'live-match-m-1', `${who}: joins the match channel to say so`);
    if(ch){ ch.subscribed('SUBSCRIBED'); ch.handlers.look({payload: {}}); ok(ch.sent.join() === 'abandon,abandon', `${who}: sends 'abandon' on joining and again to a late side's 'look'`);
      const t = o.ctx.timers.find(x=> x[1] === 60000); ok(t, `${who}: lets the channel go after a minute`); if(t){ t[0](); ok(ch.removed, `${who}: the channel is removed`); } }
    ok(o.calls.some(c=> c[0] === 'toast' && c[1] === 'TX:toast.rankdeck1-refused' && c[2] === 'error'), `${who}: shows the refusal toast`);
    ok(o.calls.some(c=> c[0] === 'warn' && /\[RANKDECK1\] live match m-1 refused/.test(c[1]) && c[1].includes(token)), `${who}: logs the match and why`);
    ok(o.ctx.standardMatchActive === false && o.ctx._stdDefsCache === null, `${who}: the Standard format is off again (enterLiveMatch had set it)`);
  }
  const h = await run(row(honest, honest)); ok(h.started && !h.calls.some(c=> c[0] === 'toast' || (c[0] === 'rpc' && c[1] === 'abandon_live_match')), 'an honest opponent deck starts the match as before');
  const h19 = await run(row(honest, with_({}, 1))); ok(h19.started, 'an honest hero owner\'s 19-card deck starts the match');
  const over = await run(row(honest, honest, {player2_leader: legend[3]}), defs); ok(over.started, 'an honest deck with a Legendary leader starts');
  const capDeck = with_(three, 3), lr = await run(row(honest, capDeck, {player2_leader: legend[3]})); ok(!lr.started, 'the opponent\'s leader counts: 3 Legendaries + a Legendary leader is refused');
  const lr2 = await run(row(honest, capDeck, {player1_id: 'them', player2_id: 'me', player1_leader: legend[3], player2_deck: honest, player1_deck: capDeck, host_id: 'them'}));
  ok(!lr2.started, 'the peer reads the host\'s leader (player1_leader) too');
  const huge = await run(row(honest, with_({[commons[4]]: 1e9}))); ok(!huge.started, 'a count of 1e9 (clamped to 20 by liveKnownDeck) is refused as over its cap');
  const heroIn = await run(row(honest, with_({hero: 1}, 1))); ok(!heroIn.started, 'a hero card in the opponent deck is refused');
  ok(/oppDeck: liveKnownDeck\(publicDeck\(cfg\.oppDeck\)\)/.test(fn('startLiveRankedMatch')), 'the engine still gets liveKnownDeck(publicDeck(...)) (SECREV2)');
  // a side that comes late (the other already refused and abandoned) never enters
  for(const st of ['abandoned', 'finished']){ const o = await run(row(honest, honest, {status: st}));
    ok(!o.started && !o.sb.chans.length && !o.calls.some(c=> c[0] === 'rpc') && o.calls.some(c=> c[0] === 'toast' && c[1] === 'TX:dialog.your-opponent-left-the-match'),
      `a match row '${st}' is not entered ("Your opponent left the match.")`); }

  // ---------------------------------------------------------------- 3b. your side, before your deck is sent (review fix 1)
  const unc = of(d=> !d.token && !d.test && d.rarity === 'uncommon')[0];
  const stale = Object.assign({}, honest, {[commons[0]]: 0, [unc]: 5}); // a deck saved before its card became Uncommon: 5 copies, the cap is 4
  { const ctx = page({defs});
    ok(ctx.liveCopyProblemText(honest) === '' && ctx.liveCopyProblemText(Object.assign({hero: 1}, with_({}, 1))) === '', 'an honest deck (with a hero too) has no copy problem');
    ok(ctx.liveCopyProblemText(stale) === `COPY:${unc}:5:4`, 'a stale deck names its card with the existing copy-limit message: ' + ctx.liveCopyProblemText(stale));
    ok(ctx.liveCopyProblemText(Object.assign({}, honest, {[commons[0]]: 3, [legend[0]]: 2})) === `COPY:${legend[0]}:2:1`, 'two copies of a Legendary: cap 1');
    ok(G.validateDeck(defs, stale, [], true).length > 0, 'and that is the deck the opponent would refuse'); }
  const queue = async deck=>{ calls.length = 0; const ctx = page({defs}); ctx.liveQueueing = false; ctx.myDeckCounts = deck; await ctx.findLiveRankedMatch(); await new Promise(r=> setImmediate(r)); return {ctx, calls: calls.slice()}; };
  { const q = await queue(Object.assign({}, honest)); ok(q.ctx.liveQueueing && q.calls.some(c=> c[0] === 'rpc' && c[1] === 'find_ranked_match'), 'an honest deck queues as before');
    const s = await queue(stale); ok(!s.ctx.liveQueueing && !s.calls.some(c=> c[0] === 'rpc') && s.calls.some(c=> c[0] === 'toast' && c[1] === `COPY:${unc}:5:4` && c[2] === 'warn'),
      'a stale deck never enters the queue: the toast names the card');
    // edited while queued: the next poll re-checks before it re-sends, and leaves the queue
    calls.length = 0; q.ctx.myDeckCounts = stale; await q.ctx.pollLiveQueue(); await new Promise(r=> setImmediate(r));
    ok(!q.ctx.liveQueueing && !calls.some(c=> c[0] === 'rpc' && c[1] === 'find_ranked_match') && calls.some(c=> c[0] === 'rpc' && c[1] === 'cancel_ranked_queue')
      && calls.some(c=> c[0] === 'toast' && c[1] === `COPY:${unc}:5:4`), 'a deck edited while queued is checked again before the re-send; the queue is left with the toast');
    calls.length = 0; const q2 = await queue(Object.assign({}, honest)); q2.ctx.myDeckCounts = Object.assign({}, honest, {[commons[0]]: 4});
    await q2.ctx.pollLiveQueue(); ok(!q2.ctx.liveQueueing && calls.some(c=> c[0] === 'toast' && /your-main-deck-has-cards-it-2/.test(c[1])), 'a deck that lost a card while queued: the size message, queue left'); }
  ok(/const rankProblem = [^\n]*\(deckRankProblemText\(inviteDeck, deckLeaderIds\(\)\) \|\| liveCopyProblemText\(inviteDeck\)\)/.test(src), 'the invite dialog shows the copy problem and keeps Send off (deckOk)');
  ok(/if\(!deckRankOkOrWarn\(accDeck, deckLeaderIds\(\)\) \|\| !liveCopyOkOrWarn\(accDeck\)\)/.test(src), 'accepting an invite checks the copy limits first');

  // ---------------------------------------------------------------- 4. the text
  const texts = fs.readFileSync(path.join(ROOT, 'bramblewood-texts.js'), 'utf8'), m = texts.match(/"toast\.rankdeck1-refused": "([^"]+)"/);
  ok(!!m, 'toast.rankdeck1-refused is in the TEXT table');
  if(m){ const en = m[1].replace(/\\u2019/g, '’'); ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].forEach(c=>{
    const p = json(`lang/${c}.json`); ok(typeof p[en] === 'string' && p[en] && p[en] !== en, `${c}: translated`); }); }

  console.log(`rankdeck1-2026-12-16: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('  ✗ threw', e && e.stack || e); process.exit(1); });
