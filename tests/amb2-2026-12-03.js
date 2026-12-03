#!/usr/bin/env node
// 2026-12-03 (package AMB2, owner 08:13: "sandblowing, earth rumbling, rain, fog sounds"): Ambience layers on a stubbed AudioContext.
//   1. which layers start: md, mpd, volcano maps (kinds 2, 8, 10, m22), a misty map, a fog-field fight, a Sandstorm fight, a rainy fight
//   2. rain keeps the map scene (kind, flavour) and adds the rain beds, the map's beds go down 40%; sand stops in rain, rumble and fog stay
//   3. fog: the scene's lowpass eases to 1.2 kHz and back; a fight's round start rumbles on rounds 1, 4, 7 only
//   4. timers die with the scene and with a layer; a muted level builds nothing
//   5. the wiring: map view and fights pass fx, rain is no longer kind 11
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), shaders = fs.readFileSync(path.join(ROOT, 'bramblewood-shaders.js'), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const fnSrc = name=>{ const i = src.indexOf(`\nfunction ${name}(`); if(i < 0) return ''; let d = 0, j = src.indexOf('{', i); for(let k = j; k < src.length; k++){ const ch = src[k]; if(ch === '{') d++; else if(ch === '}'){ d--; if(!d) return src.slice(i, k + 1); } } return ''; };
const constSrc = (name, from = src)=> (from.match(new RegExp(`\\nconst ${name} = [^\\n]*`)) || [''])[0];
const ambSrc = src.slice(src.indexOf('\nconst Ambience = (()=>{'), src.indexOf('\n})();', src.indexOf('\nconst Ambience = (()=>{')) + 6);
const MAP_KIND = vm.runInNewContext('(()=>{' + constSrc('MAP_KIND', shaders) + '\n; return MAP_KIND; })()');
const code = [constSrc('SAND_GUST'), constSrc('SAND_STORM'), fnSrc('sandGustPlan'), fnSrc('sandGustLoop'), ambSrc, constSrc('MAP_BIOME_OF'), constSrc('MISTY_MAPS'),
  constSrc('MATCH_AMBIENCE_FLAVOR'), constSrc('AMB_SAND_BIOMES'), fnSrc('ambienceFlavorForMatch'), fnSrc('ambienceKindForMatch'), fnSrc('ambienceFx'), fnSrc('ambienceFxForMatch'), fnSrc('syncMatchAmbience'),
  ';this.X = {Ambience, ambienceFx, syncMatchAmbience, ambienceKindForMatch, MAP_BIOME_OF, SAND_GUST, SAND_STORM};'].join('\n');
ok(ambSrc.length > 5000 && /AMB_RUMBLE_KINDS/.test(code), 'the code under test was cut out');

// a stubbed world: seeded random, a fake clock, a recording AudioContext
function world(opts = {}){
  let seed = opts.seed || 11; const rand = ()=>{ seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  let now = 0, id = 0; const q = new Map();
  const clock = {setTimeout:(f, ms)=>{ const k = ++id; q.set(k, {at: now + ms, f}); return k; }, clearTimeout: k=> q.delete(k), pending: ()=> q.size,
    run(ms){ const until = now + ms; for(;;){ let best = null; for(const [k, v] of q) if(v.at <= until && (!best || v.at < best[1].at)) best = [k, v]; if(!best) break; q.delete(best[0]); now = best[1].at; best[1].f(); } now = until; }};
  const all = [];
  const param = v=>{ const p = {value: v, calls: []}; ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime', 'cancelScheduledValues'].forEach(k=>{ p[k] = (...a)=>{ p.calls.push([k, ...a]); if(k === 'setValueAtTime') p.value = a[0]; return p; }; }); return p; };
  const node = kind=>{ const o = {kind, type: '', frequency: param(0), gain: param(1), Q: param(1), playbackRate: param(1), connect(d){ o.to = d; return d; }, disconnect(){}, start(){}, stop(){}}; all.push(o); return o; };
  const ac = {get currentTime(){ return now / 1000; }, sampleRate: 1000, destination: {}, state: 'running', resume(){},
    createBuffer: (ch, len)=> ({getChannelData: ()=> new Float32Array(len)}), createGain: ()=> node('gain'), createBiquadFilter: ()=> node('biquad'), createOscillator: ()=> node('osc'), createBufferSource: ()=> node('src')};
  const handlers = {};
  const m = Object.assign(Object.create(Math), {random: rand});
  const ctx = {Math: m, setTimeout: clock.setTimeout, clearTimeout: clock.clearTimeout, document: {hidden: false, addEventListener(){}}, window: {addEventListener: (e, f)=>{ handlers[e] = f; }},
    SoundKit: {audioContext: ()=> ac, getSfxVolume: ()=> 1}, BramblewoodShaders: {MAP_KIND}, localStorage: {getItem: ()=> opts.vol == null ? null : String(opts.vol)},
    matchFieldRules: m=> m._fr || null, fieldEffectOf: m=> m._fe || null, loadAtmosphere: ()=> 'clear', matchIsRainy: m=> !!m._rain, console};
  vm.createContext(ctx); vm.runInContext(code, ctx); handlers.pointerdown();
  const X = ctx.X, sum = f=> all.filter(f).length;
  return {X, ctx, clock, all, A: X.Ambience, gusts: ()=> sum(o=> o.kind === 'biquad' && o.frequency.calls.some(c=> c[0] === 'linearRampToValueAtTime')) / 2,
    rumbles: ()=> sum(o=> o.kind === 'osc' && o.frequency.calls.some(c=> c[0] === 'linearRampToValueAtTime') && o.frequency.calls[0][1] >= 40 && o.frequency.calls[0][1] <= 90), nodes: ()=> all.length,
    lp: ()=> all.find(o=> o.kind === 'biquad' && o.type === 'lowpass' && o.frequency.value === 18000)};
}
const fight = (mapId, extra)=> Object.assign({conquestNode: {mapId}, round: 1}, extra);
const L = w=> (w.A.info() || {}).layers;
const eq = (a, b)=> JSON.stringify((a || []).slice().sort()) === JSON.stringify(b.slice().sort());

// ---- 1. which layers where
{ const X = world().X;
  const desert = Object.keys(X.MAP_BIOME_OF).filter(k=> /^(desert|paledesert)$/.test(X.MAP_BIOME_OF[k]));
  ok(desert.includes('md') && desert.includes('mpd') && desert.every(k=> X.ambienceFx(k).sand), `1. every desert-biome map (${desert.join(', ')}) has sand`);
  ok(!X.ambienceFx('m1').sand && !X.ambienceFx('m3').sand, '1. other maps do not');
  ['m3', 'm9', 'me', 'm11', 'm14', 'm22'].forEach(k=> ok(X.ambienceFx(k).rumble, `1. ${k} (kind ${MAP_KIND[k]}) rumbles`));
  ok(!X.ambienceFx('md').rumble && !X.ambienceFx('m1').rumble && !X.ambienceFx('m6').rumble, '1. md, m1 and the plain tundra do not');
  ok(X.ambienceFx('m1').fog && X.ambienceFx('mo').fog && X.ambienceFx('mtut').fog && !X.ambienceFx('md').fog, '1. MISTY_MAPS have fog');
  ok(!X.ambienceFx('md', {rain: true}).sand && !X.ambienceFx('m5', {sandstorm: true, rain: true}).sand && X.ambienceFx('m5', {sandstorm: true}).sand, '1. sand stops in rain; a Sandstorm brings it anywhere');
}
{ const w = world(); w.A.play(MAP_KIND.md, 'md', w.X.ambienceFx('md')); ok(eq(L(w), ['sand']), `1. md: sand (${L(w)})`); w.clock.run(60000); ok(w.gusts() >= 2, `1. md: gusts play (${w.gusts()} in 60 s)`); }
{ const w = world(); w.A.play(4, 'mpd', w.X.ambienceFx('mpd')); ok(eq(L(w), ['sand']) && w.A.info().flavor === 'mpd', '1. mpd: sand and its flavour'); w.clock.run(120000); ok(w.gusts() >= 4, `1. mpd: gusts play (${w.gusts()} in 120 s)`); }
{ const w = world(); w.A.play(2, 'm3', w.X.ambienceFx('m3')); ok(eq(L(w), ['rumble']), '1. a volcano map: rumble');
  w.clock.run(300000); const r = w.rumbles(); ok(r >= 5 && r <= 12, `1. 25-50 s apart: ${r} in 300 s`);
  const o = w.all.filter(o=> o.kind === 'osc' && o.frequency.calls.some(c=> c[0] === 'linearRampToValueAtTime') && o.frequency.calls[0][1] >= 40 && o.frequency.calls[0][1] <= 90);
  const peaks = w.all.filter(g=> g.kind === 'gain' && g.gain.calls.some(c=> c[0] === 'linearRampToValueAtTime' && c[1] === 0.045)).length;
  ok(o.length === r && peaks >= r && o.every(x=>{ const t = x.frequency.calls; return t[0][1] >= 40 && t[0][1] <= 90; }), '1. 40-90 Hz, quiet (peak gain 0.045)'); }
{ const w = world(); w.A.play(4, 'm1', w.X.ambienceFx('m1')); ok(eq(L(w), ['fog']), '1. a misty map: fog'); }
{ const w = world(), lp = ()=> w.lp(); w.A.play(4, 'm1', w.X.ambienceFx('m1')); const f = lp();
  ok(f && f.frequency.calls.some(c=> c[0] === 'setTargetAtTime' && c[1] === 1200), '3. fog eases the scene lowpass to 1.2 kHz (time constant 0.6 s: about 2 s)');
  w.A.play(4, 'm1', {}); ok(eq(L(w), []) && f.frequency.calls.some(c=> c[0] === 'setTargetAtTime' && c[1] === 18000), '3. and back when the fog goes'); }
{ const w = world(); const m = fight('m5', {_fr: {fog: true}}); w.X.syncMatchAmbience(m); ok(eq(L(w), ['fog']), '1. a fog-field fight: fog');
  m._fr = {}; w.X.syncMatchAmbience(m); ok(eq(L(w), []) && w.A.current() === 4, '1. field gone: fog fades, the scene stays (no rebuild)');
  m._fe = 'fog'; w.X.syncMatchAmbience(m); ok(eq(L(w), ['fog']), '1. the fog field id alone does it too');
  const w2 = world(); w2.X.syncMatchAmbience(fight('m5', {_fr: {misty: true}})); ok(eq(L(w2), ['fog']), '1. so does Mist (rules.misty)'); }
{ const calm = world(), storm = world(); calm.A.play(4, null, calm.X.ambienceFx('md')); storm.X.syncMatchAmbience(fight('m5', {_fr: {sandstorm: true}}));
  ok(eq(L(storm), ['sand']), '1. a Sandstorm fight: sand'); calm.clock.run(600000); storm.clock.run(600000);
  ok(storm.gusts() > calm.gusts() * 1.4, `1. a Sandstorm gusts more often (${storm.gusts()} vs ${calm.gusts()} in 10 min)`);
  ok(storm.X.SAND_STORM.gainMin > storm.X.SAND_GUST.gainMin && storm.X.SAND_STORM.gainMax > storm.X.SAND_GUST.gainMax && storm.X.SAND_STORM.gainMax <= 0.12, '1. and stronger, still under the beds'); }

{ const w = world(); w.X.syncMatchAmbience(fight('md', {_fr: {glassStorm: true}})); ok(eq(L(w), ['sand']), '1. a Glass-storm fight: the sandstorm gusts'); w.clock.run(600000);
  const ticks = w.all.filter(o=> o.kind === 'osc' && o.type === 'triangle' && o.frequency.calls[0] && o.frequency.calls[0][1] >= 3800).length; ok(ticks > 0 && ticks < w.gusts(), `1. with a glassy tick on a few (${ticks} of ${w.gusts()})`); }
// ---- 2. rain on the map's own scene
{ const w = world(), m = fight('mpd', {_rain: true}); w.X.syncMatchAmbience(m); const i = w.A.info();
  ok(i.kind === 4 && i.flavor === 'mpd' && eq(i.layers, ['rain']), `2. a rainy Pale Desert keeps its scene and flavour (kind ${i.kind}, ${i.flavor}) and adds rain; no sand in rain (${i.layers})`);
  ok(w.all.some(o=> o.kind === 'biquad' && o.type === 'highpass' && o.frequency.value === 1500), '2. the rain bed (highpass 1500) is there');
  const bb = w.all.find(o=> o.kind === 'gain' && o.gain.calls.some(c=> c[0] === 'setTargetAtTime' && c[1] === 0.6));
  ok(!!bb, "2. the map's beds go down to 60%"); w.clock.run(120000); ok(w.gusts() === 0, '2. no gust under rain');
  m._rain = false; w.X.syncMatchAmbience(m); ok(eq(L(w), ['sand']) && bb.gain.calls.some(c=> c[0] === 'setTargetAtTime' && c[1] === 1), '2. rain stops: sand returns, beds back to 100%, same scene'); }
{ const w = world(), m = fight('m3', {_rain: true, _fr: {fog: true}}); w.X.syncMatchAmbience(m);
  ok(w.A.info().kind === 2 && eq(L(w), ['rain', 'rumble', 'fog']), `2. rain + rumble + fog together on a volcano map (${L(w)})`); }
{ const w = world(); w.X.syncMatchAmbience(fight('m1', {_rain: true})); ok(w.A.info().kind === 4, '2. a rainy fight is no longer kind 11'); }

// ---- 3. rounds
{ const w = world(), m = fight('m3'); w.X.syncMatchAmbience(m); const r0 = w.rumbles();
  const seen = []; for(let r = 1; r <= 7; r++){ m.round = r; const b = w.rumbles(); w.X.syncMatchAmbience(m); w.X.syncMatchAmbience(m); seen.push(w.rumbles() - b); }
  ok(r0 === 1 && seen.join() === '0,0,0,1,0,0,1', `3. round-start rumble on rounds 1, 4, 7 only, once each (${seen})`);
  const w2 = world(), m2 = fight('m1'); w2.X.syncMatchAmbience(m2); w2.X.syncMatchAmbience(Object.assign(m2, {round: 4})); ok(w2.rumbles() === 0, '3. none on other maps'); }

// ---- 4. timers and mute
{ const w = world(); w.X.syncMatchAmbience(fight('m3', {_rain: true, _fr: {fog: true}})); w.clock.run(60000); ok(w.clock.pending() > 3, '4. a busy scene has timers');
  w.A.stop(); w.clock.run(10000); ok(w.clock.pending() === 0, `4. retired: no timer left (${w.clock.pending()})`); const k = w.nodes(); w.clock.run(600000); ok(w.nodes() === k, '4. and nothing more plays'); }
{ const w = world(); w.A.play(4, 'm1', w.X.ambienceFx('m1')); w.clock.run(5000); const before = w.clock.pending(); w.A.play(4, 'm1', {}); w.clock.run(5000);
  ok(w.clock.pending() < before && w.clock.pending() > 0, `4. a layer dropped: its timers go, the scene's stay (${before} -> ${w.clock.pending()})`);
  const k = w.nodes(); w.clock.run(10 * 60000); ok(w.all.slice(k).every(o=> o.kind !== 'biquad' || o.frequency.calls.every(c=> c[0] !== 'linearRampToValueAtTime')), '4. no gust nodes after a layer retires'); }
{ const w = world({vol: 0}); w.A.play(2, 'm3', w.X.ambienceFx('m3', {rain: true, fog: true})); const k = w.nodes(); w.clock.run(300000);
  ok(w.A.info() === null && w.nodes() === k && w.clock.pending() === 0, '4. a muted level (0): no scene, no events, no timers');
  const w2 = world(); w2.A.play(2, 'm3', w2.X.ambienceFx('m3')); w2.A.setVolume(0); const k2 = w2.nodes(); w2.clock.run(300000); ok(w2.A.info() === null && w2.nodes() === k2 && w2.clock.pending() <= 3, '4. muting a live scene retires it'); }
{ const w = world(); w.ctx.document.hidden = true; w.A.play(2, 'm3', w.X.ambienceFx('m3')); const k = w.nodes(); w.clock.run(300000); ok(w.rumbles() === 0 && w.gusts() === 0, `4. a hidden tab: no events (${w.nodes() - k} nodes)`); }

// ---- 5. the wiring
ok(/try\{ syncMatchAmbience\(matchState\); \}catch\(e\)\{\}/.test(src), '5. the fight render syncs the layers');
ok(/Ambience\.play\(ak == null \? 0 : ak, map\.id, ambienceFx\(map\.id, \{rain: worldRaining\(\) && mapIsOutdoors\(map\.id\)\}\)\)/.test(src), '5. the map view passes its fx; rain is a layer');
ok(!/return 11;[^\n]*\n[^\n]*\n[^\n]*mapId = \(m && m\.conquestNode/.test(fnSrc('ambienceKindForMatch')) && !/11/.test(fnSrc('ambienceKindForMatch')), '5. ambienceKindForMatch no longer swaps in kind 11');

console.log(`amb2: ${fail ? fail + ' failure(s)' : 'all passed'} (${n} checks)`);
process.exit(fail ? 1 : 0);
