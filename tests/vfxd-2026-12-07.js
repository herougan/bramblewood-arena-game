#!/usr/bin/env node
// 2026-12-07 (package VFXD, owner 08:26 "beef up the sfx, vfx"; proposals docs/design/vfx-proposals-2026-12-06.json prop-16 to 18, 20 to 23): creature idles, three skill looks,
// and the text pops' shared lanes (coordinator: a chain pill, a status word and two numbers sat on one card in docs/screens/vfxc/390-text-pops.webp).
//   1. files: the VFXD block and its CSS block (right after VFXC's), no filter / blend mode / loop / layout read in the idles, the hooks, the Lab entries and lifted names,
//      the catalogue, the proposals (prop-28 stays proposed), CHANGELOG, run-all.sh
//   2. the built page at 390 px: the idle families come from the card data; each idle draws inside the art box (under the stat numbers) and leaves nothing; Medium no more than
//      High; the timer plays at most 3 (2 at Medium), staggers first sight, and plays none at Low / None / reduced motion / a hidden tab / while a round plays out;
//      the scree at a climber's landing, the streak on FX1206's Skyfall blow, the ore glints (one more a gain, five at most); five pops on one card within 240 ms never overlap
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); return !!c; };

// ---- 1. files
const A = rd('arena_app.js'), T = rd('arena_template.html'), man = rd('tools/effects-lab/manifest/vfxd.js'), cat = rd('docs/effects-catalogue.md');
const blk = A.slice(A.indexOf('// VFXD:BEGIN'), A.indexOf('// VFXD:END')), code = blk.replace(/\/\/[^\n]*/g, '');
ok(blk.length > 6000 && A.indexOf('// VFXD:BEGIN') > A.indexOf('// VFXC:END'), 'app: the VFXD block exists, after VFXC\'s');
ok(!/filter\s*:|mix-blend-mode|infinite|iterations|backdrop-filter|getComputedStyle|offsetWidth|offsetHeight|setInterval|requestAnimationFrame/.test(code), 'app: the block has no filter, blend mode, loop, interval, frame loop or style read');
{ const fn = name=>{ const i = code.indexOf('function ' + name + '('); return i < 0 ? '' : code.slice(i, code.indexOf('\n}', i)); };
  ok(['vfxdKind', 'vfxdIdle', 'vfxdStill', 'vfxdTick'].every(f=> fn(f) && !/getBoundingClientRect|clientWidth|clientHeight|scrollTop/.test(fn(f))), 'app: the idles read no layout (vfxdKind, vfxdIdle, vfxdStill, vfxdTick)');
  ok(/querySelector\('\.ico'\)/.test(fn('vfxdIdle')) && /ico\.appendChild\(h\)/.test(fn('vfxdIdle')), 'app: an idle draws inside the card\'s art box (.ico)');
  ok(/fxAtLeast\('high'\) \? 2 : 1/.test(fn('vfxdTick')) && /vfxdStill\(m\)/.test(fn('vfxdTick')) && /!m\.resolving/.test(fn('vfxdStill')) && /vfx7Draws\(\)/.test(fn('vfxdStill')), 'app: the timer caps 3 live (2 at Medium) and waits for a still board at Medium+ (vfx7Draws)');
  ok(/setTimeout\(vfxdTick, 1400 \+ Math\.random\(\)\*1800\)/.test(fn('vfxdTick')), 'app: one timer, a tick every 1.4-3.2 s'); }
const css = T.slice(T.indexOf('/* VFXD:BEGIN */'), T.indexOf('/* VFXD:END */'));
ok(css.length > 400 && /\.dmg-float\.df-word\{[^\n]*\}\n\/\* VFXD:BEGIN \*\//.test(T), 'CSS: one VFXD block, directly after the VFXC block');
ok(/\.vfxd-host\{[^}]*container-type:size/.test(css) && /\.vfxd-bub\{/.test(css) && /\.vfxd-lid\{/.test(css) && /\.vfxd-streak\{/.test(css) && /\.vfxd-glint\{/.test(css) && !/filter\s*:|mix-blend-mode|animation\s*:|:has\(|will-change/.test(css), 'CSS: the pieces; no filter, blend mode, CSS loop, :has or will-change');
ok(/try\{ vfxdVfx\(ev\); \}catch/.test(A) && /mountainClimber\) vfxdScree\(el\)/.test(A.slice(A.indexOf('function vfx7Land('), A.indexOf('function vfx7Feeble('))), 'app: the hooks (renderVfxForEvent, a climber\'s landing in vfx7Land)');
ok(/const dy0 = vfxcLaneY\(el\);/.test(A) && /const travel = 1;/.test(A) && /const lane = vfxcLane\(el\)/.test(A) && /vfxcLane\(el, still\)/.test(A), 'app: floatText and the chain pill take their start from the shared lanes');
{ const props = JSON.parse(rd('docs/design/vfx-proposals-2026-12-06.json')).entries; for(const i of [16, 17, 18, 20, 21, 22, 23]){ const e = props.find(x=> x.id === 'prop-' + i); ok(e && e.status === 'existing' && e.date === '2026-12-07' && /VFXD/.test(e.built || ''), `proposal prop-${i}: existing, 2026-12-07`); }
  ok(props.find(x=> x.id === 'prop-28').status === 'proposed', 'prop-28 stays proposed (turned down for performance)'); }
{ const ids = [...man.matchAll(/^  \['(\w+)', '/gm)].map(m=> m[1]);
  ok(['sea', 'bird', 'lizard', 'swamp'].every(k=> ids.includes(k)) && ["S('scree'", "S('skyfall'", "S('ore'", "'fun-vfxd-text-lanes'"].every(s=> man.includes(s)), 'Lab: the four idles, the three skill looks and the text lanes');
  ok((()=>{ try{ new Function(man); return true; }catch(e){ console.log('   ', e.message); return false; } })(), 'the Lab manifest parses'); }
ok(['VFXD_WAIT', 'vfxdKinds', 'vfxdT', 'VFXD_SEEN', 'vfxdKind', 'vfxdIdle', 'vfxdStill', 'vfxdTick', 'vfxdScree', 'vfxdStreak', 'vfxdOre', 'vfxdGlints', 'vfxdVfx', 'vfxcSmall', 'VFXC_RISE', 'vfxcRise', 'vfxcLaneKey', 'vfxcLaneY'].every(f=> new RegExp('^' + f + '$', 'm').test(rd('tools/effects-lab/fx-src-extra.txt'))), 'Lab: the functions are copied in (fx-src-extra.txt)');
ok(/package VFXD/.test(cat) && ['vfxdScree', 'vfxdStreak', 'vfxdGlints', 'fun-vfxd-text-lanes', 'prop-23'].every(s=> cat.includes(s)) && cat.lastIndexOf('package VFXD') > cat.lastIndexOf('package SFX2'), 'catalogue: the VFXD section, at the end');
ok(/Package VFXD/.test(rd('docs/CHANGELOG.md')) && /tests\/vfxd-2026-12-07\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG, run-all.sh');

// ---- 2. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');});"
  + "saveEnergyState({current:60, lastRegenAt:Date.now()}); try{ refreshEnergyHud(); }catch(e){} window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
// the board: an idle of each family, a climber and a Heavy Metal carrier on our side; two sea cards and a target on theirs. The board stands still (no round playing out);
// a frame ticker keeps headless Chromium drawing (a pending animation starts on the next frame).
// 2026-12-10 (RDTEST): no card carries Heavy Metal since the redesign (RD34: the Ore-Smelter Mole is Armor + Delivery now): the scene's mole gets it back page-side
// as a live edit (its old kit), before the match builds its defs, so the ore glints have their Heavy Metal unit
const OPEN = `(async()=>{ adminModeEnabled = true; liveCards['ore-smelter-mole'] = Object.assign({}, CARD_DEFS_BASELINE['ore-smelter-mole'], {effects: Object.assign({}, CARD_DEFS_BASELINE['ore-smelter-mole'].effects, {heavyMetal: true})}); invalidateCardDefs(); switchTab('play'); startConquestMatch('mw', '5-3'); await new Promise(r=> setTimeout(r, 2600));
  const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 600));
  const m = matchState, e = m.engine; m.resolving = true; [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; });
  const put = (pid, list)=> list.forEach(([id, slot])=>{ const c = e.makeBoardCard(id); c.wait = 0; c.hp = c.maxHp = 9; c.slot = slot; const pl = m.players[pid]; (slot === 0 ? pl.row.center : slot < 0 ? pl.row.left : pl.row.right).push(c); });
  put(1, [['swamp-alligator', -2], ['puffin-diver', -1], ['horned-lizard', 0], ['snow-leopard', 1], ['ore-smelter-mole', 2]]); put(2, [['clownfish-scout', -1], ['chamois-leaper', 0], ['dolphin-knight', 1]]);
  m.replayCards = null; renderMatchUI(); await new Promise(r=> setTimeout(r, 1500)); m.resolving = false; let f = 0; const tick = ()=>{ if(f++ < 100000) requestAnimationFrame(tick); }; requestAnimationFrame(tick); return true; })()`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(reduce)=>{ const pg = await b.newPage({viewport: {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && typeof vfxdIdle === 'function', null, {timeout: 120000}); await pg.evaluate(OWNJS); await pg.evaluate(OPEN); return pg; };
  const level = (pg, l)=> pg.evaluate(l=>{ localStorage.setItem('bramblewood_fx_level', l); applyFxLevel(); }, l);
  const clear = pg=> pg.evaluate(()=>{ document.querySelectorAll('.vfxd-host, .fx1206').forEach(e=> e.remove()); if(matchState._vfxd) matchState._vfxd.next.clear(); });
  // the card of a def id on the board
  const card = id=> `document.querySelector('.board-card[data-defid="${id}"]')`;
  try{
    const pg = await open(false);
    ok(await pg.evaluate(`!!${card('swamp-alligator')} && !!${card('clownfish-scout')} && !!${card('ore-smelter-mole')}`), 'page: the staged units stand on the board');
    // the families from the card data
    { const k = await pg.evaluate(()=>{ const ids = Object.keys(CARD_DEFS_BASELINE), cnt = {}; ids.forEach(i=>{ const v = vfxdKind(i); if(v) cnt[v] = (cnt[v] || 0) + 1; });
        return {cnt, one: ['swamp-alligator', 'puffin-diver', 'horned-lizard', 'clownfish-scout', 'dolphin-knight', 'inland-taipan', 'otter-centurion', 'ent'].map(i=> i + ':' + vfxdKind(i)).join(' ')}; });
      ok(k.one === 'swamp-alligator:swamp puffin-diver:bird horned-lizard:lizard clownfish-scout:sea dolphin-knight:sea inland-taipan:null otter-centurion:null ent:null', 'page: the families (' + k.one + ')');
      ok(k.cnt.sea > 40 && k.cnt.bird > 20 && k.cnt.lizard >= 4 && k.cnt.swamp >= 8, 'page: each family has its cards (' + JSON.stringify(k.cnt) + ')'); }
    // each idle at High and Medium: pieces inside the art box, which sits under the stat numbers; Medium no more than High; nothing left when it ends
    const run = (kind, id)=> pg.evaluate(async([kind, sel])=>{ const el = eval(sel), ms = vfxdIdle(kind, el), ico = el.querySelector('.ico'), h = ico.querySelector('.vfxd-host');
      const ps = h ? [...h.querySelectorAll('.vfxd-p')] : [], an = ico.getAnimations({subtree:true}); await Promise.all(an.map(a=> a.ready));
      const cs = getComputedStyle(ico), st = el.querySelector('.stats .atk'), under = cs.overflow === 'hidden' && cs.position === 'absolute' && +cs.zIndex < +getComputedStyle(st).zIndex && ico.parentElement === st.parentElement.parentElement;
      const r = {ms, n: ps.length, inside: ps.every(p=> p.parentElement === h && h.parentElement === ico), under};
      await Promise.race([Promise.all(an.map(a=> a.finished.catch(()=>{}))), new Promise(z=> setTimeout(z, 9000))]); await new Promise(z=> setTimeout(z, 100)); r.left = ico.querySelectorAll('.vfxd-host, .vfxd-p').length; return r; }, [kind, card(id)]);
    const FAM = [['sea', 'clownfish-scout'], ['bird', 'puffin-diver'], ['lizard', 'horned-lizard'], ['swamp', 'swamp-alligator']], seen = {};
    for(const [kind, id] of FAM){ await level(pg, 'high'); const hi = await run(kind, id); await level(pg, 'med'); const me = await run(kind, id); seen[kind] = hi.n + '/' + me.n;
      ok(hi.ms > 0 && hi.n > 0 && hi.inside && hi.under && hi.left === 0 && me.n > 0 && me.n <= hi.n && me.left === 0, `page: the ${kind} idle draws inside the art box, under the stat numbers, and leaves nothing (High ${hi.n}, Medium ${me.n} pieces, ${Math.round(hi.ms)} ms)`); }
    ok(await pg.evaluate(()=> vfxdIdle('sea', document.querySelector('.board-card[data-defid="clownfish-scout"]')) > 0 && vfxdIdle('sea', document.querySelector('.board-card[data-defid="clownfish-scout"]')) === 0), 'page: one idle at a time on a card');
    await clear(pg);
    // the timer: first sight staggers (random waits, nothing plays), then at most 2 live at High, 1 at Medium (coordinator 2026-12-07: was 3 / 2)
    await level(pg, 'high');
    { const r = await pg.evaluate(()=>{ clearTimeout(vfxdT.t); vfxdT.t = 0; matchState._vfxd = null; vfxdTick(); clearTimeout(vfxdT.t); vfxdT.t = 0; const nx = matchState._vfxd.next, now = performance.now(), w = [...nx.values()].map(t=> Math.round(t - now));
        return {hosts: document.querySelectorAll('.vfxd-host').length, n: nx.size, spread: new Set(w).size, ok: w.every(v=> v >= -5 && v <= 17000)}; });
      ok(r.hosts === 0 && r.n === 5 && r.spread >= 4 && r.ok, `page: a card first seen waits a random part of its wait (${r.n} idle cards, ${r.spread} different waits, none played)`); }
    // every board card's wait run out, then eight ticks: how many idles are live
    const flood = ()=> pg.evaluate(()=>{ const st = matchState._vfxd || (matchState._vfxd = {next:new Map(), ore:new Map()}); document.querySelectorAll('#rowMine .board-card[data-uid], #rowEnemy .board-card[data-uid]').forEach(e=> st.next.set(e.getAttribute('data-uid'), 0));
      for(let i = 0; i < 8; i++){ vfxdTick(); clearTimeout(vfxdT.t); vfxdT.t = 0; } return document.querySelectorAll('.vfxd-host').length; });
    { const hi = await flood(); await clear(pg); await level(pg, 'med'); const me = await flood(); await clear(pg); await level(pg, 'high');
      ok(hi === 2 && me === 1, `page: at most 2 idles live at High (${hi}), 1 at Medium (${me})`); }
    const none = async(what, setup, undo)=>{ await pg.evaluate(setup); const v = await flood(); await pg.evaluate(undo); await clear(pg); ok(v === 0, `page: no idle ${what} (${v})`); };
    await none('at Effects Low', ()=>{ localStorage.setItem('bramblewood_fx_level', 'low'); applyFxLevel(); }, ()=>{ localStorage.setItem('bramblewood_fx_level', 'high'); applyFxLevel(); });
    await none('at Effects None', ()=>{ localStorage.setItem('bramblewood_fx_level', 'none'); applyFxLevel(); }, ()=>{ localStorage.setItem('bramblewood_fx_level', 'high'); applyFxLevel(); });
    await none('while a round plays out', ()=>{ matchState.resolving = true; }, ()=>{ matchState.resolving = false; });
    await none('in a hidden tab', ()=>{ Object.defineProperty(document, 'hidden', {configurable:true, get: ()=> true}); }, ()=>{ delete document.hidden; });
    await none('once the fight is over', ()=>{ matchState.over = true; }, ()=>{ matchState.over = false; });
    ok(await flood() > 0, 'page: idles play again once the board stands still at High'); await clear(pg);
    // any fight event starts the timer; it stops when the fight is over
    { const r = await pg.evaluate(()=>{ clearTimeout(vfxdT.t); vfxdT.t = 0; vfxdVfx({type:'roundStart', round:2}); const on = !!vfxdT.t; matchState.over = true; clearTimeout(vfxdT.t); vfxdTick(); const off = !vfxdT.t; matchState.over = false; return on && off; });
      ok(r, 'page: a fight event starts the idle timer, a finished fight stops it'); }
    // the skill looks: scree on a climber's landing (not on another card's), the streak on the blow FX1206 claimed, the ore glints
    const pieces = (js, sel, ms)=> pg.evaluate(async([js, sel, ms])=>{ document.querySelectorAll('.fx1206').forEach(e=> e.remove()); const seen = new Set(); const mo = new MutationObserver(()=> document.querySelectorAll(sel).forEach(e=> seen.add(e))); mo.observe(document.body, {childList:true});
      eval(js); await new Promise(r=> setTimeout(r, ms)); mo.disconnect(); document.querySelectorAll(sel).forEach(e=> seen.add(e)); return seen.size; }, [js, sel, ms]);
    await level(pg, 'high');
    // 2026-12-16 (TESTDEBT3): SKPREM1 (owner 12-14 15:32) took Mountain Climber off the Snow Leopard (it premieres on Map 28); the Chamois Leaper on the board climbs
    ok(await pieces(`vfx7Land(${card('chamois-leaper')}, 9)`, '.fx1206.vfxc-chip', 400) > 0 && await pieces(`vfx7Land(${card('puffin-diver')}, 9)`, '.fx1206.vfxc-chip', 400) === 0, 'page: a Mountain Climber\'s landing kicks up scree; another card\'s does not');
    { const yes = await pieces(`(()=>{ const ev = {type:'hit', ranged:true, attUid:1, targetUid:${card('chamois-leaper')}.dataset.uid, dmg:3}; FX1206_SEEN.add(ev); vfxdVfx(ev); })()`, '.fx1206.vfxd-streak', 400);
      const no = await pieces(`vfxdVfx({type:'hit', ranged:true, attUid:1, targetUid:${card('chamois-leaper')}.dataset.uid, dmg:3})`, '.fx1206.vfxd-streak', 400);
      ok(yes === 1 && no === 0, `page: the blow FX1206 drew as Skyfall's rock gets one streak (${yes}), another ranged blow none (${no})`); }
    { const r = await pg.evaluate(async()=>{ const side = matchState.sideOf(1), out = []; matchState._vfxd = null;
        for(let i = 0; i < 6; i++){ document.querySelectorAll('.fx1206').forEach(e=> e.remove()); vfxdVfx({type:'metal', side, bonus:1, amount:2}); await Promise.resolve(); await Promise.resolve(); out.push(document.querySelectorAll('.fx1206.vfxd-glint').length); }
        localStorage.setItem('bramblewood_fx_level', 'low'); applyFxLevel(); document.querySelectorAll('.fx1206').forEach(e=> e.remove()); const before = [...matchState._vfxd.ore.values()][0]; vfxdVfx({type:'stone', side, bonus:1, amount:1}); await Promise.resolve(); await Promise.resolve();
        const low = document.querySelectorAll('.fx1206.vfxd-glint').length; localStorage.setItem('bramblewood_fx_level', 'high'); applyFxLevel(); return {out: out.join(','), low, before}; });
      ok(r.out === '1,2,3,4,5,5' && r.low === 0 && r.before === 5, `page: each ore gain lights one more glint, five at most (${r.out}); none at Low (${r.low})`); }
    await level(pg, 'low'); ok(await pieces(`vfxdScree(${card('snow-leopard')}); vfxdStreak(${card('chamois-leaper')}, 300); vfxdGlints(${card('ore-smelter-mole')}, 3)`, '.fx1206', 500) === 0, 'page: at Low the skill looks draw nothing'); await level(pg, 'high');
    // the text pops (coordinator): a chain pill, a status word, two numbers and a miss word on one card, 60 ms apart; each seeked to its true age 250 ms after the last; no two overlap
    { const r = await pg.evaluate(async()=>{ if(typeof bwLateAll === 'function') await bwLateAll(); if(typeof bwFx === 'function') await bwFx(); document.querySelectorAll('.dmg-float, .fx1206').forEach(e=> e.remove()); const el = document.querySelector('.board-card[data-defid="chamois-leaper"]'), uid = el.dataset.uid, born = [];
        const add = fn=>{ const before = new Set(document.querySelectorAll('.dmg-float, .fx1206.vfxc-tag')); const t = performance.now(); fn(); document.querySelectorAll('.dmg-float, .fx1206.vfxc-tag').forEach(e=>{ if(!before.has(e)) born.push([e, t]); }); };
        const sleep = ms=> new Promise(r=> setTimeout(r, ms));
        add(()=> vfxcChain({type:'chainLightning', targetUid:uid, uids:[1, 2]})); await sleep(60); add(()=> floatText(el, '💫 Stunned!', 'debuff')); await sleep(60);
        add(()=> floatText(el, '-15', 'dmg')); await sleep(60); add(()=> floatText(el, '-5', 'dmg')); await sleep(60); add(()=> floatText(el, 'Evaded!', 'miss'));
        const tEnd = born[born.length - 1][1] + 250, an = born.map(([e, t])=> [e.getAnimations({subtree:true}), t]); await Promise.all(an.flatMap(([l])=> l.map(a=> a.ready)));
        an.forEach(([l, t])=> l.forEach(a=>{ a.pause(); a.currentTime = tEnd - t; })); await new Promise(r=> requestAnimationFrame(()=> requestAnimationFrame(r)));
        const bx = born.map(([e])=>{ const q = e.getBoundingClientRect(); return {t: e.textContent.trim().slice(0, 10), l: q.left, r: q.right, tp: q.top, b: q.bottom}; }), clash = [];
        for(let i = 0; i < bx.length; i++) for(let j = i + 1; j < bx.length; j++){ const a = bx[i], c = bx[j]; if(a.l < c.r && c.l < a.r && a.tp < c.b && c.tp < a.b) clash.push(a.t + ' / ' + c.t); }
        an.forEach(([l])=> l.forEach(a=> a.finish())); return {n: bx.length, clash, tops: bx.map(x=> Math.round(x.tp))}; });
      ok(r.n === 5 && !r.clash.length, `page: five pops on one card within 240 ms never overlap (tops ${r.tops.join(', ')})` + (r.clash.length ? ': ' + r.clash.join('; ') : '')); }
    { const y = await pg.evaluate(()=>{ const el = document.createElement('div'), out = []; for(let i = 0; i < 3; i++){ vfxcLane(el); out.push(vfxcLaneY(el)); } return out; });
      ok(y[0] === 0 && y[1] >= 46 && y[2] >= y[1] + 46, `page: quick pops step down by at least a pop's height (${y.join(', ')} px)`); }
    ok(errs.length === 0, 'page: no page errors' + (errs.length ? ': ' + errs[0] : ''));
    await pg.close();
    // reduced motion: no idle, no skill look
    const rp = await open(true);
    { const r = await rp.evaluate(async()=>{ const nx = (matchState._vfxd = {next:new Map(), ore:new Map()}).next; document.querySelectorAll('.board-card[data-uid]').forEach(e=> nx.set(e.getAttribute('data-uid'), 0)); for(let i = 0; i < 6; i++){ vfxdTick(); clearTimeout(vfxdT.t); vfxdT.t = 0; }
        const q = s=> document.querySelector('.board-card[data-defid="' + s + '"]'); const sk = vfxdScree(q('snow-leopard')) + vfxdStreak(q('chamois-leaper'), 300) + vfxdGlints(q('ore-smelter-mole'), 2); await new Promise(r=> setTimeout(r, 300));
        return {hosts: document.querySelectorAll('.vfxd-host').length, sk, nodes: document.querySelectorAll('.fx1206.vfxc-chip, .fx1206.vfxd-streak, .fx1206.vfxd-glint').length}; });
      ok(r.hosts === 0 && r.sk === 0 && r.nodes === 0, `page: reduced motion plays no idle and no skill look (${JSON.stringify(r)})`); }
    await rp.close();
  }catch(e){ ok(false, 'page run: ' + (e && e.stack || e)); }
  await b.close(); srv.close();
  console.log(fail ? `vfxd: ${fail} of ${n} FAILED` : `vfxd: ${n} checks OK`); process.exit(fail ? 1 : 0);
})();
