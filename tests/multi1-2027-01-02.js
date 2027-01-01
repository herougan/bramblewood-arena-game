#!/usr/bin/env node
// 2027-01-02 (package MULTI1, owner 02:53 "how to make multiplayer more engaging ... more accessible, less friction ... emotes that pop up from their castle").
// The built page, two browsers with their own storage standing in for two players (Supabase's channels relayed by this script, no account, no row): the link's fight
// from a fresh page, an even borrowed deck, both boards the same, emotes across, mute / off / flood / no laugh at the beaten, the right result for the second
// player, a rematch, the dead ends that say what is wrong, a ranked search that speaks; against the computer its castle answers and nothing of the fight changes.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/npm-tools/node_modules/playwright'); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg'};
const SHOTS = process.env.M1_SHOTS; // a folder: keep the pictures
const NET = ()=>{ // a Supabase client of channels only, relayed page to page; every rpc is noted
  const subs = []; window.__deliver = (name, e, p)=> subs.forEach(c=>{ if(c.name === name) c.on.forEach(([ev, fn])=>{ if(ev === e) fn({payload: p}); }); });
  window.__rpc = []; sbClient = {rpc: async k=>{ window.__rpc.push(k); return {data: null, error: null}; }, removeChannel(c){ c && c.shut && c.shut(); }, from(){ const q = new Proxy({}, {get: (_, k)=> k === 'then' ? r=> Promise.resolve({data: null, error: null}).then(r) : ()=> q}); return q; },
    channel(name){ const rec = {name, on: []}, ch = {on(k, f, fn){ rec.on.push([f.event, fn]); return ch; }, subscribe(cb){ subs.push(rec); setTimeout(()=> cb && cb('SUBSCRIBED'), 20); return ch; },
      send(m){ window.__relay(name, m.event, JSON.parse(JSON.stringify(m.payload))); return Promise.resolve('ok'); }, shut(){ const i = subs.indexOf(rec); if(i >= 0) subs.splice(i, 1); }}; return ch; }}; };
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html';
    fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port, base = `http://127.0.0.1:${port}/`;
  const b = await pw().chromium.launch({executablePath: EXE}), errs = [];
  const pages = [];
  const open = async(ctx, url, known)=>{ const pg = await ctx.newPage(); pages.push(pg); pg.on('close', ()=> pages.splice(pages.indexOf(pg), 1));
    await pg.exposeBinding('__relay', ({page}, c, e, p)=>{ pages.forEach(x=>{ if(x !== page) x.evaluate(([c, e, p])=>{ window.__deliver && window.__deliver(c, e, p); }, [c, e, p]).catch(()=>{}); }); }); pg.on('pageerror', e=> errs.push(String(e)));
    if(known) await pg.addInitScript(nm=>{ localStorage.setItem('bramblewood_arena_tutorial_done', '1'); localStorage.setItem('bramblewood_arena_faction', 'otters'); localStorage.setItem('bramblewood_arena_profile', JSON.stringify({name: nm})); sessionStorage.setItem('bramblewood_seen_splash', '1'); }, known);
    await pg.addInitScript(()=> localStorage.setItem('bw_sfxVolume', '0')); await pg.goto(url, {waitUntil: 'domcontentloaded'});
    await pg.waitForFunction(()=> typeof duelOpen === 'function' && typeof BramblewoodCoop !== 'undefined', null, {timeout: 90000}); await pg.evaluate(NET); return pg; };
  const until = (pg, fn, arg, ms)=> pg.waitForFunction(fn, arg, {timeout: ms || 20000}).then(()=> true, ()=> false);
  const shot = async(pg, name)=>{ if(SHOTS) for(const [w, h] of [[390, 844], [1366, 768]]){ await pg.setViewportSize({width: w, height: h}); await pg.waitForTimeout(350); await pg.screenshot({path: path.join(SHOTS, `${name}-${w}.png`)}); } };
  const duel = pg=> pg.evaluate(()=>{ const w = document.querySelector('.m1-duel'); return {state: DUEL && DUEL.state, code: DUEL && DUEL.code, text: w ? w.textContent.replace(/\s+/g, ' ') : '', wide: document.documentElement.scrollWidth}; });
  const give = pg=> pg.evaluate(()=>{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); const D = {}; ['farm-dog', 'house-cat', 'cottontail', 'duck-paddler', 'pigeon-peon'].forEach(id=>{ D[id] = 4; for(let i = 0; i < 4; i++) unlockCardForPlayer(id, 'test'); }); myDeckCounts = D; });
  const board = pg=> pg.evaluate(()=>{ const m = matchState; if(!m) return null; return {mode: m.mode, role: m.liveRole, seat: m.liveMySeat, foe: m.liveOpponentName, round: m.round, hands: [m.players[1].hand.length, m.players[2].hand.length], hp: [m.players[1].hq.hp, m.players[2].hq.hp], std: m.standard, over: m.over}; });
  try{
    const ctx = await b.newContext({viewport: {width: 390, height: 844}}), host = await open(ctx, base, 'Hazel'); await give(host);
    // 1. asking: Arena, one tile, the link
    await host.evaluate(()=>{ switchTab('play'); playSubTab = 'arena'; renderPlay(); }); await host.waitForTimeout(400);
    ok(await host.evaluate(()=>{ const t = document.getElementById('duelOpenBtn'); if(!t) return false; t.click(); return true; }), 'the Arena has a Play a friend tile, for a guest too');
    ok(await until(host, ()=> DUEL && DUEL.net), 'the one who asks waits on the channel'); let s = await duel(host);
    ok(s.state === 'wait' && /^[A-Z0-9]{6}$/.test(s.code) && /Send the link/.test(s.text) && s.wide <= 390, 'the window: link, code, waiting: ' + JSON.stringify(s)); await shot(host, 'ask');
    const url = await host.evaluate(()=> duelUrl(DUEL.code)); ok(new RegExp('\\?duel=' + s.code + '&from=Hazel$').test(url), 'the link: ' + url);
    await host.evaluate(()=>{ duelStop(); duelOpen(); }); ok((await duel(host)).code === s.code, 'closed and opened again: the same code, so a sent link still works'); await until(host, ()=> DUEL && DUEL.net);
    // 2. the friend: a browser that has never seen the game
    const ctx2 = await b.newContext({viewport: {width: 390, height: 844}}), t0 = Date.now();
    const pal = await open(ctx2, url), tLoad = Date.now() - t0;
    s = await duel(pal); ok(s.state === 'ask' && /Hazel wants to fight you/.test(s.text) && /Drag a card/.test(s.text) && !/duel=/.test(pal.url()), 'the link opens on the question, with three lines on how to play: ' + JSON.stringify(s) + pal.url()); await shot(pal, 'asked'); await pal.setViewportSize({width: 390, height: 844});
    const t1 = Date.now(); await pal.evaluate(()=> new Promise(r=> setTimeout(r, 900))); await pal.click('.m1-duel [data-duel="fight"]', {timeout: 8000});
    const both = [await until(pal, ()=> matchState && matchState.mode === 'liveRanked' && matchState.players[1].hand.length >= 3), await until(host, ()=> matchState && matchState.mode === 'liveRanked')];
    console.log(`  page ready ${tLoad} ms (cold, this machine), one tap, then ${Date.now() - t1 - 900} ms to both boards`);
    const A = await board(host), B = await board(pal); ok(both[0] && both[1] && A.role === 'host' && B.role === 'peer' && A.seat === 1 && B.seat === 1 && B.foe === 'Hazel' && A.std && B.std, 'both are in the same live fight: ' + JSON.stringify([A, B]));
    ok(JSON.stringify(A.hands) === JSON.stringify(B.hands.slice().reverse()) && B.hands[0] >= 3, 'the friend, who starts, holds the opening hand, and sits at the bottom of their own screen: ' + JSON.stringify([A, B]));
    const lent = await host.evaluate(()=> [1, 2].map(i=>{ const p = matchState.players[i], ids = {}; [...p.deck, ...p.hand].forEach(c=>{ const d = c.defId || c; ids[d] = (ids[d] || 0) + 1; }); return [Object.values(ids).reduce((x, y)=> x + y, 0), !!ids['farm-dog'] && ids['farm-dog'] === 4]; }));
    ok(lent[0][0] === 20 && lent[1][0] === 20 && !lent[0][1], 'the friend has no deck: both play a borrowed one of 20: ' + JSON.stringify(lent)); await shot(pal, 'fight-friend'); await shot(host, 'fight-host'); for(const p of [host, pal]) await p.setViewportSize({width: 390, height: 844});
    ok(await pal.evaluate(()=>{ const r = document.querySelector('[data-hq="A"]').getBoundingClientRect(), up = document.querySelector('[data-hq="B"]').getBoundingClientRect(); return currentTab === 'play' && r.top > up.top && /You/.test(document.querySelector('[data-hq="A"]').textContent) && r.width > 40 && document.getElementById('splashScreen').hidden; }), 'the newcomer sees the fight: the tutorial and the front screen wait');
    // the friend plays a card, the host passes: both pages show the same board, each from its own side
    const cells = pg=> pg.evaluate(()=> [1, 2].map(i=> ['left', 'center', 'right'].map(s=> matchState.players[i].row[s].map(c=> c.defId + ':' + c.hp + ':' + c.slot).join()).join('|')));
    for(const [pg, other] of [[pal, host], [host, pal]]){ await until(pg, ()=> matchState.active === matchState.liveMySeat && !matchState.resolving, null, 15000); await pg.evaluate(async()=>{ const m = matchState, me = m.players[1], h = me.hand.find(c=> m.engine.canPlay(me, c.defId, c.uid)); if(h) await playCardByUid(h.uid, 'left'); else await skipTurn(); }); }
    ok(await until(pal, ()=> matchState.round === 2, null, 30000), 'both moved: the round is fought and the friend has its result'); await pal.waitForTimeout(800); const ca = await cells(host), cb = await cells(pal); ok(ca[0] === cb[1] && ca[1] === cb[0] && (ca[0] + ca[1]).length > 4, 'the same board from both sides: ' + JSON.stringify([ca, cb]));
    await host.bringToFront();
    // 3. emotes: across, out of the right castle; flood, mute, off
    await host.evaluate(()=> document.querySelector('[data-hq="A"] [data-m1="open"]').click()); ok(await host.evaluate(()=> document.querySelectorAll('.m1-wheel .m1-slot').length) === 6, 'a tap on your castle opens a wheel of six'); await host.waitForTimeout(500); await shot(host, 'wheel'); await host.setViewportSize({width: 390, height: 844}); await host.waitForTimeout(200); await host.evaluate(()=>{ if(!document.querySelector('.m1-wheel')) document.querySelector('[data-hq="A"] [data-m1="open"]').click(); }); await host.waitForTimeout(500);
    await until(host, ()=> [...document.querySelectorAll('.m1-slot')].every(x=> x.getBoundingClientRect().width > 60), null, 6000); const off = await host.evaluate(()=> [...document.querySelectorAll('.m1-wheel .m1-slot')].filter(x=>{ const r = x.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight || r.width < 44; }).length); ok(off === 0, 'every slot is on the screen and 44 px: ' + off);
    await host.evaluate(()=> document.querySelector('[data-m1-say="hello"]').click());
    ok(await host.evaluate(()=> !!document.querySelector('.m1-em.is-hello[data-side="A"]') && !document.querySelector('.m1-wheel')), 'yours hops out of your gate at once');
    ok(await until(pal, ()=> document.querySelector('.m1-em.is-hello[data-side="B"]'), null, 8000), 'the friend sees it come out of your castle');
    ok(await host.evaluate(()=> castleEmoteSend('gg')) === false, 'a second within 3 s is not sent');
    ok(await pal.evaluate(()=> castleEmoteIn('B', {e: 'wow', who: 'frog'})) === false, 'a flood from a changed page is not shown'); ok(await pal.evaluate(()=>{ matchState._m1In = {}; return castleEmoteIn('B', {e: '<img>', who: 'x'}); }) === false, 'an emote nobody knows is not shown');
    await pal.waitForTimeout(3100); ok(await pal.evaluate(()=>{ document.querySelector('[data-hq="A"] [data-m1="open"]').click(); document.querySelector('[data-m1-say="laugh"]').click(); return !!document.querySelector('.m1-em[data-side="A"]'); }), 'the second player has the wheel on their own castle'); ok(await until(host, ()=> document.querySelector('.m1-em.is-laugh[data-side="B"]'), null, 8000), 'and the first sees it');
    await host.evaluate(()=> document.querySelector('[data-hq="B"] [data-m1="mute"]').click()); ok(await host.evaluate(()=> castleEmoteMuted() && !document.querySelector('.m1-em[data-side="B"]') && localStorage.getItem('bw_castle_emotes_mute_v1') === '1' && (matchState._m1In = {}, castleEmoteIn('B', {e: 'gg', who: 'frog'}) === false)), 'one tap on the bell mutes the rival, and it is remembered');
    await host.evaluate(()=> document.querySelector('[data-hq="B"] [data-m1="mute"]').click()); ok(await host.evaluate(()=>{ matchState._m1In = {}; return !castleEmoteMuted() && castleEmoteIn('B', {e: 'gg', who: 'frog'}); }), 'a second tap brings them back');
    ok(await host.evaluate(()=>{ localStorage.setItem('bw_castle_emotes_v1', 'off'); const r = [castleEmoteBtnHTML('A'), castleEmoteBtnHTML('B'), castleEmoteSend('hello'), castleEmoteIn('B', {e: 'gg'})]; localStorage.removeItem('bw_castle_emotes_v1'); return r.join('|'); }) === '||false|false', 'switched off in Settings: no button, none sent, none shown');
    // 4. the end: the friend wins and reads so; no laugh at the beaten; nothing was written
    await host.evaluate(()=>{ matchState.players[1].hq.hp = 0; matchState.over = true; matchState.winner = 2; matchState.rewardRecorded = true; broadcastLiveState(); renderPlay(); });
    await until(pal, ()=> document.querySelector('.winloss-card .wl-title')); const ends = [await host.evaluate(()=> document.querySelector('.wl-title').textContent), await pal.evaluate(()=> document.querySelector('.wl-title').textContent)];
    ok(/Defeat|luck/i.test(ends[0]) && /Victory|Hurrah/.test(ends[1]), 'the loser reads a loss, the winner (second player) a win: ' + JSON.stringify(ends));
    ok(await host.evaluate(()=>{ matchState._m1In = {}; return castleEmoteIn('B', {e: 'laugh', who: 'frog'}) === false; }), 'nobody laughs at you once it is over');
    const rpc = [...await host.evaluate(()=> __rpc), ...await pal.evaluate(()=> __rpc)]; ok(!rpc.length, 'no call to the server: ' + rpc);
    // 5. again: each taps Play again, the same link's channel, a new fight
    await host.evaluate(()=> document.getElementById('wlPrimaryBtn').click()); await pal.evaluate(()=> document.getElementById('wlPrimaryBtn').click());
    ok(await until(pal, ()=> matchState && matchState.mode === 'liveRanked' && !matchState.over && matchState.players[1].hand.length >= 3) && await until(host, ()=> matchState && !matchState.over), 'Play again on both sides: a second fight');
    await pal.evaluate(()=> endMatch()); ok(await until(host, ()=> !matchState, null, 6000), 'the friend leaves: the other is told and out'); ok(await pal.evaluate(()=>{ const x = document.getElementById('splashScreen'); return !!x && !x.hidden; }), 'a newcomer comes back to the front screen');
    // 6. dead ends say what is wrong
    await host.evaluate(()=> duelOpen()); await until(host, ()=> DUEL && DUEL.net); await pal.evaluate(c=>{ const h = GD.defsHash; GD.defsHash = 'old'; duelOpen({code: c, go: true}); setTimeout(()=>{ GD.defsHash = h; }, 4000); }, (await duel(host)).code);
    ok(await until(pal, ()=> DUEL && DUEL.state === 'version', null, 8000) && await until(host, ()=> DUEL && DUEL.state === 'version', null, 4000), 'an older game: both are told to reload'); await host.evaluate(()=> duelStop());
    await pal.evaluate(()=>{ duelOpen({code: 'QQQQQQ', go: true}); }); await until(pal, ()=> DUEL && DUEL.net); await pal.evaluate(()=>{ DUEL.t0 -= 13000; }); ok(await until(pal, ()=> DUEL.state === 'slow' && /Keep this open/.test(document.querySelector('.m1-duel').textContent), null, 5000), 'a friend who is away: it says so and goes on waiting'); await shot(pal, 'away'); await pal.evaluate(()=> duelStop());
    await ctx2.setOffline(true); await pal.evaluate(()=> duelOpen({code: 'QQQQQQ', go: true})); ok(await until(pal, ()=> DUEL && DUEL.state === 'offline', null, 5000), 'offline: it says so'); await ctx2.setOffline(false); await pal.close();
    // 7. a ranked search that finds nobody speaks, keeps looking, and starts a fight on a tap
    await host.evaluate(()=>{ cloudUserId = 'me'; cloudIsAnonymous = false; myDeckCounts = {'farm-dog':4, 'house-cat':4, cottontail:4, 'duck-paddler':4, 'pigeon-peon':4}; switchTab('play'); playSubTab = 'arena'; pl2ArenaPane = 'ranked'; renderPlay(); findLiveRankedMatch(); }); await host.waitForTimeout(300);
    const q = ()=> host.evaluate(()=> (document.getElementById('liveQueueStatus') || {}).textContent || ''); ok(/Searching/.test(await q()) && !/Nobody/.test(await q()), 'the search starts as before');
    await host.evaluate(()=>{ pollLiveQueue.startedAt -= 17000; renderArenaSubTabIfOpen(); }); ok(/Nobody yet.*Still looking/.test(await q()) && await host.evaluate(()=> liveQueueing && !!document.getElementById('liveQueueNowBtn')), 'after 17 s: nobody yet, still looking, a fight now: ' + await q()); await shot(host, 'queue'); await host.setViewportSize({width: 390, height: 844});
    await host.evaluate(()=> document.getElementById('liveQueueNowBtn').click()); ok(await until(host, ()=> matchState && matchState.mode === 'pvp' && !liveQueueing, null, 15000), 'one tap: out of the queue and in a fight');
    // 8. against the computer: the first word is answered, at most four, and the fight's numbers do not move
    const fight = async()=>{ await host.evaluate(()=>{ if(matchState) endMatch(); startMatch('ai'); }); await until(host, ()=>{ const t = document.querySelector('[data-hq="B"]'); return matchState && t && t.getBoundingClientRect().width > 40; }); };
    await fight(); const foe = await host.evaluate(async()=>{ const m = matchState; clearTimeout(castleFoeSay.t); m._m1Foe = 0; m._m1Hi = true; castleEmoteBtnHTML.at = 0;
      const sig = ()=> JSON.stringify([m.players[1].hq, m.players[2].hq, m.players[1].hand.map(c=> c.uid), m.players[2].deck.length, m.round]), was = sig(); castleEmoteSend('hello'); let said = false; for(let i = 0; i < 60 && !said; i++){ await new Promise(r=> setTimeout(r, 100)); said = !!document.querySelector('.m1-em[data-side="B"]'); }
      for(let i = 0; i < 12; i++) castleFoeSay(m, 'wow', 1e6); clearTimeout(castleFoeSay.t); return {said, count: m._m1Foe, same: was === sig(), tempers: Object.values(CASTLE_TEMPERS).every(t=> CASTLE_EMOTES.every(e=> castleEmoteOf(t[e[0]])))}; });
    ok(foe.said && foe.count === 4 && foe.same && foe.tempers, 'its castle answers, at most four times a fight, and changes nothing: ' + JSON.stringify(foe));
    const cast = await host.evaluate(async()=>{ const bad = []; for(const k of Object.keys(CASTLE_CAST)){ const r = await fetch(castleCastSrc(k)); if(!r.ok) bad.push(k); } Object.values(CASTLE_CAST_OF).forEach(k=>{ if(!(k in CASTLE_CAST)) bad.push(k); }); const skins = Object.keys(CASTLE_EMOTE_SKIN).filter(k=> !COS.item('emote:' + k)); return bad.concat(skins); }); ok(!cast.length, 'every creature has its picture, every skin is a Wardrobe emote: ' + cast);
    // 9. a shared dungeon: an ally's emote rides the room's channel and comes out of the castle you hold together, with their name
    await fight(); const co = await host.evaluate(()=>{ const was = window.gdNameOfPeer; window.gdNameOfPeer = ()=> 'Bramble Bo'; matchState.coop = {T: null}; castleEmoteNet({t: 'emote', from: 'p2', e: 'gg', who: 'raider-otter'}); const el = document.querySelector('.m1-em[data-side="A"]'), r = el && el.textContent; matchState.coop = null; window.gdNameOfPeer = was; endMatch(); return r; }); ok(/Bramble Bo/.test(co || ''), 'an ally in a shared dungeon: ' + co);
    // 10. a broken link
    const bad = await open(await b.newContext(), base + '?duel=!!', 'Fern'); await bad.waitForTimeout(600); ok(await bad.evaluate(()=> !DUEL && /does not work/.test(document.body.textContent)), 'a broken link says so');
  }catch(e){ fail++; console.log('  x threw', e && e.stack || e); }
  ok(!errs.length, 'no page errors: ' + errs.slice(0, 4).join(' | '));
  await b.close(); srv.close(); console.log(`multi1: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
