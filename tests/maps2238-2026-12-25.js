#!/usr/bin/env node
// 2026-12-25 (package MAPS2238): one discovery on each of Maps 22-38 (docs/design/maps2238-2026-12-25.md) and a free pack on boss maps 25, 30, 35, 40. Checks:
//   1. data: one stop a map with its picture, scripts whose replies lead somewhere, plain short lines, gifts inside the band of the older small stops, every text in 12 packs
//   2. free packs: the four maps, worth a smaller share of the road's Leaves than on Maps 0-20
//   3. browser, 390 touch and 1366 reduced motion, a save already past Map 40: every stop is there, clear of fights and bars, opens, takes its whole talk, pays once and answers a second visit;
//      Escape and Back leave it open; the mirage moves, the beetle comes back after three wins, the lookout waits for the letter, the lizard keeps its colour, the stone of Map 36 lands on Map 37
//   4. the packs of bosses already beaten come once
// MAPS2238_SHOTS=<dir>: a picture of every step; MAPS2238_RUN=390,1366d: which runs (d = dark)
'use strict';
const path = require('path'), L = require('../tools/audit/lib'), B = require('../tools/lib_bramble.js'), G = B.G, EC = require('../tools/econ/free_packs_2026_12_25.js');
const ROOT = L.ROOT, fs = L.fs, SHOTS = process.env.MAPS2238_SHOTS;
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };
const DLG = new Function(B.grab('DIALOGUES') + ';return DIALOGUES')(), CUR = new Function(B.grab('MAP_CURIOSITIES') + ';return MAP_CURIOSITIES')();
const CODES = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'], J = f=> JSON.parse(L.rawRead.call(fs, path.join(ROOT, f), 'utf8'));
const no = c=> G.mapNumberOf(c.map), NEW = CUR.filter(c=> no(c) >= 22 && no(c) <= 38).sort((a, b)=> no(a) - no(b));

// ---- 1. data
ok(NEW.length === 17 && new Set(NEW.map(no)).size === 17, 'one discovery on each of Maps 22-38 (' + NEW.map(no) + ')');
const packs = CODES.map(c=> [c, Object.assign({}, J(`lang/ui/${c}.json`), J(`lang/${c}.json`))]), BAND = {gold: 25, dust: 40, kibble: 3}, texts = new Set();
for(const c of NEW){ const id = c.dialogue, ls = (DLG[id] || {lines: []}).lines, labels = new Set(ls.map(l=> l.label).filter(Boolean)); texts.add(c.name);
  [c.key, c.then].concat(Object.values(c.paint || {}), c.prop && c.prop.art !== 'quests' ? [c.prop.art] : []).filter(Boolean).forEach(k=> ok(fs.existsSync(path.join(ROOT, 'art/wayside', k + '.png')), `${id}: picture ${k}`));
  ok(ls.some(l=> l.label === '@done'), `${id}: it answers a second visit in its own words`);
  ls.forEach((l, i)=>{ texts.add(l.text); if(l.dark) texts.add(l.dark); const words = l.text.split(/\s+/).length, lead = [l.goto, l.wait && l.wait[1]].concat((l.options || []).flatMap(o=> [o.goto, o.poor, o.dark])).filter(x=> x && x !== '__end');
    (l.options || []).forEach(o=> texts.add(o.label)); ok(lead.every(x=> labels.has(x)), `${id} line ${i}: every reply leads somewhere (${lead})`);
    ok(words <= 26 && !/!/.test(l.text) && !/\b(card|deck|player|click|tap here|quest)\b/i.test(l.text), `${id} line ${i}: short and plain ("${l.text}")`);
    ok(!l.gift || Object.entries(l.gift).every(([k, v])=> v > 0 && v <= BAND[k]), `${id} line ${i}: a gift inside the band ${JSON.stringify(l.gift)}`);
    const next = ls[i + 1]; ok(!next || !/^@/.test(next.label || '') || l.goto || l.options || next.label === '@done', `${id} line ${i}: does not run on into a later visit's line`); }); }
for(const [code, p] of packs){ const miss = [...texts].filter(t=> !p[t]); ok(!miss.length, `${code}: every text translated (${miss.slice(0, 3)})`); }
// ---- 2. the free packs
const road = EC.stretch(21, 40), early = EC.stretch(0, 20);
ok(['rimefire', 'rimefire', 'gloomroot', 'gloomroot'].every((p, i)=> EC.FREE[25 + 5 * i] === p) && Object.keys(EC.FREE).length === 13, 'free packs on 25, 30 (Pack 4) and 35, 40 (Pack 5)');
ok(road.leavesPct < early.leavesPct && road.cardsPct < early.cardsPct, `they weigh less than the packs of Maps 0-20 (${road.leavesPct}% of the first-clear Leaves against ${early.leavesPct}%, ${road.cardsPct}% of the map-end cards against ${early.cardsPct}%)`);

// ---- 3. the talks: what to tap, in order ('' = the only button, '~' = wait for it, '#' = in the dark), what it pays
const TALK = {
  'harp-seal-pup': [['', '~near', ''], {kibble: 2}], 'open-ocean-hermit-crab': [['The tall one', '', 'The cracked one', '', 'The blue one', ''], {gold: 15}],
  'smoke-raccoon': [['', 'Never seen them.', ''], {}, ['', 'That is me.', ''], {gold: 12}], 'electric-ray': [['', '#Reach in', ''], {gold: 20}],
  'prospector-mole': [['Tap the wall', 'Tap again', 'Tap again', 'Stop here', ''], {dust: 30}], 'courier-pigeon': [['', 'I will take it.', 'Put it away', ''], {}],
  'horned-lizard': [['Red clay', ''], {}], pool: [['Walk to it', ''], {}, ['Walk to it', ''], {}, ['Stand still', '', ''], {kibble: 2}],
  'carrion-beetle': [['', 'Lay down 10 Leaves', ''], {gold: -10}, [''], {}, 'win3', [''], {dust: 30, kibble: 1}], 'ammonite-fossil': [['Brush the stone', 'Brush the stone', 'Brush the stone', ''], {dust: 25}],
  'snow-owl-sentinel': [['', 'Gate Tower', '', 'Drum Tower', ''], {gold: 25}], 'octopus-tactician': [['', '', 'You bow', '', '', 'You wave', 'You bow', '', '', '', 'You wave', 'You spin', ''], {gold: 15}],
  'garden-tiger-moth': [['Free the moth', ''], {dust: 20}], 'slow-loris': [['', 'A sunbeam', '', 'The strangler fig', ''], {kibble: 3}],
  'trebuchet-crew': [['', 'Let it fly.', '', ''], {}], 'snow-ermine': [['', 'With all your strength', ''], {kibble: 2}], 'snow-leopard': [['Sit down', '', '', '', '', '', '', ''], {}],
};
// the second run takes the other way at every choice: the broken seal (less pay on Map 32), the spider, home for the beavers, a small push, the roof
const OTHER = {'courier-pigeon': [['', 'I will take it.', 'Break the seal', ''], {}], 'snow-owl-sentinel': [['', 'Drum Tower', ''], {gold: 10}], 'garden-tiger-moth': [['Leave it to the spider', ''], {gold: 15}],
  'trebuchet-crew': [['', 'It is over. Go home.', ''], {gold: 10}], 'snow-ermine': [['A small push', ''], {kibble: 2}], 'prospector-mole': [['Tap the wall', 'Tap again', 'Tap again', 'Tap again', ''], {dust: 5}], 'snow-leopard': [['Sit down', '', '', '', '', ''], {}]};
ok(NEW.every(c=> TALK[c.key]), 'every discovery has its talk in this test');
(async()=>{
  const S = await L.serve(), b = await L.launch(), url = 'http://127.0.0.1:' + S.port + '/index.html';
  async function run(w, calm, dark){
    const ctx = await b.newContext({viewport: {width: w, height: w < 700 ? 844 : 768}, hasTouch: w < 700, colorScheme: dark ? 'dark' : 'light', reducedMotion: calm ? 'reduce' : 'no-preference'}), pg = await ctx.newPage(), errs = [], tag = w + (dark ? '-dark' : '');
    await pg.addInitScript(L.INIT + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));");
    pg.on('pageerror', e=> errs.push(String(e).slice(0, 200))); pg.setDefaultTimeout(15000);
    await pg.goto(url, {waitUntil: 'load', timeout: 90000}); await pg.waitForFunction('typeof switchTab === "function" && typeof BramblewoodPuzzle === "object"'); await pg.waitForTimeout(1500);
    // a save past Map 40, its other business done; windows that would rightly come first are kept away (as mapact1's test)
    await pg.evaluate(()=>{ const f = loadDialogueFlags(); S1L.forEach(r=> f['s1l:' + r[0]] = true); f['seen:outskirts_reveal'] = f['seen:training_wheels_off'] = true; localStorage.setItem(DIALOGUE_FLAGS_KEY, JSON.stringify(f));
      const p = loadConquestProgress(), done = new Set(p.completed); p.clearedAt = {}; mainConquestMaps().slice(0, 41).forEach(m=> m.nodes.forEach(k=> done.add(m.id + ':' + k.key))); p.completed = [...done]; p.completed.forEach(x=> p.clearedAt[x] = 1); saveConquestProgress(p);
      FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); const u = loadUnlocks(); u.pack1012 = 1; saveUnlocks(u); window.__packs = []; const grant = grantFreePack; grantFreePack = (id, k)=>{ window.__packs.push(id); return []; }; grantEndPack = grantFactionPack = ()=> []; queuePackReveal = ()=>{}; maybeOfferDeckSwap = ()=>{}; pl1XpOnMapSoon = ()=>{}; localStorage.setItem(FREE_PACKS_KEY, '{}'); myCurrencies.gold = 500; saveCurrencies();
      setInterval(()=> document.querySelectorAll('.pack-open-overlay, .bw-sheet-wrap').forEach(e=>{ e.remove(); document.documentElement.classList.remove('po2-open'); document.body.classList.remove('pg-pack-open'); [...document.body.children].forEach(x=> x.inert = false); }), 150); });
    await pg.addStyleTag({content: '#packOpenOverlay, #deckSwapOverlay, .cine-overlay, .bw-sheet-wrap, [class*="fxv-dp"], #signInBanner, .toast-host{display:none !important}'});
    const go = id=> pg.evaluate(id=>{ playSubTab = 'conquest'; conquestWorldView = false; conquestSelectedMap = id; conquestSelectedNodeKey = null; switchTab('play'); }, id).then(()=> pg.waitForTimeout(2700)).then(()=> pg.evaluate(()=>{ dialogueEpoch++; dialoguesPending.clear(); }));
    const open = ()=> pg.evaluate(()=> !!document.querySelector('.way-scene')), money = ()=> pg.evaluate(()=> ({gold: myCurrencies.gold | 0, dust: myCurrencies.dust | 0, kibble: myCurrencies.kibble | 0})), flag = k=> pg.evaluate(k=> loadDialogueFlags()[k], k);
    const stop = key=> pg.evaluate(key=>{ const e = document.querySelector(`[data-curio="${key}"]`); return e && {cls: e.className, bang: !!e.querySelector('.map-spot-new'), x: e.style.left, img: (e.querySelector('img') || {src: ''}).src.replace(/.*\/|\.png.*/g, '')}; }, key);
    const tap = async key=>{ await pg.evaluate(key=>{ dialogueEpoch++; dialoguesPending.clear(); document.querySelector(`[data-curio="${key}"]`)._tapUntil = 0; }, key); await pg.locator(`[data-curio="${key}"]`).dispatchEvent('click'); await pg.waitForSelector('.way-scene .way-acts button'); };
    let shotNo = 0; const shot = async name=>{ if(!SHOTS) return; await pg.waitForTimeout(760); await pg.screenshot({path: path.join(SHOTS, `${name}-${String(shotNo++).padStart(3, '0')}-${tag}.png`)}); };
    const fits = ()=> pg.evaluate(()=>{ const bad = [...document.querySelectorAll('.way-scene button')].filter(e=>{ const r = e.getBoundingClientRect(); return r.width < 44 || r.height < 44 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth; }).map(e=> e.textContent), f = document.querySelector('.way-foot'), h = document.querySelector('.way-hero');
      return {bad, wide: [...f.children].some(e=>{ const r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > innerWidth || e.scrollWidth > e.clientWidth + 1); }), top: f.getBoundingClientRect().top < 40, pic: !!(h && h.naturalWidth)}; });
    const walk = async (key, picks)=>{ await tap(key); for(const p of picks){
        const f = await fits(); ok(!f.bad.length && !f.wide && !f.top && f.pic, `${tag} ${key} at "${p}": fits, 44 px buttons, picture up ${JSON.stringify(f)}`); await shot(key);
        if(p[0] === '~'){ await pg.waitForFunction(()=> /fish/.test(document.querySelector('.way-say').textContent), null, {timeout: 9000}); continue; }
        if(p[0] === '#') await pg.waitForSelector('.way-scene.is-dim');
        const t = p.replace(/^#/, ''); if(t) await pg.locator('.way-acts button', {hasText: t}).first().click(); else { ok(await pg.locator('.way-acts button').count() === 1, `${tag} ${key}: one way on`); await pg.locator('.way-acts button').click(); }
        await pg.waitForTimeout(140); }
      ok(!(await open()), `${tag} ${key}: the talk ends`); await pg.evaluate(()=> wayOpenNow && wayOpenNow.close()); };

    // ---- 4. packs of bosses beaten before: once
    await go('mfs'); ok(await pg.evaluate(()=> window.__packs.sort().join()) === 'gloomroot,gloomroot,rimefire,rimefire', tag + ': a save past Map 40 gets the four packs ' + await pg.evaluate(()=> window.__packs.join()));
    ok(await pg.evaluate(()=>{ window.__packs = []; return freePacksPayOwed(); }) === 0, tag + ': once');
    ok(await pg.evaluate(()=>{ const f = loadDialogueFlags(), m = mainConquestMaps()[30], k = mapRewardNodeKey(m); delete f['boss:pack30']; localStorage.setItem(DIALOGUE_FLAGS_KEY, JSON.stringify(f)); window.__packs = []; grantMapFreePack(m.id, k, true); return window.__packs.join() + freePacksPayOwed(); }) === 'rimefire0', tag + ': the boss itself pays it, and it is not owed again');

    // the lookout first: no letter yet, so it waits without a "!"
    await go('mrf'); ok((await stop('snow-owl-sentinel')).bang, tag + ': the lookout is new'); await walk('snow-owl-sentinel', ['']); await pg.waitForTimeout(900);
    { const s = await stop('snow-owl-sentinel'); ok(s && !s.bang && !/is-done/.test(s.cls), tag + ': without the letter it waits, no "!" ' + JSON.stringify(s)); }
    for(const c of NEW){ const key = c.key; await go(c.map); const s0 = await stop(key); ok(s0 && s0.bang && s0.img === key, `${tag} ${key}: on its map, new, its own picture ${JSON.stringify(s0)}`); if(!s0) continue;
      const on = await pg.evaluate(key=>{ const r = document.querySelector(`[data-curio="${key}"]`).getBoundingClientRect(), hit = b=> r.left < b.right - 4 && r.right > b.left + 4 && r.top < b.bottom - 4 && r.bottom > b.top + 4;
        return {over: [...document.querySelectorAll('#conquestCanvas .map-node, #conquestCanvas .map-spot, .map-dock, .cq-pill, .tabbar, .topbar-wrap')].filter(e=> e.offsetParent && hit(e.getBoundingClientRect())).map(e=> e.dataset.lkey || e.className), size: r.width >= 44 && r.height >= 44, inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight}; }, key);
      ok(!on.over.length && on.size && on.inside, `${tag} ${key}: clear of fights and bars, on screen, 44 px ${JSON.stringify(on)}`); await shot('map-' + key);
      const m0 = await money(); // leave early: nothing marked, nothing paid
      await tap(key); await pg.keyboard.press('Escape'); ok(!(await open()), `${tag} ${key}: Escape leaves`);
      if(key === 'harp-seal-pup'){ await tap(key); await pg.evaluate(()=>{ ui51Back.push(); history.back(); }); await pg.waitForTimeout(500); ok(!(await open()) && await pg.evaluate(()=> currentTab === 'play'), tag + ': the phone\'s Back leaves and stays on the map');
        await walk(key, ['', 'Step closer', '']); ok(!(await flag('seen:' + c.dialogue)), tag + ': the pup scared off comes back another time'); }
      ok(JSON.stringify(await money()) === JSON.stringify(m0) && !(await flag('seen:' + c.dialogue)), `${tag} ${key}: leaving early pays and marks nothing`);
      const T = calm && OTHER[key] || TALK[key]; let x0 = s0.x;
      if(key === 'carrion-beetle'){ const g = m0.gold; await pg.evaluate(()=>{ myCurrencies.gold = 9; saveCurrencies(); }); await tap(key); await pg.locator('.way-acts button').click(); await pg.waitForTimeout(140); await pg.locator('.way-acts button', {hasText: 'Lay down'}).click(); await pg.waitForTimeout(140);
        ok(/less than ten/.test(await pg.evaluate(()=> document.querySelector('.way-say').textContent)) && (await money()).gold === 9 && !(await flag('cur:' + key)), tag + ': nine Leaves are not enough: nothing taken, nothing begun'); await pg.locator('.way-acts button').click(); await pg.evaluate(g=>{ myCurrencies.gold = g; saveCurrencies(); }, g); await pg.waitForTimeout(300); }
      for(let i = 0; i < T.length; i++){
        if(T[i] === 'win3'){ ok(!(await stop(key)).bang, tag + ': nothing new at the tar before the wins'); await pg.evaluate(()=>{ const s = loadLifetimeStats(); s.wins = (s.wins || 0) + 3; localStorage.setItem(STATS_KEY, JSON.stringify(s)); }); await go(c.map); ok((await stop(key)).bang, tag + ': three wins later the beetle has something'); continue; }
        if(!Array.isArray(T[i])) continue; const a = await money(); await walk(key, T[i]); const z = await money(), want = T[i + 1] || {};
        ok(['gold', 'dust', 'kibble'].every(k=> z[k] - a[k] === (want[k] || 0)), `${tag} ${key}: pays ${JSON.stringify(want)} (${JSON.stringify(a)} -> ${JSON.stringify(z)})`); await pg.waitForTimeout(500);
        if(key === 'pool' && i < 4){ await pg.waitForTimeout(2300); const s = await stop(key); ok(s.x !== x0 && s.bang, tag + ': the water has moved ' + x0 + ' -> ' + s.x); x0 = s.x; } }
      await pg.waitForTimeout(600); const s1 = await stop(key); ok(await flag('seen:' + c.dialogue) && s1 && /is-done/.test(s1.cls) && !s1.bang && s1.img === (c.paint ? 'lizard-red' : c.then || key), `${tag} ${key}: done, wearing ${s1 && s1.img}`);
      const m1 = await money(); await tap(key); const again = await pg.evaluate(()=> document.querySelector('.way-say p > span').textContent); await shot(key + '-after'); await pg.locator('.way-acts button').click(); await pg.waitForTimeout(140);
      ok(DLG[c.dialogue].lines.some(l=> l.label === '@done' && l.text === again) && !(await open()) && JSON.stringify(await money()) === JSON.stringify(m1), `${tag} ${key}: a second visit answers in its own words and pays nothing ("${again}")`);
    }
    ok(!errs.length, tag + ': no page errors ' + errs.join(' | ')); await ctx.close();
  }
  try{ for(const r of (process.env.MAPS2238_RUN || '390,1366c').split(',')) await run(parseInt(r, 10), /c/.test(r), /d/.test(r)); }catch(e){ fail++; console.log('  x threw', String(e).slice(0, 600)); }
  await b.close(); S.srv.close(); console.log(`maps2238: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
