#!/usr/bin/env node
// Package UIFX1 (2026-12-01): ART19 wiring (area sprites on the map, a battle floor and board frame per map), ANIM2 (a Twin / Triple Strike's extra
// swings play quicker at every speed) and TEXTFX1 (dance, jiggle, flicker, gradient text, still under reduced motion).
// Static checks always run; the browser part runs when index.html and Chromium are there. Build first.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = read('arena_app.js'), tpl = read('arena_template.html');
const fn = name=>{ const i = app.indexOf('\nfunction ' + name + '('); if(i < 0) return ''; let d = 0; const j = app.indexOf('{', i); for(let k = j; k < app.length; k++){ if(app[k] === '{') d++; else if(app[k] === '}' && --d === 0) return app.slice(i, k + 1); } return ''; };
const stmt = name=>{ const i = app.indexOf('\nconst ' + name + ' = '); if(i < 0) return ''; let d = 0; for(let k = app.indexOf('=', i); k < app.length; k++){ const c = app[k]; if('{[('.includes(c)) d++; else if('}])'.includes(c)) d--; else if(c === ';' && d === 0) return app.slice(i, k + 1); } return ''; };

// 1. ART19: every picture the tables name is in the repo
const A = new Function([stmt('ART19_BF'), stmt('ART19_BF_ALT'), stmt('ART19_FRAME'), stmt('AREA_SPRITE_OF')].join('\n') + '\nreturn {ART19_BF, ART19_BF_ALT, ART19_FRAME, AREA_SPRITE_OF};')();
const have = f=> fs.existsSync(path.join(ROOT, f));
ok(A.ART19_BF.size >= 41, '1. a battle floor for Maps 0-40 (' + A.ART19_BF.size + ')');
[...A.ART19_BF].forEach(id=> ok(have(`art/battlefields/${id}.png`), `1. art/battlefields/${id}.png exists`));
Object.entries(A.ART19_BF_ALT).forEach(([id, k])=>{ for(let i = 2; i <= k + 1; i++) ok(have(`art/battlefields/${id}-${i}.png`), `1. art/battlefields/${id}-${i}.png exists`); });
[...new Set(Object.values(A.ART19_FRAME))].forEach(f=> ok(have(`art/boardframes/${f}.png`), `1. art/boardframes/${f}.png exists`));
[...Object.values(A.AREA_SPRITE_OF), 'daily', 'gate'].forEach(s=> ok(have(`art/areas/${s}.png`), `1. art/areas/${s}.png exists`));
ok(!('m22' in A.ART19_FRAME), '1. Rimefire Caldera (ash, not drawn) keeps the plain edge');
ok(Object.keys(A.ART19_FRAME).join() === 'mu', '1. 2026-12-06 (UIFIX5): only The Morel Hollow keeps a board frame');
const bmc = fn('battlefieldMapClass');
ok((bmc.match(/art19Cls\(/g) || []).length === 3 && !/sceneCls\(/.test(bmc), '1. battlefieldMapClass: every floor-art path (override, Arena / raid ground, the map) goes through art19Cls');
ok(/!ART19_BF\.has\(id\)\) return sceneCls\(id\)/.test(fn('art19Cls')) && !/Math\.random/.test(fn('art19Cls')), '1. a map without a floor keeps its scene; the shot is picked without Math.random');
ok(/\.battlefield\.has-floor-art\.bf19\{background:[^}]*var\(--bf-art\)/.test(tpl) && /\.battlefield\.bff > \.bf-frame\{display:block;[^}]*border-image:var\(--bf-frame\)/.test(tpl), '1. CSS: the floor and the 9-slice frame');
ok(/<i class="bf-frame" aria-hidden="true"><\/i>/.test(app), '1. the battlefield carries the frame element');
ok(/loading="lazy"/.test(fn('areaSpriteHTML')) && /onerror="this\.replaceWith/.test(fn('areaSpriteHTML')), '1. area sprites load lazily and fall back to the emoji');
ok(/areaSpriteHTML\(spr, sp\.icon\)/.test(fn('mapSpotsHTML')) && /'daily'/.test(fn('subMapEntrancesHTML')) && /'gate'/.test(fn('subMapEntrancesHTML')), '1. map spots and side-map entrances use the sprites');
ok(!('codex' in A.AREA_SPRITE_OF), '1. the Codex keeps its spot (CODEX3)');

// 2. ANIM2: the extra swing's beat and wind-up are shorter than before, at every speed
const AN = new Function([stmt('ANIM2_SWING_TYPES'), stmt('ANIM2_K'), 'let ANIM2_NOW = false; let VIS4_AVA = null; let matchState = null;',
  'function emptyHealEvent(){ return false; } function vfxKindOf(){ return null; } function isSlotMatch(){ return false; } function fxStyle(){ return "full"; }',
  fn('anim2MarkMultiStrike'), fn('vis4AvalancheBeat'), fn('delayForEvent'), fn('sharpBoard'), fn('animMs')].join('\n') +
  '\nreturn {mark: anim2MarkMultiStrike, delay: delayForEvent, animMs, setNow: v=> ANIM2_NOW = v, setSpeed: s=> matchState = {speedMult: s}};')();
const evs = ()=> [{type:'hit', attUid:7, targetUid:9}, {type:'frenzy', twin:true, attUid:7}, {type:'hit', attUid:7, targetUid:9}, {type:'frenzy', twin:true, coffee:true, attUid:7}, {type:'hitHQ', attUid:7}, {type:'hit', attUid:8, targetUid:9}];
const marked = AN.mark(evs());
ok(marked.map(e=> e._anim2 || '-').join() === 'gap,cue,swing,cue,swing,-', '2. marks: the first swing a gap, each cue, both extra swings; the next attacker untouched (' + marked.map(e=> e._anim2 || '-') + ')');
ok(AN.mark([{type:'frenzy', twin:false, attUid:7}, {type:'hit', attUid:7}]).every(e=> !e._anim2), '2. Frenzy (not a Twin Strike) keeps its pace');
for(const sp of [0.5, 1, 2, 3, 5]){
  AN.setSpeed(sp);
  const before = evs().map(e=> AN.delay(e, null)), after = AN.mark(evs()).map(e=> AN.delay(e, null));
  ok(after[0] < before[0] && after[1] < before[1] && after[2] < before[2] && after[4] < before[4] && after[5] === before[5], `2. at ${sp}x the gap, cue and extra swings are shorter (${before.slice(0, 5)} -> ${after.slice(0, 5)}); another attacker's beat unchanged`);
  AN.setNow(false); const a0 = AN.animMs(); AN.setNow(true); const a1 = AN.animMs(); AN.setNow(false);
  ok(a1.windup < a0.windup && a1.strike < a0.strike && a1.death === a0.death, `2. at ${sp}x the extra swing winds up (${a0.windup} -> ${a1.windup} ms) and strikes quicker`);
}
ok(/ANIM2_NOW = !!\(ev && ev\._anim2 === 'swing'\)/.test(fn('renderVfxForEvent')) && /\n  anim2MarkMultiStrike\(mainEvents\);/.test(app), '2. the replay marks its events and each swing sets the flag as it starts');

// 3. TEXTFX1
const T = new Function(stmt('TEXT_FX') + '\n' + fn('escapeHtml') + '\n' + fn('textFxHTML') + '\nreturn {TEXT_FX, textFxHTML};')();
ok(T.TEXT_FX.join() === 'dance,jiggle,flicker,gradient', '3. four effects');
T.TEXT_FX.forEach(k=> ok(new RegExp('\\.tfx-' + k + '[ {>]').test(tpl) && T.textFxHTML('a<b', k).includes('tfx-' + k) && !T.textFxHTML('a<b', k).includes('a<b'), `3. .tfx-${k} has CSS and the helper escapes`));
ok(/<span class="sr-only">Hi you<\/span>/.test(T.textFxHTML('Hi you', 'dance')) && (T.textFxHTML('Hi you', 'dance').match(/aria-hidden="true"/g) || []).length === 6, '3. dance: one hidden span a letter, the words kept for screen readers');
ok(/@media \(prefers-reduced-motion: reduce\)\{ \.tfx, \.tfx > \*\{animation:none !important;\} \}/.test(tpl) && /html\[data-fx="none"\] \.tfx/.test(tpl), '3. still under reduced motion and Effects Off');
ok(/textFxHTML\(node\.name, k\)/.test(fn('bossEntrance')) && /fxName\('jiggle'\)/.test(fn('bossEntrance')) && /fxName\('flicker'\)/.test(fn('bossEntrance')) && /textFxHTML\(FIELD2\.funkySpores\.name, 'dance'\)/.test(fn('funkyBanner'))
  && /textFxHTML\(rar\.textContent, 'gradient'\)/.test(app), '3. used on a boss title, Funky Spores\' banner and a Rare-and-up pull (Home\'s Next chip dropped 2026-12-18: UIUX1-C removed it)');
const tcss = tpl.slice(tpl.indexOf('(package TEXTFX1)'), tpl.indexOf('html[data-fx="none"] .tfx'));
ok(tcss && !/filter:|:has\(|transform:/.test(tcss), '3. text fx CSS: no filter, no :has(), no transform (GSAP owns transform)');
ok(/fun-text-fx/.test(read('tools/effects-lab/manifest/uifx1.js')) && /fun-twin-strike-pace/.test(read('tools/effects-lab/manifest/uifx1.js')), '3. both in the Effects Lab');
ok(/uifx1-2026-12-01/.test(read('tests/run-all.sh')), 'run-all.sh lists this test');
ok(/Package UIFX1 \(ART19 wiring/.test(read('docs/CHANGELOG.md')), 'CHANGELOG entry');

async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ try{ pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(_){ console.log('  (browser part skipped: no playwright)'); return; } }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const URL = 'file://' + path.join(ROOT, 'index.html');
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1');";
  const b = await pw.chromium.launch({executablePath: EXE}); const errs = [];
  const page = async (w, reduce)=>{ const ctx = await b.newContext({viewport: {width: w, height: w > 600 ? 860 : 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
    const pg = await ctx.newPage(); pg.on('pageerror', e=> errs.push(`@${w}: ` + String(e)));
    await pg.addInitScript(INIT); await pg.goto(URL, {waitUntil: 'domcontentloaded', timeout: 120000}); await pg.waitForFunction("typeof switchTab === 'function'", null, {timeout: 120000}); await pg.waitForTimeout(1200);
    await pg.evaluate("(()=>{ window.showToast = ()=>{}; window.playDialogue = async ()=>({}); window.maybeRarityLesson = ()=>{}; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{ for(let i=0;i<n;i++) unlockCardForPlayer(id,'test'); }); adminModeEnabled = true; return 1; })()");
    return {pg, ctx}; };
  try{
    for(const w of [1366, 390]){
      const t = `@${w}`, {pg, ctx} = await page(w, false);
      // the map: Map 11's Arena and Forge, Map 5's Nest as painted sprites
      const map = await pg.evaluate(`(async()=>{ const wait = ms=> new Promise(r=> setTimeout(r, ms)); const pr = loadConquestProgress(); mainConquestMaps().slice(0, 14).forEach(m=> m.nodes.forEach(n=> pr.completed.push(conquestNodeId(m.id, n.key)))); saveConquestProgress(pr);
        const out = {}; for(const [n, keys] of [[11, ['arena', 'forge']], [5, ['nest']]]){ conquestSelectedMap = mapIdAt(n); switchTab('play'); await wait(1500);
          for(const k of keys){ const im = document.querySelector('.map-spot[data-spot="' + k + '"] img'); if(im && !im.complete) await new Promise(r=> im.addEventListener('load', r, {once: true})); out[k] = !!im && im.naturalWidth > 0 && /art\\/(areas|wayside)\\//.test(im.src); } }
        out.codexArt = /art\\/wayside\\/codex/.test((document.querySelector('.map-spot[data-spot="codex"] img') || {}).src || (conquestSelectedMap = mapIdAt(7), switchTab('play'), await wait(1500), (document.querySelector('.map-spot[data-spot="codex"] img') || {}).src || '')); return out; })()`);
      ['arena', 'forge', 'nest'].forEach(k=> ok(map[k], `${t} the ${k} spot shows its painted sprite (${map[k]})`));
      ok(map.codexArt, `${t} the Codex spot has its own picture`); // 2026-12-25 (MAPACT1): was the emoji until it had art
      // fights: Map 0 (floor; its wood frame went off 2026-12-06, UIFIX5), Sunken Hollow m2 (floor, no frame)
      for(const [mapId, frame] of [['m1', null], ['m2', null]]){
        const r = await pg.evaluate(`(async()=>{ if(matchState){ try{ quitMatch && quitMatch(); }catch(e){} matchState = null; } switchTab('play'); const m = CONQUEST_MAPS.find(x=> x.id === '${mapId}'); startConquestMatch('${mapId}', m.nodes.find(n=> n.kind !== 'tutorial').key, {skipEnergyCost: true});
          await new Promise(r=> setTimeout(r, 2600)); const bf = document.getElementById('battlefieldEl'), f = bf && bf.querySelector('.bf-frame');
          return bf ? {cls: bf.className, bg: getComputedStyle(bf).backgroundImage, fd: getComputedStyle(f).display, fs: getComputedStyle(f).borderImageSource} : null; })()`);
        ok(r && new RegExp('\\bbf19-' + mapId + '(-2)?\\b').test(r.cls) && new RegExp('art/(battlefields/' + mapId + '(-2)?|grounds/' + mapId + '|tentative/floor-' + mapId + ')\\.png').test(r.bg) /* 2026-12-03 (UI1203): a map with a top-down ground stands on art/grounds */, `${t} ${mapId}: the battle floor is its ART19 picture (${r && r.cls})`);
        ok(r && (frame ? r.fd === 'block' && r.fs.includes('boardframes/' + frame + '.png') : r.fd === 'none'), `${t} ${mapId}: the board frame is ${frame || 'off'} (${r && r.fd}, ${r && r.fs})`);
      }
      await ctx.close();
    }
    // reduced motion: the classes are there, the motion is not
    for(const reduce of [false, true]){
      const {pg, ctx} = await page(390, reduce);
      const names = await pg.evaluate(`(()=>{ const d = document.createElement('div'); d.innerHTML = TEXT_FX.map(k=> textFxHTML('Funky', k)).join(' '); document.body.appendChild(d);
        return [...d.querySelectorAll('.tfx, .tfx-dance > [aria-hidden]')].map(e=> getComputedStyle(e).animationName); })()`);
      const moving = names.filter(x=> x !== 'none').length;
      ok(reduce ? moving === 0 : moving >= 4, `reduced motion ${reduce ? 'on: no text effect moves' : 'off: the text effects run'} (${names.join(',')})`);
      await ctx.close();
    }
  } finally { await b.close(); }
  ok(errs.length === 0, 'no page errors ' + errs.slice(0, 2).join(' | '));
}
browser().then(()=>{ console.log(fail ? `uifx1: ${fail} of ${n} checks FAILED` : `uifx1: ${n} checks passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('  x browser part crashed:', e && e.stack || e); process.exit(1); });
