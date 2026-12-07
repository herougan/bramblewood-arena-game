// 2026-12-07 (package SFX1207): SoundKit (arena_app.js) on a recording Web Audio stand-in, and an offline mixer for its cues, for
// tests/sfx1207-2026-12-07.js and tools/audio/sfx_sampler.js. The cues bake their waveforms in JS (osc2buf / fnoiseBuf), so this mix plays
// the same samples the browser plays; the bus's compressor and limiter are modelled from SFX_DYN (static curve, peak follower, makeup and trim).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
const APP = ()=> fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');

function seeded(s){ return ()=>{ s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

function mockCtx(sr){
  const ac = {sampleRate: sr, currentTime: 0, state: 'running', nodes: [], sources: [], resume(){}, suspend(){}};
  function P(v){ this.value = v; this.calls = []; }
  ['setValueAtTime', 'setTargetAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'cancelScheduledValues'].forEach(k=>{
    P.prototype[k] = function(...a){ this.calls.push([k, ...a]); if(k === 'setValueAtTime') this.value = a[0]; return this; }; });
  const node = (kind, extra)=>{ const n = Object.assign({kind, outs: [], connect(d){ n.outs.push(d); return d; }, disconnect(){ n.outs = []; }, addEventListener(){},
    start(t){ n.t0 = t || 0; if(kind === 'src') ac.sources.push(n); }, stop(t){ n.stopAt = t == null ? ac.currentTime : t; }}, extra); ac.nodes.push(n); return n; };
  ac.destination = node('dest');
  ac.createGain = ()=> node('gain', {gain: new P(1)});
  ac.createDynamicsCompressor = ()=> node('comp', {threshold: new P(-24), knee: new P(30), ratio: new P(12), attack: new P(0.003), release: new P(0.25)});
  ac.createStereoPanner = ()=> node('pan', {pan: new P(0)});
  ac.createConvolver = ()=> node('verb', {buffer: null});
  ac.createBiquadFilter = ()=> node('biquad', {type: 'lowpass', frequency: new P(350), Q: new P(1), gain: new P(0)});
  ac.createOscillator = ()=> node('osc', {type: 'sine', frequency: new P(440), detune: new P(0)});
  ac.createDelay = ()=> node('delay', {delayTime: new P(0)});
  ac.createBufferSource = ()=> node('src', {buffer: null, loop: false, playbackRate: new P(1)});
  ac.createBuffer = (ch, len, rate)=>{ len = Math.max(1, len | 0); const d = Array.from({length: ch}, ()=> new Float32Array(len)); return {numberOfChannels: ch, length: len, sampleRate: rate, getChannelData: i=> d[i]}; };
  return ac;
}

// SoundKit cut from the source (SFX_THROTTLE ... the end of its IIFE) and run on the stand-in. o: {sr, seed, store (localStorage), Ambience}
function loadSoundKit(o = {}){
  const src = APP(), a = src.indexOf('\nconst SFX_THROTTLE = {};'), b = src.indexOf('\n// 2026-12-07 (package SFX1207): the UI sounds');
  if(a < 0 || b < a) throw new Error('SoundKit not found in arena_app.js');
  const store = Object.assign({}, o.store || {}), ac = mockCtx(o.sr || 22050), timers = [];
  const ctx = {Math: Object.assign(Object.create(Math), {random: seeded(o.seed || 7)}), Date, console, Proxy, Object, Set, Map, Float32Array,
    document: {hidden: false, addEventListener(){}}, window: {AudioContext: function(){ return ac; }}, innerWidth: 1366,
    localStorage: {getItem: k=> k in store ? store[k] : null, setItem: (k, v)=>{ store[k] = String(v); }},
    setTimeout: f=>{ timers.push(f); return timers.length; }, clearTimeout(){}, Ambience: o.Ambience};
  let now = 1000; ctx.performance = {now: ()=> now};
  vm.createContext(ctx); vm.runInContext(src.slice(a, b) + '\n;this.SoundKit = SoundKit; this.SFX_DYN = SFX_DYN;', ctx);
  return {K: ctx.SoundKit, DYN: ctx.SFX_DYN, ac, store, src: src.slice(a, b), runTimers(){ while(timers.length) timers.shift()(); }, tick(ms){ now += ms; }};
}

// the gain from a node to the speakers, split into dry and through the reverb
function paths(n, acc, out, wet, seen){
  if(n.kind === 'dest'){ out[wet ? 'wet' : 'dry'] += acc; return; }
  if(seen.has(n)) return; seen.add(n);
  const g = n.kind === 'gain' ? n.gain.value : n.kind === 'comp' ? Math.pow(Math.pow(10, -(n.threshold.value - n.threshold.value / n.ratio.value) / 20), 0.6) : 1; // the browser's makeup
  n.outs.forEach(d=> paths(d, acc * g, out, wet || n.kind === 'verb', seen));
  seen.delete(n);
}
// Mix the buffer sources started from index `from` into `secs` of mono audio: {dry, wet} (wet = the reverb's input, already scaled to its return).
function mix(ac, from, secs){
  const sr = ac.sampleRate, N = Math.ceil(secs * sr), dry = new Float32Array(N), wet = new Float32Array(N);
  ac.sources.slice(from || 0).forEach(s=>{ if(!s.buffer) return; const g = {dry: 0, wet: 0}; s.outs.forEach(d=> paths(d, 1, g, false, new Set())); if(!g.dry && !g.wet) return;
    const d = s.buffer.getChannelData(0), r = s.playbackRate.value || 1, start = Math.round(s.t0 * sr), stop = s.stopAt != null ? Math.round(s.stopAt * sr) : Infinity;
    for(let k = 0; ; k++){ const pos = k * r, i = pos | 0, idx = start + k; if(i + 1 >= d.length || idx >= N || idx >= stop) break; if(idx < 0) continue;
      const v = d[i] + (d[i + 1] - d[i]) * (pos - i); dry[idx] += v * g.dry; wet[idx] += v * g.wet; } });
  return {dry, wet};
}
// the reverb: the bus's own impulse, thinned to one tap in `step` (scaled to keep its energy), convolved with the wet signal
function reverb(wet, ir, step = 24){
  const out = new Float32Array(wet.length); if(!ir) return out; const h = ir.getChannelData(0), taps = [];
  for(let i = 0; i < h.length; i += step) taps.push([i, h[i] * Math.sqrt(step)]);
  for(let i = 0; i < wet.length; i++){ const x = wet[i]; if(!x) continue; for(const [t, v] of taps){ if(i + t >= out.length) break; out[i + t] += x * v; } }
  return out;
}
// the bus's compressor then limiter: a static curve (hard knee) on a peak follower, the browsers' makeup gain and our trim (net 1 below threshold)
function dynamics(x, sr, DYN){
  const y = Float32Array.from(x);
  [DYN.comp, DYN.lim].forEach(d=>{ const at = Math.exp(-1 / (sr * d.attack)), rl = Math.exp(-1 / (sr * d.release)); let env = 0;
    for(let i = 0; i < y.length; i++){ const a = Math.abs(y[i]); env = a > env ? at * env + (1 - at) * a : rl * env + (1 - rl) * a;
      const db = 20 * Math.log10(Math.max(1e-9, env)), over = db - d.threshold, gr = over > 0 ? over - over / d.ratio : 0; y[i] *= Math.pow(10, -gr / 20); } });
  return y;
}
const peak = x=>{ let p = 0; for(let i = 0; i < x.length; i++){ const a = Math.abs(x[i]); if(a > p || a !== a) p = a !== a ? NaN : a; if(p !== p) break; } return p; };
// the last sample louder than -60 dB under the peak, in seconds
function audibleEnd(x, sr){ const p = peak(x); if(!(p > 0)) return 0; const lim = p * 1e-3; for(let i = x.length - 1; i >= 0; i--) if(Math.abs(x[i]) > lim) return (i + 1) / sr; return 0; }

function wav16(samples, sr){
  const n = samples.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for(let i = 0; i < n; i++) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(samples[i] * 32767))), 44 + i * 2);
  return b;
}

module.exports = {loadSoundKit, mockCtx, mix, reverb, dynamics, peak, audibleEnd, wav16, seeded, ROOT};
