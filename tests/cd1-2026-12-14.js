#!/usr/bin/env node
// 2026-12-14 (package CD1, owner 12-13 23:36 "fun and HUGE to players. Attention to detail."): the creative director's moments.
//   1. files: the CD1_HIT block (no filter / blend / loop / layout read), its hooks (the impact, the replay's castle-fell stop, the wind-up shake gone), the hit-stop's speed gate,
//      the CSS, the cue, the Lab entries, the catalogue, CHANGELOG, run-all.sh
//   2. the rules of the moment, evaluated from the block: the slam threshold (6+ or a kill, never a blocked blow or a castle hit), the hit-stop's 60-90 ms
//   3. the built page at 390 px, a real fight board: a 7 blow freezes GSAP, flashes the tile, kicks the field and slams its number; a 4 blow does none of it; a kill does;
//      at 2x and in Effects style Minimal no freeze; in reduced motion nothing; the felling castle blow freezes, plays at half speed, vignettes, then the hold lets go at 1x
//   4. moment 2, a boss's entrance (Map 25's Reef Tyrant): the banner wears the map's theme colours, lasts 1.4 s, a tap clears it at once, the tremor lands with it; reduced motion: still, gone on time
//   5. moment 3, the living tiles: six loops (one span behind the card, two pseudo-elements, transform / opacity, periods that divide 12 s, kept in phase on a re-draw), none at Low,
//      still in reduced motion; Mud's splat and the Trap's snap; Hot Coal's filter loop gone
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); return !!c; };

// ---- 1. files
const A = rd('arena_app.js'), T = rd('arena_template.html');
const blk = A.slice(A.indexOf('// CD1_HIT:BEGIN'), A.indexOf('// CD1_HIT:END'));
ok(blk.length > 2000 && A.indexOf('// CD1_HIT:END') > A.indexOf('// CD1_HIT:BEGIN'), 'app: the CD1_HIT block exists');
ok(!/filter\s*:|mix-blend-mode|infinite|iterations|backdrop-filter|getComputedStyle|offsetWidth|offsetHeight|\.animate\(\[[^\]]*\b(width|height|left|top|margin)\s*:/.test(blk.replace(/\/\/[^\n]*/g, '')), 'app: the block has no filter, blend mode, loop or layout property');
ok(/const cd1K = cd1Kill\(ev\), cd1S = cd1IsSlam\(ev, cd1K\);/.test(A) && /const cd1 = ev\.type==='hit' \? cd1Slam\(ev, targetEl, cd1K\) : cd1Finale\(ev\);/.test(A) && /const vrC = ev\.type==='hit' \? vrBlow\(ev, targetEl, cd1K\) : 0/.test(A) && /if\(ev\.type==='hitHQ' && !cd1\) hitStop\(cd1StopMs\(/.test(A), 'app: the impact calls vrBlow (every blow stops), cd1Slam / cd1Finale, the castle\'s own stop only when the finale did not play'); // 2027-01-01 (VFXRUN1)
ok(/ev\.attDefId, cd1S \? \(cd1K \? 'kill' : 1\) : 0, vrC\)/.test(A) /* 2027-01-01 (VFXRUN1): + whether the contact's star was drawn */ && /fit: true, slam\}\)/.test(A) && /slam: o\.slam\}\)/.test(A) && /if\(o\.slam && !calm\)\{ big = Math\.max\(big, o\.slam === 'kill' \? 2\.05 : 1\.85\); f\.classList\.add\('df-slam'\); \}/.test(A), 'app: the slam reaches the number (flashDmg -> dnFloat -> floatText)');
ok(/await cd1FinaleHold\(m\);[^\n]*\n\s*const rest = mainEvents\.slice\(evIdx\+1\)/.test(A), "app: the replay's castle-fell stop waits for the slow motion");
ok(/function bigBlowShake\(ev\)\{\n  if\(!ev\) return;\n  if\(ev\.type==='hit' \|\| ev\.type==='hitHQ'\) return;/.test(A), 'app: no shake at a blow\'s wind-up (it kicks at the impact)');
ok(/if\(matchState && \(matchState\.speedMult\|\|1\) > 1\) return;/.test(A.slice(A.indexOf('function hitStop('), A.indexOf('function hitStop(') + 600)) && /if\(tok === hitStopTok\) gsap\.globalTimeline\.timeScale\(1\)/.test(A), 'app: no hit-stop above 1x; a newer freeze cancels an older release');
ok(/finalBlow\(\)\{/.test(A) && /SoundKit\.finalBlow\(\)/.test(blk), 'app: the felling blow has its own cue (finalBlow)');
ok(/\.cd1-flash\{position:absolute; inset:0 [^}]*z-index:3;[^}]*background:#fff;/.test(T) /* VFXRUN1: the art only, not the numbers */ && /\.cd1-vignette\{position:fixed; inset:0;/.test(T) && /\.dmg-float\.df-slam:not\(\.heavy\):not\(\.crit\)\{font-size:42px;\}/.test(T), 'CSS: the flash, the vignette, the slam size');
ok(!/filter\s*:|mix-blend-mode|animation\s*:/.test((T.match(/\.cd1-[a-z]+\{[^}]*\}/g) || []).join('\n')), 'CSS: no filter, blend mode or CSS loop on the CD1 rules');
{ const man = rd('tools/effects-lab/manifest/cd1.js'), extra = rd('tools/effects-lab/fx-src-extra.txt');
  ok(['slam', 'kill', 'finale'].every(k=> man.includes(`entry('${k}'`)) && (()=>{ try{ new Function(man); return true; }catch(e){ return false; } })(), 'Lab: the three entries (slam, kill, finale); the manifest parses');
  ok(['CD1_SLAM_DMG', 'cd1Calm', 'cd1IsSlam', 'cd1StopMs', 'cd1Slam', 'cd1Flash', 'cd1KickAt', 'cd1Kick', 'cd1Fells', 'cd1Finale', 'cd1Vignette', 'hitStop', 'shakeStrengthForHit', 'dnFitBatch'].every(f=> new RegExp('^' + f + '$', 'm').test(extra)), 'Lab: the functions are copied in (fx-src-extra.txt)'); }
ok(/package CD1/.test(rd('docs/effects-catalogue.md')) && /`finalBlow`/.test(rd('docs/sfx-cue-sheet.md')) && /Package CD1/.test(rd('docs/CHANGELOG.md')) && /tests\/cd1-2026-12-14\.js/.test(rd('tests/run-all.sh')), 'catalogue, cue sheet, CHANGELOG, run-all.sh');
{ const bb = A.slice(A.indexOf('// CD1_BOSS:BEGIN'), A.indexOf('// CD1_BOSS:END')), be = A.slice(A.indexOf('function bossEntrance(node, lair){'), A.indexOf('function bossEntrance(node, lair){') + 3000);
  ok(bb.length > 800 && /const CD1_BOSS_MS = 1400;/.test(bb) && /G\.THEMES\[k\]/.test(bb) && /addEventListener\('pointerdown', skip, true\)/.test(bb), 'boss: the CD1_BOSS block (1.4 s, the map theme, a tap in capture)');
  ok(/card\.className = 'boss-title' \+ \(lair \? ' is-lair' : ' cd1-bt'\)/.test(be) && /if\(!lair\) card\.style\.cssText = cd1BossTheme\(node\);/.test(be) && /cd1BossLife\(card, lair \? 3500 : CD1_BOSS_MS\)/.test(be) && /duration:\.6, delay:\.16/.test(be), 'boss: bossEntrance wears the theme, lives 1.4 s (the lair 3.5 s), its tremor lands with the band');
  ok(/animation:bossTitle 1\.4s/.test(T) && /\.boss-title\.cd1-bt\{color:var\(--bt-ink/.test(T) && /\.boss-title\.cd1-bt::after\{[^}]*animation:cd1BtShine \.65s/.test(T) && !/infinite/.test(T.slice(T.indexOf('.boss-title.cd1-bt{'), T.indexOf('@keyframes cd1BtShine'))), 'boss CSS: 1.4 s, the themed band, one shine (no loop)');
  ok(['CD1_BOSS_MS', 'cd1BossMap', 'cd1BossTheme', 'cd1BossLife'].every(f=> new RegExp('^' + f + '$', 'm').test(rd('tools/effects-lab/fx-src-extra.txt'))), 'Lab: the boss functions are copied in (bossEntrance plays there)'); }

{ const tb = A.slice(A.indexOf('// CD1_TILES:BEGIN'), A.indexOf('// CD1_TILES:END')), live = (tb.match(/const CD1_TILE_LIVE = \{([^}]*)\}/) || [, ''])[1];
  ok(['deepWater', 'lava', 'spores', 'highGround', 'camouflage', 'stage'].every(k=> new RegExp('\\b' + k + ':1\\b').test(live)) && !/mud|trap/.test(live), 'tiles: the six loops (CD1_TILE_LIVE); Mud and the Trap play once');
  ok(!/filter\s*:|mix-blend-mode|getComputedStyle|offsetWidth|offsetHeight/.test(tb.replace(/\/\/[^\n]*/g, '')), 'tiles: the block has no filter, blend mode or layout read');
  ok(/\+ cd1TileHTML\(f\.kind\); \/\/ TILES1-CORE/.test(A) && /if\(el && ev\.kind === 'mud' && ev\.action === 'wait'\)\{ cd1MudSplat\(el\); try\{ SoundKit\.at\(el, \(\)=> SoundKit\.mudSplat\(\)\); \}catch\(e\)\{\} \}/.test(A) && /if\(ev\.kind === 'trap'\) cd1TrapSnap\(el\);/.test(A) && /cd1TilePhase\(document\.getElementById\('battlefieldEl'\)\)/.test(A), 'tiles: the hooks (eqSlotMarks, Mud\'s Wait, the Trap springing, the rows re-drawn)');
  ok(/mudSplat\(\)\{/.test(A) && !/eqLava|filter:brightness/.test(A.slice(A.indexOf('(function eqStyles()'), A.indexOf('(function eqStyles()') + 6000)), 'tiles: the mudSplat cue; Hot Coal\'s filter loop is gone (its life is the embers)');
  const tcss = T.slice(T.indexOf('.board-card > .cd1-tile{'), T.indexOf('/* the once-looks (cd1MudSplat, cd1TrapSnap)'));
  ok(tcss.length > 1500 && !/filter\s*:|mix-blend-mode|:has\(/.test(tcss), 'tiles CSS: no filter, blend mode or :has');
  const kfs = [...tcss.matchAll(/@keyframes (cd1\w+)\{([\s\S]*?\})\}/g)];
  ok(kfs.length === 7 && kfs.every(([, , body])=> [...body.matchAll(/([a-z-]+)\s*:/g)].every(m=> ['transform', 'translate', 'opacity'].includes(m[1]))), 'tiles CSS: seven keyframes, transform / translate / opacity only (' + kfs.map(k=> k[1]).join(', ') + ')');
  const per = [...tcss.matchAll(/animation:cd1\w+ ([\d.]+)s[^;]*?infinite( alternate)?/g)].map(m=> Math.round(parseFloat(m[1])*1000*(m[2] ? 2 : 1))).concat([...tcss.matchAll(/animation-duration:([\d.]+)s/g)].map(m=> Math.round(parseFloat(m[1])*1000)));
  ok(per.length >= 8 && per.every(ms=> 12000 % ms === 0), 'tiles CSS: every loop\'s period divides 12 s (' + per.join(', ') + ' ms)');
  ok(/html\[data-fx="low"\] \.board-card > \.cd1-tile, html\[data-fx="none"\] \.board-card > \.cd1-tile\{display:none;\}/.test(T) && /@media \(prefers-reduced-motion: reduce\)\{ \.board-card > \.cd1-tile::before, \.board-card > \.cd1-tile::after\{animation:none;\} \}/.test(T), 'tiles CSS: none at Low / None, still in reduced motion');
  ok(['CD1_TILE_LIVE', 'cd1TileHTML', 'cd1TilePhase', 'cd1MudSplat', 'cd1TrapSnap'].every(f=> new RegExp('^' + f + '$', 'm').test(rd('tools/effects-lab/fx-src-extra.txt'))) && /id:'fun-cd1-tiles'/.test(rd('tools/effects-lab/manifest/cd1.js')) && /id:'fun-cd1-mud'/.test(rd('tools/effects-lab/manifest/cd1.js')) && /id:'fun-cd1-trap'/.test(rd('tools/effects-lab/manifest/cd1.js')), 'Lab: the tile functions copied in; fun-cd1-tiles, -mud, -trap'); }

// ---- 2. the rules, evaluated from the block
const S = {};
{ const src = blk.replace(/^\/\/.*$/gm, ''); const names = ['CD1_SLAM_DMG', 'cd1StopMs', 'cd1IsSlam'];
  const pick = name=>{ const m = src.match(new RegExp(`(?:function ${name}\\([^)]*\\)\\{[^\\n]*\\}|const ${name} = [^;]*;)`)); return m ? m[0] : ''; };
  const code = pick('CD1_SLAM_DMG').replace(/, CD1_SLOW = .*;$/, ';') + '\n' + pick('cd1StopMs') + '\n' + pick('cd1IsSlam') + '\nreturn {cd1StopMs, cd1IsSlam};';
  try{ Object.assign(S, new Function(code)()); }catch(e){ ok(false, 'block: the rules evaluate (' + e.message + ')'); } }
if(S.cd1StopMs){
  ok([1, 3, 4, 7, 8, 9, 13, 40].map(d=> S.cd1StopMs(d)).join() === '50,50,80,80,110,118,150,150' && S.cd1StopMs(2, true) === 65 && S.cd1StopMs(40, true) === 165, 'rule: the hit-stop grows with the damage: 50, 80, 110 to 150 ms, a kill +15'); // 2027-01-01 (VFXRUN1): was 60-90 from 6 on
  const h = (dmg, o)=> Object.assign({type:'hit', dmg}, o || {});
  ok(!S.cd1IsSlam(h(5)) && S.cd1IsSlam(h(6)) && S.cd1IsSlam(h(14)), 'rule: a slam is a blow of 6+ (5 is not)');
  ok(S.cd1IsSlam(h(2), true) && !S.cd1IsSlam(h(0), true), 'rule: a kill is a slam whatever its size (a 0 is not)');
  ok(!S.cd1IsSlam(h(9, {armorBlocked:true})) && !S.cd1IsSlam({type:'hitHQ', dmg:12}) && !S.cd1IsSlam({type:'evaded', dmg:9}), 'rule: never a blocked blow, a castle hit (its own finale) or a miss');
}

// ---- 3. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWNJS = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');});"
  + "saveEnergyState({current:60, lastRegenAt:Date.now()}); try{ refreshEnergyHud(); }catch(e){} window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{};";
// a board of two a side, the replay's snapshot set (so a kill reads), the castles' shown Health set
const OPEN = `(async()=>{ adminModeEnabled = true; switchTab('play'); startConquestMatch('m1', '0-2'); await new Promise(r=> setTimeout(r, 2600));
  const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 600));
  const m = matchState, e = m.engine; m.resolving = true; [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; });
  const put = (pid, list)=> list.forEach(([id, slot])=>{ const c = e.makeBoardCard(id); c.wait = 0; c.hp = c.maxHp = 9; c.slot = slot; const pl = m.players[pid]; (slot === 0 ? pl.row.center : slot < 0 ? pl.row.left : pl.row.right).push(c); });
  put(1, [['gravel-mole', -1], ['fumarole-ibex', 0]]); put(2, [['ore-smelter-mole', -1], ['chamois-leaper', 0]]); m.replayCards = null; renderMatchUI(); await new Promise(r=> setTimeout(r, 1000));
  m.speedMult = 1; window.__cd1 = {stops: []}; const hs = hitStop; window.hitStop = ms=>{ window.__cd1.stops.push(ms); return hs(ms); }; return true; })()`;
// one blow from our centre unit to theirs; samples GSAP's clock, the flash, the field's kick and the number until `ms`
const BLOW = (dmg, o)=> `(async()=>{ const m = matchState, me = m.players[1].row.center[0], foe = m.players[2].row.center[0], o = ${JSON.stringify(o || {})};
  m.replayCards = o.rcHp ? {[foe.uid]: {hp: o.rcHp, defId: foe.defId}} : null; window.__cd1.stops = []; document.querySelectorAll('.dmg-float').forEach(x=> x.remove());
  const bf = document.querySelector('.battlefield'), out = {minTs: 1, flash: 0, kick: 0, slamNum: 0, nums: 0, endTs: 0};
  renderVfxForEvent({type:'hit', side:'A', attDefId: me.defId, attUid: me.uid, targetSide:'B', targetDefId: foe.defId, targetUid: foe.uid, mods: [], dmg: ${dmg}, dmgType:'physical', armorBlocked: !!o.blocked});
  const t0 = performance.now(); while(performance.now() - t0 < 1400){ out.minTs = Math.min(out.minTs, gsap.globalTimeline.timeScale()); out.flash = Math.max(out.flash, document.querySelectorAll('.cd1-flash').length);
    out.kick = Math.max(out.kick, bf.getAnimations().filter(a=> a.effect && a.effect.getKeyframes().some(k=> k.translate && k.translate !== '0px 0px')).length);
    const f = [...document.querySelectorAll('.dmg-float')]; out.nums = Math.max(out.nums, f.length); out.slamNum = Math.max(out.slamNum, f.filter(x=> x.classList.contains('df-slam')).length); await new Promise(r=> setTimeout(r, 8)); }
  out.endTs = gsap.globalTimeline.timeScale(); out.stops = window.__cd1.stops.slice(); out.leftFlash = document.querySelectorAll('.cd1-flash').length; return out; })()`;
// the felling castle blow: their castle down in the engine, 5 shown; samples the clock's phases, the vignette, the hold
const FELL = `(async()=>{ const m = matchState, me = m.players[1].row.center[0]; m.players[2].hq.hp = 0; m.displayHqHp = {A: m.players[1].hq.hp, B: 5}; m.displayHqShield = {A: 0, B: 0}; m._cd1Fin = null; m._cd1Hold = null;
  const out = {ts: [], vignette: 0, held: false, holdMs: 0, slowedNum: 0}, gtl = gsap.globalTimeline, set0 = gtl.timeScale, t0 = performance.now(); out.ts.push([0, gtl.timeScale()]);
  gtl.timeScale = function(v){ if(arguments.length && out.ts[out.ts.length - 1][1] !== v) out.ts.push([Math.round(performance.now() - t0), v]); return set0.apply(gtl, arguments); }; // every change of GSAP's clock, when it is made (sampling misses on a loaded box)
  renderVfxForEvent({type:'hitHQ', side:'A', attDefId: me.defId, attUid: me.uid, targetSide:'B', dmg: 6, dmgType:'physical'});
  let tHold = 0; while(performance.now() - t0 < 2200){
    out.vignette = Math.max(out.vignette, document.querySelectorAll('.cd1-vignette').length);
    if(m._cd1Hold && !tHold){ tHold = performance.now(); out.held = true; cd1FinaleHold(m).then(()=>{ out.holdMs = Math.round(performance.now() - tHold); }); }
    out.slowedNum = Math.max(out.slowedNum, [...document.querySelectorAll('.dmg-float')].filter(x=> x.getAnimations().some(a=> a.playbackRate === 0.5)).length);
    await new Promise(r=> setTimeout(r, 8)); }
  delete gtl.timeScale; out.endTs = gtl.timeScale(); out.leftVignette = document.querySelectorAll('.cd1-vignette').length; return out; })()`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(reduce)=>{ const pg = await b.newPage({viewport: {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && typeof cd1Slam === 'function' && typeof gsap !== 'undefined', null, {timeout: 120000}); await pg.evaluate(OWNJS); await pg.evaluate(OPEN); return pg; };
  try{
    const pg = await open(false);
    let r = await pg.evaluate(BLOW(7));
    ok(r.stops.length === 1 && r.stops[0] === 80 && r.minTs < 0.1 && r.endTs === 1, `page: a 7 blow freezes GSAP for 80 ms, then lets go (${JSON.stringify({stops: r.stops, minTs: r.minTs, endTs: r.endTs})})`);
    ok(r.flash === 1 && r.leftFlash === 0, `page: its tile flashes white once, then the flash is gone (${r.flash}, left ${r.leftFlash})`);
    ok(r.kick >= 1, `page: the field kicks (${r.kick})`);
    ok(r.slamNum === 1, `page: its number slams in (df-slam: ${r.slamNum} of ${r.nums})`);
    await pg.waitForTimeout(300); r = await pg.evaluate(BLOW(4));
    ok(r.stops.join() === '80' && r.flash === 1 && r.kick === 0 && r.slamNum === 0 && r.nums >= 1, `page: a 4 blow stops and flashes (VFXRUN1), but no kick and no slam; its number shows (${JSON.stringify(r)})`);
    await pg.waitForTimeout(300); r = await pg.evaluate(BLOW(2)); ok(r.stops.join() === '50' && r.kick === 0 && r.slamNum === 0, `page: a 2 blow stops for 50 ms (${r.stops})`);
    await pg.waitForTimeout(300); r = await pg.evaluate(BLOW(3, {rcHp: 3}));
    ok(r.stops[0] === 65 && r.flash === 1 && r.slamNum === 1, `page: a 3 blow that kills is a slam (stop ${r.stops[0]}, flash ${r.flash}, slam ${r.slamNum})`);
    await pg.waitForTimeout(300); r = await pg.evaluate(BLOW(9, {blocked: true}));
    ok(r.flash === 0 && r.slamNum === 0, `page: a blocked blow is no slam (${r.flash}, ${r.slamNum})`);
    await pg.waitForTimeout(300); await pg.evaluate(()=>{ matchState.speedMult = 2; }); r = await pg.evaluate(BLOW(9));
    ok(r.minTs === 1 && r.flash === 1 && r.slamNum === 1, `page: at 2x no freeze (GSAP stays at ${r.minTs}); the flash and the number stay`);
    await pg.waitForTimeout(300); await pg.evaluate(()=>{ matchState.speedMult = 1; localStorage.setItem(FX_STYLE_KEY, 'minimal'); fxStyleCache = null; }); r = await pg.evaluate(BLOW(9));
    ok(r.minTs === 1, `page: Effects style Minimal: no freeze (${r.minTs})`);
    await pg.evaluate(()=>{ localStorage.setItem(FX_STYLE_KEY, 'classic'); fxStyleCache = null; });
    await pg.waitForTimeout(300); r = await pg.evaluate(FELL);
    const ph = r.ts.map(x=> x[1]);
    ok(ph[0] === 1 && ph.includes(0.06) && ph.includes(0.5) && ph.indexOf(0.06) < ph.indexOf(0.5) && r.endTs === 1, `page: the felling blow: a freeze, then half speed, then 1x (${JSON.stringify(r.ts)})`);
    { const i05 = r.ts.findIndex(x=> x[1] === 0.5), t05 = i05 < 0 ? 0 : r.ts[i05][0], t1 = ((i05 < 0 ? [] : r.ts.slice(i05)).find(x=> x[1] === 1) || [0])[0]; ok(t1 - t05 >= 410 && t1 - t05 <= 750, `page: the half speed lasts about 450 ms (${t1 - t05}; timers run late on a loaded box)`); }
    ok(r.vignette === 1 && r.leftVignette === 0 && r.held && r.holdMs >= 300 && r.holdMs <= 1200, `page: the vignette shows and goes; the replay's hold lets go once it ends (${r.vignette}, held ${r.held} ${r.holdMs} ms)`);
    ok(r.slowedNum >= 1, `page: the castle's number plays at half speed too (${r.slowedNum})`);
    await pg.waitForTimeout(300); r = await pg.evaluate(FELL.replace("m._cd1Fin = null;", "m._cd1Fin = null; m.speedMult = 2;"));
    ok(r.ts.length === 1 && r.vignette === 0, `page: at 2x the felling blow plays at speed, no slow motion (${JSON.stringify(r.ts)})`);
    await pg.evaluate(()=>{ matchState.speedMult = 1; });
    // moment 3: tiles on the board (two under units, one on an empty slot), a re-draw, Effects Low, Mud's Wait, a Trap springing
    const TILES = `(async()=>{ const m = matchState, e = m.engine, so = pid=> pid === 1 ? 'A' : 'B'; [[2, -1, 'deepWater'], [2, 0, 'stage'], [2, 2, 'spores'], [1, 0, 'lava']].forEach(([pid, sl, k])=> e.layTile(pid, sl, k, 1, null, so, [], {by:1, rounds:null}));
      lastBoardSig[1] = lastBoardSig[2] = null; renderMatchUI(); await new Promise(r=> setTimeout(r, 300));
      const at = (pid, sl)=> document.querySelector('[data-w2cell="' + pid + ':s' + sl + '"], #' + (pid === 1 ? 'rowMine' : 'rowEnemy') + ' .board-card[data-uid="' + ((m.players[pid].row.left.concat(m.players[pid].row.center, m.players[pid].row.right).find(c=> c.slot === sl) || {}).uid) + '"]');
      const t = [...document.querySelectorAll('#battlefieldEl .cd1-tile')], out = {n: t.length, kinds: t.map(x=> x.className.split('cd1-t-')[1]).sort().join(','), anims: t.map(x=> x.getAnimations({subtree:true}).filter(a=> a.playState === 'running').length),
        underUnit: !!(at(2, -1) && at(2, -1).querySelector(':scope > .cd1-t-deepWater')), empty: !!document.querySelector('.board-card.empty-slot > .cd1-t-spores'), vis: t.length ? getComputedStyle(document.querySelector('.cd1-t-spores')).visibility : ''};
      lastBoardSig[1] = lastBoardSig[2] = null; renderMatchUI(); await new Promise(r=> setTimeout(r, 120));
      const t2 = [...document.querySelectorAll('#battlefieldEl .cd1-tile')]; out.fresh = t2.length && t2.every(x=> !t.includes(x)); out.phase = t2.flatMap(x=> x.getAnimations({subtree:true})).every(a=> a.startTime === 0);
      localStorage.setItem('bramblewood_fx_level', 'low'); applyFxLevel(); out.low = getComputedStyle(t2[0]).display; localStorage.setItem('bramblewood_fx_level', 'high'); applyFxLevel();
      const foe = m.players[2].row.center[0], el = boardCardEl(foe.uid); document.querySelectorAll('.fx1206').forEach(x=> x.remove());
      renderVfxForEvent({type:'floorTick', kind:'mud', hook:'onEnterSlot', side:'B', pid:2, slot:foe.slot, uid:foe.uid, defId:foe.defId, action:'wait', wait:1}); await new Promise(r=> setTimeout(r, 120)); out.mud = document.querySelectorAll('.cd1-mud').length;
      vis5HzSprung({type:'hazardSprung', kind:'trap', side:'B', pid:2, slot:foe.slot, uid:foe.uid, defId:foe.defId, dmg:2, dmgType:'physical', mods:[]}); await new Promise(r=> setTimeout(r, 120)); out.jaws = document.querySelectorAll('.cd1-jaw').length;
      await new Promise(r=> setTimeout(r, 1200)); out.left = document.querySelectorAll('.cd1-mud, .cd1-jaw').length; return out; })()`;
    r = await pg.evaluate(TILES);
    ok(r.n === 4 && r.kinds === 'deepWater,lava,spores,stage' && r.anims.every(x=> x === 2), `tiles: four tiles live, two loops each (${r.kinds}; ${r.anims})`);
    ok(r.underUnit && r.empty && r.vis === 'visible', `tiles: one under a unit, one on an empty slot (visible there: ${r.vis})`);
    ok(r.fresh && r.phase, `tiles: a re-drawn row's tiles are new, their loops on the page clock (startTime 0: ${r.phase})`);
    ok(r.low === 'none', `tiles: none at Effects Low (${r.low})`);
    ok(r.mud === 6 && r.jaws === 2 && r.left === 0, `tiles: Mud's Wait splats (${r.mud} drops at High), a Trap's jaws snap (${r.jaws}), both gone after (${r.left})`);
    await pg.close();
    // moment 2: Map 25's boss, its versus opener closed by a tap; then the banner
    const BOSS = (tap)=> `(async()=>{ document.querySelectorAll('.boss-title').forEach(x=> x.remove()); if(matchState) try{ quitMatch && quitMatch(); }catch(e){}
      switchTab('play'); startConquestMatch('msr', '63-7', {skipEnergyCost:true}); const t0 = performance.now(); while(!document.querySelector('.vs-opener') && performance.now() - t0 < 8000) await new Promise(r=> setTimeout(r, 30));
      await new Promise(r=> setTimeout(r, 300)); const op = document.querySelector('.vs-opener'); if(op) op.click();
      let t1 = performance.now(); while(!document.querySelector('.boss-title') && performance.now() - t1 < 4000) await new Promise(r=> setTimeout(r, 10));
      const b = document.querySelector('.boss-title'); if(!b) return {none: true}; const tIn = performance.now(), bf = document.getElementById('battlefieldEl');
      const a = b.getAnimations().find(x=> x.animationName === 'bossTitle'), th = FX.G.THEMES[FX.G.themeOf({id:'msr', biome: MAP_BIOME_OF.msr})];
      const out = {cls: b.className, bta: b.style.getPropertyValue('--bt-a').trim(), want: th && th.a, dur: a ? a.effect.getTiming().duration : null, tremor: typeof gsap !== 'undefined' ? gsap.getTweensOf(bf).length : 0};
      if(${tap}){ await new Promise(r=> setTimeout(r, 300)); out.tapAt = Math.round(performance.now() - tIn); document.body.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true})); }
      while(document.querySelector('.boss-title') && performance.now() - tIn < 4000) await new Promise(r=> setTimeout(r, 10));
      out.life = Math.round(performance.now() - tIn); return out; })()`;
    { const bp = await b.newPage({viewport: {width: 390, height: 844}}); bp.on('pageerror', e=> errs.push(String(e))); await bp.addInitScript(SKIP); await bp.goto(`http://127.0.0.1:${port}/`);
      await bp.waitForFunction(()=> typeof startConquestMatch === 'function' && typeof cd1BossLife === 'function' && window.FX && FX.G && FX.G.THEMES, null, {timeout: 120000}); await bp.evaluate(OWNJS);
      let r = await bp.evaluate(BOSS(false));
      ok(!r.none && /\bcd1-bt\b/.test(r.cls) && r.bta && r.bta === r.want, `boss: the Reef Tyrant's band wears Storm Reef's theme (${r.bta} = reef ${r.want})`);
      ok(r.dur === 1400 && r.life >= 1300 && r.life <= 1900, `boss: the banner sweeps in 1.4 s and is gone (${r.dur} ms, gone after ${r.life} ms)`);
      ok(r.tremor >= 1, `boss: the ground trembles (${r.tremor} tween on the board)`);
      await bp.waitForTimeout(500); r = await bp.evaluate(BOSS(true));
      ok(!r.none && r.life - r.tapAt >= 150 && r.life - r.tapAt <= 650 && r.life < 1300, `boss: a tap clears the banner at once (gone ${r.life - r.tapAt} ms after the tap, at ${r.tapAt} ms; a 180 ms slide out; timers run late on a loaded box)`);
      await bp.close(); }
    const rp = await open(true);
    r = await rp.evaluate(BLOW(9));
    ok(r.minTs === 1 && r.flash === 0 && r.kick === 0 && r.slamNum === 0, `page: reduced motion: no freeze, flash, kick or slam (${JSON.stringify(r)})`);
    await rp.waitForTimeout(300); r = await rp.evaluate(FELL);
    ok(r.ts.length === 1 && r.vignette === 0, `page: reduced motion: no slow motion (${JSON.stringify(r.ts)})`);
    r = await rp.evaluate(`(async()=>{ const m = matchState, e = m.engine; e.layTile(2, -1, 'deepWater', 1, null, pid=> pid === 1 ? 'A' : 'B', [], {by:1, rounds:null}); lastBoardSig[1] = lastBoardSig[2] = null; renderMatchUI(); await new Promise(r=> setTimeout(r, 300));
      const t = document.querySelector('.cd1-t-deepWater'); const el = boardCardEl(m.players[2].row.center[0].uid); cd1MudSplat(el); cd1TrapSnap(el); await new Promise(r=> setTimeout(r, 100));
      return {tile: !!t, anims: t ? t.getAnimations({subtree:true}).length : -1, once: document.querySelectorAll('.cd1-mud, .cd1-jaw').length}; })()`);
    ok(r.tile && r.anims === 0 && r.once === 0, `tiles: reduced motion: the tile stands still (${r.anims} loops), no splat or snap (${r.once})`);
    await rp.close();
    ok(errs.length === 0, 'page: no page errors' + (errs.length ? ': ' + errs[0] : ''));
  }catch(e){ ok(false, 'page run: ' + (e && e.stack || e)); }
  await b.close(); srv.close();
  console.log(fail ? `cd1: ${fail} of ${n} FAILED` : `cd1: ${n} checks OK`); process.exit(fail ? 1 : 0);
})();
