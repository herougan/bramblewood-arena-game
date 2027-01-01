#!/usr/bin/env node
// 2026-12-09 (package VFXH): the Maps 0-20 skills that still played no look of their own get one (bramblewood-fx-v.js section 17): Poison Barbs' prick,
// Pickpocket's snatch, Coffee's jolt, Field Breaker's sweep, Broodmother's silk.
//   1. files: every look and its wiring (onEvent / rmEvent; the game's cue swaps and step-asides in arena_app.js), no filter / blend mode / loop in section 17,
//      keyframes on transform / opacity, the three new cues, the engine untouched (its events already exist), the Lab entries, the hub table, docs, GIFs
//   2. the built page at 390 px: each look draws at High, fewer nodes at Medium and Low, none at None; each plays its own cue in place of the shared one;
//      the shared looks it replaces step aside (Twin Strike's blades, Frenzy's 💢 and the "Twin Strike!" float for Coffee; the buff aura for Broodmother),
//      the plain versions keep theirs; Coffee once a round
//   3. reduced motion: no node, a 250 ms flash on the pip and the cue for each
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };

// ---- 1. files
const V = rd('bramblewood-fx-v.js'), A = rd('arena_app.js'), E = rd('bramblewood-engine.js'), man = rd('tools/effects-lab/manifest/vfxh.js');
const LOOKS = ['barbsPrick', 'pocketSnatch', 'coffeeJolt', 'fieldSnap', 'broodTend'];
ok(LOOKS.every(k=> new RegExp('\\nM\\.' + k + ' = ').test(V)), 'FX.V has every VFXH look: ' + LOOKS.filter(k=> !new RegExp('\\nM\\.' + k + ' = ').test(V)).join(', '));
ok(/if\(vfxgEvent\(ev, env, o, false\)\) return;[^\n]*\n\s*if\(vfxhEvent\(ev, env, o, false\)\) return;/.test(V), 'vfxhEvent is wired in onEvent after vfxgEvent (a Coffee frenzy returns before Twin Strike\'s blades)');
ok(/M\.rmEvent = [^\n]*vfxhEvent\(ev, env, \{level:'low'\}, true\)/.test(V), 'the reduced-motion pass runs vfxhEvent (the flash)');
const sec = V.slice(V.indexOf('// 17. VFXH'), V.indexOf('// 16. EXFX1')) /* 2027-01-01 (TESTDEBT21): its own section */;
ok(V.indexOf('// 17. VFXH') > V.indexOf('// 16. VFXG') && sec.length > 4000 && !/filter\s*:|mix-blend-mode|infinite|iterations/.test(sec), 'section 17 (after 16): no filter, no blend mode, no loop');
ok(!/\[\{[^\]]*\b(width|height|left|top|margin)\s*:/.test(sec), 'section 17: keyframes move transform / opacity only');
ok(['pocketSnatch', 'fieldSnap', 'broodTend'].every(k=> new RegExp('\\n  ' + k + '\\(P\\)\\{').test(sec)), 'section 17: the three new cues, built from SoundKit.prim');
ok(/if\(ev\.via === 'barbs' && SoundKit\.barbsSting\) SoundKit\.barbsSting\(\); else SoundKit\.poisonApply\(\);/.test(A), 'the poison branch plays SFX4\'s barbsSting for Poison Barbs');
ok(/snd\(SoundKit\.pocketSnatch \? 'pocketSnatch' : 'swipeTone'\)/.test(A) && /snd\(SoundKit\.fieldSnap \? 'fieldSnap' : 'swipeTone'\)/.test(A), 'the sk2 disarm and fieldBreak branches play their own cues');
ok(/if\(ev\.broodkeeper && SoundKit\.broodTend\) SoundKit\.broodTend\(\); else SoundKit\.buffUp\(\);/.test(A), 'the namedBuff branch plays broodTend for Broodmother');
ok(/ev\.type === 'namedBuff' && !\(ev\.broodkeeper && window\.FX && FX\.V && FX\.V\.broodTend\)/.test(A), 'the shared buff aura steps aside for Broodmother');
ok(/else if\(ev\.coffee\)\{\}/.test(A) && /if\(el && !ev\.coffee\) floatText\(el, ev\.desperado/.test(A) && /!\(ev\.coffee && window\.FX && FX\.V && FX\.V\.coffeeJolt\)/.test(A), 'a Coffee frenzy: no Twin Strike cue or float, no Frenzy 💢');
ok(/type:'statusFx', kind:'poison'[^\n]*via:'barbs'/.test(E) && /type:'sk2', kind:'disarm'/.test(E) && /kind:'coffee', twice:true/.test(E) && /type:'fieldBreak'/.test(E) && /broodkeeper:true\}/.test(E) && !/VFXH/.test(E),
  'the engine already sends all five events; VFXH leaves it untouched');
{ const ids = [...man.matchAll(/four\('(fun-vfxh-[a-z]+)'/g)].map(m=> m[1]), want = ['fun-vfxh-barbs', 'fun-vfxh-pickpocket', 'fun-vfxh-coffee', 'fun-vfxh-fieldbreaker', 'fun-vfxh-broodkeeper'];
  ok(want.every(i=> ids.includes(i)), 'one Lab entry a skill (manifest/vfxh.js): ' + want.filter(i=> !ids.includes(i)).join(', '));
  ok(['VH', 'VHM', 'VHL', 'VHR'].every(k=> man.includes(`key:'${k}'`)), 'the Lab shows High, Medium, Low and reduced motion');
  const hub = JSON.parse(rd('tools/hub/skill_anims.json')).anims, row = k=> hub.filter(a=> a.skills.includes(k)).map(a=> a.id);
  const map = {poisonBarbs:'fun-vfxh-barbs', pickpocket:'fun-vfxh-pickpocket', disarm:'fun-vfxh-pickpocket', coffee:'fun-vfxh-coffee', fieldBreaker:'fun-vfxh-fieldbreaker', broodkeeper:'fun-vfxh-broodkeeper', nursing:'sk-healing-mend'};
  ok(Object.entries(map).every(([k, id])=> row(k).length === 1 && row(k)[0] === id), 'the hub table points each skill at its own Lab entry (and Nursing at FX.H\'s mend): ' + Object.keys(map).filter(k=> row(k).join() !== map[k]).join(', ')); }
{ const none = JSON.parse(require('child_process').execSync(`python3 -c "import sys, json; sys.path.insert(0, 'tools/hub'); import skill_anims as s; print(json.dumps([x['k'] for x in s.build('.')['none']]))"`, {cwd: ROOT}).toString());
  ok(!['poisonBarbs', 'pickpocket', 'coffee', 'fieldBreaker', 'broodkeeper'].some(k=> none.includes(k)), 'the hub lists none of the VFXH skills as without a look (' + none.length + ' left: ' + none.join(', ') + ')'); }
ok(/## 2026-12-09 Package VFXH - /.test(rd('docs/CHANGELOG.md')) && /package VFXH/.test(rd('docs/effects-catalogue.md')) && /tests\/vfxh-2026-12-09\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG, catalogue, run-all.sh');
ok(['poison-barbs', 'pickpocket', 'coffee', 'field-breaker', 'broodmother'].every(k=> fs.existsSync(path.join(ROOT, 'docs/screens/vfxh', `390-${k}.webp`))), 'one GIF a look in docs/screens/vfxh/');

// ---- 2. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');});"
  + "saveEnergyState({current:60, lastRegenAt:Date.now()}); try{ refreshEnergyHud(); }catch(e){} window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
// Map 17's 17-8 (as VFXG; it shows four Environment cards). Yours: Bombardier Beetle (Poison Barbs) | Honeyjoe Brewer (Coffee, its Level 5 skill granted) |
// Wolf Spider Mother (Broodmother granted); theirs: Field Mouse (Pickpocket, its Level 3 skill granted) | Weathervane Swift (Field Breaker) | Rabid Jackal
const OPEN = `(async()=>{ adminModeEnabled = true; switchTab('play'); startConquestMatch('m6', '17-8'); await new Promise(r=> setTimeout(r, 2600));
  const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 500));
  const D = getCardDefs(), grant = (id, add)=>{ D[id].effects = Object.assign({}, D[id].effects, add); };
  grant('honeyjoe-brewer', {coffee: 1}); grant('field-mouse', {pickpocket: true}); grant('wolf-spider-mother', {broodkeeper: 1});
  window.__board = async()=>{ const m = matchState, e = m.engine; m.resolving = true; const u = {};
    [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; });
    const put = (k, pid, id, slot)=>{ const c = e.makeBoardCard(id); c.wait = 0; c.hp = c.maxHp = 12; const pl = m.players[pid]; (slot === 0 ? pl.row.center : slot < 0 ? pl.row.left : pl.row.right).push(c); u[k] = c; };
    put('bb', 1, 'bombardier-beetle', -1); put('co', 1, 'honeyjoe-brewer', 0); put('wsm', 1, 'wolf-spider-mother', 1);
    put('fm', 2, 'field-mouse', -1); put('fb', 2, 'weathervane-swift', 0); put('jk', 2, 'rabid-jackal', 1);
    m.replayCards = null; window.__u = u; renderMatchUI(); await new Promise(r=> setTimeout(r, 900)); return true; };
  window.__cnt = 0; window.__fl = 0; window.__snd = []; window.__float = []; window.__calls = {};
  new MutationObserver(ms=> ms.forEach(x=>{
    if(x.type === 'childList') x.addedNodes.forEach(a=>{ if(a.classList && a.classList.contains('fxv-h')) window.__cnt++; });
    else if(x.target.classList && x.target.classList.contains('fxv-g-flash') && !/fxv-g-flash/.test(x.oldValue || '')) window.__fl++; }))
    .observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true});
  ['barbsSting', 'poisonApply', 'pocketSnatch', 'swipeTone', 'coffeeTone', 'twinShing', 'frenzyTone', 'fieldSnap', 'broodTend', 'buffUp'].forEach(k=>{ const f = SoundKit[k]; if(typeof f === 'function') SoundKit[k] = (...a)=>{ window.__snd.push(k); return f(...a); }; });
  const spy = (o, k, tag)=>{ const f = o && o[k]; if(typeof f === 'function') o[k] = (...a)=>{ window.__calls[tag] = (window.__calls[tag] || 0) + 1; return f(...a); }; };
  spy(FX.V, 'twinSlash', 'twin'); spy(SkillFX, 'rageFlare', 'rage'); spy(SkillFX, 'espritAura', 'aura'); spy(FX.V, 'statUp', 'up');
  const ft = window.floatText; window.floatText = (el, txt, ...r)=>{ window.__float.push(String(txt)); return ft(el, txt, ...r); };
  return true; })()`;
const EVJ = {
  barbs: "renderVfxForEvent({type:'statusFx', kind:'poison', side:'A', attDefId:'bombardier-beetle', attUid:u.bb.uid, targetSide:'B', targetDefId:'field-mouse', targetUid:u.fm.uid, amount:1, via:'barbs'})",
  pick: "renderVfxForEvent({type:'sk2', kind:'disarm', side:'B', uid:u.fm.uid, defId:'field-mouse', targetSide:'A', targetUid:u.bb.uid, targetDefId:'bombardier-beetle', equipDefId:'rusty-blade'})",
  coffee: "renderVfxForEvent({type:'statusFx', kind:'coffee', twice:true, side:'A', attDefId:'honeyjoe-brewer', attUid:u.co.uid, targetSide:'A', targetDefId:'honeyjoe-brewer', targetUid:u.co.uid, amount:1}); renderVfxForEvent({type:'frenzy', side:'A', attDefId:'honeyjoe-brewer', attUid:u.co.uid, twin:true, coffee:true})",
  field: "renderVfxForEvent({type:'fieldBreak', side:'B', defId:'weathervane-swift', uid:u.fb.uid, rounds:1, until:3})",
  brood: "renderVfxForEvent({type:'namedBuff', side:'A', attDefId:'wolf-spider-mother', attUid:u.wsm.uid, targetDefId:'bombardier-beetle', targetUid:u.bb.uid, amount:1, amount2:1, broodkeeper:true})",
};
const PLAIN = {
  poison: "renderVfxForEvent({type:'statusFx', kind:'poison', side:'A', attDefId:'rabid-jackal', attUid:u.jk.uid, targetSide:'B', targetDefId:'field-mouse', targetUid:u.fm.uid, amount:1})",
  twin: "renderVfxForEvent({type:'frenzy', side:'A', attDefId:'honeyjoe-brewer', attUid:u.co.uid, twin:true})",
  buff: "renderVfxForEvent({type:'namedBuff', side:'A', attDefId:'honeyjoe-brewer', attUid:u.co.uid, targetDefId:'bombardier-beetle', targetUid:u.bb.uid, amount:1, amount2:1})",
};
// High / Medium / Low node counts per look
const WANT = {barbs:[6, 3, 1], pick:[5, 3, 1], coffee:[5, 4, 1], field:[9, 4, 1], brood:[4, 2, 1]};
const CUE = {barbs:['barbsSting', 'poisonApply'], pick:['pocketSnatch', 'swipeTone'], coffee:['coffeeTone', 'twinShing'], field:['fieldSnap', 'swipeTone'], brood:['broodTend', 'buffUp']}; // [its own, the shared one it replaces]
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(reduce)=>{ const pg = await b.newPage({viewport: {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && window.FX && FX.V && FX.V.broodTend, null, {timeout: 120000}); await pg.evaluate(OWNJS); await pg.evaluate(OPEN); return pg; };
  const level = (pg, l)=> pg.evaluate(l=>{ localStorage.setItem('bramblewood_fx_level', l); applyFxLevel(); }, l);
  // lay out the units afresh, run js over them in a new round (unless keepRound), wait for the counts to settle
  const count = async(pg, js, keepRound, fresh)=>{ if(fresh !== false) await pg.evaluate(()=> window.__board());
    await pg.evaluate(k=>{ document.querySelectorAll('.fxv-h').forEach(e=> e.remove()); window.__cnt = 0; window.__fl = 0; window.__snd = []; window.__float = []; window.__calls = {}; if(!k) matchState.round = (matchState.round || 1) + 1; }, !!keepRound);
    await pg.evaluate(js=> (new Function('u', js))(window.__u), js); await pg.waitForTimeout(900);
    return pg.evaluate(async()=>{ const nap = ()=> new Promise(r=> setTimeout(r, 50)); let last = window.__cnt + window.__fl, since = performance.now();
      while(performance.now() - since < 500){ await nap(); const v = window.__cnt + window.__fl; if(v !== last){ last = v; since = performance.now(); } }
      return {n: window.__cnt, fl: window.__fl, snd: window.__snd.slice(), float: window.__float.slice(), calls: Object.assign({}, window.__calls)}; }); };
  try{
    const pg = await open(false);
    const R = {};
    for(const l of ['high', 'med', 'low', 'none']){ await level(pg, l); for(const k of Object.keys(EVJ)){ (R[k] = R[k] || {})[l] = await count(pg, EVJ[k]); } }
    for(const k of Object.keys(EVJ)){ const r = R[k], w = WANT[k], c = CUE[k];
      ok(r.high.n === w[0] && r.med.n === w[1] && r.low.n === w[2] && r.none.n === 0, `${k}: ${w.join(' / ')} nodes at High / Medium / Low, none at None (${r.high.n} / ${r.med.n} / ${r.low.n} / ${r.none.n})`);
      ok(['high', 'none'].every(l=> r[l].snd.filter(s=> s === c[0]).length === 1 && !r[l].snd.includes(c[1])), `${k}: its own cue ${c[0]} plays once, not ${c[1]}, at High and at None (${r.high.snd.join(',')} | ${r.none.snd.join(',')})`); }
    ok(R.coffee.high.calls.twin === undefined && R.coffee.high.calls.rage === undefined, `coffee: Twin Strike's blades and Frenzy's 💢 step aside (${JSON.stringify(R.coffee.high.calls)})`);
    ok(R.coffee.high.float.some(t=> /☕/.test(t)) && !R.coffee.high.float.some(t=> /Twin Strike|Frenzy/.test(t)), `coffee: the ☕ float stays, no Twin Strike float (${R.coffee.high.float.join(' | ')})`);
    ok(R.brood.high.calls.aura === undefined && R.brood.high.calls.up === undefined, `broodmother: the shared buff aura steps aside (${JSON.stringify(R.brood.high.calls)})`);
    // Coffee: once a round a unit (its statusFx and frenzy draw one look), again the next round
    await level(pg, 'high'); await count(pg, EVJ.coffee);
    const same = await count(pg, EVJ.coffee, true, false), next = await count(pg, EVJ.coffee, false, false);
    ok(same.n === 0 && next.n === WANT.coffee[0], `coffee: once a round (same round ${same.n}, next round ${next.n})`);
    // Pickpocket off the floor (lone: a slot, no victim): the look still plays
    const lone = await count(pg, "renderVfxForEvent({type:'sk2', kind:'disarm', side:'B', uid:u.fm.uid, defId:'field-mouse', targetSide:'A', slot:0, equipDefId:'rusty-blade', lone:true})");
    ok(lone.n === WANT.pick[0], `pickpocket: a weapon off the floor slot still plays the snatch (${lone.n})`);
    // the plain versions keep their shared looks and cues
    const pp = await count(pg, PLAIN.poison), tw = await count(pg, PLAIN.twin), bf = await count(pg, PLAIN.buff);
    ok(pp.n === 0 && pp.snd.includes('poisonApply') && !pp.snd.includes('barbsSting'), `a plain Poison: no barbs, poisonApply (${pp.n}, ${pp.snd.join(',')})`);
    ok(tw.n === 0 && tw.calls.twin === 1 && tw.calls.rage === 1 && tw.snd.includes('twinShing') && tw.float.some(t=> /Twin Strike/.test(t)), `a plain Twin Strike keeps its blades, 💢, cue and float (${JSON.stringify(tw.calls)}, ${tw.snd.join(',')})`);
    ok(bf.n === 0 && bf.calls.up === 1 && bf.calls.aura === undefined && bf.snd.includes('buffUp'), `a plain named buff keeps its shared look (VFXRUN3's chevrons, the aura's place) and buffUp (${JSON.stringify(bf.calls)}, ${bf.snd.join(',')})`);
    await pg.close();
    // ---- 3. reduced motion: no node, a flash, the cue
    const rm = await open(true);
    for(const k of Object.keys(EVJ)){ const r = await count(rm, EVJ[k]);
      ok(r.n === 0 && r.fl === 1 && r.snd.includes(CUE[k][0]), `reduced motion: ${k}, no node, one pip flash, its cue (${r.n}, ${r.fl}, ${r.snd.join(',')})`); }
    ok(await rm.evaluate(async()=>{ await new Promise(r=> setTimeout(r, 400)); return !document.querySelector('.fxv-g-flash'); }), 'reduced motion: the flashes are gone after 250 ms');
    await rm.close();
  }catch(e){ fail++; console.log('  x threw:', e && e.message); }
  const real = errs.filter(e=> !/Failed to load resource|ERR_TUNNEL/.test(e));
  ok(real.length === 0, 'no page errors: ' + real.slice(0, 3).join(' | '));
  await b.close(); srv.close();
  console.log(`vfxh-2026-12-09: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
