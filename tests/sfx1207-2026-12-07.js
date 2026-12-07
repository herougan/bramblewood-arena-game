#!/usr/bin/env node
// 2026-12-07 (package SFX1207, owner 08:26: "beefup the sfx"): the master bus, the mixer, the richer cues, the field ambience beds and the busy-moment
// limits, on a recording Web Audio stand-in whose mixer plays the cues' baked samples (tests/lib/sfxkit.js).
//   1. every cue in the list renders non-silent audio, ends under its length, no NaN, and stays under full scale past the bus's limiter
//   2. the bus: fx / music / amb -> master -> compressor -> limiter -> speakers; music and ambience connect to it; repeats vary in pitch
//   3. the mixer: Master and Reduced sound save, load and apply (Master 0 builds nothing); both settings panels carry them; device setting keys
//   4. ambience: field beds start and stop with the fight's field; nothing at Reduced sound or Master 0; the noise loop has no seam
//   5. busy moments: the cue cap holds (and steals the oldest), repeats are dropped, big moments duck the ambience; time per cue
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const K = require('./lib/sfxkit.js');
const ROOT = K.ROOT, rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const app = rd('arena_app.js'), tpl = rd('arena_template.html'), fxh = rd('bramblewood-fx-h.js');

// ---- 1. the cue list: [label, call, max length s] (lengths from docs/sfx-cue-sheet.md, the long ones with their own tails)
const CUES = [
  ['UI click', k=> k.uiClick(), 0.08], ['UI hover', k=> k.uiHover(), 0.06], ['UI back', k=> k.uiBack(), 0.15],
  ['Card draw', k=> k.draw(), 0.2], ['Card play', k=> k.play(), 0.2], ['Card flip', k=> k.cardFlip(), 0.2], ['Coin', k=> k.gold(), 0.35],
  ['Hit (light)', k=> k.hitAt(2, false), 0.15], ['Hit (heavy)', k=> k.hitAt(6, true), 0.35], ['Castle hit', k=> k.at({closest: ()=> ({}), getBoundingClientRect: ()=> ({left: 0, width: 10})}, ()=> k.hitAt(5, true)), 0.6],
  ['Castle destroyed', k=> k.castleCollapse(), 1.5], ['Victory', k=> k.victory(), 2.0], ['Defeat', k=> k.defeat(), 2.2],
  ['Poison lands', k=> k.poisonApply(), 0.35], ['Poison tick', k=> k.bubble(), 0.3], ['Bleed lands', k=> k.bleedApply(), 0.3], ['Bleed tick', k=> k.bleedTick(), 0.45],
  ['Armor clank', k=> k.clang(), 0.35], ['Armor ting', k=> k.markArmor(), 0.45], ['Shield', k=> k.shield(), 0.4], ['Shield gained', k=> k.shieldTone(), 0.35],
  ['Thorns', k=> k.thornsTone(), 0.2], ['Flying dodge', k=> k.dodge(), 0.35], ['Arrow twang', k=> k.arrowLoose(false), 0.3], ['Arrow lands', k=> k.arrowThunk(false), 0.2],
  ['Fire Bolt', k=> k.boltFire(), 0.25], ['Ice Bolt', k=> k.boltIce(), 0.25], ['Fire', k=> k.fireIgnite(), 0.8], ['Water / Tide splash', k=> k.splash(), 0.45],
  ['Electric zap', k=> k.shockTone(), 0.2], ['Heal', k=> k.healTone(), 1.0], ['Emerge / swarm buzz', k=> k.buzz(), 0.3], ['Stampede', k=> k.overwhelmTone(), 0.5],
  ['Earth rumble', k=> k.earthquakeTone(), 1.0], ['On Perish', k=> k.death(), 0.6], ['Trigger', k=> k.trigger(), 0.35],
];
const fxhCues = fxh.slice(fxh.indexOf('const CUES = {'), fxh.indexOf('\n};', fxh.indexOf('const CUES = {')) + 3);
// the first cue builds the bus; its timer builds the reverb; then the FX.H cues are installed the way bramblewood-fx-h.js does
function kit(o){ const w = K.loadSoundKit(o); w.K.uiClick(); w.runTimers(); w.tick(1000); vm.runInNewContext(fxhCues + '\n;Object.keys(CUES).forEach(k=>{ S[k] = (...a)=> CUES[k](S.prim, ...a); });', {S: w.K, Math}); return w; }
ok(fxhCues.length > 500, '1. the FX.H cue table was cut out');
{ const w = kit({seed: 3}), sr = w.ac.sampleRate; let worst = 0;
  CUES.forEach(([label, call, len], i)=>{ w.tick(1000); w.ac.currentTime = 0; const from = w.ac.sources.length; call(w.K);
    const {dry, wet} = K.mix(w.ac, from, len + 1.5), out = K.dynamics(dry.map((v, j)=> v + wet[j] * 0), sr, w.DYN), pk = K.peak(dry), pOut = K.peak(out), end = K.audibleEnd(dry, sr);
    ok(w.ac.sources.length > from && pk > 0.005, `1. ${label}: audible (peak ${pk.toFixed(3)})`);
    ok(end > 0 && end <= len, `1. ${label}: ends by ${len} s (${end.toFixed(3)} s)`);
    ok(pk === pk && pOut === pOut && pOut <= 1, `1. ${label}: no NaN, under full scale past the limiter (${pk.toFixed(3)} -> ${pOut.toFixed(3)})`);
    worst = Math.max(worst, pk); });
  ok(worst < 1, `1. no cue clips before the limiter either (loudest ${worst.toFixed(3)})`);
  // the same cue twice: a different pitch (repeats never identical)
  w.tick(1000); const a0 = w.ac.sources.length; w.K.draw(); const r1 = w.ac.sources[a0].playbackRate.value; w.tick(1000); const a1 = w.ac.sources.length; w.K.draw(); const r2 = w.ac.sources[a1].playbackRate.value;
  ok(r1 !== r2 && Math.abs(r1 - 1) <= 0.025 && Math.abs(r2 - 1) <= 0.025, `2. a repeat plays at another pitch, within ±2.5% (${r1.toFixed(4)}, ${r2.toFixed(4)})`);
  const s0 = w.ac.sources.length; w.K.healTone(); const sends = w.ac.sources.slice(s0).filter(s=> s.outs[0].outs.some(d=> d.kind === 'gain' && d.outs.some(x=> x.kind === 'verb')));
  ok(sends.length > 0, '2. the heal sends to the reverb');
  const s1 = w.ac.sources.length; w.tick(1000); w.K.uiClick(); ok(w.ac.sources.slice(s1).every(s=> !s.outs[0].outs.some(d=> d.outs && d.outs.some(x=> x.kind === 'verb'))), '2. a UI click stays dry');
}
// ---- 2. the bus
{ const w = kit({}), ac = w.ac, master = ac.nodes.find(x=> x.kind === 'gain' && x.outs[0] && x.outs[0].kind === 'comp');
  const comp = master && master.outs[0], trim = comp && comp.outs[0], lim = trim && trim.outs[0], trim2 = lim && lim.outs[0];
  ok(master && comp && lim && lim.kind === 'comp' && trim2 && trim2.outs[0] === ac.destination, '2. master -> compressor -> trim -> limiter -> trim -> speakers');
  ok(lim && lim.threshold.value <= -1 && lim.ratio.value >= 12 && lim.attack.value <= 0.003, '2. the limiter: threshold <= -1 dB, ratio >= 12, attack <= 3 ms');
  ok(comp && comp.ratio.value <= 4 && comp.threshold.value <= -10, '2. the compressor is gentle glue (ratio <= 4)');
  ok(trim && trim.gain.value > 0.3 && trim.gain.value < 1 && trim2.gain.value > 0.6 && trim2.gain.value < 1, '2. trims take back the browsers\' makeup gain');
  ['fx', 'music', 'amb'].forEach(g=> ok(w.K.dest(g) && w.K.dest(g).outs[0] === master, `2. the ${g} group feeds the master`));
  ok(w.K.dest('music', {}) === null, '2. another context (an offline render) gets no bus');
  ok(ac.nodes.some(x=> x.kind === 'verb' && x.buffer && x.buffer.length === Math.floor(ac.sampleRate * 1.2)), '2. a 1.2 s generated reverb');
  ok(/SoundKit\.dest\('amb', c\)\) \|\| c\.destination/.test(app) && (app.match(/SoundKit\.dest\('music', c\)\) \|\| c\.destination/g) || []).length === 1, '2. the ambience and the music player connect to the bus (one player since MUSIC2)');
  ok(!/\.connect\(c\.destination\)/.test(app.slice(app.indexOf('const Ambience = (()=>{'), app.indexOf('const MATCH_AMBIENCE_FLAVOR'))), '2. nothing in the ambience or music connects straight to the speakers');
  ok(/g\.connect\(a\.out\)/.test(rd('bramblewood-cinematic.js')) && !/\.connect\(a?\.?c\.destination\)/.test(rd('bramblewood-cinematic.js')), '2. the cinematic cues go through the bus');
}
// ---- 3. the mixer
{ const w = kit({}); w.K.setMasterVolume(0.5); ok(w.store.bw_masterVolume === '0.5', '3. Master saves');
  ok(w.ac.nodes.some(x=> x.kind === 'gain' && x.gain.calls.some(c=> c[0] === 'setTargetAtTime' && c[1] === 0.5)), '3. Master applies to the bus');
  w.K.setReducedSound(true); ok(w.store.bw_soundReduced === '1' && w.K.stats().cap === 7, '3. Reduced sound saves and lowers the cue cap to 7');
  const s0 = w.ac.sources.length; w.tick(1000); w.K.healTone(); ok(!w.ac.sources.slice(s0).some(s=> s.outs[0].outs.some(d=> d.kind === 'gain' && d.outs.some(x=> x.kind === 'verb'))), '3. no reverb at Reduced sound');
  const w2 = kit({store: {bw_masterVolume: '0.25', bw_soundReduced: '1'}}); ok(w2.K.getMasterVolume() === 0.25 && w2.K.getReducedSound() === true, '3. both load on start');
  const w3 = kit({store: {bw_masterVolume: '0'}}), t0 = w3.ac.sources.length; w3.K.hitAt(5, true); w3.K.victory(); ok(w3.ac.sources.length === t0, '3. Master 0 builds nothing');
  const w4 = kit({}); w4.K.setSfxVolume(0); const t4 = w4.ac.sources.length; w4.K.draw(); ok(w4.ac.sources.length === t4, '3. Effects 0 builds nothing');
  ['', 'Hud'].forEach(sfx=>{ const src = sfx ? app : tpl; ok(src.includes(`id="masterVolumeSlider${sfx}"`) && src.includes(`id="soundReducedSelect${sfx}"`), `3. the ${sfx || 'top'} settings panel has Master and Reduced sound`); });
  ok(/master: \{el: document\.getElementById\('masterVolumeSlider'\+idSuffix\)[^\n]*setMasterVolume/.test(app) && /soundReducedSelect'\+idSuffix[\s\S]{0,300}setReducedSound/.test(app), '3. wireSettingsButton wires both');
  const dk = new RegExp((app.match(/const DEVICE_SETTING_KEYS = \/(.*)\/;/) || [])[1] || '^$');
  ok(dk.test('bw_masterVolume') && dk.test('bw_soundReduced') && dk.test('bw_sfxVolume'), '3. they are device settings (kept on sign-out like the other levels)');
  const tx = rd('bramblewood-texts.js'); ok(/"ui\.sfx1207-master": "Master"/.test(tx) && /"ui\.sfx1207-reduced": "Reduced sound"/.test(tx), '3. TX keys');
  ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].forEach(c=>{ const p = JSON.parse(rd(`lang/${c}.json`));
    ok(p['Master'] && p['Reduced sound'] && p['No ambience or echo, fewer sounds at once.'], `3. ${c}: the mixer texts`); });
}
// ---- 4. ambience
{ const ambSrc = app.slice(app.indexOf('\nconst Ambience = (()=>{'), app.indexOf('\n})();', app.indexOf('\nconst Ambience = (()=>{')) + 6);
  const fnSrc = name=>{ const i = app.indexOf(`\nfunction ${name}(`); let d = 0, j = app.indexOf('{', i); for(let k = j; k < app.length; k++){ if(app[k] === '{') d++; else if(app[k] === '}' && !--d) return app.slice(i, k + 1); } return ''; };
  const constSrc = name=> (app.match(new RegExp(`\\nconst ${name} = [^\\n]*`)) || [''])[0];
  const code = [constSrc('SAND_GUST'), constSrc('SAND_STORM'), fnSrc('sandGustPlan'), fnSrc('sandGustLoop'), ambSrc, constSrc('MAP_BIOME_OF'), constSrc('MISTY_MAPS'), constSrc('AMB_SAND_BIOMES'),
    fnSrc('ambienceFx'), fnSrc('ambienceFxForMatch'), ';this.X = {Ambience, ambienceFxForMatch, ambienceFx};'].join('\n');
  const world = (mix = {master: 1, reduced: false})=>{ let now = 0, id = 0; const q = new Map(), handlers = {}, all = [];
    const param = v=>{ const p = {value: v, calls: []}; ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime', 'cancelScheduledValues'].forEach(k=>{ p[k] = (...a)=>{ p.calls.push([k, ...a]); return p; }; }); return p; };
    const node = kind=>{ const o = {kind, type: '', frequency: param(0), gain: param(1), Q: param(1), playbackRate: param(1), connect(d){ o.to = d; return d; }, disconnect(){}, start(){}, stop(){}}; all.push(o); return o; };
    const len = 3000, bufs = [];
    const ac = {get currentTime(){ return now / 1000; }, sampleRate: 1000, destination: {}, state: 'running', resume(){},
      createBuffer: (ch, l)=>{ const d = new Float32Array(l); bufs.push(d); return {getChannelData: ()=> d}; }, createGain: ()=> node('gain'), createBiquadFilter: ()=> node('biquad'), createOscillator: ()=> node('osc'), createBufferSource: ()=> node('src'), createStereoPanner: ()=> node('pan')};
    const ctx = {Math, setTimeout: (f, ms)=>{ const k = ++id; q.set(k, {at: now + ms, f}); return k; }, clearTimeout: k=> q.delete(k), document: {hidden: false, addEventListener(){}}, window: {addEventListener: (e, f)=>{ handlers[e] = f; }},
      SoundKit: {audioContext: ()=> ac, getSfxVolume: ()=> 1, getMasterVolume: ()=> mix.master, getReducedSound: ()=> mix.reduced, dest: g=> g === 'amb' ? 'AMB_BUS' : null},
      BramblewoodShaders: {MAP_KIND: {m6: 5}}, localStorage: {getItem: ()=> null}, matchFieldRules: m=> m._fr || null, fieldEffectOf: m=> m._fe || null, loadAtmosphere: ()=> 'clear', matchIsRainy: ()=> false, console, MISTY_MAPS: new Set()};
    vm.createContext(ctx); vm.runInContext(code, ctx); handlers.pointerdown();
    return {X: ctx.X, A: ctx.X.Ambience, all, bufs, mix, run(ms){ const until = now + ms; for(;;){ let best = null; for(const [k, v] of q) if(v.at <= until && (!best || v.at < best[1].at)) best = [k, v]; if(!best) break; q.delete(best[0]); now = best[1].at; best[1].f(); } now = until; }};
  };
  const play = (w, m)=> w.A.play(5, null, w.X.ambienceFxForMatch(m)), L = w=> ((w.A.info() || {}).layers || []).slice().sort().join(',');
  const w = world(), m = {conquestNode: {mapId: 'm6'}, round: 1, _fe: 'frozen'};
  play(w, m); ok(L(w) === 'wind', `4. Frozen Ground: the icy wind bed (${L(w)})`);
  ok(w.all.some(o=> o.kind === 'gain' && o.to === 'AMB_BUS'), '4. the ambience connects to the bus\'s ambience group');
  m._fe = 'heatwave'; play(w, m); ok(L(w) === 'embers', `4. Heatwave: embers replace the wind (${L(w)})`);
  m._fe = 'swampFever'; play(w, m); ok(L(w) === 'insects', `4. Swamp Fever: insects and frogs (${L(w)})`);
  m._fe = null; m._fr = {highTide: true}; play(w, m); ok(L(w) === 'surf', `4. a high tide: surf (${L(w)})`);
  m._fr = null; play(w, m); ok(L(w) === '' && w.A.current() === 5, '4. no field: the beds fade, the scene stays');
  const killed = w.all.filter(o=> o.kind === 'gain' && o.gain.calls.some(c=> c[0] === 'linearRampToValueAtTime' && c[1] === 0.0001)).length; ok(killed >= 4, `4. each bed fades out over 2 s (${killed})`);
  w.mix.reduced = true; w.A.refresh(); ok(w.A.info() === null, '4. Reduced sound: no ambience');
  w.mix.reduced = false; w.A.refresh(); ok(w.A.current() === 5, '4. and back when it is off');
  w.mix.master = 0; w.A.refresh(); ok(w.A.info() === null, '4. Master 0: no ambience'); w.mix.master = 1; w.A.refresh();
  const w2 = world({master: 1, reduced: true}); play(w2, {conquestNode: {mapId: 'm6'}, _fe: 'frozen'}); ok(w2.A.info() === null, '4. a scene asked for at Reduced sound is never built');
  // the looped noise: its end runs into its start without a step (smoothed over 16 samples, the seam is no bigger than the steps inside)
  const nb = w.bufs.find(d=> d.length === 3000); ok(!!nb, '4. the 3 s noise loop exists');
  if(nb){ const sm = i=>{ let s = 0; for(let k = 0; k < 16; k++) s += nb[(i + k + nb.length) % nb.length]; return s / 16; };
    const steps = []; for(let i = 100; i < nb.length - 100; i += 7) steps.push(Math.abs(sm(i + 16) - sm(i))); steps.sort((a, b)=> a - b);
    const seam = Math.abs(sm(0) - sm(-16)), p99 = steps[Math.floor(steps.length * 0.99)]; ok(seam <= p99, `4. the loop seam (${seam.toFixed(3)}) is within the loop's own steps (99th pct ${p99.toFixed(3)})`); }
}
// ---- 5. busy moments
{ const w = kit({}), names = CUES.map(c=> c[1]); let t0 = process.hrtime.bigint();
  for(let i = 0; i < 40; i++) names[i % names.length](w.K); // one burst: 40 cues in the same instant (currentTime does not move)
  const st = w.K.stats(); ok(st.live <= 14 && st.peakLive <= 14, `5. at most 14 cues ring at once (live ${st.live}, peak ${st.peakLive})`);
  ok(st.stolen >= 20, `5. the oldest is cut for the newest (${st.stolen} stolen)`);
  const stolenStopped = w.ac.sources.filter(s=> s.stopAt != null).length; ok(stolenStopped > 0, `5. a stolen cue's nodes are stopped (${stolenStopped})`);
  const d0 = w.K.stats().dropped; w.tick(1000); for(let i = 0; i < 10; i++) w.K.hitAt(3, false); ok(w.K.stats().dropped - d0 === 9, '5. ten identical hits in one instant play once');
  w.tick(1000); const at = []; for(let i = 0; i < 12; i++){ const s = w.ac.sources.length; w.K.uiClick(); if(w.ac.sources.length > s) at.push(i * 50); w.tick(50); }
  ok(at.length < 12 && at.every(t=> at.filter(u=> u <= t && u > t - 300).length <= 4), `5. a cue repeated every 50 ms plays at most 4 times in any 300 ms (${at.length} of 12: ${at.join(', ')} ms)`);
  const amb = w.K.dest('amb'); w.tick(1000); w.K.castleCollapse(); ok(amb.gain.calls.some(c=> c[0] === 'setTargetAtTime' && c[1] === 0.35), '5. the castle falling ducks the ambience');
  w.tick(1000); w.K.at({closest: ()=> ({}), getBoundingClientRect: ()=> ({left: 0, width: 10})}, ()=> w.K.hitAt(4, true)); ok(amb.gain.calls.some(c=> c[0] === 'setTargetAtTime' && c[1] === 0.5), '5. a castle hit ducks it too');
  const wr = kit({store: {bw_soundReduced: '1'}}); for(let i = 0; i < 20; i++) names[i](wr.K); ok(wr.K.stats().peakLive <= 7, `5. Reduced sound: at most 7 at once (${wr.K.stats().peakLive})`);
  // time per cue in a fight's mix of events (its baked buffers reused after their first play, as in a long fight)
  const hq = {closest: ()=> ({}), getBoundingClientRect: ()=> ({left: 0, width: 10})}, FIGHT = [k=> k.hitAt(2, false), k=> k.hitAt(5, false), k=> k.hitAt(9, true), k=> k.at(hq, ()=> k.hitAt(4, true)),
    k=> k.death(), k=> k.play(), k=> k.draw(), k=> k.bubble(), k=> k.poisonApply(), k=> k.bleedTick(), k=> k.clang(), k=> k.markArmor(), k=> k.dodge(), k=> k.splash(), k=> k.healTone(),
    k=> k.buzz(), k=> k.thornsTone(), k=> k.shockTone(), k=> k.arrowLoose(false), k=> k.arrowThunk(false)];
  const wt = kit({}); for(let r = 0; r < 12; r++) FIGHT.forEach(f=>{ wt.tick(60); f(wt.K); }); t0 = process.hrtime.bigint(); let calls = 0;
  const each = [];
  for(let r = 0; r < 20; r++){ FIGHT.forEach(f=>{ wt.tick(60); wt.ac.nodes.length = 0; wt.ac.sources.length = 0; const t = process.hrtime.bigint(); f(wt.K); each.push(Number(process.hrtime.bigint() - t) / 1000); calls++; }); }
  const us = Number(process.hrtime.bigint() - t0) / 1000 / calls, med = each.slice().sort((a, b)=> a - b)[each.length >> 1];
  ok(med < 100 && us < 400, `5. a cue costs ${med.toFixed(0)} µs of script (median; mean ${us.toFixed(0)}) after its first play (under 100 / 400)`);
  console.log(`  (cue cost: median ${med.toFixed(0)} µs, mean ${us.toFixed(0)} µs over ${calls} calls of a fight's mix; burst of 40: ${st.stolen} stolen, ${st.dropped} dropped)`);
  ok(/document\.addEventListener\('click', e=>\{ const b = e\.target && e\.target\.closest && e\.target\.closest\('button, \.btn, \[role="button"\]'\)/.test(app) && /pointerType !== 'mouse'/.test(app), '5. UI clicks and mouse-only hovers are wired once, on the document');
  ok(/if\(ev\.type==='thorns'\)\{\n    SoundKit\.thornsTone\(\);/.test(app), '5. Thorns plays its own cue');
  ok(/if\(key === 'victory' \|\| key === 'defeat'\) SoundKit\[key\]\(\);/.test(app), '5. the stings bring the victory / defeat cues');
}
console.log(fail ? `sfx1207: ${n - fail}/${n} passed, ${fail} failed` : `sfx1207: all ${n} checks passed`);
process.exit(fail ? 1 : 0);
