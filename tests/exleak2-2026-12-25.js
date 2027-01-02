#!/usr/bin/env node
// 2026-12-25 (package CRIT1-2 EXLEAK2; critic 04:50 and 06:20): "Card Collector" (101 Dust) fired after one Expedition match (its '~ex' / '~exf' copies of every
// tile it drew were counted as owned) and for a brand-new guest right after Tutorial I (48 cards ship unlocked, not owned). achievementContext counts owned
// cards now (ownedCardIds: unlocked ids and held copies, no '~' / derivedFrom copy). (a) A fresh guest after Tutorial I's reward and the tutorial's deck: no
// collector achievement. (b) 40 copies registered through expV4Id and one forced Expedition match: the owned count, the wallet, the Profile collection and the
// showcase list hold; no collector achievement is claimable or announced; claimAchievement('collector_50') is false; the Codex shows no copy.
// (c) The switchTab guard: the deck editor never opens over a live fight. Reads index.html and the built assets (playwright).
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else console.log('  ok', m); return !!c; };
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/node22/lib/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.css': 'text/css', '.svg': 'image/svg+xml'};
const SPLASH = "localStorage.setItem('bramblewood_ex_tut_v1','{\"seen\":{},\"off\":1}'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));";
const DONE = "localStorage.setItem('bramblewood_arena_tutorial_done','1');";
const COLLECTOR = /^collector_|_collector$/;
// what the page counts: the context's owned cards, the old formula (every card not locked), the collector achievements claimable, the wallet
const SNAP = `(()=>{ const defs = getCardDefs(), ctx = achievementContext(), cs = collectionStats();
  return {owned: ctx.ownedCards, real: ownedCardIds().size, old: Object.values(defs).filter(c=> !c.test && !c.locked).length, tilde: Object.keys(defs).filter(k=> k.indexOf('~') >= 0).length,
    claimable: ACHIEVEMENT_DEFS.filter(d=> /^collector_|_collector$/.test(d.id) && achievementStatus(d, ctx).claimable).map(d=> d.id), wallet: JSON.stringify(myCurrencies), coll: cs.owned + '/' + cs.total,
    showcase: (cos2ProfileTabHTML(cos2Ctx()).match(/data-cos2-showcase[\\s\\S]*?<\\/select>/) || [''])[0].match(/value="[^"]*~[^"]*"/g) || []}; })()`;
(async ()=>{
  const srv = http.createServer((q, s)=>{ const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d)=>{ if(e){ s.writeHead(404); s.end(); return; } s.writeHead(200, {'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream'}); s.end(d); }); }).listen(0);
  const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const b = await pw().chromium.launch({executablePath: EXE});
  // ---- (a) a brand-new guest through Tutorial I's reward, then the tutorial's deck
  { const errs = [], pg = await b.newPage({viewport: {width: 390, height: 860}, reducedMotion: 'reduce'}); pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(SPLASH); await pg.goto(url); await pg.waitForTimeout(1500);
    const s0 = await pg.evaluate(SNAP);
    ok(s0.owned === s0.real && s0.owned < 10, 'a fresh guest owns ' + s0.owned + ' cards (the old count said ' + s0.old + ')');
    // Tutorial I's reward as the critic saw it: two locked cards unlocked through the game's one unlock path
    const t1 = await pg.evaluate(()=>{ const base = referenceBaseDefs(); const ids = Object.keys(base).filter(id=> base[id].locked && !base[id].test && !base[id].token && !base[id].hidden && base[id].cardType == null && base[id].attack != null).slice(0, 2);
      ids.forEach(id=> unlockCardForPlayer(id, 'tutorialReward')); invalidateCardDefs(); return {ids, size: myUnlockedCardIds.size}; });
    const s1 = await pg.evaluate(SNAP);
    ok(t1.size === 2, 'Tutorial I: 2 cards unlocked (' + t1.ids.join(', ') + ')');
    ok(s1.old >= 50, 'the old count reaches Card Collector\'s 50 on this save (' + s1.old + '): the critic\'s path is reproduced');
    ok(s1.owned === s1.real && s1.owned <= s0.owned + 2, 'after Tutorial I the context counts ' + s1.owned + ' owned cards');
    ok(s1.claimable.length === 0, 'no collector achievement after Tutorial I (' + s1.claimable + ')');
    ok(await pg.evaluate(()=> claimAchievement('collector_50')) === false, 'claimAchievement(\'collector_50\') is false after Tutorial I');
    await pg.evaluate(()=>{ try{ claimTutorialWin(); }catch(e){} invalidateCardDefs(); });
    const s2 = await pg.evaluate(SNAP);
    ok(s2.owned === s2.real && s2.owned < 50 && s2.claimable.length === 0, 'with the tutorial\'s deck: ' + s2.owned + ' owned cards, no collector achievement (' + s2.claimable + ')');
    ok(errs.length === 0, 'no page errors (fresh guest) ' + errs.slice(0, 2));
    await pg.close(); }
  // ---- (b) 40 Expedition copies and one forced Expedition match
  { const errs = [], pg = await b.newPage({viewport: {width: 1366, height: 860}, reducedMotion: 'reduce'}); pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(SPLASH + DONE); await pg.goto(url); await pg.waitForTimeout(1500);
    const scr = ()=> pg.evaluate(()=> (document.querySelector('#playSubBody .ex') || {dataset: {}}).dataset.screen || null);
    const click = async sel=>{ await pg.locator(sel).first().click(); await pg.waitForTimeout(150); };
    // the Codex: its count line, the album's rungs and any copy's tile
    const codex = ()=> pg.evaluate(async ()=>{ window.showToast = ()=>{}; window.playDialogue = async ()=>({}); try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){}
      codexSubTab = 'cards'; codexFilter.q = ''; switchTab('codex', true); try{ BramblewoodPlaces.skip(); }catch(e){} await new Promise(r=> setTimeout(r, 600)); try{ renderCodexGrid(); }catch(e){}
      await new Promise(r=> setTimeout(r, 300)); const c = document.getElementById('codexResultCount');
      return {count: c ? c.textContent : null, rungs: [...document.querySelectorAll('.cx-ladder .cx-rn')].map(e=> e.textContent).join(' '), tilde: [...document.querySelectorAll('#codexGrid [data-defid]')].filter(e=> e.dataset.defid.indexOf('~') >= 0).length}; });
    const s0 = await pg.evaluate(SNAP);
    await pg.evaluate(()=>{ expView = 'front'; homeGo('play', 'expedition'); }); await pg.waitForTimeout(500);
    ok(await scr() === 'front', 'the Expedition home opens');
    await click('[data-ex="new"]'); await pg.waitForTimeout(300); await click('[data-ex="lead"]');
    for(let i = 0; i < 3; i++) await pg.locator('[data-ex="spick"]').nth(i).click();
    await click('[data-ex="setout"]'); await click('.ex8-n.go'); ok(await scr() === 'fight', 'a run is set out: round 1\'s match waits');
    // 40 tiles registered as the Expedition draws them (yours '~ex', the foe's '~exf')
    const reg = await pg.evaluate(()=>{ const base = referenceBaseDefs(); const ids = Object.keys(base).filter(id=> !base[id].test && !base[id].token && base[id].cardType == null && base[id].attack != null).slice(0, 40);
      const got = ids.map((id, i)=> expV4Id(id, expeditionLoad().run, i % 2 ? '~exf' : '~ex')); return got.filter(x=> x.indexOf('~') >= 0).length; });
    const s1 = await pg.evaluate(SNAP);
    ok(reg === 40 && s1.tilde >= 40, '40 copies registered through expV4Id (' + s1.tilde + ' copies in the defs)');
    ok(s1.owned === s0.owned && s1.claimable.length === 0, 'with the copies: owned ' + s1.owned + ' (was ' + s0.owned + ', the old count ' + s1.old + '), no collector claimable (' + s1.claimable + ')');
    await require('./lib/boast.js')(pg); await click('[data-ex="fight"]');
    await pg.waitForFunction(()=> !!matchState && matchState.mode === 'rogue', null, {timeout: 20000});
    // (c) the QA guard: Deck never opens over the live fight
    const g = await pg.evaluate(()=>{ const before = currentTab; switchTab('deck'); return {before, after: currentTab, live: !!matchState && !matchState.over}; });
    ok(g.live && g.after === g.before && g.after !== 'deck', 'switchTab(\'deck\') does nothing while the fight is live (' + JSON.stringify(g) + ')');
    await pg.evaluate(async ()=>{ const m = matchState; m.players[2].hq.shield = 0; m.players[2].hq.hp = 0; m.forcedWinner = 1; await resolveRound({manual: true, run: ()=> true}); });
    await pg.waitForSelector('#wlPrimaryBtn', {timeout: 40000}); await pg.waitForTimeout(300);
    const res = await pg.evaluate(()=> [...document.querySelectorAll('.winloss-achv')].map(e=> e.textContent).join(' | '));
    ok(!/Card Collector|Bramble Archivist|Complete the Codex/.test(res), 'the match result announces no collector achievement (' + (res || 'no achievement line') + ')');
    await click('#wlPrimaryBtn'); await pg.waitForTimeout(500);
    await pg.evaluate(()=>{ switchTab('home', true); }); await pg.waitForTimeout(300);
    const s2 = await pg.evaluate(SNAP);
    ok(s2.owned === s0.owned && s2.real === s0.real, 'back home: owned cards unchanged (' + s0.owned + ' -> ' + s2.owned + '; the old count ' + s0.old + ' -> ' + s2.old + ')');
    ok(s2.claimable.length === 0, 'back home: no collector achievement claimable (' + s2.claimable + ')');
    ok(await pg.evaluate(()=> claimAchievement('collector_50')) === false, 'claimAchievement(\'collector_50\') is false');
    ok(s2.wallet === s0.wallet, 'the wallet is unchanged');
    ok(s2.coll === s0.coll && s2.showcase.length === 0, 'the Profile collection (' + s2.coll + ') holds and its showcase lists no copy (' + s2.showcase.slice(0, 3) + ')');
    const c1 = await codex(); // with the copies; then without them (opening the Codex here unlocks every place, so it comes last)
    await pg.evaluate(()=>{ Object.keys(matchDefsOverlay).filter(k=> k.indexOf('~') >= 0).forEach(k=> delete matchDefsOverlay[k]); invalidateCardDefs(); });
    const c0 = await codex();
    ok(c0.count && c1.count === c0.count && c1.rungs === c0.rungs && c1.tilde === 0, 'the Codex counts and shows no copy (' + c0.count + ' -> ' + c1.count + '; ' + c1.tilde + ' copy tiles)');
    ok(errs.length === 0, 'no page errors (Expedition) ' + errs.slice(0, 2));
    await pg.close(); }
  await b.close(); srv.close();
  console.log(`exleak2: ${n - fail}/${n} ok`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
