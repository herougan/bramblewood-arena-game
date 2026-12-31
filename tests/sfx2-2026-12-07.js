#!/usr/bin/env node
// 2026-12-07 (package SFX2, owner 08:26: "beefup the sfx"): the sound gaps SFX1207 left (docs/design/sfx2-2026-12-07.md): trigger cues, the silent statuses,
// Swarm, the keyword cues and the field one-shots.
//   1. every new cue renders audible, ends under its length (triggers 250 ms, statuses / keywords 400 ms, field one-shots 1.2 s), no NaN, under full scale
//      past the limiter; triggers, statuses and keywords no louder than a light hit (peak and RMS); the four TRIG2 trigger cues differ from each other
//   2. the gates: Master 0 and Effects 0 build nothing; the field one-shots ride the ambience group and Reduced sound drops them; Swarm at most once in
//      260 ms; hookCue makes the generic trigger chime that follows stand aside; the cue cap holds in a burst of new cues
//   3. the wiring (bramblewood-fx-v.js run in a vm with a recording SoundKit): each event plays its cue once (a round, a swing, a fight); the negatives
//   4. the built page (headless Chromium; "browser part not run" without playwright or Chromium): through renderVfxForEvent at Effects High, under
//      reduced motion and at None
//   5. files: run-all.sh, CHANGELOG, catalogue, the sampler (its list and the WAV), the audit doc, no player text
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), http = require('http');
const K = require('./lib/sfxkit.js');
const ROOT = K.ROOT, rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } else if(process.env.SFX_VERBOSE) console.log('  ok', m); };
const app = rd('arena_app.js'), fxv = rd('bramblewood-fx-v.js');
// FX.V's cue tables (the first object and each later Object.assign), installed as the game does: a name SoundKit has keeps its own
function fxvCues(){ const a = fxv.indexOf('const CUES = {'); let s = fxv.slice(a, fxv.indexOf('\n};', a) + 3);
  for(let i = fxv.indexOf('Object.assign(CUES, {', a); i > 0; i = fxv.indexOf('Object.assign(CUES, {', i + 1)) s += '\n' + fxv.slice(i, fxv.indexOf('\n});', i) + 4); return s; }
function kit(o){ const w = K.loadSoundKit(o || {}); w.K.uiClick(); w.runTimers(); w.tick(1000);
  vm.runInNewContext(fxvCues() + '\n;Object.keys(CUES).forEach(k=>{ if(typeof S[k] !== "function") S[k] = (...a)=> CUES[k](S.prim, ...a); });', {S: w.K, Math}); return w; }

// ---- 1. the cues: [label, call, max length s, kind]
const TRIG = [['On Emerge', k=> k.trigRise()], ['On Perish', k=> k.trigWisp()], ['On Strike', k=> k.trigClash()], ['On Struck', k=> k.trigStruck()]];
const CUES = TRIG.map(([l, c])=> [l, c, 0.25, 'trig']).concat([
  ['Wither lands', k=> k.witherTone(), 0.4, 'status'], ['Wither tick', k=> k.witherTickTone(), 0.4, 'status'], ['Frightened', k=> k.frightTone(), 0.4, 'status'],
  ['Choking', k=> k.chokeTone(), 0.4, 'status'], ['Wakeful', k=> k.wakeTone(), 0.4, 'status'], ['Burn doused', k=> k.douseTone(), 0.4, 'status'],
  ['Burn rolled off', k=> k.rollTone(), 0.4, 'status'], ['Status resisted', k=> k.resistTone(), 0.4, 'status'], ['Swarm', k=> k.swarmBuzz(), 0.4, 'status'],
  ['Flying swoop', k=> k.flySwoop(), 0.4, 'key'], ['Tailwind gust', k=> k.windGust('tail'), 0.4, 'key'], ['Headwind gust', k=> k.windGust('head'), 0.4, 'key'],
  ['Crosswind gust', k=> k.windGust('cross'), 0.4, 'key'], ['Bulldoze rumble', k=> k.bulldozeRumble(), 0.4, 'key'], ['Barrage volley', k=> k.volley(), 0.4, 'key'],
  ['Field: wind', k=> k.fieldWind(), 1.2, 'field'], ['Field: water', k=> k.fieldWater(), 1.2, 'field'], ['Field: heat', k=> k.fieldHeat(), 1.2, 'field'],
  ['Field: cold', k=> k.fieldCold(), 1.2, 'field'], ['Field: spores', k=> k.fieldSpores(), 1.2, 'field'], ['Field: stone', k=> k.fieldStone(), 1.2, 'field']]);
const rms = (x, end, sr)=>{ let s = 0; const N = Math.max(1, Math.ceil(end * sr)); for(let i = 0; i < N; i++) s += x[i] * x[i]; return Math.sqrt(s / N); };
const zcr = (x, end, sr)=>{ let z = 0; const N = Math.ceil(end * sr); for(let i = 1; i < N; i++) if((x[i - 1] < 0) !== (x[i] < 0)) z++; return z / Math.max(1e-3, end); };
const render = (w, call)=>{ w.tick(1000); w.ac.currentTime = 0; const from = w.ac.sources.length; call(w.K); const {dry} = K.mix(w.ac, from, 2.6); return {dry, built: w.ac.sources.length - from}; };
{ const w = kit({seed: 5}), sr = w.ac.sampleRate, hit = render(w, k=> k.hitAt(2, false)).dry, hitEnd = K.audibleEnd(hit, sr), hitPk = K.peak(hit), hitRms = rms(hit, hitEnd, sr);
  const feat = {};
  CUES.forEach(([label, call, len, kind])=>{ const {dry, built} = render(w, call), pk = K.peak(dry), end = K.audibleEnd(dry, sr), out = K.dynamics(dry, sr, w.DYN), pOut = K.peak(out), r = rms(dry, end, sr);
    ok(built > 0 && pk > 0.005, `1. ${label}: audible (peak ${pk.toFixed(3)})`);
    ok(end > 0 && end <= len, `1. ${label}: ends by ${len} s (${end.toFixed(3)} s)`);
    ok(pk === pk && pOut === pOut && pOut <= 1, `1. ${label}: no NaN, under full scale past the limiter (${pOut.toFixed(3)})`);
    if(kind !== 'field') ok(pk <= hitPk && r <= hitRms, `1. ${label}: no louder than a light hit (peak ${pk.toFixed(3)} <= ${hitPk.toFixed(3)}, RMS ${r.toFixed(4)} <= ${hitRms.toFixed(4)})`);
    else ok(pk <= hitPk * 0.6, `1. ${label}: soft (peak ${pk.toFixed(3)} <= 60% of a light hit's)`);
    if(kind === 'trig'){ const half = Math.floor(end * sr / 2), up = zcr(dry.slice(half), end / 2, sr) / Math.max(1, zcr(dry, end / 2, sr)); feat[label] = [end, zcr(dry, end, sr), pk, up]; } });
  // distinct: each pair of trigger cues differs by more than 15% in length, brightness (zero crossings a second), peak or
  // 2026-12-31 (TESTDEBT11) the way the pitch goes (second half against first): On Perish sinks, On Struck climbs, which length and brightness alone put 14.7% apart
  const L = Object.keys(feat), diff = (a, b)=> a.some((v, i)=> Math.abs(v - b[i]) / Math.max(v, b[i]) > 0.15);
  L.forEach((a, i)=> L.slice(i + 1).forEach(b=> ok(diff(feat[a], feat[b]), `1. ${a} and ${b} sound different (${feat[a].map(v=> v.toFixed(3))} vs ${feat[b].map(v=> v.toFixed(3))})`)));
}
// ---- 2. the gates
{ const each = (w, label)=> CUES.forEach(([l, call])=>{ const t0 = w.ac.sources.length; w.tick(1000); call(w.K); ok(w.ac.sources.length === t0, `2. ${label}: ${l} builds nothing`); });
  each(kit({store: {bw_masterVolume: '0'}}), 'Master 0');
  { const w = kit({}); w.K.setSfxVolume(0); each(w, 'Effects 0'); }
  { const w = kit({}), amb = w.K.dest('amb'), fx = w.K.dest('fx');
    const to = s=>{ let x = s; for(let g = 0; x && g < 8; g++){ if(x === amb) return 'amb'; if(x === fx) return 'fx'; x = x.outs && x.outs[0]; } return '?'; };
    CUES.forEach(([l, call, len, kind])=>{ w.tick(1000); const f = w.ac.sources.length; call(w.K); const r = [...new Set(w.ac.sources.slice(f).map(to))].join(',');
      ok(r === (kind === 'field' ? 'amb' : 'fx'), `2. ${l}: rides the ${kind === 'field' ? 'ambience' : 'effects'} group (${r})`); });
    w.K.setReducedSound(true);
    CUES.forEach(([l, call, len, kind])=>{ w.tick(1000); const f = w.ac.sources.length; call(w.K); const b = w.ac.sources.length - f;
      ok(kind === 'field' ? b === 0 : b > 0, `2. Reduced sound: ${l} ${kind === 'field' ? 'is dropped (no ambience)' : 'still plays'} (${b} sources)`); }); }
  { const w = kit({}), at = []; for(let i = 0; i < 24; i++){ const s = w.ac.sources.length; w.K.swarmBuzz(); if(w.ac.sources.length > s) at.push(i * 50); w.tick(50); }
    ok(at.length >= 3 && at.every((t, i)=> !i || t - at[i - 1] >= 260), `2. Swarm buzzes at most once in 260 ms (a call every 50 ms played at ${at.join(', ')} ms)`); }
  { const w = kit({}); let s = w.ac.sources.length; w.K.trigger(); const plain = w.ac.sources.length - s; w.tick(1000);
    s = w.ac.sources.length; const r = w.K.hookCue('trigStruck'), own = w.ac.sources.length - s; w.tick(20);
    s = w.ac.sources.length; w.K.trigger(); const after = w.ac.sources.length - s; w.tick(100); s = w.ac.sources.length; w.K.trigger(); const later = w.ac.sources.length - s;
    w.tick(1000); w.K.hookCue('trigWisp'); w.tick(300); s = w.ac.sources.length; w.K.trigger(); const stale = w.ac.sources.length - s;
    ok(plain > 0 && r === true && own > 0, `2. hookCue plays the trigger's own cue (${own} sources; the generic chime alone ${plain})`);
    ok(after === 0 && later > 0, `2. the generic chime right after it stands aside (${after}), once: the next one plays (${later})`);
    ok(stale > 0, `2. a generic chime 300 ms after a hook cue plays (${stale})`);
    ok(w.K.hookCue('noSuchCue') === false, '2. hookCue of an unknown cue plays nothing'); }
  { const w = kit({}); let s = w.ac.sources.length; w.K.hookFallback('onDeath'); const own = w.ac.sources.length - s; w.tick(20); s = w.ac.sources.length; w.K.hookFallback('onDeath'); const twice = w.ac.sources.length - s; w.tick(1000);
    s = w.ac.sources.length; w.K.hookFallback('onReady') || w.K.trigger(); const none = w.ac.sources.length - s; w.tick(1000); s = w.ac.sources.length; w.K.trigger(); const plain = w.ac.sources.length - s;
    ok(own > 0 && twice === 0, `2. UXE: hookFallback('onDeath') plays its own cue (${own} sources) and the generic chime right after stands aside (${twice})`);
    ok(none > 0 && plain > 0, `2. UXE: a hook with no cue of its own (${none}) and trigger() alone (${plain}) play the generic chime`); }
  { const w = kit({}); for(let r = 0; r < 2; r++) CUES.forEach(([, call])=> call(w.K)); const st = w.K.stats(); ok(st.peakLive <= 14, `2. a burst of every new cue twice: at most 14 at once (peak ${st.peakLive})`); }
}
// ---- 3. the wiring: bramblewood-fx-v.js in a vm, SoundKit a recorder (cue names; at() keeps the element)
function fxvWorld(){
  const calls = [], timers = [], rm = {v: false};
  const node = ()=> ({isConnected: true, style: {}, classList: {add(){}, remove(){}, contains: ()=> false}, setAttribute(){}, getAttribute: ()=> null, appendChild: c=> c, querySelector: ()=> null, querySelectorAll: ()=> [],
    getBoundingClientRect: ()=> ({left: 0, top: 0, width: 100, height: 140}), remove(){}, animate: ()=> ({finished: Promise.resolve(), cancel(){}, finish(){}}), matches: ()=> false, closest: ()=> null});
  let bf = null; const document = {readyState: 'complete', head: node(), body: node(), getElementById: id=> id === 'battlefieldEl' ? bf : null, createElement: node, querySelector: ()=> null, querySelectorAll: ()=> [], addEventListener(){}, hidden: false};
  const S = {prim: {tone(){}, noise(){}, fnoise(){}, sweep(){}}, at(where, fn){ calls.push(['@', where && where.id]); fn(); }, hookCue(nm){ calls.push(['hook', nm]); return true; }};
  const sk = new Proxy(S, {set(t, k, v){ t[k] = typeof v === 'function' ? (...a)=>{ calls.push([k, ...a]); } : v; return true; }});
  ['fieldWind', 'fieldWater', 'fieldHeat', 'fieldCold', 'fieldSpores', 'fieldStone', 'trigger'].forEach(k=> sk[k] = ()=>{}); // SoundKit's own
  const win = {matchMedia: ()=> ({matches: rm.v}), setTimeout: f=>{ timers.push(f); return timers.length; }, clearTimeout(){}, requestAnimationFrame: f=> timers.push(f), Math, console, document, SoundKit: sk, performance: {now: ()=> Date.now()}};
  win.window = win; vm.createContext(win); vm.runInContext(fxv, win);
  const FX = {fly: {flying: true}, sw: {swarm: true}, imm: {immunity: true}, plain: {}}, els = {}; let seen = new Set(), round = 1;
  const env = {el: u=> u == null ? null : (els[u] || (els[u] = Object.assign(node(), {id: 'u' + u}))), fxOf: id=> FX[id] || {}, once: k=>{ k = round + ':' + k; if(seen.has(k)) return false; seen.add(k); return true; },
    at: (ms, fn)=> fn(), hitAtMs: ()=> 0, fxAtLeast: ()=> true, level: 'high', match: {}, defs: {}};
  const flush = ()=>{ for(let g = 0; timers.length && g < 2000; g++) timers.shift()(); };
  flush(); // FX.V installs its cues into SoundKit
  const play = (ev, useRm)=>{ calls.length = 0; rm.v = !!useRm; try{ useRm ? win.FX.V.rmEvent(ev, env) : win.FX.V.onEvent(ev, env); }catch(e){ calls.push(['THROW', e.message]); } flush(); rm.v = false;
    return calls.filter(c=> c[0] !== '@'); };
  return {win, env, play, calls, flush, nextRound(){ round++; }, newFight(){ env.match = {}; }, setBoard(cards){ bf = Object.assign(node(), {querySelectorAll: ()=> cards}); }};
}
{ const X = fxvWorld(), names = cs=> cs.map(c=> c[0] === 'hook' ? 'hook:' + c[1] : c[0]).join(','), has = (cs, nm)=> cs.some(c=> c[0] === nm || (c[0] === 'hook' && c[1] === nm));
  const tf = (hook, extra)=> Object.assign({type: 'triggerFired', hook, uid: 1, defId: 'plain', side: 'A'}, extra);
  // triggers
  let c = X.play(tf('onAttacked')); ok(names(c) === 'hook:trigStruck', `3. On Struck (Effects Low+): its own cue through hookCue (${names(c)})`);
  [['onSpawn', 'trigRise'], ['onDeath', 'trigWisp'], ['onAttack', 'trigClash'], ['onAttacked', 'trigStruck'], ['onReady', 'trigCheck']].forEach(([h, cue])=>{ X.nextRound();
    const r = X.play(tf(h, {uid: 7}), true); ok(r.some(x=> x[0] === 'hook' && x[1] === cue), `3. reduced motion: ${h} plays ${cue} through hookCue (${names(r)})`); });
  X.nextRound(); c = X.play(tf('onSpawn', {uid: 8})); ok(has(c, 'trigRise') && !c.some(x=> x[0] === 'hook'), `3. On Emerge at Effects Low+ keeps VFX2's path (the look owns it, no generic chime): ${names(c)}`);
  X.nextRound(); c = X.play(tf('onKill', {uid: 8}), true); ok(!c.some(x=> x[0] === 'hook'), '3. a trigger with no cue of its own (onKill) keeps the generic chime');
  // statuses
  [['wither', 'witherTone'], ['frightened', 'frightTone'], ['choking', 'chokeTone'], ['wakeful', 'wakeTone'], ['en20Douse', 'douseTone'], ['en20Roll', 'rollTone'], ['eng36Resist', 'resistTone']].forEach(([k, cue])=>{
    X.nextRound(); const ev = {type: 'statusFx', kind: k, side: 'A', attUid: 1, attDefId: 'plain', targetUid: 2, targetDefId: 'plain'};
    const a = X.play(ev), b = X.play(Object.assign({}, ev)); X.nextRound(); const r = X.play(Object.assign({}, ev), true);
    ok(has(a, cue) && !has(b, cue) && has(r, cue), `3. statusFx ${k}: ${cue} once a round a unit, under reduced motion too (${names(a)} | ${names(b)} | ${names(r)})`); });
  X.nextRound(); c = X.play({type: 'statusFx', kind: 'eng36Resist', side: 'A', targetUid: 3, targetDefId: 'imm', immune: true});
  ok(!has(c, 'resistTone') && has(c, 'shimmerBounce'), `3. an Immunity unit's held-off status keeps VFX6's shimmer cue, not resistTone (${names(c)})`);
  X.nextRound(); c = X.play({type: 'statusFx', kind: 'barrage', side: 'A', attUid: 4, attDefId: 'plain'}); ok(names(c) === 'volley', `3. Barrage: the volley (${names(c)})`);
  X.nextRound(); const t1 = X.play({type: 'witherTick', uid: 2, defId: 'plain', side: 'A'}), t2 = X.play({type: 'witherTick', uid: 3, defId: 'plain', side: 'A'});
  ok(has(t1, 'witherTickTone') && !has(t2, 'witherTickTone'), '3. Wither ticks: one cue a round, however many units wither');
  // keywords
  X.nextRound(); const hit = (o)=> Object.assign({type: 'hit', side: 'A', attUid: 10, attDefId: 'plain', targetUid: 11, targetDefId: 'plain', dmg: 2}, o);
  c = X.play(hit({attDefId: 'fly'})); const c2 = X.play(hit({attDefId: 'fly'})); ok(has(c, 'flySwoop') && !has(c2, 'flySwoop'), `3. a Flyer's swing swoops once a round (${names(c)} | ${names(c2)})`);
  X.nextRound(); c = X.play(hit({attDefId: 'fly', ranged: true})); ok(!has(c, 'flySwoop'), '3. a Flyer shooting (ranged) does not swoop');
  X.nextRound(); c = X.play(Object.assign(hit({attDefId: 'fly'}), {type: 'evaded'})); ok(has(c, 'flySwoop'), '3. a Flyer\'s dodged swing still swoops');
  X.nextRound(); c = X.play(hit({prong: 'bulldoze', fork: true, targetUid: 12})); const b2 = X.play(hit({prong: 'bulldoze', fork: true, targetUid: 13}));
  ok(has(c, 'bulldozeRumble') && !has(b2, 'bulldozeRumble'), '3. Bulldoze: one rumble a swing however many it ploughs');
  ok(!has(X.play(hit({targetUid: 14})), 'bulldozeRumble'), '3. a plain hit does not rumble');
  X.win.liveSwarmBonus = ()=> 0; X.nextRound(); ok(!has(X.play(hit({attDefId: 'sw', attUid: 20})), 'swarmBuzz'), '3. a Swarm hit with no bonus does not buzz');
  X.win.liveSwarmBonus = ()=> 2; X.nextRound(); c = X.play(hit({attDefId: 'sw', attUid: 20})); ok(has(c, 'swarmBuzz') && !has(X.play(hit({attDefId: 'sw', attUid: 20})), 'swarmBuzz'), '3. a Swarm hit with its bonus up buzzes, once a round');
  const wind = o=> X.play(Object.assign({type: 'wind', windy: true, from: 'A'}, o)), gust = cs=> (cs.find(x=> x[0] === 'windGust') || [])[1] || '-';
  const seq = [wind(), wind(), wind({from: 'B'}), wind({kind: 'cross'}), wind({windy: false}), wind({kind: 'heavyCross'})].map(gust).join(' ');
  ok(seq === 'tail - head cross - cross', `3. the wind: a gust as it starts or turns (tail, same: none, head, cross, calm: none, cross): ${seq}`);
  // the field one-shots
  X.win.vfx7LooksFor = ()=> ['map24', 'stillWater', 'thinIce', 'caveIn']; X.newFight(); c = X.play({type: 'roundStart', round: 1});
  ok(names(c) === 'fieldCold,fieldWater', `3. a fight's first round: its field families, the map's first, two at most, no repeat (${names(c)})`);
  ok(X.play({type: 'roundStart', round: 2}).length === 0, '3. once a fight');
  X.newFight(); ok(X.play({type: 'roundStart', round: 1}, true).length === 2, '3. under reduced motion too');
  X.win.vfx7LooksFor = ()=> []; X.newFight(); ok(X.play({type: 'roundStart', round: 1}).length === 0, '3. a fight with no field look: none');
  X.win.vfx7LooksFor = ()=> ['geyser']; X.newFight(); X.env.match.over = true; ok(X.play({type: 'roundStart', round: 1}).length === 0, '3. a fight that is over: none');
  // Swarm grows (the board hooks)
  X.newFight(); let bonus = 1; X.win.liveSwarmBonus = ()=> bonus; const card = Object.assign({}, X.env.el(30), {matches: ()=> true, getAttribute: a=> a === 'data-uid' ? '30' : a === 'data-defid' ? 'sw' : null});
  const other = Object.assign({}, X.env.el(31), {getAttribute: a=> a === 'data-uid' ? '31' : a === 'data-defid' ? 'plain' : null}); X.setBoard([card, other]);
  const hook = ()=>{ X.calls.length = 0; X.win.FX.V.hooks.boardRendered(X.env.match, X.env); X.flush(); return X.calls.filter(x=> x[0] === 'swarmBuzz').length; };
  const g0 = hook(); bonus = 2; const g1 = hook(), g2 = hook(); bonus = 1; const g3 = hook(); bonus = 3; const g4 = hook();
  ok(g0 === 0 && g1 === 1 && g2 === 0 && g3 === 0 && g4 === 1, `3. Swarm grows: a buzz when the bonus rises, not on first sight, a repeat or a drop (${[g0, g1, g2, g3, g4]})`);
  X.calls.length = 0; X.win.FX.V.hooks.cardStatusShown(card, null, X.env); X.flush(); ok(!X.calls.some(x=> x[0] === 'swarmBuzz'), '3. the card hook reads the same memory (no second buzz)');
  ok(!X.calls.some(x=> x[0] === 'THROW'), '3. no handler threw');
  // every VFX1207 look has a family, every family a SoundKit cue
  const a = app.indexOf('const VFX7_LOOKS = {'), looks = [...app.slice(a, app.indexOf('\n};', a)).matchAll(/^\s+([a-zA-Z0-9]+):\s*\[/mg)].map(m=> m[1]).filter(i=> !['win', 'lose', 'castleDust'].includes(i));
  const fam = X.win.FX.V.SFX2_FAM, miss = looks.filter(i=> !fam[i]);
  ok(looks.length >= 45 && !miss.length, `3. every VFX1207 field / map look has a family (${looks.length}; missing ${miss.join(', ') || 'none'})`);
  ok([...new Set(Object.values(fam))].every(f=> new RegExp('\\n\\s+field' + f + '\\(\\)\\{').test(app)), '3. every family has its SoundKit field cue');
}
// ---- 4. the built page
(async()=>{
  let M = null; try{ M = require('./lib/music2kit.js'); }catch(e){}
  if(!M || !M.playwright() || !M.chromium()){ console.log('  (browser part not run: no ' + (M && M.playwright() ? 'Chromium (set BW_CHROMIUM)' : 'playwright') + '; sections 1-3 and 5 ran)'); }
  else { const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml'};
    require('./lib/built-page.js');
    const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
      if(p === '/index.html'){ r.writeHead(200, {'content-type': 'text/html'}); r.end(fs.readFileSync(f, 'utf8')); return; }
      fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
    await new Promise(r=> srv.listen(0, r)); const port = srv.address().port, b = await M.playwright().chromium.launch({executablePath: M.chromium()}), errs = [];
    const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');"
      + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
    const OPEN = `(async()=>{ if(!deckTotal(myDeckCounts)) myDeckCounts = {'otter-centurion':3,'bee-knight':5,'bee-drone':3,'dolphin-knight':3,'caustic-scorpion':3,'ent':1,'yeti':1,'scraper-of-skies':1}; /* UXE: a fresh profile's deck is empty now */ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id, n])=>{ for(let i = 0; i < n; i++) unlockCardForPlayer(id, 'test'); });
      saveEnergyState({current: 60, lastRegenAt: Date.now()}); try{ refreshEnergyHud(); }catch(e){} window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; adminModeEnabled = true; switchTab('play'); startConquestMatch('m6', '17-8');
      await new Promise(r=> setTimeout(r, 2600)); const vs = document.querySelector('.vs-screen'); if(vs) vs.click(); await new Promise(r=> setTimeout(r, 500));
      const m = matchState, e = m.engine; m.resolving = true; const u = {}; [1, 2].forEach(pid=>{ const pl = m.players[pid]; pl.row.left = []; pl.row.center = []; pl.row.right = []; });
      [[1, 'wolf-pack-runner'], [2, 'echo-matriarch']].forEach(([pid, id])=>{ const c = e.makeBoardCard(id); c.wait = 0; c.hp = c.maxHp = 9; c.slot = 0; m.players[pid].row.center.push(c); u[pid] = c.uid; });
      m.replayCards = null; renderMatchUI(); await new Promise(r=> setTimeout(r, 900)); window.__u = u; window.__snd = [];
      const NOT = new Set(['isMuted','setMuted','getSfxVolume','setSfxVolume','getVoiceVolume','setVoiceVolume','getMusicVolume','setMusicVolume','getMasterVolume','setMasterVolume','getReducedSound','setReducedSound','audioContext','dest','duck','stats','stopAll','at','prim','voiceTone','barkBabble','babble','hookCue']);
      Object.keys(SoundKit).forEach(k=>{ const f = SoundKit[k]; if(typeof f !== 'function' || NOT.has(k)) return; Object.defineProperty(SoundKit, k, {value: (...a)=>{ const c0 = SoundKit.stats().cues, r = f(...a); if(SoundKit.stats().cues > c0) window.__snd.push(k); return r; }, writable: true, configurable: true, enumerable: true}); }); // a cue that started sound
      return u; })()`;
    // one event through the game's gate; the cues that started sound in `ms` (and, when `want` is named, up to 2 s more for it: a loaded box runs the deferred cues late)
    const fire = (pg, ev, ms, want)=> pg.evaluate(async([ev, ms, want])=>{ window.__snd = []; matchState.round = (matchState.round || 1) + 1; ev = Object.assign({side: 'B', uid: __u[2], defId: 'echo-matriarch', attUid: __u[2], attDefId: 'echo-matriarch', targetSide: 'A', targetUid: __u[1], targetDefId: 'wolf-pack-runner'}, ev);
      renderVfxForEvent(ev); const nap = t=> new Promise(r=> setTimeout(r, t)); await nap(ms || 900); for(let k = 0; want && k < 20 && !window.__snd.includes(want); k++) await nap(100); return window.__snd.slice(); }, [ev, ms, want || null]);
    const open = async(reduce, level)=>{ const pg = await b.newPage({viewport: {width: 1366, height: 900}, reducedMotion: reduce ? 'reduce' : 'no-preference'}); pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript(SKIP.replace("'high'", `'${level || 'high'}'`)); await pg.goto(`http://127.0.0.1:${port}/`);
      await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && window.FX && FX.V && FX.V.SFX2_FAM, null, {timeout: 120000}); await pg.evaluate(OPEN); return pg; };
    try{
      const pg = await open(false, 'high');
      const looks = await pg.evaluate(()=>{ const id = CONQUEST_MAPS.find(x=> mapNumberOf(x.id) === 17 && !x.sub).id; matchState.conquestNode = Object.assign({}, matchState.conquestNode, {mapId: id}); return vfx7LooksFor(matchState); });
      let s = await fire(pg, {type: 'roundStart', round: 1}, 1700, 'fieldWind'); ok(looks[0] === 'map17' && s.includes('fieldWind'), `4. High: a Map 17 fight's first round plays its field family (Savanna Reaches: wind; looks ${looks}): ${s.join(',')}`);
      s = await fire(pg, {type: 'roundStart', round: 2}, 1200); ok(!s.some(x=> /^field/.test(x)), `4. High: and not on its next round: ${s.join(',')}`);
      s = await fire(pg, {type: 'triggerFired', hook: 'onAttacked', action: 'buff'}, 900, 'trigStruck'); ok(s.includes('trigStruck') && !s.includes('trigger'), `4. High: On Struck plays trigStruck, not the generic chime: ${s.join(',')}`);
      s = await fire(pg, {type: 'triggerFired', hook: 'onDeath', action: 'buff'}, 900, 'trigWisp'); ok(s.includes('trigWisp') && !s.includes('trigger'), `4. High: On Perish plays trigWisp: ${s.join(',')}`);
      s = await fire(pg, {type: 'statusFx', kind: 'wither', amount: 1}, 900, 'witherTone'); ok(s.includes('witherTone'), `4. High: Wither lands: ${s.join(',')}`);
      s = await fire(pg, {type: 'wind', windy: true, from: 'A', round: 3}, 900, 'windGust'); ok(s.includes('windGust'), `4. High: the wind starts: ${s.join(',')}`);
      await pg.close();
      const rmp = await open(true, 'high');
      s = await fire(rmp, {type: 'triggerFired', hook: 'onDeath', action: 'buff'}, 900, 'trigWisp'); ok(s.includes('trigWisp') && !s.includes('trigger'), `4. reduced motion: On Perish plays trigWisp, not the generic chime: ${s.join(',')}`);
      s = await fire(rmp, {type: 'statusFx', kind: 'frightened'}, 900, 'frightTone'); ok(s.includes('frightTone'), `4. reduced motion: Frightened: ${s.join(',')}`);
      await rmp.close();
      const none = await open(false, 'none');
      s = await fire(none, {type: 'triggerFired', hook: 'onAttacked', action: 'buff'}, 900, 'trigStruck'); ok(s.includes('trigStruck') && !s.includes('trigger'), `4. Effects None (FX.V does not run): On Struck plays its own cue, not the generic chime (UXE): ${s.join(',')}`);
      s = await fire(none, {type: 'triggerFired', hook: 'onDeath', action: 'buff'}, 900, 'trigWisp'); ok(s.includes('trigWisp') && !s.includes('trigger'), `4. Effects None: On Perish plays trigWisp (UXE): ${s.join(',')}`);
      s = await fire(none, {type: 'triggerFired', hook: 'onReady', action: 'buff'}, 900, 'trigger'); ok(s.includes('trigger'), `4. Effects None: a trigger with no cue of its own keeps the generic chime (UXE): ${s.join(',')}`);
      await none.close();
      ok(!errs.length, '4. no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    }catch(e){ ok(false, '4. the browser part ran: ' + e.message); }
    await b.close(); srv.close(); }
  // ---- 5. files
  const ra = rd('tests/run-all.sh'), cl = rd('docs/CHANGELOG.md'), cat = rd('docs/effects-catalogue.md'), smp = rd('tools/audio/sfx_sampler.js');
  ok(/run node tests\/sfx2-2026-12-07\.js/.test(ra), '5. run-all.sh runs this test');
  // 2026-12-07 (coordinator): later packages of the same day go above it, so look for its own heading rather than the first 3000 characters
  ok(/^## 2026-12-07 Package SFX2 /m.test(cl), '5. a CHANGELOG entry (## 2026-12-07 Package SFX2)');
  // 2026-12-08 (coordinator): later packages append below it, so look for its own heading, not the last 12000 characters
  ok(/^## 2026-12-07 \(package SFX2\)/m.test(cat), '5. a section in the effects catalogue (## 2026-12-07 (package SFX2))');
  const seq2 = smp.slice(smp.indexOf('const SEQ2'), smp.indexOf('];', smp.indexOf('const SEQ2')));
  ['trigRise', 'trigWisp', 'trigClash', 'trigStruck', 'witherTone', 'witherTickTone', 'frightTone', 'chokeTone', 'wakeTone', 'douseTone', 'rollTone', 'resistTone', 'swarmBuzz', 'flySwoop', 'windGust', 'bulldozeRumble', 'volley',
    'fieldWind', 'fieldWater', 'fieldHeat', 'fieldCold', 'fieldSpores', 'fieldStone'].forEach(k=> ok(seq2.includes('k.' + k + '('), `5. the sampler's SFX2 set plays ${k}`));
  { const p = path.join(ROOT, 'docs/audio/sfx2-sampler.opus'), st = fs.existsSync(p) && fs.statSync(p); ok(st && st.size > 20000 && fs.readFileSync(p).slice(0, 4).toString() === 'OggS', '5. docs/audio/sfx2-sampler.opus is rendered') /* 2026-12-16 (SHRINK2): the tracked sampler is Opus (48 kbit/s); the tool still renders a WAV */; }
  ok(fs.existsSync(path.join(ROOT, 'docs/design/sfx2-2026-12-07.md')), '5. the audit doc');
  const sec = fxv.slice(fxv.indexOf('// 14. SFX2'), fxv.indexOf('// fxBatchVfx\'s reduced-motion pass')), mine = app.split('\n').filter(l=> /package SFX2\)/.test(l)).join('\n');
  ok(sec.length > 2000 && !/TX\(|floatText|\.animate\(|createElement|classList/.test(sec), '5. FX.V section 14 is sound only (no text, no look)');
  ok(!/TX\(|floatText/.test(mine), '5. no player text in SoundKit\'s SFX2 lines');
  console.log(fail ? `sfx2: ${n - fail}/${n} passed, ${fail} failed` : `sfx2: all ${n} checks passed`);
  process.exit(fail ? 1 : 0);
})();
