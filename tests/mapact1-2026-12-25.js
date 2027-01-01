#!/usr/bin/env node
// 2026-12-25 (package MAPACT1): the small stops on the road map and their one scene (bramblewood-wayside-ui.js, lazy group `puzzle`). Checks:
//   1. every curiosity, place, merchant, errand giver and raider has a picture file; the scene ships in the group, not in the app script
//   2. browser: a curiosity opens the scene (not the dock), leaving early leaves it unseen, finishing marks it; a second look stays in the scene
//   3. the well (25 Leaves), the note (3 Kibble, 40 Dust), the small cave (the card on the 4th look) and an errand pay or start once
//   4. buttons are 44 px or more, Escape closes, a page change closes it; reduced motion plays the same steps
'use strict';
const path = require('path'), L = require('../tools/audit/lib');
const ROOT = L.ROOT, fs = L.fs, rd = f=> L.rawRead.call(fs, path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };
const js = fs.readdirSync(path.join(ROOT, 'assets/js')), app = require('./lib/built-page.js').appText({raw: true}), grp = rd('assets/js/' + js.find(f=> /^grp-puzzle\./.test(f)));
ok(/function wayScene\(/.test(grp) && !/function wayScene\(/.test(app), 'the scene ships in the lazy group only');

(async()=>{
  const S = await L.serve(), b = await L.launch(), url = 'http://127.0.0.1:' + S.port + '/index.html';
  async function run(w, reducedMotion){
    const ctx = await b.newContext({viewport: {width: w, height: w < 700 ? 844 : 860}, reducedMotion}), pg = await ctx.newPage(), errs = [], tag = w + '/' + reducedMotion;
    await pg.addInitScript(L.INIT + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));");
    pg.on('pageerror', e=> errs.push(String(e).slice(0, 200))); pg.setDefaultTimeout(15000);
    await pg.goto(url, {waitUntil: 'load', timeout: 90000}); await pg.waitForFunction('typeof switchTab === "function" && typeof BramblewoodPuzzle === "object"'); await pg.waitForTimeout(1500); await pg.waitForFunction('!window.bwLateIn || bwLateIn()', null, {timeout: 60000}); // 2027-01-01 (TESTDEBT18): the last app files (OPT21) came after the stand-ins below and put the game's own fix3MapZeroQuiet back: the well gave its short tip, no scene
    await pg.evaluate(()=>{ const f = loadDialogueFlags(); S1L.forEach(r=> f['s1l:' + r[0]] = true); f['seen:outskirts_reveal'] = f['seen:training_wheels_off'] = true; localStorage.setItem(DIALOGUE_FLAGS_KEY, JSON.stringify(f));
      const p = loadConquestProgress(), done = new Set(p.completed); p.clearedAt = {}; mainConquestMaps().slice(0, 15).forEach(m=> m.nodes.forEach(k=> done.add(m.id + ':' + k.key))); p.completed = [...done]; p.completed.forEach(x=> p.clearedAt[x] = 1); saveConquestProgress(p);
      FEATURE_SPOTS.forEach(sp=>{ if(sp.key !== 'backpack' && sp.key !== 'fieldkit') unlockFeature(sp.key); }); const u = loadUnlocks(); u.pack1012 = 1; delete u.unlocked.backpack; saveUnlocks(u); queuePackReveal = ()=>{}; maybeOfferDeckSwap = ()=>{}; pl1XpOnMapSoon = ()=>{}; /* the 15-map jump owes free packs, a card swap and levels: their windows would sit on top and rightly take the tap or Escape first */ fix3MapZeroQuiet = ()=> false; openInventory = ()=>{ window.__inv = (window.__inv || 0) + 1; }; /* a drawer: the call is enough here */ localStorage.setItem(FREE_PACKS_KEY, '{}');
      setInterval(()=> document.querySelectorAll('.pack-open-overlay, .bw-sheet-wrap').forEach(e=>{ e.remove(); document.documentElement.classList.remove('po2-open'); document.body.classList.remove('pg-pack-open'); [...document.body.children].forEach(x=> x.inert = false); }), 150); });
    await pg.addStyleTag({content: '#packOpenOverlay, #deckSwapOverlay, .cine-overlay, .bw-sheet-wrap, [class*="fxv-dp"]{display:none !important}'}); // as puzzle2's test
    if(reducedMotion === 'reduce'){ const miss = await pg.evaluate(async()=>{ const urls = [...new Set([...MAP_CURIOSITIES.map(c=> c.key), ...FEATURE_SPOTS.filter(s=> !s.mapHidden).map(s=> s.key), ...WANDERERS.map(x=> x.id), ...ERRAND_TEMPLATES.map(t=> t.who), 'well', 'cave', 'dweller', 'courier', 'owl', 'raider-bird', 'raider-otter'])].map(k=> [k, wayArtUrl(k)]);
        const out = []; for(const [k, u] of urls) if(!u || !(await fetch(u)).ok) out.push(k); return out; }); ok(!miss.length, 'every stop has a picture: missing ' + miss); }
    const go = id=> pg.evaluate(id=>{ playSubTab = 'conquest'; conquestWorldView = false; conquestSelectedMap = id; conquestSelectedNodeKey = null; switchTab('play'); }, id).then(()=> pg.waitForTimeout(1200)).then(()=> pg.evaluate(()=>{ dialogueEpoch++; dialoguesPending.clear(); }));
    const tap = async sel=>{ await pg.waitForSelector(sel); await pg.waitForTimeout(2700); await pg.evaluate(()=>{ dialogueEpoch++; dialoguesPending.clear(); }); await pg.locator(sel).first().dispatchEvent('click'); await pg.waitForSelector('.way-scene .way-go'); };
    const next = async (k = 0)=>{ await pg.locator('.way-acts button').nth(k).click(); await pg.waitForTimeout(120); };
    const open = ()=> pg.evaluate(()=> !!document.querySelector('.way-scene')), flag = k=> pg.evaluate(k=> loadDialogueFlags()[k], k), cur = k=> pg.evaluate(k=> myCurrencies[k] || 0, k);
    const finish = async (k = 0)=>{ for(let i = 0; i < 12 && await open(); i++) await next(i ? 0 : k); };

    await go('mf'); await tap('[data-curio="scarecrow"]');
    const box = await pg.evaluate(()=>({small: [...document.querySelectorAll('.way-scene button')].filter(e=>{ const r = e.getBoundingClientRect(); return r.width < 44 || r.height < 44 || r.bottom > innerHeight || r.left < 0; }).length, hero: (document.querySelector('.way-hero') || {}).naturalWidth, dock: document.querySelectorAll('#dialogueDock .dlg-line').length, over: document.querySelector('.way-foot').scrollWidth > innerWidth}));
    ok(!box.small && box.hero > 0 && !box.dock && !box.over, tag + ': the scarecrow opens the scene, picture up, 44 px buttons, no dock ' + JSON.stringify(box));
    await pg.keyboard.press('Escape'); { const o = await open(), f = await flag('seen:cur_mf_scarecrow'); const up = o ? await pg.evaluate(()=> [...document.body.children].filter(e=> e.getClientRects().length && getComputedStyle(e).position === 'fixed').map(e=> (e.id || '') + '.' + String(e.className).slice(0, 60) + (e.inert ? ' inert' : '')).join(' | ') + ' focus ' + (document.activeElement.id || document.activeElement.className)) : ''; ok(!o && !f, tag + ': Escape leaves, and it was not seen (open ' + o + ', seen ' + f + ') ' + up); if(o) await pg.evaluate(()=> wayOpenNow.close()); }
    await tap('[data-curio="scarecrow"]'); await pg.evaluate(()=>{ ui51Back.push(); history.back(); }); await pg.waitForTimeout(500);
    ok(!(await open()) && await pg.evaluate(()=> currentTab === 'play'), tag + ': the phone\'s Back closes the scene and stays on the map');
    await pg.evaluate(()=> openWandererDeal(Object.assign({mapId: 'mf'}, WANDERERS[0]))); await pg.waitForSelector('#npcPromptOverlay.way-scene .way-x'); await pg.waitForTimeout(100); await pg.keyboard.press('Escape');
    ok(await pg.evaluate(()=> document.getElementById('npcPromptOverlay').hidden), tag + ': Escape leaves the wandering merchant');
    await pg.evaluate(()=>{ openWandererDeal(Object.assign({mapId: 'mf'}, WANDERERS[0])); }); await pg.waitForSelector('#npcPromptOverlay.way-scene .way-x'); await pg.waitForTimeout(100); await pg.evaluate(()=>{ ui51Back.push(); history.back(); }); await pg.waitForTimeout(500);
    ok(await pg.evaluate(()=> document.getElementById('npcPromptOverlay').hidden), tag + ': so does Back');
    // a guest's Buy: the merchant makes room, the sign-in window is what the finger reaches
    await pg.evaluate(()=>{ myCurrencies.gold = 5000; openWandererDeal(Object.assign({mapId: 'mf'}, WANDERERS[0])); }); await pg.waitForSelector('#npcPromptOverlay.way-scene .way-x'); await pg.locator('#npcPromptOverlay [data-wd-buy]').first().click(); await pg.waitForTimeout(300);
    const gate = await pg.evaluate(()=>{ const g = document.getElementById('authGateOverlay'), b = g && !g.hidden && g.querySelector('button'), r = b && b.getBoundingClientRect(), t = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); const o = {guest: !isSignedIn(), shown: !!b, reach: !!(t && g.contains(t)), scene: !document.getElementById('npcPromptOverlay').hidden}; if(g) g.hidden = true; authGatePendingAction = null; return o; });
    ok(gate.guest && gate.shown && gate.reach && !gate.scene, tag + ': Buy as a guest shows the sign-in window, nothing over it ' + JSON.stringify(gate));
    await tap('[data-curio="scarecrow"]'); await pg.waitForTimeout(300);
    const scene = await pg.evaluate(()=>{ const r = document.querySelector('.way-bg').getBoundingClientRect(); return {quiet: mapCovered(), edge: Math.min(-r.left / innerWidth, -r.top / innerHeight, (r.right - innerWidth) / innerWidth, (r.bottom - innerHeight) / innerHeight)}; });
    ok(scene.quiet && scene.edge > .05, tag + ': no weather over the words, the picture\'s own border stays outside the screen ' + JSON.stringify(scene));
    await finish(); ok(await flag('seen:cur_mf_scarecrow') === true, tag + ': the whole talk marks it seen');
    await pg.waitForTimeout(300); ok(await pg.evaluate(()=> { const e = document.querySelector('[data-curio="scarecrow"]'); return e.classList.contains('is-done') && getComputedStyle(e.querySelector('.mcu-ico')).animationName === 'none' && getComputedStyle(e.querySelector('.way-sprite')).animationName === 'none'; }), tag + ': the stop looks done and rests');
    await tap('[data-curio="scarecrow"]'); ok(await pg.locator('.way-acts button').count() === 1 && await pg.locator('.toast').filter({hasText: 'curious'}).count() === 0, tag + ': a second look is one line in the scene');
    await pg.evaluate(()=> switchTab('codex')); await pg.waitForTimeout(700); ok(!(await open()), tag + ': another page closes the scene');

    await go('m1'); const g0 = await cur('gold'); await tap('#mapWell'); for(let i = 0; i < 6 && await pg.locator('.way-acts button').count() < 2; i++) await next(); await next(0);
    ok(await cur('gold') === g0 + 25 && await pg.locator('.way-gift').isVisible(), tag + ': the leaf pays 25, shown in the scene'); await pg.keyboard.press('Escape');
    await tap('#mapWell'); await finish(); ok(await cur('gold') === g0 + 25, tag + ': the well pays once, even when you leave early');

    const k0 = await cur('kibble'), d0 = await cur('dust'), note = await pg.evaluate(()=> mapIdAt(5)); await go(note); await tap('[data-spot="backpack"]');
    ok(await cur('kibble') === k0 + 3 && await cur('dust') === d0 + 40 && /3.*40/s.test(await pg.locator('.way-gift').textContent()), tag + ': the note gives 3 Kibble and 40 Dust'); await finish(); await pg.waitForTimeout(400);
    ok(await pg.evaluate(()=> window.__inv === 1 && featureUnlocked('backpack')), tag + ': the note leads to the Inventory');

    const later = async pick=>{ await pg.evaluate(()=>{ const u = loadUnlocks(); delete u.unlocked.arena; saveUnlocks(u); }); await go(await pg.evaluate(()=> mapIdAt(11))); await tap('[data-spot="arena"]');
      for(let i = 0; i < 6 && await pg.locator('.way-acts button').count() < 2; i++) await next(); await finish(pick); await pg.waitForTimeout(400); return pg.evaluate(()=> currentTab + '/' + playSubTab); };
    ok(await later(1) === 'play/conquest', tag + ': "Later." at the Arena stays on the map'); await later(0); await pg.waitForSelector('.vl-greet .vl-go', {timeout: 20000}).catch(()=>{}); ok(await pg.evaluate(()=> currentTab === 'home' && villageState().at.arena > 1), tag + ': "I\'m in.": the Arena goes up in the village'); /* 2026-12-31 (VILLAGE2) */ await pg.locator('.vl-greet .vl-go').click().catch(()=>{}); await pg.waitForTimeout(500); ok(await pg.evaluate(()=> currentTab + '/' + playSubTab) === 'play/arena', tag + ': and its door leads in');

    await go('m2'); await tap('#mapCave'); await next(); await next(); await next(0);
    ok(await pg.evaluate(()=> myUnlockedCardIds.has('tiny-cave-dweller') && loadDialogueFlags().cave_m2_talks === 4), tag + ': the fourth look brings the Tiny Cave Dweller'); await finish();

    await pg.evaluate(()=>{ saveErrands({active: [], offers: [], done: 0, offerDay: localDayKey()}); maybeOfferErrand(true); }); await go('mf'); await tap('.way-giver'); ok(await pg.locator('.way-hero').count() === 1 && await pg.locator('.way-say img').count() === 0, tag + ': who asks is shown once'); await next(0);
    ok(await pg.evaluate(()=> loadErrands().active.length === 1 && !loadErrands().offers.length), tag + ': "I\'ll do it" starts the errand'); await finish(); await pg.waitForTimeout(300);
    ok(await pg.locator('.way-giver').count() === 0, tag + ': the asker leaves the map');

    // three quests already: nobody asks; somebody still standing there says why
    await pg.evaluate(()=>{ saveErrands({active: ERRAND_TEMPLATES.slice(1, 3).map(t=> ({id: 'x' + t.id, tid: t.id, who: t.who, counter: t.counter, goal: 99, base: 0, label: t.label, at: 1})), offers: [{tid: ERRAND_TEMPLATES[0].id, at: 1}], done: 0, offerDay: localDayKey()}); }); await go('mf'); await pg.waitForSelector('.way-giver');
    await pg.evaluate(()=>{ const e = loadErrands(); e.active.push(Object.assign({}, e.active[0], {id: 'x3', tid: ERRAND_TEMPLATES[3].id})); saveErrands(e); }); await tap('.way-giver');
    ok(/3 quests already/.test(await pg.locator('.way-say').textContent()) && await pg.locator('.way-acts button').count() === 1, tag + ': with three quests the asker says why, no promise'); await finish();
    ok(await pg.evaluate(()=> loadErrands().active.length === 3 && loadErrands().offers.length === 1), tag + ': nothing taken, the offer still waits on the Quest Board');
    await go('mf'); ok(await pg.locator('.way-giver').count() === 0, tag + ': with three quests nobody asks');

    // a stop never lies on a fight or under a bar
    const bad = []; for(const id of ['mf', 'm2', 'mc']){ await go(id); await pg.waitForTimeout(3400); bad.push(...await pg.evaluate(id=>{ const r = e=> e.getBoundingClientRect(), hit = (a, b)=> a.left < b.right - 4 && a.right > b.left + 4 && a.top < b.bottom - 4 && a.bottom > b.top + 4;
      const bars = [...document.querySelectorAll('#conquestCanvas .map-node, .map-dock, .cq-pill, .tabbar, .topbar-wrap')].filter(e=> e.offsetParent).map(e=> [e, r(e)]);
      return [...document.querySelectorAll('.map-curio, .map-well, #mapCave, .map-courier')].flatMap(e=> bars.filter(x=> hit(r(e), x[1])).map(x=> id + ' ' + (e.dataset.curio || e.id) + ' on ' + (x[0].dataset.lkey || x[0].className))); }, id)); }
    ok(!bad.length, tag + ': stops clear of fights and bars: ' + bad.join(', '));
    ok(!errs.length, tag + ': no page errors ' + errs.join(' | ')); await ctx.close();
  }
  try{ await run(390, 'no-preference'); await run(1366, 'reduce'); }catch(e){ fail++; console.log('  x threw', String(e).slice(0, 400)); }
  await b.close(); S.srv.close(); console.log(`mapact1: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
