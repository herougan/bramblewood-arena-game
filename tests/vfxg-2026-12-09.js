#!/usr/bin/env node
// 2026-12-09 (package VFXG): the three ENGSK1208 skills' own looks (bramblewood-fx-v.js section 16): Desperado's last stand on its second swing and its
// lasting mark while it is at 25% or less (arena_template.html VFXG, .board-card.is-desperado), Hasten's gust when the set it makes Quick grows, Miasma's
// haze when it ticks.
//   1. files: every look, its wiring (onEvent / rmEvent, the frenzy branch's cue and float, the tile class in boardCardHTML / updateCardHpDisplay / fogScrubCard,
//      hasteSync after fxHook('boardRendered')), no filter / blend mode / loop in section 16 or the VFXG CSS, the engine's own miasma event, the Lab entries
//   2. the built page at 390 px: each look draws at High, fewer nodes at Medium and Low, none at None; Desperado's swing plays its cue and float in place of
//      Twin Strike's (a plain Twin Strike keeps its own); the mark follows its Health; Hasten gusts once a change (a redraw that changes nothing, none; a
//      regain, again; the engine's own Quick through syncPhaseStats); Miasma once a round over the enemies holding tokens
//   3. reduced motion: no node, a static flash and the cue for each
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };

// ---- 1. files
const V = rd('bramblewood-fx-v.js'), A = rd('arena_app.js'), T = rd('arena_template.html'), E = rd('bramblewood-engine.js'), man = rd('tools/effects-lab/manifest/vfxg.js');
const LOOKS = ['lastStand', 'hasteGust', 'miasmaHaze', 'hasteSync', 'vfxgFlash'];
ok(LOOKS.every(k=> new RegExp('\\nM\\.' + k + ' = ').test(V)), 'FX.V has every VFXG look: ' + LOOKS.filter(k=> !new RegExp('\\nM\\.' + k + ' = ').test(V)).join(', '));
ok(/fx1205Event\(ev, env, o, false\);\s*\n\s*if\(vfxgEvent\(ev, env, o, false\)\) return;/.test(V), 'vfxgEvent is wired in onEvent (Desperado returns before Twin Strike\'s blades)');
ok(/if\(T === 'frenzy' && ev\.twin\)/.test(V), 'Twin Strike\'s blades branch is still there for a plain Twin Strike');
ok(/ev\.type === 'frenzy' && !\(ev\.desperado && window\.FX && FX\.V && FX\.V\.lastStand\)/.test(A), 'Frenzy\'s rage flare steps aside for Desperado');
ok(/M\.rmEvent = [^\n]*vfxgEvent\(ev, env, \{level:'low'\}, true\)/.test(V), 'the reduced-motion pass runs vfxgEvent (the flash and the cue)');
const sec = V.slice(V.indexOf('// 16. VFXG'), V.indexOf('// 16. EXFX1')); // 2027-01-01 (TESTDEBT21): its own section, later ones follow it; // section 16 closes the module (SFX2 / SFX4 read up to the reduced-motion pass)
ok(V.indexOf('// 16. VFXG') > V.indexOf('// fxBatchVfx\'s reduced-motion pass') && sec.length > 3000 && !/filter\s*:|mix-blend-mode|infinite|iterations/.test(sec), 'section 16: no filter, no blend mode, no loop');
ok(!/\[\{[^\]]*\b(width|height|left|top|margin)\s*:/.test(sec.replace(/style\.cssText[^;]*;/g, '')), 'section 16: keyframes move transform / opacity only');
ok(['lastStand', 'hasteGust', 'miasmaWaft'].every(k=> new RegExp('\\n  ' + k + '\\(P\\)\\{').test(sec)), 'section 16: the three cues, built from SoundKit.prim');
ok(/if\(ev\.desperado && SoundKit\.lastStand\) SoundKit\.lastStand\(\);[^\n]*\n\s*else if\(ev\.twin && SoundKit\.twinShing\)/.test(A), 'the frenzy branch plays lastStand for Desperado, twinShing for the others');
ok(/ev\.desperado \? `🤠 \$\{TX\('ui\.skn-desperado'\)\}!`/.test(A), 'Desperado\'s float is its own TX name, not Twin Strike\'s');
ok(/function vfxgDesperado\(c, d\)/.test(A) && /vfxgDesperado\(c, d\) \? 'is-desperado' : ''/.test(A) && /el\.classList\.toggle\('is-desperado', vfxgDesperado\(c\)/.test(A), 'the tile class is kept in step by boardCardHTML and updateCardHpDisplay');
ok(/low-hp\|desperado\)\|has-shield\)\$\//.test(A), 'fogScrubCard takes the mark off a fogged unit');
ok(/fxHook\('boardRendered', matchState\);[^\n]*\n\s*try\{ if\(window\.FX && FX\.V && FX\.V\.hasteSync && fxLevel\(\) !== 'none'\) FX\.V\.hasteSync\(fxEnv\(\)\); \}/.test(A), 'hasteSync runs after each board render (not at Effects None)');
{ const css = T.slice(T.indexOf('/* VFXG:BEGIN */'), T.indexOf('/* VFXG:END */'));
  ok(css.length > 400 && /\.board-card\.is-desperado \.stats \.hp::before\{content:'×2'/.test(css) && /outline:2px dashed/.test(css), 'the VFXG CSS block: the ×2 tag and the frame');
  ok(!/animation|@keyframes|filter\s*:|mix-blend/.test(css), 'the lasting mark is static: no animation, filter or blend mode'); }
ok(/if\(recordEvents && events\) events\.push\(\{type:'statusFx', kind:'miasma'/.test(E) && !/VFXG/.test(E), 'Miasma\'s tick already records its event (ENGSK1208); the engine is untouched by VFXG');
{ const ids = [...man.matchAll(/four\('(fun-vfxg-[a-z]+)'/g)].map(m=> m[1]), want = ['fun-vfxg-desperado', 'fun-vfxg-hasten', 'fun-vfxg-miasma'];
  ok(want.every(i=> ids.includes(i)), 'one Lab entry a skill (manifest/vfxg.js): ' + want.filter(i=> !ids.includes(i)).join(', '));
  ok(/key:'VGK'/.test(man) && /key:'VGKL'/.test(man), 'the Lab shows the lasting mark (Medium and up, and Low)'); }
ok(/Package VFXG/.test(rd('docs/CHANGELOG.md')) && /package VFXG/.test(rd('docs/effects-catalogue.md')) && /tests\/vfxg-2026-12-09\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG, catalogue, run-all.sh');

// ---- 2. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');});"
  + "saveEnergyState({current:60, lastRegenAt:Date.now()}); try{ refreshEnergyHud(); }catch(e){} window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
// Map 17's 17-8 (as FX1205), three cards granted the skills (no card carries them yet): Slow Loris Desperado, Aye-aye Prowler Hasten, Nudibranch Miasma 1.
// window.__board(o) lays out yours (Rabid Jackal | Hasten | Desperado) and theirs (Rabid Jackal | Static Fennec | Miasma) as new units (new uids, so the
// per-fight / per-round sets start empty for them), o: extra fields per unit key
const OPEN = `(async()=>{ adminModeEnabled = true; switchTab('play'); startConquestMatch('m6', '17-8'); await new Promise(r=> setTimeout(r, 2600));
  const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 500));
  const D = getCardDefs(), grant = (id, add)=>{ D[id].effects = Object.assign({}, D[id].effects, add); };
  grant('slow-loris', {desperado: true}); grant('aye-aye-prowler', {hasteAura: true}) /* 2026-12-12 (SKNEW1, TOKSK1): the always-on Hasten (neighbours Quick, the gust) is the {when: aura} kind; a plain Hasten gives tokens every turn */; grant('nudibranch', {miasma: 1});
  window.__board = async o=>{ o = o || {}; const m = matchState, e = m.engine; m.resolving = true; const u = {};
    [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; });
    const put = (k, pid, id, slot, x)=>{ const c = e.makeBoardCard(id); c.wait = 0; c.hp = c.maxHp = 12; Object.assign(c, x || {}, o[k] || {}); const pl = m.players[pid]; (slot === 0 ? pl.row.center : slot < 0 ? pl.row.left : pl.row.right).push(c); u[k] = c; };
    put('a', 1, 'rabid-jackal', -1); put('h', 1, 'aye-aye-prowler', 0); put('d', 1, 'slow-loris', 1, {hp: 3});
    put('f1', 2, 'rabid-jackal', -1); put('f2', 2, 'static-fennec', 0); put('mi', 2, 'nudibranch', 1);
    m.replayCards = null; window.__u = u; renderMatchUI(); await new Promise(r=> setTimeout(r, 900)); return Object.fromEntries(Object.entries(u).map(([k, c])=> [k, c.uid])); };
  window.__cnt = 0; window.__fl = 0; window.__snd = []; window.__twin = 0; window.__float = [];
  new MutationObserver(ms=> ms.forEach(x=>{
    if(x.type === 'childList') x.addedNodes.forEach(a=>{ if(a.classList && a.classList.contains('fxv-g')) window.__cnt++; });
    else if(x.target.classList && x.target.classList.contains('fxv-g-flash') && !/fxv-g-flash/.test(x.oldValue || '')) window.__fl++; }))
    .observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true});
  ['lastStand', 'hasteGust', 'miasmaWaft', 'twinShing'].forEach(k=>{ const f = SoundKit[k]; if(typeof f === 'function') SoundKit[k] = (...a)=>{ window.__snd.push(k); return f(...a); }; });
  const ts = FX.V.twinSlash; FX.V.twinSlash = (...a)=>{ window.__twin++; return ts(...a); };
  window.__rage = 0; const rf = SkillFX.rageFlare; SkillFX.rageFlare = (...a)=>{ window.__rage++; return rf(...a); };
  const ft = window.floatText; window.floatText = (el, txt, ...r)=>{ window.__float.push(String(txt)); return ft(el, txt, ...r); };
  return true; })()`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(reduce)=>{ const pg = await b.newPage({viewport: {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && window.FX && FX.V && FX.V.hasteSync, null, {timeout: 120000}); await pg.evaluate(OWNJS); await pg.evaluate(OPEN); return pg; };
  const level = (pg, l)=> pg.evaluate(l=>{ localStorage.setItem('bramblewood_fx_level', l); applyFxLevel(); }, l);
  const board = (pg, o)=> pg.evaluate(o=> window.__board(o), o || {});
  // run js (a function body over u, the units), then wait for the counts to settle; {n: fxv-g nodes, fl: flashes, snd, twin, float}
  const count = async(pg, js, ms, keepRound)=>{ await pg.evaluate(k=>{ document.querySelectorAll('.fxv-g').forEach(e=> e.remove()); window.__cnt = 0; window.__fl = 0; window.__snd = []; window.__twin = 0; window.__rage = 0; window.__float = []; if(!k) matchState.round = (matchState.round || 1) + 1; }, !!keepRound);
    await pg.evaluate(js=> (new Function('u', js))(window.__u), js); await pg.waitForTimeout(ms || 900);
    return pg.evaluate(async()=>{ const nap = ()=> new Promise(r=> setTimeout(r, 50)); let last = window.__cnt + window.__fl, since = performance.now();
      while(performance.now() - since < 400){ await nap(); const v = window.__cnt + window.__fl; if(v !== last){ last = v; since = performance.now(); } }
      return {n: window.__cnt, fl: window.__fl, snd: window.__snd.slice(), twin: window.__twin, rage: window.__rage, float: window.__float.slice()}; }); };
  const DESP = "renderVfxForEvent({type:'frenzy', side:'A', attDefId:'slow-loris', attUid:u.d.uid, twin:true, desperado:true})";
  const TWIN = "renderVfxForEvent({type:'frenzy', side:'A', attDefId:'rabid-jackal', attUid:u.a.uid, twin:true})";
  const MIA = "renderVfxForEvent({type:'statusFx', kind:'miasma', side:'B', attDefId:'nudibranch', attUid:u.mi.uid, targetSide:'A', targetDefId:'rabid-jackal', targetUid:u.a.uid, amount:1, totals:{poison:3}})";
  const TOK = {a: {poison: 2}, h: {bleed: 1}};   // two of yours hold tokens; the Desperado unit holds none
  const QUICK = "u.a._hasteQuick = true; renderMatchUI();";
  try{
    const pg = await open(false);
    // ---- Desperado's swing, by level
    const D = {};
    for(const l of ['high', 'med', 'low', 'none']){ await level(pg, l); await board(pg); D[l] = await count(pg, DESP); }
    ok(D.high.n >= 6, `Desperado: the last stand draws at High (${D.high.n} nodes)`);
    ok(D.high.snd.filter(s=> s === 'lastStand').length === 1 && !D.high.snd.includes('twinShing'), `Desperado: its cue lastStand plays once, not twinShing (${D.high.snd.join(',')})`);
    ok(D.high.twin === 0 && D.high.rage === 0, `Desperado: Twin Strike's blades and Frenzy's 💢 rage flare step aside (${D.high.twin}, ${D.high.rage})`);
    ok(D.high.float.some(t=> /Desperado/.test(t)) && !D.high.float.some(t=> /Twin Strike/.test(t)), `Desperado: the float names it (${D.high.float.join(' | ')})`);
    ok(D.med.n > 0 && D.med.n < D.high.n && D.low.n > 0 && D.low.n < D.med.n, `Desperado: fewer nodes at Medium and Low (${D.high.n} / ${D.med.n} / ${D.low.n})`);
    ok(D.none.n === 0 && D.none.snd.includes('lastStand'), `Desperado: no look at Effects None, its cue stays (as Twin Strike's) (${D.none.n}, ${D.none.snd.join(',')})`);
    await level(pg, 'high'); await board(pg); const tw = await count(pg, TWIN);
    ok(tw.rage === 1, `a plain Twin Strike keeps the rage flare (${tw.rage})`);
    ok(tw.n === 0 && tw.twin === 1 && tw.snd.includes('twinShing') && !tw.snd.includes('lastStand') && tw.float.some(t=> /Twin Strike/.test(t)), `a plain Twin Strike keeps its blades, cue and float (${tw.n}, ${tw.twin}, ${tw.snd.join(',')})`);
    // ---- the lasting mark
    const mk = await pg.evaluate(async()=>{ const u = window.__u, el = ()=> boardCardEl(u.d.uid), R = {};
      R.on = el().classList.contains('is-desperado'); R.tag = getComputedStyle(el().querySelector('.stats .hp'), '::before').content;
      R.outlineHigh = getComputedStyle(el().querySelector('.card-tile')).outlineStyle; R.pip = !!el().querySelector('[data-sk="desperado"]') && getComputedStyle(el().querySelector('[data-sk="desperado"]')).boxShadow !== 'none';
      localStorage.setItem('bramblewood_fx_level', 'low'); applyFxLevel(); R.outlineLow = getComputedStyle(el().querySelector('.card-tile')).outlineStyle; R.tagLow = getComputedStyle(el().querySelector('.stats .hp'), '::before').content;
      localStorage.setItem('bramblewood_fx_level', 'high'); applyFxLevel();
      R.anim = getComputedStyle(el().querySelector('.stats .hp'), '::before').animationName;
      u.d.hp = 4; updateCardHpDisplay(u.d.uid); R.healed = el().classList.contains('is-desperado');
      u.d.hp = 3; updateCardHpDisplay(u.d.uid); R.again = el().classList.contains('is-desperado');
      u.a.hp = 2; updateCardHpDisplay(u.a.uid); R.other = boardCardEl(u.a.uid).classList.contains('is-desperado');
      u.d.hp = 3; renderMatchUI(); await new Promise(r=> setTimeout(r, 300)); R.redraw = el().classList.contains('is-desperado');
      fogScrubCard(el()); R.fog = el().classList.contains('is-desperado'); return R; });
    ok(mk.on && mk.tag === '"×2"', `the mark: Desperado at 3/12 wears it, a ×2 tag on its Health plate (${mk.on}, ${mk.tag})`);
    ok(mk.outlineHigh === 'dashed' && mk.outlineLow === 'none' && mk.tagLow === '"×2"', `the mark: the dashed frame at High, only the tag at Low (${mk.outlineHigh} / ${mk.outlineLow})`);
    ok(mk.pip && (mk.anim === 'none' || !mk.anim), `the mark: its 🤠 pip is lit, nothing loops (${mk.pip}, ${mk.anim})`);
    ok(!mk.healed && mk.again && mk.redraw, `the mark follows its Health: off at 4/12, on again at 3/12 and through a full redraw (${mk.healed}, ${mk.again}, ${mk.redraw})`);
    ok(!mk.other, 'the mark: a low-Health unit without Desperado wears none');
    ok(!mk.fog, 'the mark: fog takes it off');
    // ---- Miasma, by level: once a round, over the enemies holding tokens (yours here: the Miasma unit is theirs)
    const M = {};
    for(const l of ['high', 'med', 'low', 'none']){ await level(pg, l); await board(pg, TOK); M[l] = await count(pg, MIA, 1100); }
    ok(M.high.n === 6, `Miasma: the haze rolls over the two units holding tokens, three puffs each at High (${M.high.n})`);
    ok(M.high.snd.filter(s=> s === 'miasmaWaft').length === 1, `Miasma: its cue once a tick (${M.high.snd.join(',')})`);
    ok(M.med.n === 4 && M.low.n === 2 && M.none.n === 0, `Miasma: two puffs a unit at Medium, one at Low, none at None (${M.med.n} / ${M.low.n} / ${M.none.n})`);
    await level(pg, 'high'); await board(pg, TOK); await count(pg, MIA, 900);
    const again = await count(pg, MIA + "; renderVfxForEvent({type:'statusFx', kind:'miasma', side:'B', attDefId:'nudibranch', attUid:u.mi.uid, targetSide:'A', targetDefId:'aye-aye-prowler', targetUid:u.h.uid, amount:1, totals:{bleed:2}})", 900, true);
    ok(again.n === 0, `Miasma: its other events that round draw nothing more (${again.n})`);
    const next = await count(pg, MIA, 1100);
    ok(next.n === 6, `Miasma: the next round's tick rolls again (${next.n})`);
    // ---- Hasten, by level: a gust once a change of the set it makes Quick
    const H = {};
    for(const l of ['high', 'med', 'low']){ await level(pg, l); await board(pg); H[l] = await count(pg, QUICK, 900, true); }
    ok(H.high.n === 5 && H.high.snd.filter(s=> s === 'hasteGust').length === 1, `Hasten: a neighbour made Quick gets its gust (the swirl, three streaks, a boot) and the cue once (${H.high.n}, ${H.high.snd.join(',')})`);
    ok(H.med.n === 4 && H.low.n === 2, `Hasten: two streaks and the boot at Medium, one streak at Low (${H.med.n} / ${H.low.n})`);
    await level(pg, 'high'); await board(pg);
    const first = await pg.evaluate(()=> window.__cnt);
    const same = await count(pg, 'renderMatchUI(); renderMatchUI();', 700, true);
    ok(same.n === 0 && same.snd.length === 0, `Hasten: a redraw that changes nothing plays nothing (${same.n})`);
    const twice = await count(pg, QUICK + ' renderMatchUI();', 900, true);
    ok(twice.n === 5, `Hasten: a second render in the same task keeps the gust (the cards are found again by uid) (${twice.n})`);
    const lost = await count(pg, 'u.a._hasteQuick = false; renderMatchUI();', 700, true);
    const regain = await count(pg, QUICK, 900, true);
    ok(lost.n === 0 && regain.n === 5, `Hasten: losing Quick plays nothing; getting it back gusts again (${lost.n}, ${regain.n})`);
    const blip = await count(pg, 'u.a._hasteQuick = false; renderMatchUI(); ' + QUICK + ' u.a._hasteQuick = false; renderMatchUI();', 700, true);
    ok(blip.n === 0, `Hasten: Quick gained and lost within one task draws nothing (no boot shows) (${blip.n})`);
    const printed = await pg.evaluate(async()=>{ const D = getCardDefs(), was = D['slow-loris'].effects; D['slow-loris'].effects = Object.assign({}, was, {quick: true}); window.__cnt = 0;
      window.__u.d._hasteQuick = true; renderMatchUI(); await new Promise(r=> setTimeout(r, 900)); D['slow-loris'].effects = was; return window.__cnt; });
    ok(printed === 0, `Hasten: a neighbour with printed Quick gets no gust (it was Quick already) (${printed})`);
    // the engine's own rule: syncPhaseStats sets _hasteQuick on both neighbours; the render then gusts to both (the swirl, two times three streaks and a boot)
    await board(pg); const eng = await count(pg, "matchState.engine.syncPhaseStats(matchState.players, matchState.sideOf || (id=> id === 1 ? 'A' : 'B'), []); renderMatchUI();", 1000, true);
    const engQ = await pg.evaluate(()=> [window.__u.a._hasteQuick, window.__u.d._hasteQuick, window.__u.f1._hasteQuick]);
    ok(engQ[0] === true && engQ[1] === true && !engQ[2], `Hasten: the engine makes both neighbours Quick, not the enemy (${engQ.join(',')})`);
    ok(eng.n === 9, `Hasten: the engine's set draws one gust to each neighbour (${eng.n})`);
    await level(pg, 'none'); await board(pg); const hn = await count(pg, QUICK, 700, true);
    ok(hn.n === 0 && hn.snd.length === 0, `Hasten: nothing at Effects None (${hn.n}, ${hn.snd.join(',')})`);
    ok(first >= 1, `Hasten: a Hasten unit's first render plays its swirl (${first})`);
    await pg.close();
    // ---- 3. reduced motion: no node, a flash, the cue
    const rm = await open(true);
    await board(rm); const rd1 = await count(rm, DESP);
    ok(rd1.n === 0 && rd1.fl === 1 && rd1.snd.includes('lastStand'), `reduced motion: Desperado, no node, its pip flashes, the cue (${rd1.n}, ${rd1.fl}, ${rd1.snd.join(',')})`);
    ok(await rm.evaluate(()=> boardCardEl(window.__u.d.uid).classList.contains('is-desperado')), 'reduced motion: the mark stays (it is static)');
    await board(rm, TOK); const rd2 = await count(rm, MIA, 900);
    ok(rd2.n === 0 && rd2.fl === 2 && rd2.snd.includes('miasmaWaft'), `reduced motion: Miasma, no node, the two units' token pips flash, the cue (${rd2.n}, ${rd2.fl}, ${rd2.snd.join(',')})`);
    await board(rm); const rd3 = await count(rm, QUICK, 900, true);
    ok(rd3.n === 0 && rd3.fl === 1 && rd3.snd.includes('hasteGust'), `reduced motion: Hasten, no node, the boot pip flashes, the cue (${rd3.n}, ${rd3.fl}, ${rd3.snd.join(',')})`);
    ok(await rm.evaluate(async()=>{ await new Promise(r=> setTimeout(r, 400)); return !document.querySelector('.fxv-g-flash'); }), 'reduced motion: the flashes are gone after 250 ms');
    await rm.close();
  }catch(e){ fail++; console.log('  x threw:', e && e.message); }
  const real = errs.filter(e=> !/Failed to load resource|ERR_TUNNEL/.test(e));
  ok(real.length === 0, 'no page errors: ' + real.slice(0, 3).join(' | '));
  await b.close(); srv.close();
  console.log(`vfxg-2026-12-09: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
