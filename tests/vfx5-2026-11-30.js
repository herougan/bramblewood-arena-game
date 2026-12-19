#!/usr/bin/env node
// 2026-11-30 (package VFX5, owner 11-28 12:45 #5: "environmental effects must be clear when they fire"): field effect looks.
//   1. files: the shared looks (fieldHit / fieldMark) and their plan, the two ambient kinds, the pips (fieldPipOf, the weather card's ⏱), the
//      rows that light outside the upkeep (vfx5EnvLive in renderVfxForEvent), the ⚡ pip CSS, the Lab entries with inventory rows, catalogue,
//      design section, CHANGELOG, run-all.sh
//   2. the built page, Map 17's 17-5 (Freezing, Frost, Frostbite, Frigid): the pips on the Environment cards; the looks through the game's gate
//      (renderVfxForEvent) at Effects High, smaller at Low, none at None or with reduced motion; the cards light (and the pip with them) for a
//      Frozen arrival, a boss surge, a canopy dodge, Quicksand, a Thunderstorm tick and the tide only when it turns; the ambient kinds by rules
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

// ---- 1. files
const V = rd('bramblewood-fx-v.js'), app = rd('arena_app.js'), tpl = rd('arena_template.html');
ok(/\nM\.fieldHit = function/.test(V) && /\nM\.fieldMark = function/.test(V) && /vfx4Event\(ev, env, o\); vfx5Event\(ev, env, o\);/.test(V), 'FX.V has fieldHit / fieldMark, wired in onEvent');
ok(/spore:\[16, 'c'/.test(V) && /leaf:\[12, 'c'/.test(V) && /if\(r\.sporeCloud \|\| r\.swampFever\) return 'spore'/.test(V), 'the spore / leaf ambient kinds and their rules');
ok(/function fieldPipOf\(row\)/.test(app) && /\['freezing', '⬆️'\], \['bossSurge', '⬆️'\]/.test(app) && /FIELD_EVERY_ROUND\.has\(id\) \? `<span class="env-pip" aria-label="Acts every round">⏱<\/span>`/.test(app), 'the pips: Freezing / Boss surge ⬆️, the weather card ⏱');
ok(/try\{ vfx5EnvLive\(ev\); \}catch\(e\)\{\}/.test(app) && /const VFX5_LIVE = new Set/.test(app) && /vfx5TideSame\(m, ev\)/.test(app), 'renderVfxForEvent lights the live rows; the tide only when it turns');
ok(/\.card-tile\.env-card\.is-firing \.env-pip::after\{animation:vfx5PipBolt/.test(tpl), 'the pip\'s ⚡ flash (CSS)');
{ const man = rd('tools/effects-lab/manifest/vfx5.js'), IDS = ['fx-field-hit', 'fx-field-mark', 'fx-field-pip', 'wt-field-ambient-vfx5'];
  const inv = JSON.parse(rd('docs/effects-inventory-2026-10-15.json'));
  ok(IDS.every(id=> man.includes(`id:'${id}'`)), 'the Effects Lab registers every VFX5 entry: ' + IDS.filter(id=> !man.includes(`id:'${id}'`)).join(', '));
  ok(IDS.every(id=> inv.some(e=> e.id === id && e.lab === 'vfx5.js')), 'every VFX5 Lab id has its inventory row: ' + IDS.filter(id=> !inv.some(e=> e.id === id)).join(', ')); }
ok(/package VFX5 \(2026-11-30\)/.test(rd('docs/effects-catalogue.md')) && /## VFX5 field audit/.test(rd('docs/design/vfx1-2026-11-27.md')) && /Package VFX5/.test(rd('docs/CHANGELOG.md'))
  && /tests\/vfx5-2026-11-30\.js/.test(rd('tests/run-all.sh')), 'catalogue, design section, CHANGELOG, run-all.sh');
ok(!/filter\s*:|mix-blend-mode/.test(V.slice(V.indexOf('// 8. VFX5'), V.indexOf('// Which events FX.V draws'))), 'section 8: no filter, no blend mode');

// ---- 2. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');});"
  + "saveEnergyState({current:60, lastRegenAt:Date.now()}); try{ refreshEnergyHud(); }catch(e){} window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
// 2026-12-01 (FIELD3): 17-5 → 17-8 (the one Map 17 fight with Freezing, Frost, Frostbite and the Frigid card together)
// Map 17's 17-8, was 17-5 (Freezing, Frost, Frostbite and the Frigid weather card), three units a side
// BIOME3 (2026-12-06): Freezing left the Tundra (The Ice Hollow's own field), so the staging puts it back on the Tundra boss for this board (Frost, Frostbite, Frigid stay)
const BOARD = `(async()=>{ adminModeEnabled = true; switchTab('play'); MAP_FIELDS_BASE.maps.m6.fights['17-8'].rules.freezing = true; startConquestMatch('m6', '17-8'); await new Promise(r=> setTimeout(r, 2600));
  const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 500));
  const m = matchState, e = m.engine; m.resolving = true; const uids = {};
  [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; });
  const put = (pid, list)=> list.forEach(([id, slot])=>{ const c = e.makeBoardCard(id); c.wait = 0; c.hp = c.maxHp = 9; c.slot = slot;
    const pl = m.players[pid]; (slot === 0 ? pl.row.center : slot < 0 ? pl.row.left : pl.row.right).push(c); uids[pid + ':' + slot] = c.uid; });
  put(1, [['quarry-mole', -1], ['badger-sapper', 0], ['peat-cutter-vole', 1]]); put(2, [['plains-zebra', -1], ['lone-grey-wolf', 0], ['quarry-mole', 1]]);
  m.replayCards = null; renderMatchUI(); await new Promise(r=> setTimeout(r, 1000));
  window.__u = uids; window.__cnt = 0; new MutationObserver(ms=> ms.forEach(x=> x.addedNodes.forEach(a=>{ if(a.classList && a.classList.contains('fxv')) window.__cnt++; }))).observe(document.body, {childList: true});
  return uids; })()`;
const U = k=> `window.__u['${k}']`;
// as TESTFIX15's vfx tests: wait up to 8 s for the nodes a look should draw, then until none has come for 400 ms
const SETTLE = async want=>{ const t0 = performance.now(), nap = ()=> new Promise(r=> setTimeout(r, 50));
  while(window.__cnt < want && performance.now() - t0 < 8000) await nap();
  let last = window.__cnt, since = performance.now(); while(performance.now() - since < 400){ await nap(); if(window.__cnt !== last){ last = window.__cnt; since = performance.now(); } }
  return last; };
const R = ev=> `renderVfxForEvent(${ev})`;
// [name, js through the game's gate, ms to wait, nodes at High (at least), nodes at Low (exactly)]
const EVENTS = [
  ['Thunderstorm hits a unit (fieldHit shock)', R(`{type:'fieldTick', field:'thunderHit', side:'B', uid:${U('2:0')}, defId:'lone-grey-wolf', dmg:1, dmgType:'shock'}`), 300, 6, 1],
  ['Scorching burns a unit (fieldHit heat, from the weather card)', R(`{type:'fieldTick', field:'heatwave', side:'A', uid:${U('1:1')}, defId:'peat-cutter-vole', dmg:1}`), 300, 7, 1],
  ['Swamp Fever (fieldMark poison)', R(`{type:'fieldTick', field:'swampFever', side:'A', uid:${U('1:-1')}, defId:'quarry-mole', poison:1, total:1}`), 300, 4, 1],
  ['Freezing: a unit arrives Frozen (fieldMark cold, from its card)', R(`{type:'fieldTick', field:'freezing', side:'B', uid:${U('2:1')}, defId:'quarry-mole', freeze:1}`), 700, 5, 1],
  ['Frostbite: a chilled foe gains (fieldMark cold)', R(`{type:'statusFx', kind:'frostbite', side:'B', attUid:${U('2:-1')}, attDefId:'plains-zebra', targetUid:${U('2:-1')}, targetDefId:'plains-zebra', amount:1}`), 500, 5, 1],
  ['Sulphur Fumes: a unit chokes (fieldMark fumes)', R(`{type:'statusFx', kind:'choking', side:'A', targetSide:'A', targetUid:${U('1:0')}, targetDefId:'badger-sapper', amount:1}`), 300, 4, 1],
];
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(reduce)=>{ const pg = await b.newPage({viewport: {width: 1366, height: 768}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && window.FX && FX.V, null, {timeout: 120000}); await pg.evaluate(OWNJS); await pg.evaluate(BOARD); return pg; };
  const level = (pg, l)=> pg.evaluate(l=>{ localStorage.setItem('bramblewood_fx_level', l); applyFxLevel(); }, l);
  const count = async(pg, js, ms, want)=>{ await pg.evaluate(()=>{ document.querySelectorAll('.fxv:not(style)').forEach(e=> e.remove()); window.__cnt = 0; matchState.round = (matchState.round || 1) + 1; }); await pg.evaluate(js); await pg.waitForTimeout(ms); return pg.evaluate(SETTLE, want || 0); };
  // which Environment cards are lit after js (the light holds at least 380 ms)
  const lit = async(pg, js)=> pg.evaluate(async js=>{ document.querySelectorAll('.env-card.is-firing').forEach(c=> c.classList.remove('is-firing')); (0, eval)(js); await new Promise(r=> setTimeout(r, 120));
    return [...document.querySelectorAll('.env-card.is-firing')].map(c=> c.classList.contains('field-weather') ? 'weather' : (c.getAttribute('data-fieldhover') || '').replace('cond:', '')).sort().join(','); }, js);
  try{
    const pg = await open(false);
    // the pips on this fight's cards
    const pips = await pg.evaluate(()=> [...document.querySelectorAll('#fieldCondCard .env-card, .field-weather.env-card')].map(c=>{ const p = c.querySelector('.env-pip'), i = p && p.querySelector('img'); // the Fluent set draws the emoji as an <img alt>
      return (c.classList.contains('field-weather') ? 'weather' : (c.getAttribute('data-fieldhover') || '').replace('cond:', '')) + '=' + (p ? p.textContent || (i && i.alt) || '' : ''); }).sort().join(' '));
    ok(/freezing=⬆️/.test(pips) && /frost=⏱/.test(pips) && /frostbite=⏱/.test(pips) && /weather=⏱/.test(pips), 'pips: Freezing ⬆️, Frost and Frostbite ⏱, the Frigid weather card ⏱ (' + pips + ')');
    const gim = await pg.evaluate(()=> [fieldPipOf({key:'boss-coldSnap', bossGimmick:'coldSnap'}), fieldPipOf({key:'boss-shellUp', bossGimmick:'shellUp'}), fieldPipOf({key:'tide'}), fieldPipOf({key:'bossSurge'}), fieldPipOf({key:'canopy'})].join('|'));
    ok(gim === '⏱||⏱|⬆️|', `fieldPipOf: a gimmick every N rounds ⏱, Shell Up (after hits) none, Tide ⏱, Boss surge ⬆️, a passive row none (${gim})`);
    for(const [name, js, ms, hi, lo] of EVENTS){
      await level(pg, 'high'); const h = await count(pg, js, ms, hi); await pg.waitForTimeout(700);
      await level(pg, 'low'); const l = await count(pg, js, ms, lo); await pg.waitForTimeout(700);
      await level(pg, 'none'); const z = await count(pg, js, ms);
      ok(h >= hi, `${name}: draws at Effects High (${h} nodes, at least ${hi})`); ok(l === lo, `${name}: its smaller version at Effects Low (${l} nodes, ${lo})`); ok(z === 0, `${name}: nothing at Effects None (${z})`); }
    await level(pg, 'high');
    // the cards that light: live rows through renderVfxForEvent, the upkeep's through envCardsFire
    ok(await lit(pg, R(`{type:'fieldTick', field:'freezing', side:'B', uid:${U('2:1')}, defId:'quarry-mole', freeze:1}`)) === 'freezing', 'a Frozen arrival lights the Freezing card');
    await pg.waitForTimeout(700);
    ok(await lit(pg, `envCardsFire([{type:'fieldTick', field:'frozen', side:'A', uid:${U('1:0')}, defId:'badger-sapper', freeze:1}, {type:'statusFx', kind:'frostbite', side:'B', targetUid:${U('2:0')}, attUid:${U('2:0')}}], matchState)`) === 'frost,frostbite,weather',
      'the upkeep\'s chill lights Frost, Frostbite and the weather card');
    ok(await lit(pg, R(`{type:'fieldTick', field:'swampFever', side:'A', uid:${U('1:-1')}, defId:'quarry-mole', poison:1}`)) === '', 'an upkeep row does not light from renderVfxForEvent (the upkeep lights it once)');
    // other fights' rows, on this board: the node swapped, the stack redrawn
    const swap = (map, key)=> pg.evaluate(([map, key])=>{ matchState.conquestNode = {mapId:map, nodeId:key}; renderMatchUI(); }, [map, key]);
    // 2026-12-19 (TESTFIX1219): FIELDFIX1 gave 13-1 Spring Rain (no pixel layer) and Undergrowth to 14-A-3 (The Canopy, map my); the checks below read 14-A-3
    await swap('my', '14-A-3'); await pg.waitForTimeout(300);
    const dodge = R(`{type:'evaded', reason:'canopy', side:'A', attUid:${U('1:0')}, attDefId:'badger-sapper', targetSide:'B', targetUid:${U('2:0')}, targetDefId:'lone-grey-wolf'}`);
    ok(await lit(pg, dodge) === 'undergrowth', 'a canopy dodge lights its card (14-A-3 is Undergrowth since FIELDFIX1, 2026-12-19; was 13-1 since FIELD4, 2026-12-03: High Canopy names Bounty, first past Map 40)');
    ok(await lit(pg, dodge) === '', 'a second dodge within 600 ms does not restart it');
    await swap('m11', '20-9'); await pg.waitForTimeout(300);
    ok((await lit(pg, R(`{type:'statusFx', kind:'surge', side:'B', attUid:${U('2:0')}, attDefId:'lone-grey-wolf', targetUid:${U('2:0')}, targetDefId:'lone-grey-wolf', atk:2, hp:4}`))).includes('bossSurge'), 'the boss surging lights Boss surge');
    await swap('md', '18-3') /* 2026-12-01 (FIELD3): 18-1 → 18-3 (Quicksand + Sandstorm) */; await pg.waitForTimeout(300);
    ok(await lit(pg, R(`{type:'fieldTick', field:'quicksand', round:3, n:2, count:1}`)) === 'quicksand', 'Quicksand taking a unit lights its card');
    await swap('m10', '11-5'); await pg.waitForTimeout(300);
    ok((await lit(pg, `envCardsFire([{type:'fieldTick', field:'thunderstorm', round:3, amount:1}, {type:'fieldTick', field:'thunderHit', side:'B', uid:${U('2:0')}, dmg:1}], matchState)`)).includes('thunderstorm'), 'a Thunderstorm tick lights its card');
    await swap('mb', '2-1'); await pg.waitForTimeout(300);
    const tideA = await lit(pg, `envCardsFire([{type:'tide', tide:'flow', round:2}], matchState)`); await pg.waitForTimeout(800);
    const tideB = await lit(pg, `envCardsFire([{type:'tide', tide:'flow', round:3}], matchState)`); await pg.waitForTimeout(800);
    const tideC = await lit(pg, `envCardsFire([{type:'tide', tide:'ebb', round:4}], matchState)`);
    ok(tideA === 'tide' && tideB === '' && tideC === 'tide', `the Tide card lights when the tide turns, not every round (${tideA} / ${tideB} / ${tideC})`);
    // the ambient kinds by the fight's rules (Spore Cloud 7-1, Swamp Fever 5-1, Undergrowth 13-1 and 15-1, Thunderstorm keeps storm; 2026-12-03 FIELD4: Thistlewood 1-1 is Twilight now, The Redwood Deep 13-1 Undergrowth)
    // 2026-12-14 (TILES1-FIELDS20, owner 12-13: Swamp Fever is Map 7's own): Swamp Fever's fight is Sable Swampmire 6-3 (Gatorback 5-1 plays Gator Channels now)
    // 2026-11-30: pin dry weather first; matchIsRainy follows the day's weather, so the test failed on rainy days
    const kinds = await pg.evaluate(()=> { try{ window.matchIsRainy = ()=> false; }catch(e){} return 0; }).then(()=> pg.evaluate(()=> [['mu', '7-1'], ['m8', '6-3'], ['my', '14-A-3'], ['ml', '15-1'], ['m10', '11-5']].map(([m, k])=> FX.V.fieldKind({conquestNode:{mapId:m, nodeId:k}})).join()));
    ok(kinds === 'spore,spore,leaf,leaf,storm', 'fieldKind: Spore Cloud / Swamp Fever spore, Undergrowth leaf, Thunderstorm storm (' + kinds + ')');
    const shown = await pg.evaluate(l=>{ const bf = document.getElementById('battlefieldEl'), out = []; for(const lv of ['high', 'low']){ localStorage.setItem('bramblewood_fx_level', lv); applyFxLevel();
      ['spore', 'leaf'].forEach(k=>{ const layer = FX.V.fieldAmbient(bf, k); out.push(k + ':' + (layer && getComputedStyle(layer).display !== 'none' ? layer.children.length : 0)); }); } FX.V.fieldAmbient(bf, null); return out.join(' '); });
    ok(shown === 'spore:17 leaf:13 spore:0 leaf:0', 'the spore / leaf layers draw at High (a glow + 16 / 12 motes) and are hidden at Low (' + shown + ')');
    await pg.close();
    // reduced motion: no look; the card still lights (a still glow, CSS)
    const rm = await open(true);
    for(const [name, js, ms] of EVENTS){ await rm.evaluate(()=>{ localStorage.setItem('bramblewood_fx_level', 'high'); applyFxLevel(); }); ok(await count(rm, js, ms) === 0, `${name}: nothing with reduced motion`); }
    ok(await count(rm, `(()=>{ const t = boardCardEl(${U('2:0')}); FX.V.fieldHit(t, {kind:'heat'}); FX.V.fieldMark(t, {kind:'cold'}); })()`, 100) === 0, 'the looks called directly do nothing with reduced motion');
    await rm.waitForTimeout(700);
    ok(await lit(rm, R(`{type:'fieldTick', field:'freezing', side:'B', uid:${U('2:1')}, defId:'quarry-mole', freeze:1}`)) === 'freezing', 'with reduced motion the card still lights (a still glow)');
    await rm.close();
  }catch(e){ ok(false, 'page run: ' + (e && e.stack || e)); }
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close();
  console.log(`vfx5-2026-11-30: ${n - fail}/${n} ok`); process.exit(fail ? 1 : 0);
})();
