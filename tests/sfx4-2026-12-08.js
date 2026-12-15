#!/usr/bin/env node
// 2026-12-08 (package SFX4, owner 12-07 08:26: "beefup the sfx, vfx"): the Maps 0-40 skills whose moment had only a shared cue get their own
// (docs/design/sfx4-2026-12-08.md), by family, and the shared cue stands aside once (SoundKit.skillCue, SFX4_ASIDE).
//   1. every new cue renders audible, ends by 400 ms, no NaN, under full scale past the limiter, no louder than a heavy hit (peak and RMS);
//      the cues of one family differ from each other (length, brightness or peak by more than 15%)
//   2. the gates: Master 0 and Effects 0 build nothing; the effects group; Reduced sound still plays them; a repeat inside 45 ms is dropped; the cap
//      holds in a burst; skillCue makes the shared cue that follows stand aside once (and not when its own cue was dropped); On Kill's snap through hookFallback
//   3. the wiring (bramblewood-fx-v.js in a vm with a recording SoundKit): each skill's event plays its cue (skillCue or a layered cue); the negatives
//   4. the built page (headless Chromium; "browser part not run" without playwright or Chromium): renderVfxForEvent at Effects High, reduced motion, None
//   5. files: run-all.sh, CHANGELOG and catalogue by heading, the sampler (its list and the WAV), the audit doc, sound only, no player text
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), http = require('http');
const K = require('./lib/sfxkit.js');
const ROOT = K.ROOT, rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } else if(process.env.SFX_VERBOSE) console.log('  ok', m); };
const app = rd('arena_app.js'), fxv = rd('bramblewood-fx-v.js');
function kit(o){ const w = K.loadSoundKit(o || {}); w.K.uiClick(); w.runTimers(); w.tick(1000); return w; }

// ---- 1. the cues: [skill, cue, family, the shared cue it stands in for (or null: layered on the hit)]
const CUES = [['Snipe', 'snipeShot', 'projectile', 'bowDraw'], ['Electricity', 'arcZap', 'projectile', 'shockTone'],
  ['Wave', 'waveSurge', 'water', 'splash'], ['Delivery', 'deliveryDrop', 'water', 'gold'], ['Nursing', 'nurseMend', 'water', 'healTone'], ['Frostbite', 'frostNip', 'water', 'freezeChime'],
  ['Landslide', 'landslideRumble', 'earth', 'earthquakeTone'], ['Excavate', 'excavateDig', 'earth', 'buzz'],
  ['Pounce', 'pounceLeap', 'predator', null], ['On Kill', 'killSnap', 'predator', 'trigger'], ['Pack', 'packYip', 'predator', 'momentumTone'],
  ['Intimidate', 'intimidateGlare', 'mind', null], ['Daunt', 'dauntShiver', 'mind', 'curse'],
  ['Regenerate', 'regenPulse', 'body', 'healTone'], ['Cure', 'cureRinse', 'body', 'cleanseTone'], ['Guardian', 'guardianBlock', 'body', null], ['Poison Barbs', 'barbsSting', 'body', 'thornsTone']];
const rms = (x, end, sr)=>{ let s = 0; const N = Math.max(1, Math.ceil(end * sr)); for(let i = 0; i < N; i++) s += x[i] * x[i]; return Math.sqrt(s / N); };
const zcr = (x, end, sr)=>{ let z = 0; const N = Math.ceil(end * sr); for(let i = 1; i < N; i++) if((x[i - 1] < 0) !== (x[i] < 0)) z++; return z / Math.max(1e-3, end); };
const render = (w, call)=>{ w.tick(1000); w.ac.currentTime = 0; const from = w.ac.sources.length; call(w.K); const {dry} = K.mix(w.ac, from, 2.6); return {dry, built: w.ac.sources.length - from}; };
{ const w = kit({seed: 7}), sr = w.ac.sampleRate, hit = render(w, k=> k.hitAt(8, true)).dry, hitEnd = K.audibleEnd(hit, sr), hitPk = K.peak(hit), hitRms = rms(hit, hitEnd, sr), feat = {};
  CUES.forEach(([skill, cue, fam])=>{ ok(typeof w.K[cue] === 'function', `1. ${skill}: SoundKit.${cue} exists`); if(typeof w.K[cue] !== 'function') return;
    const {dry, built} = render(w, k=> k[cue]()), pk = K.peak(dry), end = K.audibleEnd(dry, sr), out = K.dynamics(dry, sr, w.DYN), pOut = K.peak(out), r = rms(dry, end, sr);
    ok(built > 0 && pk > 0.005, `1. ${skill}: ${cue} is audible (peak ${pk.toFixed(3)})`);
    ok(end > 0 && end <= 0.4, `1. ${skill}: ${cue} ends by 400 ms (${end.toFixed(3)} s)`);
    ok(pk === pk && pOut === pOut && pOut <= 1, `1. ${skill}: no NaN, under full scale past the limiter (${pOut.toFixed(3)})`);
    ok(pk <= hitPk && r <= hitRms, `1. ${skill}: no louder than a heavy hit (peak ${pk.toFixed(3)} <= ${hitPk.toFixed(3)}, RMS ${r.toFixed(4)} <= ${hitRms.toFixed(4)})`);
    (feat[fam] || (feat[fam] = {}))[skill] = [end, zcr(dry, end, sr), pk]; });
  const diff = (a, b)=> a.some((v, i)=> Math.abs(v - b[i]) / Math.max(v, b[i]) > 0.15);
  Object.values(feat).forEach(f=>{ const L = Object.keys(f); L.forEach((a, i)=> L.slice(i + 1).forEach(b=> ok(diff(f[a], f[b]), `1. ${a} and ${b} (one family) sound different (${f[a].map(v=> v.toFixed(3))} vs ${f[b].map(v=> v.toFixed(3))})`))); });
}
// ---- 2. the gates
{ const each = (w, label)=> CUES.forEach(([s, cue])=>{ const t0 = w.ac.sources.length; w.tick(1000); w.K.skillCue(cue); w.tick(1000); w.K[cue](); ok(w.ac.sources.length === t0, `2. ${label}: ${cue} builds nothing`); });
  each(kit({store: {bw_masterVolume: '0'}}), 'Master 0');
  { const w = kit({}); w.K.setSfxVolume(0); each(w, 'Effects 0'); }
  { const w = kit({}), amb = w.K.dest('amb'), fx = w.K.dest('fx');
    const to = s=>{ let x = s; for(let g = 0; x && g < 8; g++){ if(x === amb) return 'amb'; if(x === fx) return 'fx'; x = x.outs && x.outs[0]; } return '?'; };
    CUES.forEach(([s, cue])=>{ w.tick(1000); const f = w.ac.sources.length; w.K[cue](); const r = [...new Set(w.ac.sources.slice(f).map(to))].join(','); ok(r === 'fx', `2. ${cue} rides the effects group (${r})`); });
    w.K.setReducedSound(true); CUES.forEach(([s, cue])=>{ w.tick(1000); const f = w.ac.sources.length; w.K[cue](); ok(w.ac.sources.length > f, `2. Reduced sound: ${cue} still plays`); }); }
  { const w = kit({}); CUES.forEach(([s, cue])=>{ w.tick(1000); w.K[cue](); w.tick(20); const f = w.ac.sources.length; w.K[cue](); ok(w.ac.sources.length === f, `2. ${cue} again inside 45 ms is dropped`); }); }
  { const w = kit({}); for(let r = 0; r < 2; r++) CUES.forEach(([, cue])=> w.K[cue]()); ok(w.K.stats().peakLive <= 14, `2. a burst of every new cue twice: at most 14 at once (peak ${w.K.stats().peakLive})`);
    const w2 = kit({}); w2.K.setReducedSound(true); CUES.forEach(([, cue])=> w2.K[cue]()); ok(w2.K.stats().peakLive <= 7, `2. Reduced sound: at most 7 at once (peak ${w2.K.stats().peakLive})`); }
  // the stand-aside: skillCue plays the cue; the shared cue right after builds nothing, once; the next plays; one 600 ms later plays (all but Snipe's 1.2 s window)
  { const w = kit({}); CUES.filter(c=> c[3] && c[3] !== 'trigger').forEach(([s, cue, fam, shared])=>{ const args = shared === 'gold' ? [] : [];
      w.tick(2000); let f = w.ac.sources.length; const r = w.K.skillCue(cue), own = w.ac.sources.length - f;
      w.tick(10); f = w.ac.sources.length; w.K[shared](...args); const after = w.ac.sources.length - f;
      w.tick(100); f = w.ac.sources.length; w.K[shared](...args); const next = w.ac.sources.length - f;
      ok(r === true && own > 0, `2. skillCue('${cue}') plays it (${own} sources)`);
      ok(after === 0 && next > 0, `2. ${s}: the shared ${shared} right after stands aside (${after}), once: the next plays (${next})`); });
    w.tick(2000); w.K.skillCue('dauntShiver'); w.tick(600); let f = w.ac.sources.length; w.K.curse(); ok(w.ac.sources.length > f, '2. a shared cue 600 ms after a skill cue plays');
    w.tick(2000); w.K.skillCue('snipeShot'); w.tick(500); f = w.ac.sources.length; w.K.bowDraw(false, 200); const bd = w.ac.sources.length - f; w.tick(400); f = w.ac.sources.length; w.K.arrowLoose(false); const al = w.ac.sources.length - f;
    w.tick(10); f = w.ac.sources.length; w.K.arrowThunk(false); ok(bd === 0 && al === 0 && w.ac.sources.length > f, `2. Snipe: the bow draw and loose of its shot stand aside (${bd}, ${al}); the arrow's impact plays`);
    w.tick(2000); w.K.regenPulse(); w.tick(10); f = w.ac.sources.length; const again = w.K.skillCue('regenPulse'); w.tick(5); w.K.healTone(); ok(again === false && w.ac.sources.length > f, '2. a skill cue the gate dropped (a repeat) arms nothing: the shared cue still plays');
    ok(w.K.skillCue('noSuchCue') === false, '2. skillCue of an unknown cue plays nothing');
    ok(w.K.stats().aside >= CUES.filter(c=> c[3] && c[3] !== 'trigger').length, `2. stats() counts the stand-asides (${w.K.stats().aside})`); }
  { const w = kit({}); let f = w.ac.sources.length; const r = w.K.hookFallback('onKill'), own = w.ac.sources.length - f; w.tick(20); f = w.ac.sources.length; w.K.trigger(); const after = w.ac.sources.length - f;
    w.tick(1000); f = w.ac.sources.length; w.K.hookFallback('onKillCreature'); const kc = w.ac.sources.length - f;
    ok(r === true && own > 0 && after === 0, `2. On Kill: hookFallback plays killSnap (${own} sources) and the generic chime right after stands aside (${after})`);
    ok(kc > 0, '2. On Kill (a creature) plays killSnap too'); }
}
// ---- 3. the wiring: bramblewood-fx-v.js in a vm, SoundKit a recorder
function fxvWorld(){
  const calls = [], timers = [], rm = {v: false};
  const node = ()=> ({isConnected: true, style: {}, classList: {add(){}, remove(){}, contains: ()=> false}, setAttribute(){}, getAttribute: ()=> null, appendChild: c=> c, querySelector: ()=> null, querySelectorAll: ()=> [],
    getBoundingClientRect: ()=> ({left: 0, top: 0, width: 100, height: 140}), remove(){}, animate: ()=> ({finished: Promise.resolve(), cancel(){}, finish(){}}), matches: ()=> false, closest: ()=> null});
  const document = {readyState: 'complete', head: node(), body: node(), getElementById: ()=> null, createElement: node, querySelector: ()=> null, querySelectorAll: ()=> [], addEventListener(){}, hidden: false};
  const S = {prim: {tone(){}, noise(){}, fnoise(){}, sweep(){}}, at(where, fn){ fn(); }, hookCue(nm){ calls.push(['hook', nm]); return true; }, skillCue(nm){ calls.push(['skill', nm]); return true; }};
  const sk = new Proxy(S, {set(t, k, v){ t[k] = typeof v === 'function' ? (...a)=>{ calls.push([k, ...a]); } : v; return true; }});
  CUES.forEach(([, cue])=> sk[cue] = ()=>{}); ['fieldWind', 'fieldWater', 'fieldHeat', 'fieldCold', 'fieldSpores', 'fieldStone', 'trigger'].forEach(k=> sk[k] = ()=>{}); // SoundKit's own
  const win = {matchMedia: ()=> ({matches: rm.v}), setTimeout: f=>{ timers.push(f); return timers.length; }, clearTimeout(){}, requestAnimationFrame: f=> timers.push(f), Math, console, document, SoundKit: sk, performance: {now: ()=> Date.now()}};
  win.window = win; vm.createContext(win); vm.runInContext(fxv, win);
  const FX = {regen: {regen: 2}, barbs: {poisonBarbs: 1}, thorny: {thorns: 1, poisonBarbs: 1}, deliv: {delivery: 1}, intim: {intimidate: 2}, plain: {}}, els = {}; let seen = new Set(), round = 1;
  const env = {el: u=> u == null ? null : (els[u] || (els[u] = Object.assign(node(), {id: 'u' + u}))), fxOf: id=> FX[id] || {}, once: k=>{ k = round + ':' + k; if(seen.has(k)) return false; seen.add(k); return true; },
    at: (ms, fn)=> fn(), hitAtMs: ()=> 0, fxAtLeast: ()=> true, level: 'high', match: {}, defs: {}};
  const flush = ()=>{ for(let g = 0; timers.length && g < 2000; g++) timers.shift()(); };
  flush();
  const play = (ev, useRm)=>{ calls.length = 0; rm.v = !!useRm; try{ useRm ? win.FX.V.rmEvent(ev, env) : win.FX.V.onEvent(ev, env); }catch(e){ calls.push(['THROW', e.message]); } flush(); rm.v = false; return calls.slice(); };
  return {play, nextRound(){ round++; }};
}
{ const X = fxvWorld(), skill = (cs, nm)=> cs.some(c=> c[0] === 'skill' && c[1] === nm), layered = (cs, nm)=> cs.some(c=> c[0] === nm), names = cs=> cs.map(c=> c[0] === 'skill' ? 'skill:' + c[1] : c[0]).join(',') || '-';
  const sf = (kind, o)=> Object.assign({type: 'statusFx', kind, side: 'A', attUid: 1, attDefId: 'plain', targetUid: 2, targetDefId: 'plain', amount: 1}, o);
  const CASES = [['Daunt', sf('daunt'), 'dauntShiver'], ['Cure', sf('cure', {targetUid: 3}), 'cureRinse'], ['Frostbite', sf('frostbite', {targetUid: 4}), 'frostNip'], ['Pack', sf('pack', {attUid: 5}), 'packYip'],
    ['Pounce', {type: 'pounce', side: 'A', uid: 6, defId: 'plain', amount: 2}, 'pounceLeap'], ['Snipe', {type: 'arrow', snipe: true, side: 'A', uid: 7, defId: 'plain', targetUid: 2}, 'snipeShot'],
    ['Electricity', {type: 'electricity', side: 'A', attUid: 8, attDefId: 'plain', targetUid: 2, arcUid: null}, 'arcZap'], ['Wave', {type: 'wave', side: 'A', attUid: 9, attDefId: 'plain', targetUid: 2}, 'waveSurge'],
    ['Nursing', {type: 'heal', side: 'A', attUid: 10, attDefId: 'plain', targetUid: 11, targetDefId: 'plain', amount: 2, cause: 'nursing'}, 'nurseMend'],
    ['Regenerate', {type: 'heal', side: 'A', attUid: 12, attDefId: 'regen', targetUid: 12, targetDefId: 'regen', amount: 2}, 'regenPulse'],
    ['Landslide', {type: 'earthquake', side: 'A', uid: 13, defId: 'plain', amount: 1, landslide: true}, 'landslideRumble'],
    ['Excavate', {type: 'spawn', side: 'A', defId: 'plain', kind: 'revive', fossil: true, uids: [14], cause: 'triggerSpawn'}, 'excavateDig'],
    ['Poison Barbs', {type: 'thorns', side: 'B', fromDefId: 'barbs', fromUid: 15, targetUid: 1, targetDefId: 'plain', dmg: 1}, 'barbsSting'],
    ['Delivery (Lumber)', {type: 'lumber', side: 'A', defId: 'deliv', uid: 16, amount: 1}, 'deliveryDrop'], ['Delivery (Gold)', {type: 'gold', side: 'A', defId: 'deliv', uid: 17, amount: 1, why: 'delivery'}, 'deliveryDrop']];
  CASES.forEach(([s, ev, cue])=>{ X.nextRound(); const a = X.play(ev); X.nextRound(); const r = X.play(Object.assign({}, ev), true);
    ok(skill(a, cue), `3. ${s}: plays ${cue} through skillCue (${names(a)})`); ok(skill(r, cue), `3. ${s}: under reduced motion too (${names(r)})`); });
  X.nextRound(); const d1 = X.play(sf('daunt', {targetUid: 30})), d2 = X.play(sf('daunt', {targetUid: 30})); ok(skill(d1, 'dauntShiver') && !skill(d2, 'dauntShiver'), '3. Daunt: once a round a unit');
  X.nextRound(); let c = X.play({type: 'electricity', side: 'A', attUid: 31, attDefId: 'plain', targetUid: 2, arcUid: 5}); ok(layered(c, 'arcZap') && !skill(c, 'arcZap'), `3. Electricity with an arc (no shock tone from the game): arcZap without a stand-aside (${names(c)})`);
  const hit = o=> Object.assign({type: 'hit', side: 'A', attUid: 40, attDefId: 'plain', targetUid: 41, targetDefId: 'plain', dmg: 2}, o);
  X.nextRound(); c = X.play(hit({guardianRedirect: true, ranged: true})); const g2 = X.play(hit({guardianRedirect: true, ranged: true})); ok(layered(c, 'guardianBlock') && !layered(g2, 'guardianBlock'), `3. Guardian: a redirected hit plays guardianBlock, once a round (${names(c)})`);
  X.nextRound(); c = X.play(hit({targetDefId: 'intim', targetUid: 42})); ok(layered(c, 'intimidateGlare'), `3. Intimidate: a swing into it plays intimidateGlare (${names(c)})`);
  // the negatives
  const none = [['the field\'s currents (awash)', {type: 'wave', awash: true, side: 'A', attUid: null, targetUid: 2}], ['a repair heal', {type: 'heal', side: 'A', attUid: 50, attDefId: 'regen', targetUid: 50, amount: 2, cause: 'repair'}],
    ['a heal from another unit (not its own Regeneration)', {type: 'heal', side: 'A', attUid: 51, attDefId: 'regen', targetUid: 52, amount: 2}], ['a heal from a unit with no Regeneration', {type: 'heal', side: 'A', attUid: 53, attDefId: 'plain', targetUid: 53, amount: 2}],
    ['an Earthquake (no landslide)', {type: 'earthquake', side: 'A', uid: 54, defId: 'plain', amount: 1}], ['a Revive (not a fossil)', {type: 'spawn', side: 'A', defId: 'plain', kind: 'revive', uids: [55]}],
    ['Thorns (a Thorns unit\'s own)', {type: 'thorns', side: 'B', fromDefId: 'thorny', fromUid: 56, targetUid: 1, dmg: 1}], ['a resource from a unit with no Delivery', {type: 'lumber', side: 'A', defId: 'plain', uid: 57, amount: 1}],
    ['a Forestry log from a Delivery unit', {type: 'lumber', side: 'A', defId: 'deliv', uid: 58, amount: 1, cause: 'forestry'}], ['a plain arrow (not a Snipe)', {type: 'arrow', side: 'A', uid: 59, defId: 'plain'}],
    ['a shot into an Intimidate unit (ranged)', hit({targetDefId: 'intim', targetUid: 60, ranged: true})], ['a plain hit', hit({targetUid: 61})], ['a status with no cue of its own here (stun)', sf('stun', {targetUid: 62})]];
  none.forEach(([s, ev])=>{ X.nextRound(); const r = X.play(ev); ok(!r.some(x=> x[0] === 'skill' || CUES.some(q=> q[1] === x[0])), `3. ${s}: no SFX4 cue (${names(r)})`); });
  X.nextRound(); c = X.play({type: 'triggerFired', hook: 'onKill', uid: 70, defId: 'plain', side: 'A'}, true); ok(!c.some(x=> x[0] === 'hook' || x[0] === 'skill'), '3. On Kill: FX.V adds no call (SoundKit.hookFallback plays killSnap at every level)');
}
// ---- 4. the built page
(async()=>{
  let M = null; try{ M = require('./lib/music2kit.js'); }catch(e){}
  if(!M || !M.playwright() || !M.chromium()){ console.log('  (browser part not run: no ' + (M && M.playwright() ? 'Chromium (set BW_CHROMIUM)' : 'playwright') + '; sections 1-3 and 5 ran)'); }
  else { const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml'};
    require('./lib/built-page.js');
    const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
      fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
    await new Promise(r=> srv.listen(0, r)); const port = srv.address().port, b = await M.playwright().chromium.launch({executablePath: M.chromium()}), errs = [];
    const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
      + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
    const OPEN = `(async()=>{ if(!deckTotal(myDeckCounts)) myDeckCounts = {'otter-centurion':3,'bee-knight':5,'bee-drone':3,'dolphin-knight':3,'caustic-scorpion':3,'ent':1,'yeti':1,'scraper-of-skies':1}; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id, n])=>{ for(let i = 0; i < n; i++) unlockCardForPlayer(id, 'test'); });
      saveEnergyState({current: 60, lastRegenAt: Date.now()}); try{ refreshEnergyHud(); }catch(e){} window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; adminModeEnabled = true; switchTab('play'); startConquestMatch('m6', '17-8');
      await new Promise(r=> setTimeout(r, 2600)); const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 500));
      const m = matchState, e = m.engine; m.resolving = true; const u = {}; [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; });
      [[1, 'alpine-salamander'], [2, 'cinder-hornet']].forEach(([pid, id])=>{ const c = e.makeBoardCard(id); c.wait = 0; c.hp = 4; c.maxHp = 9; c.slot = 0; m.players[pid].row.center.push(c); u[pid] = c.uid; });
      m.replayCards = null; renderMatchUI(); await new Promise(r=> setTimeout(r, 900)); window.__u = u; window.__snd = [];
      const NOT = new Set(['isMuted','setMuted','getSfxVolume','setSfxVolume','getVoiceVolume','setVoiceVolume','getMusicVolume','setMusicVolume','getMasterVolume','setMasterVolume','getReducedSound','setReducedSound','audioContext','dest','duck','stats','stopAll','at','prim','voiceTone','barkBabble','babble','hookCue','hookFallback','skillCue']);
      Object.keys(SoundKit).forEach(k=>{ const f = SoundKit[k]; if(typeof f !== 'function' || NOT.has(k)) return; Object.defineProperty(SoundKit, k, {value: (...a)=>{ const c0 = SoundKit.stats().cues, r = f(...a); if(SoundKit.stats().cues > c0) window.__snd.push(k); return r; }, writable: true, configurable: true, enumerable: true}); });
      return u; })()`;
    const fire = (pg, ev, ms, want)=> pg.evaluate(async([ev, ms, want])=>{ window.__snd = []; matchState.round = (matchState.round || 1) + 1;
      ev = Object.assign({side: 'A', uid: __u[1], defId: 'alpine-salamander', attUid: __u[1], attDefId: 'alpine-salamander', targetSide: 'A', targetUid: __u[1], targetDefId: 'alpine-salamander'}, ev);
      renderVfxForEvent(ev); const nap = t=> new Promise(r=> setTimeout(r, t)); await nap(ms || 900); for(let k = 0; want && k < 20 && !window.__snd.includes(want); k++) await nap(100); return window.__snd.slice(); }, [ev, ms, want || null]);
    const open = async(reduce, level)=>{ const pg = await b.newPage({viewport: {width: 1366, height: 900}, reducedMotion: reduce ? 'reduce' : 'no-preference'}); pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript(SKIP.replace("'high'", `'${level || 'high'}'`)); await pg.goto(`http://127.0.0.1:${port}/`);
      await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && window.FX && FX.V && typeof SoundKit.skillCue === 'function', null, {timeout: 120000}); await pg.evaluate(OPEN); return pg; };
    const daunt = {type: 'statusFx', kind: 'daunt', side: 'B', attUid: null, attDefId: 'cinder-hornet', amount: 1}, regen = {type: 'heal', amount: 2};
    try{
      const pg = await open(false, 'high');
      let s = await fire(pg, regen, 900, 'regenPulse'); ok(s.includes('regenPulse') && !s.includes('healTone'), `4. High: Regenerate plays regenPulse, not the shared heal chord: ${s.join(',')}`);
      s = await fire(pg, Object.assign({}, daunt, {attUid: (await pg.evaluate(()=> __u[2]))}), 900, 'dauntShiver'); ok(s.includes('dauntShiver') && !s.includes('curse'), `4. High: Daunt plays dauntShiver, not curse: ${s.join(',')}`);
      s = await fire(pg, {type: 'pounce', amount: 2}, 900, 'pounceLeap'); ok(s.includes('pounceLeap'), `4. High: Pounce plays pounceLeap: ${s.join(',')}`);
      s = await fire(pg, {type: 'triggerFired', hook: 'onKill', action: 'gain'}, 900, 'killSnap'); ok(s.includes('killSnap') && !s.includes('trigger'), `4. High: an On Kill trigger plays killSnap, not the generic chime: ${s.join(',')}`);
      await pg.close();
      const rmp = await open(true, 'high');
      s = await fire(rmp, regen, 900, 'regenPulse'); ok(s.includes('regenPulse') && !s.includes('healTone'), `4. reduced motion: Regenerate plays regenPulse: ${s.join(',')}`);
      s = await fire(rmp, daunt, 900, 'dauntShiver'); ok(s.includes('dauntShiver') && !s.includes('curse'), `4. reduced motion: Daunt plays dauntShiver: ${s.join(',')}`);
      await rmp.close();
      const none = await open(false, 'none');
      s = await fire(none, daunt, 900, 'curse'); ok(s.includes('curse') && !s.includes('dauntShiver'), `4. Effects None (FX.V does not run): Daunt keeps the game's own cue: ${s.join(',')}`);
      s = await fire(none, {type: 'triggerFired', hook: 'onKill', action: 'gain'}, 900, 'killSnap'); ok(s.includes('killSnap') && !s.includes('trigger'), `4. Effects None: On Kill plays killSnap (SoundKit's HOOK_CUE): ${s.join(',')}`);
      await none.close();
      ok(!errs.length, '4. no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    }catch(e){ ok(false, '4. the browser part ran: ' + e.message); }
    await b.close(); srv.close(); }
  // ---- 5. files
  const ra = rd('tests/run-all.sh'), cl = rd('docs/CHANGELOG.md'), cat = rd('docs/effects-catalogue.md'), smp = rd('tools/audio/sfx_sampler.js');
  ok(/run node tests\/sfx4-2026-12-08\.js/.test(ra), '5. run-all.sh runs this test');
  ok(/^## 2026-12-08 Package SFX4 /m.test(cl), '5. a CHANGELOG entry (## 2026-12-08 Package SFX4), found by its heading');
  ok(/^## 2026-12-08 \(package SFX4\)/m.test(cat), '5. a section in the effects catalogue (## 2026-12-08 (package SFX4)), found by its heading');
  const seq4 = smp.slice(smp.indexOf('const SEQ4'), smp.indexOf('];', smp.indexOf('const SEQ4')));
  CUES.forEach(([, cue])=> ok(seq4.includes('k.' + cue + '('), `5. the sampler's SFX4 set plays ${cue}`)); ok(/--sfx4/.test(smp), '5. the sampler takes --sfx4');
  { const p = path.join(ROOT, 'docs/audio/sfx4-sampler.opus'), st = fs.existsSync(p) && fs.statSync(p); ok(st && st.size > 20000 && fs.readFileSync(p).slice(0, 4).toString() === 'OggS', '5. docs/audio/sfx4-sampler.opus is rendered') /* 2026-12-16 (SHRINK2): the tracked sampler is Opus (48 kbit/s); the tool still renders a WAV */; }
  { const doc = fs.existsSync(path.join(ROOT, 'docs/design/sfx4-2026-12-08.md')) ? rd('docs/design/sfx4-2026-12-08.md') : ''; ok(doc.length > 1500, '5. the audit doc');
    CUES.forEach(([s, cue])=> ok(doc.includes('`' + cue + '`'), `5. the audit doc names ${cue}`)); }
  const sec = fxv.slice(fxv.indexOf('// 15. SFX4'), fxv.indexOf('// fxBatchVfx\'s reduced-motion pass')), mine = app.split('\n').filter(l=> /package SFX4\)/.test(l)).join('\n');
  ok(sec.length > 1500 && !/TX\(|floatText|\.animate\(|createElement|classList/.test(sec), '5. FX.V section 15 is sound only (no text, no look)');
  const kb = app.slice(app.indexOf('// 2026-12-08 (package SFX4, owner 12-07 08:26'), app.indexOf('  };', app.indexOf('// 2026-12-08 (package SFX4, owner 12-07 08:26')));
  ok(kb.length > 2000 && !/TX\(|floatText/.test(kb + mine), '5. no player text in SoundKit\'s SFX4 lines');
  console.log(fail ? `sfx4: ${n - fail}/${n} passed, ${fail} failed` : `sfx4: all ${n} checks passed`);
  process.exit(fail ? 1 : 0);
})();
