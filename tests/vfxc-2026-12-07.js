#!/usr/bin/env node
// 2026-12-07 (package VFXC, owner 08:26 "beef up the sfx, vfx"; proposals docs/design/vfx-proposals-2026-12-06.json): skill looks for the Maps 0-40 skills that were word-only, and text VFX.
//   1. files: every Maps 0-40 skill (cards obtainable on Maps 0-40) has a look (none still "floating text / sound only" in the catalogue), the 13 looks exist and are keyed to events,
//      no filter / blend mode / loop / layout read in the block or its CSS, the hooks, the Lab entries, the catalogue, the proposals, CHANGELOG, run-all.sh
//   2. the built page at 390 px: each look draws within the cap and leaves nothing; Medium no more than High; Low / None / reduced motion / a hidden tab draw none; each skill's EVENT draws its look;
//      the text pops are staggered (no two at one spot within 100 ms), status words wear their pill, numbers follow their amount, chain / cave echo / round tag / title (prop-24 to 27)
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); return !!c; };

// ---- 1. files
const A = rd('arena_app.js'), T = rd('arena_template.html'), man = rd('tools/effects-lab/manifest/vfxc.js'), cat = rd('docs/effects-catalogue.md');
const blk = A.slice(A.indexOf('// VFXC:BEGIN'), A.indexOf('// VFXC:END'));
ok(blk.length > 8000 && A.indexOf('// VFXC:END') > A.indexOf('// VFXC:BEGIN'), 'app: the VFXC block exists');
const lookKeys = [...blk.slice(blk.indexOf('const VFXC_LOOKS = {'), blk.indexOf('const VFXC_IDS')).matchAll(/^  (\w+)\(r, r2, sp, K\)\{/gm)].map(m=> m[1]);
const WANT = ['stampede', 'ambush', 'momentum', 'recoil', 'bulwark', 'siege', 'landslide', 'sunshy', 'purblind', 'molting', 'fencing', 'pack', 'packLeader'];
ok(WANT.every(k=> lookKeys.includes(k)) && lookKeys.length === WANT.length, 'app: the ' + WANT.length + ' skill looks (' + lookKeys.join(', ') + ')');
// every skill on a card obtainable on Maps 0-40 that the catalogue called word-only has a look now (the catalogue's "floating text / sound only" rows are none of those)
{ const maps = JSON.parse(rd('canonical/card-obtain-maps.json')).maps, cards = JSON.parse(rd('canonical/cards.json')), on40 = new Set();
  cards.forEach(d=>{ const m = maps[d.id]; if(m == null || m > 40 || d.test || d.token) return; Object.keys(d.effects || {}).forEach(k=>{ if(d.effects[k]) on40.add(k); }); });
  const wordOnly = [...cat.matchAll(/^\| [^|]*\(`(\w+)`\) \| \d+ \| floating text \/ sound only \|  \| — \|$/gm)].map(m=> m[1]).filter(k=> on40.has(k));
  ok(!wordOnly.length, 'catalogue: no Maps 0-40 skill is still word-only' + (wordOnly.length ? ' (' + wordOnly.join(', ') + ')' : ''));
  // 2026-12-10 (RDTEST): the redesign took Landslide (Scree Goat), Sun-shy (Aye-aye Prowler, Spectral Tarsier) and Molting (Harp Seal) off every Maps 0-40 card (worklist:
  // "<skill> has no SKDIST3 home on 0-40"); their looks and catalogue rows stay, and each must then be on no Maps 0-40 card at all
  const WL = rd('docs/design/redesign-1210/worklist.tsv'), off40 = k=> (['landslide', 'sunshy', 'molting'].includes(k) && !on40.has(k) && WL.includes(k + ' has no SKDIST3 home on 0-40'))
    || (['recoil', 'crack', 'expose', 'prepare', 'fletcher', 'sturdy', 'thanatosis', 'trap', 'reach', 'daunt', 'overwhelm'].includes(k) && !on40.has(k) && /Recoil, Prepare, Trap, Thanatosis/.test(rd('docs/design/skmap-2026-12-12.md')))
    || (k === 'purblind' && !on40.has(k) && /Purblind/.test(rd('docs/design/skprem1/plan-skills-0-20.json')))
    || (k === 'packLeader' && !on40.has(k) && /Pack Leader is on no map row/.test((cards.find(c=> c.id === 'dhole-matriarch') || {}).creatorNote || '')); // 2026-12-24 (TESTDEBT5): MAPRM2-1 took Pack Leader off its one carrier, the Dhole Matriarch (no map row takes it); the look stays // 2026-12-14 (SKPREM1): Purblind is on no row of the owner's table, the Star-nosed Mole forages instead // 2026-12-12 (SKMAP1-CARDS): the skills on no map list left Maps 0-40 (docs/design/skmap-2026-12-12.md)
  const keyOf = {overwhelm: 'stampede'}; ['overwhelm', 'ambush', 'momentum', 'recoil', 'bulwark', 'siege', 'landslide', 'sunshy', 'purblind', 'molting', 'fencing', 'pack', 'packLeader'].forEach(k=>{
    const row = cat.match(new RegExp('^\\| [^|]*\\(`' + k + '`\\) \\| \\d+ \\| `vfxcLook\\(\'(\\w+)\'\\)` \\(VFXC\\)', 'm')); ok(row && lookKeys.includes(row[1]) && (on40.has(k) || off40(k)), `catalogue: ${k} (on Maps 0-40${off40(k) ? ', or taken off them by the redesign' : ''}) has the look ${row && row[1]}`); }); }
{ const props = JSON.parse(rd('docs/design/vfx-proposals-2026-12-06.json')).entries; for(const i of [15, 24, 25, 26, 27]){ const e = props.find(x=> x.id === 'prop-' + i); ok(e && e.status === 'existing' && e.date === '2026-12-07', `proposal prop-${i}: existing, 2026-12-07`); }
  ok(props.find(x=> x.id === 'prop-28').status === 'proposed', 'prop-28 stays proposed'); }
ok(!/filter\s*:|mix-blend-mode|infinite|iterations|backdrop-filter|getComputedStyle|offsetWidth|offsetHeight/.test(blk.replace(/\/\/[^\n]*/g, '')), 'app: the block has no filter, blend mode, loop or layout read');
const css = T.slice(T.indexOf('/* 2026-12-07 (package VFXC)'), T.indexOf('/* 2026-11-13 (package FX9, owner 23:47 #6)'));
ok(/\.vfxc-chip\{/.test(css) && /\.vfxc-bar\{/.test(css) && /\.vfxc-tag\{/.test(css) && /\.dmg-float\.df-word\{/.test(css) && !/filter\s*:|mix-blend-mode|animation\s*:|:has\(/.test(css), 'CSS: the pieces and the word pill; no filter, blend mode, CSS loop or :has');
ok(/vfxcLive\.a\.length >= 28/.test(blk) && /q\.length >= 6/.test(blk), 'app: 28 live pieces and 6 looks in 400 ms at most');
ok(/function vfxcLook\(id, el, el2\)\{\s*const L = VFXC_LOOKS\[id\]; if\(!L \|\| !el \|\| !vfx7Draws\(\)\) return 0;/.test(blk), 'app: a look draws only at Medium+, not in reduced motion, not in a hidden tab (vfx7Draws)');
ok(/try\{ vfxcSkillVfx\(ev\); \}catch/.test(A) && /try\{ vfxcImpact\(ev\); \}catch/.test(A) && /try\{ vfxcChain\(ev\); vfxcRoundTag\(ev\); \}catch/.test(A) && /vfxcCaveEcho\(boardCardEl\(ev\.targetUid\), true\)/.test(A) && /vfxcTitle\(mapNumberOf\(map\.id\) \| 0, 0\)/.test(A) && /vfxcWordColour\(raw\)/.test(A) && /const lane = vfxcLane\(el\)/.test(A), 'app: the hooks (events, impact, chain, round, cave crit, title, word pill, lane)');
{ const ids = [...man.matchAll(/^  \['(\w+)', '/gm)].map(m=> m[1]);
  ok(WANT.every(k=> ids.includes(k)) && ids.length === WANT.length, `Lab: one entry for each of the ${WANT.length} skill looks (${ids.length})`);
  const texts = ['word', 'lane', 'size', 'chain', 'cave', 'round']; ok(texts.every(k=> man.includes(`T('${k}'`)) && /fun-vfxc-text-title-' \+ k/.test(man) && /\['frost', 22/.test(man) && /\['reeds', 4/.test(man), 'Lab: the six text entries and the two map titles');
  ok(WANT.every(k=> cat.includes('`' + k + '`')) && /package VFXC/.test(cat) && /fun-vfxc-text-title-frost/.test(cat), 'catalogue: every look id, the text effects and the package heading'); }
ok((()=>{ try{ new Function(man); return true; }catch(e){ console.log('   ', e.message); return false; } })(), 'the Lab manifest parses');
ok(['VFXC_LOOKS', 'vfxcLook', 'vfxcSkillVfx', 'vfxcImpact', 'vfxcWordColour', 'vfxcLane', 'vfxcTag', 'vfxcChain', 'vfxcCaveEcho', 'vfxcRoundTag', 'vfxcTitle'].every(f=> new RegExp('^' + f + '$', 'm').test(rd('tools/effects-lab/fx-src-extra.txt'))), 'Lab: the functions are copied in (fx-src-extra.txt)');
ok(/Package VFXC/.test(rd('docs/CHANGELOG.md')) && /tests\/vfxc-2026-12-07\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG, run-all.sh');

// ---- 2. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');});"
  + "saveEnergyState({current:60, lastRegenAt:Date.now()}); try{ refreshEnergyHud(); }catch(e){} window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
// the board: three of ours and two of theirs (new uids each time), laid out and rendered
const OPEN = `(async()=>{ adminModeEnabled = true; switchTab('play'); startConquestMatch('mw', '5-3'); await new Promise(r=> setTimeout(r, 2600));
  const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 600));
  const m = matchState, e = m.engine; m.resolving = true; [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; });
  const put = (pid, list)=> list.forEach(([id, slot])=>{ const c = e.makeBoardCard(id); c.wait = 0; c.hp = c.maxHp = 9; c.slot = slot; const pl = m.players[pid]; (slot === 0 ? pl.row.center : slot < 0 ? pl.row.left : pl.row.right).push(c); });
  put(1, [['gravel-mole', -1], ['fumarole-ibex', 0], ['ore-smelter-mole', 1]]); put(2, [['ore-smelter-mole', -1], ['chamois-leaper', 0]]); m.replayCards = null; renderMatchUI(); await new Promise(r=> setTimeout(r, 1000)); return true; })()`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(reduce)=>{ const pg = await b.newPage({viewport: {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && typeof vfx7Burst === 'function' && window.FX && FX.V, null, {timeout: 120000}); await pg.evaluate(OWNJS); await pg.evaluate(OPEN); return pg; };
  const level = (pg, l)=> pg.evaluate(l=>{ localStorage.setItem('bramblewood_fx_level', l); applyFxLevel(); }, l);
  // counts the layer's sprites and the ring / spark nodes added by `js`, sampled over `ms`
  const watch = async(pg, js, ms)=> pg.evaluate(async([js, ms])=>{ let sprites = 0, rings = 0, rays = 0, dust = 0, motes = 0; const seen = new WeakSet(); const scan = ()=>{ sprites = Math.max(sprites, document.querySelectorAll('.vfx7-s').length);
      document.querySelectorAll('.fx1206-ring, .vfx7-rays, .vfx7-dust, .vfx7-mote').forEach(e=>{ if(seen.has(e)) return; seen.add(e); if(e.classList.contains('vfx7-rays')) rays++; else if(e.classList.contains('vfx7-dust')) dust++; else if(e.classList.contains('vfx7-mote')) motes++; else rings++; }); };
    document.querySelectorAll('.vfx7-layer, .fx1206').forEach(e=> e.remove()); const mo = new MutationObserver(scan); mo.observe(document.body, {childList:true, subtree:true}); const r = await eval(js); scan();
    const t0 = performance.now(); while(performance.now() - t0 < ms){ await new Promise(r=> setTimeout(r, 40)); scan(); } mo.disconnect(); return {sprites, rings, rays, dust, motes, r}; }, [js, ms]);
  try{
    const pg = await open(false);
    // counts the pieces (.fx1206 nodes) added by `js` over `ms`, and the most alive at once
    const watch = (p, js, ms)=> p.evaluate(async([js, ms])=>{ let made = 0, live = 0; const seen = new WeakSet(); const scan = ()=>{ const all = document.querySelectorAll('.fx1206'); live = Math.max(live, all.length); all.forEach(e=>{ if(!seen.has(e)){ seen.add(e); made++; } }); };
      document.querySelectorAll('.fx1206').forEach(e=> e.remove()); const mo = new MutationObserver(scan); mo.observe(document.body, {childList:true}); const r = await eval(js); scan(); const t0 = performance.now(); while(performance.now() - t0 < ms){ await new Promise(r=> setTimeout(r, 40)); scan(); } mo.disconnect(); return {made, live, r}; }, [js, ms]);
    const foe = `boardCardEl(matchState.players[2].row.center[0].uid)`, mine = `boardCardEl(matchState.players[1].row.center[0].uid)`, foeUid = `matchState.players[2].row.center[0].uid`, mineUid = `matchState.players[1].row.center[0].uid`;
    ok(await pg.evaluate(`!!${foe} && !!${mine}`), 'page: our unit and a foe unit stand on the board');
    // each look: High draws 1-28 pieces, Medium no more, then it is gone
    await level(pg, 'high'); const odd = [], cnt = {};
    for(const k of WANT){ await pg.waitForTimeout(450); const hi = await watch(pg, `vfxcLook('${k}', ${mine}, ${foe})`, 1500); await level(pg, 'med'); await pg.waitForTimeout(450); const me = await watch(pg, `vfxcLook('${k}', ${mine}, ${foe})`, 1500); await level(pg, 'high'); cnt[k] = hi.made + '/' + me.made;
      if(!(hi.made > 0 && hi.live <= 28 && me.made > 0 && me.made <= hi.made)) odd.push(`${k} high ${hi.made} medium ${me.made} live ${hi.live}`); }
    ok(!odd.length, 'page: every look draws pieces at High and no more at Medium (' + JSON.stringify(cnt) + ')' + (odd.length ? ' ' + odd.join('; ') : ''));
    await pg.waitForTimeout(1500); ok(await pg.evaluate(()=> document.querySelectorAll('.fx1206').length === 0), 'page: nothing is left behind after the looks');
    for(const l of ['low', 'none']){ await level(pg, l); const z = await watch(pg, `VFXC_IDS.map(k=> vfxcLook(k, ${mine}, ${foe})).reduce((a, b)=> a + b, 0)`, 800); ok(z.made === 0 && z.r === 0, `page: at Effects ${l} no skill look draws (${z.made})`); }
    await level(pg, 'high'); await pg.evaluate(()=>{ Object.defineProperty(document, 'hidden', {configurable:true, get: ()=> true}); }); { const z = await watch(pg, `vfxcLook('momentum', ${mine})`, 600); ok(z.made === 0, 'page: in a hidden tab no look starts'); } await pg.evaluate(()=>{ delete document.hidden; });
    // each skill's EVENT draws its look (renderVfxForEvent's hooks), at High
    const EVT = {
      stampede: `{type:'overwhelmHQ', side:'A', attUid:${mineUid}, targetSide:'B', dmg:3}`, momentum: `{type:'statusFx', kind:'momentum', attUid:${mineUid}, amount:1}`, recoil: `{type:'statusFx', kind:'recoil', attUid:${mineUid}, targetUid:${mineUid}, amount:1}`,
      bulwark: `{type:'statusFx', kind:'bulwark', attUid:${mineUid}, amount:1}`, molting: `{type:'statusFx', kind:'shed', molt:true, attUid:${mineUid}, amount:1}`, landslide: `{type:'fieldTick', field:'landslide', uids:[${foeUid}]}`,
      // 2026-12-10 (RDTEST): no card carries Sun-shy since the redesign (RD34): the Aye-aye Prowler gets it back page-side as a live edit (its old kit) when none does
      sunshy: `(()=>{ let id = Object.keys(CARD_DEFS_BASELINE).find(k=> CARD_DEFS_BASELINE[k].effects && CARD_DEFS_BASELINE[k].effects.sunshy); if(!id){ id = 'aye-aye-prowler'; liveCards[id] = Object.assign({}, CARD_DEFS_BASELINE[id], {effects: Object.assign({}, CARD_DEFS_BASELINE[id].effects, {sunshy: true})}); invalidateCardDefs(); } return {type:'blindMiss', attDefId:id, attUid:${mineUid}, targetKind:'card', targetUid:${foeUid}}; })()`,
      purblind: `(()=>{ const id = Object.keys(CARD_DEFS_BASELINE).find(k=> CARD_DEFS_BASELINE[k].effects && CARD_DEFS_BASELINE[k].effects.purblind) || 'star-nosed-mole' /* 2026-12-14 (SKPREM1): no card is Purblind now; the look is drawn for the mole */; return {type:'blindMiss', attDefId:id, attUid:${mineUid}, targetKind:'card', targetUid:${foeUid}}; })()` };
    await pg.evaluate(()=>{ const d = CARD_DEFS_BASELINE['star-nosed-mole']; if(d && !(d.effects || {}).purblind){ d.effects = Object.assign({}, d.effects, {purblind: true}); if(typeof invalidateCardDefs === 'function') invalidateCardDefs(); } }); // 2026-12-14 (SKPREM1): no card is Purblind now; the mole is, on this page only
    for(const k of ['stampede', 'momentum', 'recoil', 'bulwark', 'molting', 'landslide', 'sunshy', 'purblind']){ await pg.waitForTimeout(450); const w = await watch(pg, `vfxcSkillVfx(${EVT[k]})`, 1300); ok(w.made > 0, `page: the ${k} event draws its look (${w.made} pieces)`); }
    await pg.waitForTimeout(450); { const w = await watch(pg, `vfxcImpact({type:'hit', ambush:true, targetUid:${foeUid}, attDefId:'x'})`, 900); ok(w.made > 0, `page: an ambush hit draws the slashes (${w.made})`); }
    await pg.waitForTimeout(450); { const w = await watch(pg, `(()=>{ const id = Object.keys(CARD_DEFS_BASELINE).find(k=> CARD_DEFS_BASELINE[k].effects && CARD_DEFS_BASELINE[k].effects.fencing); vfxcImpact({type:'hit', targetUid:${foeUid}, attDefId:id}); })()`, 900); ok(w.made > 0, `page: a fencer's hit draws the cross (${w.made})`); }
    await pg.waitForTimeout(450); { const w = await watch(pg, `vfxcImpact({type:'hitHQ', targetSide:'B', siege:true, bulwark:2})`, 1000); ok(w.made > 0, `page: a siege blow on the castle (soaked by a bulwark) draws crack and wall (${w.made})`); }
    await pg.waitForTimeout(450); { const w = await watch(pg, `(()=>{ let id = Object.keys(CARD_DEFS_BASELINE).find(k=> CARD_DEFS_BASELINE[k].effects && CARD_DEFS_BASELINE[k].effects.packLeader); /* 2026-12-24 (TESTDEBT5): no card carries Pack Leader since MAPRM2-1: lend it to the Dhole Matriarch for this one call */ const lend = !id && CARD_DEFS_BASELINE['dhole-matriarch']; if(lend){ id = 'dhole-matriarch'; lend.effects = Object.assign({}, lend.effects, {packLeader: true}); } try{ vfxcSkillVfx({type:'play', side:'A', defId:id, uid:${mineUid}}); }finally{ if(lend) delete lend.effects.packLeader; } })()`, 1500); ok(w.made > 0, `page: a Pack Leader coming down draws its rings (${w.made})`); }
    await level(pg, 'low'); { const z = await watch(pg, `(()=>{ vfxcSkillVfx(${EVT.momentum}); vfxcSkillVfx(${EVT.stampede}); vfxcImpact({type:'hitHQ', targetSide:'B', siege:true}); })()`, 700); ok(z.made === 0, `page: at Low the skill events draw nothing (${z.made})`); }
    // text: the word pill, the lane stagger, the size
    await level(pg, 'high');
    ok(await pg.evaluate(()=> ['Poisoned', '💫 Stunned!', 'Bleeding', 'Shielded', 'Evaded!', 'Miss!', 'Blocked'].every(t=> !!vfxcWordColour(t)) && !vfxcWordColour('-5') && !vfxcWordColour('12')), 'page: status words have a colour, numbers none');
    { const r = await pg.evaluate(async()=>{ const el = boardCardEl(matchState.players[2].row.center[0].uid); floatText(el, '💫 Stunned!', 'debuff'); floatText(el, '-5', 'dmg'); const f = [...el.querySelectorAll('.dmg-float')]; return {n: f.length, word: f.filter(x=> x.classList.contains('df-word')).length, pv: (f[0] && f[0].style.getPropertyValue('--vp')) || ''}; });
      ok(r.n >= 2 && r.word === 1 && /^#/.test(r.pv), `page: the status word wears its pill (${JSON.stringify(r)}) and the number does not`); }
    await pg.waitForTimeout(1200);
    { const tops = await pg.evaluate(async()=>{ const el = boardCardEl(matchState.players[2].row.center[0].uid); const out = []; for(let i = 0; i < 4; i++){ floatText(el, String(-3 - i), 'dmg'); const f = el.querySelectorAll('.dmg-float'); const last = f[f.length - 1]; out.push({t: performance.now(), top: parseFloat((last.style.top.match(/\+ (-?[\d.]+)px/) || [0, 0])[1]) || 0}); await new Promise(r=> setTimeout(r, 25)); } return out; });
      let clash = 0; for(let i = 0; i < tops.length; i++) for(let j = i + 1; j < tops.length; j++) if(tops[j].t - tops[i].t < 100 && Math.abs(tops[i].top - tops[j].top) < 8) clash++;
      ok(clash === 0 && tops.length === 4, `page: four numbers over one card within 100 ms start at different heights (${tops.map(x=> x.top.toFixed(0)).join(', ')} px)`); }
    await pg.waitForTimeout(1200);
    { const lanes = await pg.evaluate(()=>{ const el = document.createElement('div'); return [0, 1, 2, 3].map(()=> vfxcLane(el)); }); ok(lanes.join() === '0,1,2,3', 'page: the lanes are 0, 1, 2, 3 (' + lanes + ')'); }
    { const sz = await pg.evaluate(async()=>{ const get = async amt=>{ const el = boardCardEl(matchState.players[2].row.center[0].uid); floatText(el, '-' + amt, 'dmg'); await new Promise(r=> setTimeout(r, 60)); const f = el.querySelectorAll('.dmg-float'); const last = f[f.length - 1]; const a = last && last.getAnimations()[0]; const kf = a && a.effect.getKeyframes(); const m = kf && kf[1] && /scale\(([\d.]+)\)/.exec(kf[1].transform); return m ? +m[1] : 0; }; const out = [await get(1), (await new Promise(r=> setTimeout(r, 500)), await get(5)), (await new Promise(r=> setTimeout(r, 500)), await get(15))]; return out; });
      ok(sz[0] > 0 && sz[0] < sz[1] && sz[1] < sz[2], `page: the number's size follows its amount (1: ${sz[0]}, 5: ${sz[1]}, 15: ${sz[2]})`); }
    await pg.waitForTimeout(1200);
    // chain, cave echo, round tag
    await level(pg, 'high'); { const w = await watch(pg, `vfxcChain({type:'chainLightning', targetUid:${foeUid}, uids:[1, 2]})`, 600); ok(w.made === 1 && w.r === 1, `page: a chain of lightning shows "Chain x3" (${w.made})`); }
    await pg.waitForTimeout(1300); await level(pg, 'low'); { const w = await watch(pg, `vfxcChain({type:'chainLightning', targetUid:${foeUid}, uids:[1]})`, 600); ok(w.made === 1, 'page: the chain counter shows at Low too (gameplay information)'); }
    await level(pg, 'none'); await pg.waitForTimeout(1300); { const w = await watch(pg, `vfxcChain({type:'chainLightning', targetUid:${foeUid}, uids:[1]})`, 400); ok(w.made === 0, 'page: no chain counter at Effects none'); }
    await level(pg, 'high'); await pg.waitForTimeout(450); { const w = await watch(pg, `(()=>{ matchState._vfx7 = ['stillWater']; return vfxcCaveEcho(${foe}, true); })()`, 700); ok(w.made === 0, 'page: a crit outside a cave adds no echo'); }
    await pg.waitForTimeout(450); { const w = await watch(pg, `(()=>{ matchState._vfx7 = ['echoes']; return vfxcCaveEcho(${foe}, true); })()`, 1100); ok(w.made === 1, `page: a crit in a cave adds one echo ring (${w.made})`); }
    await level(pg, 'low'); await pg.waitForTimeout(450); { const w = await watch(pg, `vfxcCaveEcho(${foe}, true)`, 500); ok(w.made === 0, 'page: no echo at Low'); }
    await level(pg, 'high'); await pg.waitForTimeout(450); { const w = await watch(pg, `vfxcRoundTag({type:'roundStart', round:4})`, 1600); ok(w.made === 1, `page: a round start draws the round tag (${w.made})`);
      const tag = await pg.evaluate(async()=>{ const e = vfxcRoundTag({type:'roundStart', round:5}); return e && {tod: e.dataset.tod, bg: e.style.background, txt: e.textContent}; }); ok(tag && /^(dawn|day|dusk|night)$/.test(tag.tod) && /gradient/.test(tag.bg) && tag.txt === 'Round 5', 'page: the tag carries the time of day wash (' + JSON.stringify(tag) + ')'); }
    await pg.waitForTimeout(1800); await level(pg, 'low'); { const w = await watch(pg, `vfxcRoundTag({type:'roundStart', round:6})`, 500); ok(w.made === 0, 'page: no round tag at Low'); }
    // map titles (prop-24 / 25)
    await level(pg, 'high'); { const r = await pg.evaluate(async()=>{ const mk = ()=>{ document.querySelectorAll('.fxg-title-stage').forEach(e=> e.remove()); const st = document.createElement('div'); st.className = 'fxg-title-stage'; const nm = document.createElement('div'); nm.className = 'fxg-tc-name'; nm.textContent = 'Lilypad Reach'; st.appendChild(nm); document.body.appendChild(st); return nm; };
        const a = mk(), ra = vfxcTitle(4, 0), b = mk(), rb = vfxcTitle(22, 0), c = mk(), rc = vfxcTitle(9, 0); document.querySelectorAll('.fxg-title-stage').forEach(e=> e.remove()); return {reeds: ra, letters: a.children.length, frost: rb, frostKids: b.children.length, other: rc}; });
      ok(r.reeds === 2 && r.letters === 'Lilypad Reach'.length && r.frost === 1 && r.frostKids === 0 && r.other === 0, `page: Map 4's title letters sway, Map 22's title frosts, other maps unchanged (${JSON.stringify(r)})`); }
    await level(pg, 'low'); { const r = await pg.evaluate(()=>{ const st = document.createElement('div'); st.className = 'fxg-title-stage'; const nm = document.createElement('div'); nm.className = 'fxg-tc-name'; nm.textContent = 'Lilypad Reach'; st.appendChild(nm); document.body.appendChild(st); const v = vfxcTitle(4, 99); st.remove(); return v; }); ok(r === 0, 'page: no title animation at Low'); }
    ok(errs.length === 0, 'page: no page errors' + (errs.length ? ': ' + errs[0] : ''));
    await pg.close();
    // reduced motion: no skill look, no cave echo, no round tag; the chain counter only fades; words keep their pills
    const rp = await open(true); await rp.evaluate(OWNJS);
    { const z = await watch(rp, `(()=>{ const m = ${mine}, f = ${foe}; matchState._vfx7 = ['echoes']; return VFXC_IDS.map(k=> vfxcLook(k, m, f)).reduce((a, b)=> a + b, 0) + vfxcCaveEcho(f, true) + (vfxcRoundTag({type:'roundStart', round:2}) ? 1 : 0); })()`, 900);
      ok(z.made === 0 && z.r === 0, `page: reduced motion draws no skill look, echo or round tag (${JSON.stringify(z)})`); }
    { const w = await watch(rp, `vfxcChain({type:'chainLightning', targetUid:${foeUid}, uids:[1]})`, 400); ok(w.made === 1, 'page: reduced motion keeps the chain counter (it fades in place)'); }
    ok(await rp.evaluate(()=> vfxcTitle(4, 99) === 0), 'page: reduced motion leaves the map title alone');
    await rp.close();
  }catch(e){ ok(false, 'page run: ' + (e && e.stack || e)); }
  await b.close(); srv.close();
  console.log(fail ? `vfxc: ${fail} of ${n} FAILED` : `vfxc: ${n} checks OK`); process.exit(fail ? 1 : 0);
})();
