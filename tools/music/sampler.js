// 2026-12-09 (package MUSIC4, owner 08:18 "music notes are just blared with no 'emotion', no softening at the start, no glistening, gliding"):
// a small Web Audio sampler of our own, for the listening sampler only (not wired into the game). Real instrument samples (VSCO-2-CE, CC0; built by
// tools/music/build_samples.js) played by AudioBufferSourceNodes pitched with playbackRate, with the expression the oscillators lacked:
// - a raised-cosine attack and a gliding release on every note (strings and winds slower when soft), velocity curves with a darker tone when soft;
// - phrase dynamics (song.dyn scales velocities) and swells (track.swell automates a track's gain, as a player's bow or breath);
// - timing humanisation (seeded, so a render is repeatable), light swing on off-beat eighths, rubato (song.rubato bends the tempo), rolled chords;
// - the sustain pedal (track.pedal: notes ring to the next bar line and overlap the next chord by 50 ms);
// - glide ("~" in a line slurs into the next note: it starts at the old pitch and slides) and delayed vibrato (track.vib) on lead lines;
// - glisten: a plate reverb and a long blooming "shimmer" reverb from generated impulses; track.ghost sends a faint copy an octave up into the
//   shimmer only (the octave-up halo of a shimmer pedal); harp, glockenspiel and piano sparkles are written into the songs;
// - lofi touches (song.fx.lofi): tape wobble (a delay line swayed by a slow and a fast LFO), soft saturation, a warm lowpass, quiet vinyl crackle.
// The same code renders offline (OfflineAudioContext, tools/music/render.js) and plays live (BWSampler.live, a look-ahead scheduler).
// Lines are "note:beats" tokens (as the Songbook's): "B3+D4+F#4:2" is a chord, "r:1" a rest, "/0.7" a velocity, "~" a slur, "|" a checked bar line.
(function(G){
'use strict';
const NOTE = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
function midi(n){ const m = /^([A-G])(#|b)?(-?\d)$/.exec(n); if(!m) throw new Error('bad note ' + n); return 12*(+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }
function rng(seed){ let s = (seed >>> 0) || 1; return ()=>{ s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s/4294967296; }; }
const gauss = r=>{ const u = Math.max(1e-9, r()), v = r(); return Math.max(-2.5, Math.min(2.5, Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v))); };
// piecewise-linear breakpoints [[bar, value], ...] (bars 1-based, fractional allowed)
const curve = (pts, bar, d)=>{ if(!pts || !pts.length) return d; if(bar <= pts[0][0]) return pts[0][1]; for(let i = 1; i < pts.length; i++) if(bar <= pts[i][0]){ const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va)*(bar - a)/((b - a) || 1); } return pts[pts.length - 1][1]; };

function parseLine(str, bpb, at){ // -> [{b: beat from the song's start, d, notes, v, slur}]
  const out = []; let b = (at - 1)*bpb;
  for(const tok of str.trim().split(/\s+/)){
    if(tok === '|'){ if(Math.abs(b/bpb - Math.round(b/bpb)) > 1e-6) throw new Error(`bar line off the beat at beat ${b} in "${str.slice(0, 40)}..."`); continue; }
    const m = /^([^:]+):([\d.]+)(?:\/([\d.]+))?(~)?$/.exec(tok); if(!m) throw new Error('bad token ' + tok);
    const d = +m[2]; if(m[1] !== 'r') out.push({b, d, notes: m[1].split('+').map(midi), v: m[3] != null ? +m[3] : null, slur: !!m[4]}); b += d; }
  return out; }

function tempo(song){ // beat -> seconds, rubato included
  const bpb = song.bpb, step = 1/48, n = Math.ceil(song.bars*bpb/step) + 2, T = new Float64Array(n + 1);
  for(let i = 0; i < n; i++){ const bar = 1 + i*step/bpb; T[i + 1] = T[i] + step*60/(song.bpm*curve(song.rubato, bar, 1)); }
  return b=>{ const k = b/step, i = Math.max(0, Math.min(n - 1, Math.floor(k))); return T[i] + (T[i + 1] - T[i])*(k - i); }; }

// every note of a song, humanised, in seconds: [{ti, m, t0, t1, v, from (glide start pitch), ghost}]; loop k is shifted by k loop lengths
function prepare(song, loops){
  const sec = tempo(song), bpb = song.bpb, L = song.bars*bpb, loopSec = Math.round(sec(L)*48000)/48000, ev = []; // whole samples at 48 kHz, so loops line up
  song.tracks.forEach((tr, ti)=>{ let r; const ht = tr.human && tr.human.t != null ? tr.human.t : (song.human || {}).t || 0, hv = tr.human && tr.human.v != null ? tr.human.v : (song.human || {}).v || 0;
    const notes = []; (tr.parts || []).forEach(([at, line])=> notes.push(...parseLine(line, bpb, at))); notes.sort((a, b)=> a.b - b.b);
    for(let k = 0; k < (loops || 1); k++){ let prev = null; r = rng((song.seed || 1)*977 + ti*131); // each loop the same, as live() repeats one: a pre-rendered loop then has no seam
      notes.forEach(n=>{ const sw = tr.swing || 0, fr = n.b - Math.floor(n.b), b0 = sw && Math.abs(fr - 0.5) < 1e-6 ? n.b + (sw - 0.5) : n.b; // swing: off-beat eighths late
        const bar = 1 + n.b/bpb, dyn = curve(tr.dyn || song.dyn, bar, 1), base = (n.v != null ? n.v : tr.vel || 0.6)*dyn*(tr.vscale || 1), dt = gauss(r)*ht - (tr.lead || 0), shift = k*loopSec; // lead: starts early (a swell that peaks on the beat)
        let t0 = sec(b0) + dt + shift, keyUp = n.b + n.d, t1;
        if(tr.pedal){ const next = Math.ceil((keyUp - 1e-6)/bpb)*bpb; t1 = sec(Math.min(next, L)) + 0.05 + shift; } // pedal: rings to the next bar line, 50 ms over it
        else t1 = sec(keyUp) + shift + (n.slur ? 0.03 : -(tr.gap || 0)*60/song.bpm);
        const sorted = n.notes.slice().sort((a, b)=> a - b), from = prev && prev.slur && sorted.length === 1 && prev.notes.length === 1 ? prev.notes[0] + (tr.oct || 0) : null;
        sorted.forEach((m0, i)=>{ const m = m0 + (tr.oct || 0), roll = (tr.roll || 0)*i*(0.75 + 0.5*r()), v = Math.max(0.05, Math.min(1, base*(1 + gauss(r)*hv)));
          const s0 = Math.max(shift, t0 + roll); // never before its own loop's start: every loop the same, and a cut loop loses no attack
          ev.push({ti, m, t0: s0, t1: Math.max(s0 + 0.05, t1), v, from, b: n.b, d: n.d, slur: n.slur, k, nn: sorted.length}); // 2026-12-18 (MUSIC8): b / d / slur / k / nn (beat, length, slur, loop, notes in the chord) so B's phrasing (gm_midi.js) can find rests, slurs and chords; A ignores them
          if(tr.ghost) ev.push({ti, m: m + 12, t0: s0, t1: Math.max(s0 + 0.05, t1), v: v*tr.ghost, ghost: true}); });
        prev = n; }); } });
  ev.sort((a, b)=> a.t0 - b.t0);
  return {ev, loopSec, sec}; }

// impulse responses: decaying stereo noise whose tone darkens as it fades (a one-pole lowpass gliding from damp[0] to damp[1] Hz), a pre-delay,
// an optional bloom (the tail swells in, for the shimmer) and a one-pole highpass so the bass stays dry
function impulse(ctx, secs, o){
  const sr = ctx.sampleRate, n = Math.floor(secs*sr), buf = ctx.createBuffer(2, n, sr), pre = Math.floor((o.pre || 0)*sr);
  for(let ch = 0; ch < 2; ch++){ const d = buf.getChannelData(ch), r = rng((o.seed || 7) + ch*101); let lp = 0, hpx = 0, hpy = 0, e = 0; const ah = Math.exp(-2*Math.PI*(o.hp || 120)/sr);
    for(let i = pre; i < n; i++){ const t = (i - pre)/sr, f = o.damp[0]*Math.pow(o.damp[1]/o.damp[0], t/secs), a = 1 - Math.exp(-2*Math.PI*f/sr);
      lp += a*((r()*2 - 1) - lp); const y = lp*Math.pow(10, -3*t/secs)*(o.bloom ? 1 - Math.exp(-t/o.bloom) : 1); hpy = ah*(hpy + y - hpx); hpx = y; d[i] = hpy; e += hpy*hpy; }
    const g = 1/Math.sqrt(e || 1); for(let i = 0; i < n; i++) d[i] *= g; }
  return buf; }
function crackle(ctx, period){ // about 4 s of vinyl (a whole fraction of the loop): sparse pops of a few samples and a faint hiss, looped
  const sr = ctx.sampleRate, n = Math.round(period*sr), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0), r = rng(4242); let lp = 0;
  for(let i = 0; i < n; i++){ lp += 0.25*((r()*2 - 1) - lp); d[i] = lp*0.05; }
  for(let k = 0; k < 4*7; k++){ const at = Math.floor(r()*(n - 200)), len = 8 + Math.floor(r()*50), a = Math.pow(r(), 3)*0.9 + 0.05, s = r() < 0.5 ? -1 : 1;
    for(let i = 0; i < len; i++) d[at + i] += s*a*Math.exp(-i/(len/4))*(i % 2 ? -0.6 : 1); }
  return buf; }

// the song's buses: tracks -> mix (+ plate and shimmer returns) -> [lofi: wobble, saturation] -> tone -> gentle compressor -> out
function buses(ctx, fx, out, loopSec){
  const fit = f=> loopSec ? Math.max(1, Math.round(f*loopSec))/loopSec : f; // whole cycles per loop: the wobble and the crackle line up at the seam
  const g = (v)=>{ const n = ctx.createGain(); n.gain.value = v; return n; }, mix = g(1), plate = g(1), shimmer = g(1), master = g(fx.gain || 0.7);
  const conv = (ir, wet)=>{ const c = ctx.createConvolver(); c.normalize = false; c.buffer = ir; const w = g(wet); c.connect(w); w.connect(mix); return c; };
  plate.connect(conv(impulse(ctx, fx.plate || 2.2, {pre: 0.014, damp: [9000, 1800], hp: 160, seed: 11}), fx.plateWet != null ? fx.plateWet : 0.22));
  shimmer.connect(conv(impulse(ctx, fx.shimmer || 5, {pre: 0.03, damp: [12000, 2600], bloom: 0.35, hp: 300, seed: 23}), fx.shimmerWet != null ? fx.shimmerWet : 0.3));
  let node = mix; const lfos = [];
  if(fx.lofi){ const dl = ctx.createDelay(0.1); dl.delayTime.value = 0.02; // wow 0.55 Hz and flutter 5.3 Hz: about 7 and 4 cents
    [[0.55, 0.0011], [5.3, 0.00006]].forEach(([f, depth])=>{ const o = ctx.createOscillator(), a = g(depth); o.frequency.value = fit(f); o.connect(a); a.connect(dl.delayTime); lfos.push(o); });
    const sat = ctx.createWaveShaper(), N = 2048, c = new Float32Array(N), k = fx.drive || 1.4; for(let i = 0; i < N; i++){ const x = i/(N - 1)*2 - 1; c[i] = Math.tanh(k*x)/Math.tanh(k); }
    sat.curve = c; sat.oversample = '2x'; node.connect(dl); dl.connect(sat); node = sat; }
  const bq = (type, f, q, gain)=>{ const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if(q != null) b.Q.value = q; if(gain != null) b.gain.value = gain; return b; };
  const tone = [bq('lowshelf', 160, null, fx.warm || 1.5), bq('highshelf', fx.shelfF || 4500, null, fx.shelf || -2), bq('lowpass', fx.lp || 14000, 0.5)];
  tone.reduce((a, b)=>{ a.connect(b); return b; }, node); node = tone[tone.length - 1];
  if(fx.crackle){ const s = ctx.createBufferSource(); s.buffer = crackle(ctx, loopSec ? loopSec/Math.max(1, Math.round(loopSec/4)) : 4); s.loop = true; const hp = bq('highpass', 600, 0.6), cg = g(fx.crackle); s.connect(hp); hp.connect(cg); cg.connect(tone[1]); lfos.push(s); }
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -20; comp.knee.value = 12; comp.ratio.value = 2.2; comp.attack.value = 0.02; comp.release.value = 0.3;
  node.connect(comp); comp.connect(master); master.connect(out);
  return {mix, plate, shimmer, master, rr: {}, start: t=> lfos.forEach(o=> o.start(t)), stop: t=> lfos.forEach(o=> o.stop(t))}; }

// a track's bus: gain (the swell) -> panner -> mix, with plate and shimmer sends
function trackBus(ctx, tr, B){ const gn = ctx.createGain(), pn = ctx.createStereoPanner(); gn.gain.value = tr.gain != null ? tr.gain : 1; pn.pan.value = tr.pan || 0;
  gn.connect(pn); pn.connect(B.mix); const sends = {};
  [['plate', B.plate], ['shimmer', B.shimmer]].forEach(([k, dst])=>{ const v = (tr.send || {})[k]; if(v){ const s = ctx.createGain(); s.gain.value = v; pn.connect(s); s.connect(dst); sends[k] = s; } });
  return {gn, pn}; }
function swell(ctx, tr, gn, sec, bpb, t0, loopSec, loops){ if(!tr.swell) return; const base = tr.gain != null ? tr.gain : 1; gn.gain.setValueAtTime(base*tr.swell[0][1], t0);
  for(let k = 0; k < loops; k++) tr.swell.forEach(([bar, v])=> gn.gain.linearRampToValueAtTime(base*v, t0 + k*loopSec + sec((bar - 1)*bpb))); }

// pick a zone: the velocity layer, then the nearest root (a tie goes to the sample above: shifting down keeps the tone soft), round robins in turn
function zone(inst, m, v, tr, rrCount){ const layers = inst.layers, L = Math.min(layers - 1, (tr.layerAt || []).filter(x=> v >= x).length), zs = inst.zones.filter(z=> z.layer === L);
  let best = null, bd = 1e9; zs.forEach(z=>{ const d = Math.abs(m - z.root) - (z.root >= m ? 0.01 : 0); if(d < bd - 1e-6){ bd = d; best = z; } });
  const same = zs.filter(z=> z.root === best.root), key = inst.name + L + best.root; rrCount[key] = (rrCount[key] || 0) + 1; return same[rrCount[key] % same.length]; }

function voice(ctx, bank, tr, e, dest, B){
  const inst = bank[tr.inst]; if(!inst) throw new Error('no instrument ' + tr.inst); const z = zone(inst, e.m, e.v, tr, B.rr), src = ctx.createBufferSource();
  src.buffer = z.buf; src.playbackRate.value = Math.pow(2, (e.m - z.root)/12); if(z.loopEnd){ src.loop = true; src.loopStart = z.loopStart; src.loopEnd = z.loopEnd; }
  const t0 = e.t0, held = e.t1 - t0, soft = 1.35 - 0.7*e.v, att = Math.min((tr.att || 0.005)*(inst.kind === 'loop' ? soft : 1)*(e.from != null ? 0.6 : 1), held*0.6);
  const lvl = Math.pow(e.v, tr.curve || 1.7)*(tr.level || 1), g = ctx.createGain(), N = 32, rise = new Float32Array(N); g.gain.value = 0;
  for(let i = 0; i < N; i++) rise[i] = lvl*(0.5 - 0.5*Math.cos(Math.PI*i/(N - 1))); // the raised-cosine attack: no click, no blare
  g.gain.setValueCurveAtTime(rise, t0, Math.max(0.003, att));
  if(tr.decay) g.gain.setTargetAtTime(lvl*(tr.sustain != null ? tr.sustain : 0.7), t0 + att + 0.001, tr.decay);
  const rel = tr.rel || 0.3, ring = inst.kind === 'loop' ? 0 : (z.buf.duration - (tr.offset || 0))/src.playbackRate.value; // one-shots keep their own decay
  const off = Math.max(t0 + att + 0.002, e.t1), end = inst.kind === 'loop' ? off + rel*2.5 : Math.min(t0 + ring, tr.damp ? off + rel*2.5 : 1e9);
  if(inst.kind === 'loop' || tr.damp) g.gain.setTargetAtTime(0, off, rel/3);
  let head = src;
  if(tr.lp){ const fc = tr.lp[0]*Math.pow(tr.lp[1]/tr.lp[0], e.v), lp = ()=>{ const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.5; f.frequency.value = fc; head.connect(f); head = f; };
    lp(); if(tr.steep) lp(); } // softer is darker; steep: a second stage (24 dB an octave) for the strings' bow edge
  head.connect(g);
  if(e.ghost){ g.connect(B.shimmer); } // the shimmer's octave halo: reverb only
  else if(tr.spread){ const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, tr.spread*(e.m - 64)/24)); g.connect(p); p.connect(dest); } else g.connect(dest);
  if(e.from != null && tr.glide){ src.detune.setValueAtTime((e.from - e.m)*100, t0); src.detune.setTargetAtTime(0, t0, tr.glide/3); } // glide from the slurred note
  if(tr.vib && held > tr.vib.delay + 0.2){ const o = ctx.createOscillator(), d = ctx.createGain(), v = tr.vib; o.frequency.value = v.rate*(0.94 + 0.12*((e.m*7919) % 100)/100);
    d.gain.setValueAtTime(0, t0); d.gain.setValueAtTime(0, t0 + v.delay); d.gain.linearRampToValueAtTime(v.depth, t0 + v.delay + (v.fade || 0.5)); o.connect(d); d.connect(src.detune); o.start(t0); o.stop(end + 0.05); }
  const offset = tr.offset && held < (tr.shortBelow || 0.3) ? tr.offset : 0; // short notes skip the bow's slow start
  src.start(t0, offset); src.stop(end + 0.02);
  if(ctx instanceof AudioContext) src.onended = ()=>{ try{ g.disconnect(); }catch(_){} }; }

// decode the manifest's samples once: {inst: {name, kind, layers, zones: [{buf, root, layer, rr, loopStart, loopEnd, peak}]}}
async function loadBank(ctx, manifest, base, only){
  const bank = {}, jobs = [];
  for(const [name, inst] of Object.entries(manifest.inst)){ if(only && !only.includes(name)) continue;
    const b = bank[name] = {name, kind: inst.kind, layers: 1 + Math.max(...inst.zones.map(z=> z.layer)), zones: []};
    inst.zones.forEach(z=> jobs.push(fetch(base + z.file).then(r=> r.arrayBuffer()).then(a=> ctx.decodeAudioData(a)).then(buf=> b.zones.push(Object.assign({}, z, {buf}))))); }
  await Promise.all(jobs); Object.values(bank).forEach(b=> b.zones.sort((x, y)=> x.layer - y.layer || x.root - y.root || x.rr - y.rr)); return bank; }
const used = song=> [...new Set(song.tracks.map(t=> t.inst))];

// schedule a song into ctx from time `at` (seconds), `loops` times over; from / to (seconds of the song) limit it to a window (live look-ahead)
function schedule(ctx, song, bank, out, o){ o = o || {}; const at = o.at || 0, loops = o.loops || 1, P = o.prepared || prepare(song, loops), B = o.buses || buses(ctx, song.fx || {}, out, P.loopSec);
  if(!o.buses) B.start(at);
  const T = o.tracks || song.tracks.map(tr=>{ const tb = trackBus(ctx, tr, B); swell(ctx, tr, tb.gn, P.sec, song.bpb, at, P.loopSec, loops); return tb; });
  const from = o.from != null ? o.from : -1, to = o.to != null ? o.to : 1e9;
  for(const e of P.ev){ if(e.t0 < from || e.t0 >= to) continue; const tr = song.tracks[e.ti], s = Object.assign({}, e, {t0: e.t0 + at, t1: e.t1 + at}); voice(ctx, bank, tr, s, T[e.ti].gn, B); }
  return {P, B, T, end: at + P.loopSec*loops}; }

// render offline: the song `loops` times plus its tail; returns {buf, loopSec}
async function render(song, manifest, base, o){ o = o || {}; const sr = o.sr || 48000, loops = o.loops || 1, P = prepare(song, loops), len = P.loopSec*loops + (song.tail || 3);
  const ctx = new OfflineAudioContext(2, Math.ceil(len*sr), sr), bank = o.bank || await loadBank(ctx, manifest, base, used(song));
  schedule(ctx, song, bank, ctx.destination, {loops, prepared: P}); const buf = await ctx.startRendering(); return {buf, loopSec: P.loopSec, bank}; }

// play live in a running AudioContext: schedules 1.5 s ahead every 0.25 s and loops; returns {stop(fade)}
function live(ctx, song, bank, out, o){ o = o || {}; const at0 = ctx.currentTime + 0.1, LOOPS = 1000, P = prepare(song, 1); let k = 0, done = 0, B = buses(ctx, song.fx || {}, out, P.loopSec); B.start(at0);
  const T = song.tracks.map(tr=> trackBus(ctx, tr, B)), arm = n=> song.tracks.forEach((tr, i)=> swell(ctx, tr, T[i].gn, P.sec, song.bpb, at0 + n*P.loopSec, P.loopSec, 1)); arm(0);
  const tick = ()=>{ const now = ctx.currentTime - at0, horizon = now + 1.5;
    while(done < horizon && k < LOOPS){ const loopEnd = (k + 1)*P.loopSec, upTo = Math.min(horizon, loopEnd);
      schedule(ctx, song, bank, out, {at: at0 + k*P.loopSec, prepared: P, buses: B, tracks: T, from: done - k*P.loopSec, to: upTo - k*P.loopSec}); done = upTo;
      if(upTo >= loopEnd){ k++; arm(k); } else break; } };
  tick(); const id = setInterval(tick, 250);
  return {stop(fade){ clearInterval(id); const t = ctx.currentTime, f = fade || 1.5; B.master.gain.setTargetAtTime(0, t, f/4); B.stop(t + f*1.5); setTimeout(()=>{ try{ B.master.disconnect(); }catch(_){} }, f*1600); }}; }

G.BWSampler = {midi, parseLine, prepare, impulse, loadBank, schedule, render, live, used};
})(typeof window !== 'undefined' ? window : globalThis);
