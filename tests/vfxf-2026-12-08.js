#!/usr/bin/env node
// 2026-12-08 (package VFXF, owner 11-28 "tribe flourishes (a Swarm of Ants makes this, a Swarm of birds makes that)"): Swarm's look and buzz by the attacker's Swarm Type.
//   1. files: the VFXF block (after VFXD's) and its CSS block (right after VFXE's), no filter / blend mode / loop / layout read, the hit hook keeps FX6's crawl as the fallback,
//      the cue's families and its two calls, the Lab entries and lifted names, the catalogue section at the end, CHANGELOG, run-all.sh
//   2. the families from the card data (canonical/cards.json, BramblewoodTaxonomy): every Swarm card's, a picked Type first, each family has cards
//   3. the buzz (tests/lib/sfxkit.js): each family audible, ends by 0.4 s, no louder than a light hit, each different; still one in 260 ms across families
//   4. the built page at 390 px: each family draws at most 16 pieces, ends by 900 ms (half at 2x), animates transform / opacity only and leaves nothing; Medium no more than High;
//      the count follows the Swarm bonus (4 + 2 a point, 16 at most); VFXC's 28-live cap holds; none at Low / None / reduced motion / a hidden tab; the hit hook plays the
//      family's flourish, FX6's bugs for a card of no family, nothing without a bonus
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); return !!c; };
const FAMS = ['ants', 'bees', 'birds', 'fish', 'rodents', 'canines', 'reptiles'];

// ---- 1. files
const A = rd('arena_app.js'), T = rd('arena_template.html'), fxv = rd('bramblewood-fx-v.js'), man = rd('tools/effects-lab/manifest/vfxf.js'), cat = rd('docs/effects-catalogue.md');
const blk = A.slice(A.indexOf('// VFXF:BEGIN'), A.indexOf('// VFXF:END')), code = blk.replace(/\/\/[^\n]*/g, '');
ok(blk.length > 5000 && A.indexOf('// VFXF:BEGIN') > A.indexOf('// VFXD:END') && A.indexOf('// VFXF:END') < A.indexOf('function renderVfxForEvent('), 'app: the VFXF block, after VFXD\'s');
ok(!/filter\s*:|mix-blend-mode|infinite|iterations|backdrop-filter|getComputedStyle|offsetWidth|offsetHeight|getBoundingClientRect|setInterval|requestAnimationFrame|onUpdate/.test(code), 'app: no filter, blend mode, loop, interval, frame loop or layout read in the block (boxes come from vfx7Later)');
ok(/^const VFXF_FAMILIES = \[/m.test(blk) && FAMS.every(f=> new RegExp(`'${f}'\\(|${f}\\(ra, rb, n, T, sp, z\\)`).test(blk)), 'app: one family table, a look per family');
ok(/vfxcLive\.a\.length >= 28/.test(blk) && /Math\.min\(16, 4 \+ 2\*Math\.max\(0, bonus \|\| 0\)\)/.test(blk) && /!vfx7Draws\(\)\) return 0/.test(blk), 'app: VFXC\'s live cap, 4 + 2 a Swarm point (16 at most), vfx7Draws gate');
{ const h0 = A.indexOf("case 'hit': { const fx = fxOf(ev.attDefId)"), hit = A.slice(h0, A.indexOf("case 'hitHQ'", h0));
  ok(/skillFxOnce\('swarm' \+ ev\.attUid\)\) vfxfSwarm\(ev, a, t\) \|\| bugCrawlVfx\(a, \{n:10\}\); \/\* 2026-11-12 \(FX6\)/.test(hit), 'app: the Swarm hit plays the family flourish, else FX6\'s bugs'); }
const css = T.slice(T.indexOf('/* VFXF:BEGIN */'), T.indexOf('/* VFXF:END */'));
ok(css.length > 400 && /\/\* VFXE:END \*\/\n\/\* VFXF:BEGIN \*\//.test(T) && T.split('/* VFXF:BEGIN */').length === 2, 'CSS: one VFXF block, directly after VFXE\'s');
ok(['ant', 'bee', 'bird', 'fish', 'bub', 'mouse', 'hop', 'drop'].every(k=> css.includes('.vfxf-' + k + '{')) && !/filter\s*:|mix-blend-mode|animation\s*:|:has\(|will-change/.test(css), 'CSS: the pieces; no filter, blend mode, CSS loop, :has or will-change');
{ const c0 = fxv.indexOf('  swarmBuzz(P, fam){'), cue = fxv.slice(c0, fxv.indexOf('M.CUES = Object.keys(CUES)', c0));
  ok(FAMS.filter(f=> f !== 'ants').every(f=> cue.includes(`if(fam === '${f}')`)), 'cue: swarmBuzz(P, fam) has a variant for each family but ants (the flutter)');
  ok(/sndAt\(el\(ev\.attUid\), 'swarmBuzz', swarmFam\(ev\.attDefId\)\)/.test(fxv) && /sndAt\(up, 'swarmBuzz', swarmFam\(up\.getAttribute\('data-defid'\)\)\)/.test(fxv) && /typeof vfxfFamily === 'function' \? vfxfFamily\(defId\)/.test(fxv), 'cue: both Swarm buzzes pass the family'); }
{ const ids = [...man.matchAll(/^  \['(\w+)', '/gm)].map(m=> m[1]);
  ok(FAMS.every(f=> ids.includes(f)) && ids.length === 7 && /id:'fun-vfxf-' \+ f/.test(man) && /'fun-vfxf-none'/.test(man), 'Lab: an entry per family (and FX6\'s crawl for the rest)');
  ok((()=>{ try{ new Function(man); return true; }catch(e){ console.log('   ', e.message); return false; } })(), 'the Lab manifest parses'); }
ok(['VFXF_FAMILIES', 'vfxfFams', 'vfxfFamily', 'vfxfEdge', 'vfxfP', 'VFXF_LOOKS', 'VFXF_IDS', 'vfxfLook', 'vfxfSwarm'].every(f=> new RegExp('^' + f + '$', 'm').test(rd('tools/effects-lab/fx-src-extra.txt'))), 'Lab: the functions are copied in (fx-src-extra.txt)');
ok(/package VFXF/.test(cat) && cat.lastIndexOf('package VFXF') > cat.lastIndexOf('package VFXE') && FAMS.every(f=> cat.slice(cat.lastIndexOf('package VFXF')).includes(f)), 'catalogue: the VFXF section, at the end');
ok(/^## 2026-12-08 Package VFXF/m.test(rd('docs/CHANGELOG.md')) && /run node tests\/vfxf-2026-12-08\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG entry, run-all.sh'); // 2026-12-08 (coordinator): by heading; later entries push it past the first 4000 characters

// ---- 2. the families from the card data (the block's table and vfxfFamily, run on canonical/cards.json with the taxonomy)
{ const cards = JSON.parse(rd('canonical/cards.json')), byId = {}; cards.forEach(c=> byId[c.id] = c);
  const grab = name=>{ const i = A.indexOf(name); return A.slice(i, A.indexOf(name.startsWith('function') ? '\n}' : ']]];', i) + (name.startsWith('function') ? 2 : 4)); };
  const ctx = {BramblewoodTaxonomy: require(path.join(ROOT, 'bramblewood-taxonomy.js')), vfxcDef: id=> byId[id] || null};
  vm.runInNewContext(grab('const VFXF_FAMILIES = [') + '\nconst vfxfFams = new Map();\n' + grab('function vfxfFamily(') + '\nthis.f = vfxfFamily;', ctx);
  const want = {'tunnel-ant':'ants', 'ant-scout':'ants', 'soldier-ant':'ants', 'fire-ant-raft':'ants', 'beetle-grunt':'ants', 'springtail-hopper':'ants', 'wolf-spider-mother':'ants', 'bee-knight':'bees', 'swarm-matriarch':'bees',
    'cinder-hornet':'bees', 'carrion-fly-swarm':'bees', 'rot-swollen-carcass':'bees', 'kittiwake-flock':'birds', 'snow-bunting-archer':'birds', 'sea-bass':'fish', 'arctic-cod':'fish', 'krill-swarm':'fish',
    'salp':'fish', 'myxozoan':'fish', 'lemming-swarm':'rodents', 'hedge-changeling':'rodents', 'cave-bat-swarm':null, 'ice-worm':null,
    'pride-queen':null, 'giant-tube-worm':null, 'honey-bee':'bees' /* 2026-12-12 (SKMAP1-CARDS): the Honey Bee is Map 0's second Swarm carrier */, 'fiddler-crab-swarm':'fish' /* 2026-12-24 (TESTDEBT5): MAPSK3 made the Fiddler Crab Swarm a Swarm carrier (its claws a swarm); the sea creatures' flourish, as the Krill Swarm */, 'bramblewood-lynx':null /* 2027-01-01 (DATAFIX1): FUN2-1 gave the Lynx Swarm (Pounce): a cat takes no family's flourish (the generic one) */}; // 2026-12-11 (TESTDEBT1): RD2 (Pride Queen: Pack -> Swarm) and RD34 (Giant Tube Worm: Throng -> Swarm), owner 12-10 00:23 redesign; a lioness and a tube worm take no family's flourish (the generic one, as the Ice Worm)
  const bad = Object.keys(want).filter(id=> ctx.f(id) !== want[id]).map(id=> id + ':' + ctx.f(id));
  ok(!bad.length, 'families: every Swarm card\'s family (' + (bad.join(' ') || Object.keys(want).length + ' cards') + ')');
  const sw = cards.filter(c=> JSON.stringify(c).includes('"swarm')).map(c=> c.id); ok(sw.every(id=> id in want), 'families: the list covers every card with Swarm (' + sw.filter(id=> !(id in want)).join(' ') + ')');
  byId['x-bird-fish'] = {id:'x-bird-fish', species:['Bird'], archetypes:['Bird', 'Ocean'], effects:{swarm:['Fish']}}; byId['x-wolf'] = {id:'x-wolf', species:['Canid'], archetypes:['Wolf'], effects:{swarm:true}};
  byId['x-newt'] = {id:'x-newt', species:['Amphibian'], archetypes:['Newt', 'Swamp'], effects:{swarm:true}};
  ok(ctx.f('x-bird-fish') === 'fish' && ctx.f('x-wolf') === 'canines' && ctx.f('x-newt') === 'reptiles', 'families: a picked Type wins (a bird swarming Fish wheels as fish); a wolf is canine, a newt reptile');
  const cnt = {}; cards.forEach(c=>{ const f = ctx.f(c.id); if(f) cnt[f] = (cnt[f] || 0) + 1; }); ok(FAMS.every(f=> cnt[f] >= 10), 'families: each has cards a Swarm can go on (' + JSON.stringify(cnt) + ')'); }

// ---- 3. the buzz
{ const K = require('./lib/sfxkit.js');
  const cues = ()=>{ const a = fxv.indexOf('const CUES = {'); let s = fxv.slice(a, fxv.indexOf('\n};', a) + 3); for(let i = fxv.indexOf('Object.assign(CUES, {', a); i > 0; i = fxv.indexOf('Object.assign(CUES, {', i + 1)) s += '\n' + fxv.slice(i, fxv.indexOf('\n});', i) + 4); return s; };
  const kit = o=>{ const w = K.loadSoundKit(o || {}); w.K.uiClick(); w.runTimers(); w.tick(1000); vm.runInNewContext(cues() + '\n;Object.keys(CUES).forEach(k=>{ if(typeof S[k] !== "function") S[k] = (...a)=> CUES[k](S.prim, ...a); });', {S: w.K, Math}); return w; };
  const w = kit({seed: 7}), sr = w.ac.sampleRate, render = call=>{ w.tick(1000); w.ac.currentTime = 0; const from = w.ac.sources.length; call(w.K); return K.mix(w.ac, from, 2.6).dry; };
  const rms = (x, end)=>{ let s = 0; const N = Math.max(1, Math.ceil(end*sr)); for(let i = 0; i < N; i++) s += x[i]*x[i]; return Math.sqrt(s/N); };
  const zcr = (x, end)=>{ let z = 0; const N = Math.ceil(end*sr); for(let i = 1; i < N; i++) if((x[i - 1] < 0) !== (x[i] < 0)) z++; return z/Math.max(1e-3, end); };
  const hit = render(k=> k.hitAt(2, false)), hitEnd = K.audibleEnd(hit, sr), hitPk = K.peak(hit), hitRms = rms(hit, hitEnd), feat = {};
  [null].concat(FAMS).forEach(f=>{ const x = render(k=> k.swarmBuzz(f)), pk = K.peak(x), end = K.audibleEnd(x, sr), r = rms(x, end), lab = f || 'none';
    ok(pk > 0.005 && end > 0 && end <= 0.4 && pk <= hitPk && r <= hitRms, `buzz ${lab}: audible, ends by 0.4 s, no louder than a light hit (peak ${pk.toFixed(3)} <= ${hitPk.toFixed(3)}, RMS ${r.toFixed(4)} <= ${hitRms.toFixed(4)}, ${end.toFixed(3)} s)`);
    feat[lab] = [end, zcr(x, end), pk]; });
  ok(feat.ants.every((v, i)=> v === feat.none[i] || Math.abs(v - feat.none[i])/Math.max(v, feat.none[i]) < 0.15), 'buzz: ants keep the insect flutter');
  const L = ['none'].concat(FAMS.filter(f=> f !== 'ants')), diff = (a, b)=> a.some((v, i)=> Math.abs(v - b[i])/Math.max(v, b[i]) > 0.15);
  L.forEach((a, i)=> L.slice(i + 1).forEach(b=> ok(diff(feat[a], feat[b]), `buzz: ${a} and ${b} sound different (${feat[a].map(v=> v.toFixed(3))} vs ${feat[b].map(v=> v.toFixed(3))})`)));
  { const g = kit({}), at = []; for(let i = 0; i < 24; i++){ const s = g.ac.sources.length; g.K.swarmBuzz(FAMS[i % 7]); if(g.ac.sources.length > s) at.push(i*50); g.tick(50); }
    ok(at.length >= 3 && at.every((t, i)=> !i || t - at[i - 1] >= 260), `buzz: one in 260 ms whatever the family (a call every 50 ms, families in turn, played at ${at.join(', ')} ms)`); } }

// ---- 4. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');});"
  + "saveEnergyState({current:60, lastRegenAt:Date.now()}); try{ refreshEnergyHud(); }catch(e){} window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
// our side: one Swarm card of each family and a Cave Bat Swarm (no family); theirs: three targets. The board stands still; a frame ticker keeps headless Chromium drawing.
const OURS = [['tunnel-ant', -3], ['bee-knight', -2], ['kittiwake-flock', -1], ['sea-bass', 0], ['lemming-swarm', 1], ['cave-bat-swarm', 2], ['horned-lizard', 3]];
const OPEN = `(async()=>{ adminModeEnabled = true; switchTab('play'); startConquestMatch('mw', '5-3'); await new Promise(r=> setTimeout(r, 2600));
  const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 600));
  const m = matchState, e = m.engine; m.resolving = true; [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; });
  const put = (pid, list)=> list.forEach(([id, slot])=>{ const c = e.makeBoardCard(id); c.wait = 0; c.hp = c.maxHp = 9; c.slot = slot; const pl = m.players[pid]; (slot === 0 ? pl.row.center : slot < 0 ? pl.row.left : pl.row.right).push(c); });
  put(1, ${JSON.stringify(OURS)}); put(2, [['chamois-leaper', -1], ['clownfish-scout', 0], ['dolphin-knight', 1]]);
  m.replayCards = null; renderMatchUI(); await new Promise(r=> setTimeout(r, 1500)); m.resolving = false; let f = 0; const tick = ()=>{ if(f++ < 100000) requestAnimationFrame(tick); }; requestAnimationFrame(tick); return true; })()`;
// a flourish from an attacker to the middle target: its budget, the pieces, their classes, the latest end (delay + duration), whether any keyframe moves more than transform / opacity, what is left when done
const PLAY = `async([fam, id, bonus, wait, hit])=>{ document.querySelectorAll('.fx1206').forEach(e=> e.remove()); vfxcLive.a = [];
  const a = document.querySelector('.board-card[data-defid="' + id + '"]'), t = document.querySelector('#rowEnemy .board-card[data-defid="clownfish-scout"]');
  const budget = vfxfLook(fam, a, t, bonus, hit || 520); await Promise.resolve(); await Promise.resolve(); await new Promise(r=> setTimeout(r, 0));
  const ps = [...document.querySelectorAll('.fx1206')], an = ps.flatMap(p=> p.getAnimations()), end = Math.max(0, ...an.map(x=>{ const tm = x.effect.getTiming(); return (tm.delay || 0) + tm.duration; }));
  const props = new Set(); an.forEach(x=> x.effect.getKeyframes().forEach(k=> Object.keys(k).forEach(p=> props.add(p))));
  const cls = [...new Set(ps.map(p=> p.className.replace('fx1206 ', '')))].sort().join(' ');
  let left = -1; if(wait){ await new Promise(r=> setTimeout(r, wait)); left = document.querySelectorAll('.fx1206').length; }
  return {budget, n: ps.length, end: Math.round(end), cls, other: [...props].filter(p=> !['offset', 'easing', 'composite', 'transform', 'opacity', 'computedOffset'].includes(p)).join(','), left}; }`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  let b; try{ b = await pw().chromium.launch({executablePath: EXE}); }catch(e){ console.log('  (browser part not run: ' + String(e.message || e).split('\n')[0] + ')'); srv.close(); console.log(fail ? `vfxf: ${fail} of ${n} FAILED` : `vfxf: ${n} checks OK`); process.exit(fail ? 1 : 0); }
  const errs = [];
  const open = async(reduce)=>{ const pg = await b.newPage({viewport: {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && typeof vfxfLook === 'function', null, {timeout: 120000}); await pg.evaluate(OWNJS); await pg.evaluate(OPEN); return pg; };
  const level = (pg, l)=> pg.evaluate(l=>{ localStorage.setItem('bramblewood_fx_level', l); applyFxLevel(); }, l);
  try{
    const pg = await open(false), play = (fam, id, bonus, wait, hit)=> pg.evaluate(`(${PLAY})(${JSON.stringify([fam, id, bonus, wait || 0, hit || 0])})`);
    ok(await pg.evaluate(ids=> ids.every(i=> !!document.querySelector('.board-card[data-defid="' + i + '"]')), OURS.map(o=> o[0])), 'page: the staged units stand on the board');
    ok(await pg.evaluate(()=> ['tunnel-ant', 'bee-knight', 'kittiwake-flock', 'sea-bass', 'lemming-swarm', 'cave-bat-swarm', 'horned-lizard'].map(i=> String(vfxfFamily(i))).join(' ')) === 'ants bees birds fish rodents null reptiles', 'page: the families read from the built card data');
    const ATT = {ants:'tunnel-ant', bees:'bee-knight', birds:'kittiwake-flock', fish:'sea-bass', rodents:'lemming-swarm', canines:'cave-bat-swarm', reptiles:'horned-lizard'};
    for(const f of FAMS){ await level(pg, 'high'); const hi = await play(f, ATT[f], 6, 1100); await level(pg, 'med'); const me = await play(f, ATT[f], 6, 0); await level(pg, 'high');
      ok(hi.budget === 16 && hi.n > 0 && hi.n <= 16 && hi.end <= 900 && !hi.other && hi.left === 0, `page: ${f} at High draws ${hi.n} pieces (at most 16), ends by ${hi.end} ms (<= 900), transform / opacity only${hi.other ? ' (' + hi.other + ')' : ''}, leaves ${hi.left} [${hi.cls}]`);
      ok(me.budget === 10 && me.n > 0 && me.n <= hi.n && me.n <= 10, `page: ${f} at Medium draws ${me.n} pieces (no more than High's ${hi.n}, budget ${me.budget})`); }
    { const r = []; for(const bo of [0, 1, 3, 6, 20]) r.push((await play('ants', 'tunnel-ant', bo, 0)).n); ok(r.join(',') === '4,6,10,16,16', `page: more allies, more pieces (Swarm bonus 0, 1, 3, 6, 20 -> ${r.join(', ')})`); }
    { const r = await pg.evaluate(async()=>{ document.querySelectorAll('.fx1206').forEach(e=> e.remove()); vfxcLive.a = []; const t = document.querySelector('#rowEnemy .board-card[data-defid="clownfish-scout"]');
        ['ants', 'bees', 'fish', 'rodents'].forEach((f, i)=> vfxfLook(f, document.querySelectorAll('#rowMine .board-card')[i], t, 6, 520)); await Promise.resolve(); await Promise.resolve(); await new Promise(r=> setTimeout(r, 0)); return document.querySelectorAll('.fx1206').length; });
      ok(r === 28, `page: four flourishes at once stop at VFXC's 28 live pieces (${r})`); }
    { const hit = await pg.evaluate(()=>{ matchState.speedMult = 2; return eighthHitAtMs({type:'hit'}); }); const x = await play('fish', 'sea-bass', 6, 0, hit); await pg.evaluate(()=>{ matchState.speedMult = 1; });
      ok(hit < 300 && x.end <= hit + 190, `page: at 2x speed the pieces land with the sooner blow (${hit} ms) and what follows it halves (fish ends at ${x.end} ms: at most 380 ms after the blow at 1x)`); }
    const none = async(what, set, undo)=>{ await pg.evaluate(set); const x = await play('birds', 'kittiwake-flock', 6, 0); await pg.evaluate(undo); ok(x.budget === 0 && x.n === 0, `page: no flourish ${what} (${x.n})`); };
    await none('at Effects Low', ()=>{ localStorage.setItem('bramblewood_fx_level', 'low'); applyFxLevel(); }, ()=>{ localStorage.setItem('bramblewood_fx_level', 'high'); applyFxLevel(); });
    await none('at Effects None', ()=>{ localStorage.setItem('bramblewood_fx_level', 'none'); applyFxLevel(); }, ()=>{ localStorage.setItem('bramblewood_fx_level', 'high'); applyFxLevel(); });
    await none('in a hidden tab', ()=>{ Object.defineProperty(document, 'hidden', {configurable:true, get: ()=> true}); }, ()=>{ delete document.hidden; });
    // the hit hook: a family card with its bonus up, a card of no family, a family card with no bonus
    const hook = (id, bonus)=> pg.evaluate(async([id, bonus])=>{ document.querySelectorAll('.fx1206, .fx6-bug').forEach(e=> e.remove()); vfxcLive.a = []; window.liveSwarmBonus = ()=> bonus; matchState.round = (matchState.round || 1) + 1;
      const a = document.querySelector('.board-card[data-defid="' + id + '"]'), t = document.querySelector('#rowEnemy .board-card[data-defid="chamois-leaper"]');
      renderVfxForEvent({type:'hit', side:'A', attUid:a.dataset.uid, attDefId:id, targetSide:'B', targetUid:t.dataset.uid, dmg:3}); await Promise.resolve(); await Promise.resolve(); await new Promise(r=> setTimeout(r, 30));
      return {f: document.querySelectorAll('.fx1206[class*="vfxf-"]').length, bugs: document.querySelectorAll('.fx6-bug').length}; }, [id, bonus]);
    { const fam = await hook('kittiwake-flock', 2), bare = await hook('cave-bat-swarm', 2), zero = await hook('tunnel-ant', 0);
      ok(fam.f > 0 && fam.bugs === 0, `page: a bird Swarm's hit plays its flourish, not the bugs (${JSON.stringify(fam)})`);
      ok(bare.f === 0 && bare.bugs > 0, `page: a Swarm of no family keeps FX6's bugs (${JSON.stringify(bare)})`);
      ok(zero.f === 0 && zero.bugs === 0, `page: no bonus, no flourish (${JSON.stringify(zero)})`); }
    await pg.close();
    const rp = await open(true); ok(await rp.evaluate(()=> vfxfLook('ants', document.querySelector('.board-card[data-defid="tunnel-ant"]'), document.querySelector('#rowEnemy .board-card'), 6, 520)) === 0, 'page: reduced motion draws no flourish'); await rp.close();
    ok(!errs.length, 'page: no page errors (' + errs.slice(0, 2).join(' | ') + ')');
  }catch(e){ ok(false, 'page run: ' + (e && e.stack || e)); }
  await b.close(); srv.close();
  console.log(fail ? `vfxf: ${fail} of ${n} FAILED` : `vfxf: ${n} checks OK`); process.exit(fail ? 1 : 0);
})();
