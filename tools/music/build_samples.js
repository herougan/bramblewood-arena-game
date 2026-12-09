#!/usr/bin/env node
// 2026-12-09 (package MUSIC4, owner 08:18 "Harsh, and not nice chiptuney ... no softening at the start, no glistening, gliding"): builds the
// sample set the MUSIC4 sampler (tools/music/sampler.js) plays. Only the notes the two compositions use, from VS Chamber Orchestra Community
// Edition (github.com/sgossner/VSCO-2-CE, CC0 1.0): a blobless shallow clone, a sparse checkout of the chosen files, then per file: mono 48 kHz,
// the silence before the onset cut, the pitch measured (VSCO folders name octaves differently, and a few notes sit a few cents off: the
// measured root is kept, so every interval is in tune), one-shots cut and faded, sustains given a baked equal-power crossfade loop, levels
// matched, Opus mono. Writes <out>/<inst>/<name>.ogg and <out>/manifest.json (a copy, tools/music/manifest.json, is the committed record).
// Usage: node tools/music/build_samples.js [--vsco <clone dir>] [--out <dir>] [--kbps 40]
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const arg = (k, d)=>{ const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const VSCO = arg('--vsco', '/home/claude/sgossner/vsco-2-ce'), OUT = arg('--out', '/home/claude/music4-out/samples'), KBPS = +arg('--kbps', 40), SR = 48000;
const NOTE = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
const nameMidi = s=>{ const m = /([A-G])(#|b)?(-?\d)/.exec(s); return 12*(+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
const pianoIdx = i=> `Keys/Upright Piano/Player_dyn%d_rr1_${String(i).padStart(3, '0')}.wav`;
// oct: the folder's octave naming against MIDI (the YIN reading gives the cents, which do not depend on the octave; VSCO's strings, winds
// and horn name one octave low, the piano chart is MIDI, the harp is named as it sounds). spec: pitch from the spectrum (inharmonic bars and drums).
// kind: one (one-shot, cut at max s, faded over fade s) or loop (sustain: crossfade loop from ls s after the onset, len s long, xf s fade);
// files: [path, velocity layer 0-based, round robin]; root from the name (or the piano chart's key number), then measured. pitch:false = unpitched.
const I = (dir, names, layer = 0, rr = 0)=> names.map(n=> [dir + '/' + n, layer, rr]);
const SET = {
  piano: {kind: 'one', oct: 0, max: 3.4, fade: 1.1, files: [10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32].flatMap(i=> [1, 2].map(d=> [pianoIdx(i).replace('%d', d), d - 1, 0, 21 + 2*i]))},
  harp: {kind: 'one', oct: 0, max: 2.6, fade: 0.9, files: I('Strings/Harp', ['D2', 'F2', 'A2', 'C3', 'E3', 'G3', 'B3', 'D4', 'F4', 'A4', 'C5', 'E5', 'G5', 'B5', 'D6', 'F6', 'A6'].map(n=> `KSHarp_${n}_mf.wav`))},
  glock: {kind: 'one', spec: 'peak', max: 2.4, fade: 1.0, files: I('Percussion/Glock', ['G4', 'C5', 'G5', 'C6', 'G6', 'C7'].map(n=> `glock_medium_${n}.wav`))},
  flute: {kind: 'loop', oct: 1, ls: 0.45, len: 1.5, xf: 0.35, files: I('Woodwinds/Flute/susNV', ['C3', 'E3', 'A3', 'C4', 'E4', 'A4', 'C5', 'E5'].map(n=> `LDFlute_susNV_${n}_v1_1.wav`))},
  violins: {kind: 'loop', oct: 1, ls: 0.55, len: 1.6, xf: 0.4, files: [...I('Strings/Violin Section/susVib', ['G2', 'B2', 'D3', 'F#3', 'A3', 'C4', 'E4', 'G4'].map(n=> `VlnEns_susVib_${n}_v1.wav`), 0),
    ...I('Strings/Violin Section/susVib', ['A3', 'C4', 'E4', 'G4', 'B4'].map(n=> `VlnEns_susVib_${n}_v2.wav`), 1)]},
  violas: {kind: 'loop', oct: 1, ls: 0.55, len: 1.6, xf: 0.4, files: I('Strings/Viola Section/susvib', ['D2', 'G2', 'B2', 'D3', 'F3', 'A3'].map(n=> `ViolaEns_susvib_${n}_v1_1.wav`))},
  cellos: {kind: 'loop', oct: 1, ls: 0.55, len: 1.6, xf: 0.4, files: I('Strings/Cello Section/susvib', ['E1', 'G1', 'B1', 'D2', 'F2', 'A2'].map(n=> `susvib_${n}_v1_1.wav`))},
  horn: {kind: 'loop', oct: 1, ls: 0.5, len: 1.5, xf: 0.35, files: I('Brass/F Horn/sus', ['G1', 'A#1', 'D2', 'F2', 'A2', 'C3'].map(n=> `MOHorn_sus_${n}_v2_1.wav`))},
  vlaspic: {kind: 'one', oct: 1, max: 0.55, fade: 0.2, files: [...I('Strings/Viola Section/spic', ['G2', 'B2', 'D3', 'F3'].map(n=> `Violas_spic_${n}_v1_rr1.wav`), 0, 0),
    ...I('Strings/Viola Section/spic', ['G2', 'B2', 'D3', 'F3'].map(n=> `Violas_spic_${n}_v2_rr1.wav`), 1, 0), ...I('Strings/Viola Section/spic', ['G2', 'B2', 'D3', 'F3'].map(n=> `Violas_spic_${n}_v2_rr2.wav`), 1, 1)]},
  vcspic: {kind: 'one', oct: 1, max: 0.7, fade: 0.25, files: [...I('Strings/Cello Section/spic', ['G1', 'B1', 'D2', 'F2'].map(n=> `spic_${n}_v2_RR1.wav`), 0, 0), ...I('Strings/Cello Section/spic', ['G1', 'B1', 'D2', 'F2'].map(n=> `spic_${n}_v2_RR2.wav`), 0, 1)]},
  bass: {kind: 'one', oct: 1, max: 1.6, fade: 0.6, files: I('Strings/Solo Contrabass/Pizz', ['G0', 'A#0', 'C1', 'D1'].map(n=> `BKCtbss_Pizz_${n}_v1_rr1.wav`))},
  timp: {kind: 'one', max: 2.6, fade: 1.2, files: [...I('Percussion/Timpani', ['Timpani2_Hit_v1_rr1_Sum.wav'], 0), ...I('Percussion/Timpani', ['Timpani2_Hit_v3_rr1_Sum.wav'], 1)], spec: 'timp'}, // drum 2 only: drum 4's two layers read an octave apart
  bdrum: {kind: 'one', max: 2.4, fade: 1.2, pitch: false, files: [...I('VSCO 1 Percussion/drums/bass', ['bdrum_p_1.wav'], 0), ...I('VSCO 1 Percussion/drums/bass', ['bdrum_mp_1.wav'], 1)]},
  cymbal: {kind: 'swell', pre: 3.2, post: 1.4, pitch: false, files: I('VSCO 1 Percussion/varMetal/Cymbals/susp', ['susp_hit_softmall_roll2_cresc.wav'])},
};

function sh(cmd, opts){ return cp.execSync(cmd, Object.assign({stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 30}, opts)); }
function fetchVsco(){
  if(!fs.existsSync(path.join(VSCO, '.git'))){ console.log(`cloning VSCO-2-CE (blobless, shallow) into ${VSCO}`);
    sh(`git clone --depth 1 --filter=blob:none --no-checkout https://github.com/sgossner/vsco-2-ce "${VSCO}"`, {env: Object.assign({}, process.env, {GIT_LFS_SKIP_SMUDGE: '1'})}); }
  const want = Object.values(SET).flatMap(s=> s.files.map(f=> f[0]));
  if(want.every(f=> fs.existsSync(path.join(VSCO, f)))) return;
  sh(`git -C "${VSCO}" config core.sparseCheckout true`);
  fs.writeFileSync(path.join(VSCO, '.git/info/sparse-checkout'), ['/LICENSE', '/Keys/Upright Piano/Info.txt', ...want.map(f=> '/' + f)].join('\n') + '\n');
  console.log(`checking out ${want.length} files (the blobs come in one batch)`); sh(`git -C "${VSCO}" read-tree -mu HEAD`);
}
const decode = f=>{ const b = sh(`ffmpeg -hide_banner -loglevel error -i "${f}" -ac 1 -ar ${SR} -f f32le -`); return new Float32Array(b.buffer, b.byteOffset, b.length >> 2).slice(); };
const onset = x=>{ let pk = 0; for(const v of x) pk = Math.max(pk, Math.abs(v)); const th = pk*0.02; for(let i = 0; i < x.length; i++) if(Math.abs(x[i]) > th) return Math.max(0, i - Math.round(0.004*SR)); return 0; };
// YIN-style pitch (cumulative mean normalised difference) over a window after the attack; tried at the name's octave and those around it
function pitch(x, at, guess){
  const W = 4096, s = Math.min(x.length - W*2, at + Math.round(0.18*SR)); if(s < 0) return null;
  const f0s = [-2, -1, 0, 1, 2].map(k=> 440*Math.pow(2, (guess + 12*k - 69)/12)).filter(f=> f > 25 && f < 4500);
  let best = null;
  for(const f of f0s){ const t0 = SR/f, lo = Math.max(2, Math.floor(t0*0.94)), hi = Math.ceil(t0*1.06); let bd = 1e9, bt = 0;
    for(let t = lo; t <= hi; t++){ let d = 0, e = 0; for(let i = 0; i < W; i++){ const q = x[s + i] - x[s + i + t]; d += q*q; e += x[s + i]*x[s + i] + x[s + i + t]*x[s + i + t]; } const v = d/(e || 1); if(v < bd){ bd = v; bt = t; } }
    if(!best || bd < best.d*0.8 || (bd < best.d*1.05 && bt > best.t)) best = {d: bd, t: bt}; } // the lowest lag that fits: no octave-up errors
  if(!best) return null; // parabolic refinement
  const t = best.t, dd = tt=>{ let d = 0, e = 0; for(let i = 0; i < W; i++){ const q = x[s + i] - x[s + i + tt]; d += q*q; e += x[s + i]*x[s + i] + x[s + i + tt]*x[s + i + tt]; } return d/(e || 1); };
  const a = dd(t - 1), b = dd(t), c = dd(t + 1), off = (a - c)/(2*(a - 2*b + c) || 1), f = SR/(t + off);
  return {midi: 69 + 12*Math.log2(f/440), fit: b};
}
// spectrum of N samples from 0.1 s after the onset (Hann, radix-2), for the inharmonic ones: glock = its strongest partial from 400 Hz (a bar's
// fundamental carries the most); timpani = the f whose 1 : 1.5 : 2 modes ((1,1), (2,1), (3,1)) hold the most power, 60-200 Hz
function spectrum(x, at, N){ const re = new Float64Array(N), im = new Float64Array(N), s = at + Math.round(0.1*SR);
  for(let i = 0; i < N; i++) re[i] = (x[s + i] || 0)*(0.5 - 0.5*Math.cos(2*Math.PI*i/N));
  for(let i = 1, j = 0; i < N; i++){ let bit = N >> 1; for(; j & bit; bit >>= 1) j ^= bit; j ^= bit; if(i < j){ [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for(let len = 2; len <= N; len <<= 1){ const ang = -2*Math.PI/len; for(let i = 0; i < N; i += len) for(let k = 0; k < len/2; k++){ const wr = Math.cos(ang*k), wi = Math.sin(ang*k), a = i + k, b = a + len/2,
    vr = re[b]*wr - im[b]*wi, vi = re[b]*wi + im[b]*wr; re[b] = re[a] - vr; im[b] = im[a] - vi; re[a] += vr; im[a] += vi; } }
  const P = new Float64Array(N/2); for(let k = 0; k < N/2; k++) P[k] = re[k]*re[k] + im[k]*im[k]; return P; }
function specPitch(x, at, how){ const N = 32768, P = spectrum(x, at, N), bin = SR/N, at_ = f=>{ const k = f/bin, i = Math.floor(k), t = k - i; return Math.max(P[i]*(1 - t) + P[i + 1]*t, P[i], P[i + 1]); };
  let bf = 0, bv = -1;
  if(how === 'peak'){ for(let k = Math.ceil(400/bin); k < 9000/bin; k++) if(P[k] > bv){ bv = P[k]; bf = k*bin; } const k = Math.round(bf/bin), a = P[k - 1], b = P[k], c = P[k + 1]; bf = (k + (a - c)/(2*(a - 2*b + c) || 1))*bin; }
  else for(let f = 60; f < 200; f += 0.25){ const v = at_(f) + at_(1.5*f) + at_(1.99*f); if(v > bv){ bv = v; bf = f; } }
  return 69 + 12*Math.log2(bf/440); }
const rms = (x, a, b)=>{ let s = 0; for(let i = a; i < b; i++) s += x[i]*x[i]; return Math.sqrt(s/Math.max(1, b - a)); };

function cutOne(x, at, max, fade){ const n = Math.min(x.length - at, Math.round(max*SR)), y = x.slice(at, at + n), f = Math.round(fade*SR);
  for(let i = 0; i < f && i < n; i++){ const k = n - 1 - i; y[k] *= 0.5 - 0.5*Math.cos(Math.PI*i/f); } return {y}; }
function cutLoop(x, at, o, f0){ // loop [ls, le): le moved to where the waveform best matches ls (within a period), the last xf faded into the audio before ls
  const ls = Math.round(o.ls*SR), X = Math.round(o.xf*SR), P = Math.round(SR/(f0 || 200)), y0 = x.slice(at); let le = Math.min(y0.length - 2, ls + Math.round(o.len*SR)), bc = -1e9, bl = le;
  for(let d = -P; d <= P; d++){ const e = le + d; let c = 0; for(let i = -256; i < 256; i++) c += y0[ls + i]*y0[e + i]; if(c > bc){ bc = c; bl = e; } } le = bl;
  const y = y0.slice(0, le + Math.round(0.02*SR));
  for(let i = 0; i < X; i++){ const t = i/X, a = Math.cos(t*Math.PI/2), b = Math.sin(t*Math.PI/2); y[le - X + i] = y0[le - X + i]*a + y0[ls - X + i]*b; }
  for(let i = le; i < y.length; i++) y[i] = y[ls + (i - le)]; // the few samples past le repeat the loop's start (decoders read a little past)
  return {y, loopStart: ls/SR, loopEnd: le/SR}; }
function cutSwell(x, o){ let pk = 0, at = 0; for(let i = 0; i < x.length; i++){ const v = Math.abs(x[i]); if(v > pk){ pk = v; at = i; } }
  const a = Math.max(0, at - Math.round(o.pre*SR)), y = x.slice(a, Math.min(x.length, at + Math.round(o.post*SR))), f = Math.round(0.5*SR), g = Math.round(0.3*SR);
  for(let i = 0; i < f && i < y.length; i++) y[y.length - 1 - i] *= 0.5 - 0.5*Math.cos(Math.PI*i/f); for(let i = 0; i < g; i++) y[i] *= i/g;
  return {y, peak: (at - a)/SR}; }

(function main(){
  fetchVsco(); fs.mkdirSync(OUT, {recursive: true});
  const man = {source: 'VS Chamber Orchestra: Community Edition (github.com/sgossner/VSCO-2-CE), CC0 1.0; trimmed, mono, Opus', sr: SR, inst: {}};
  let total = 0, count = 0; const log = [];
  for(const [inst, o] of Object.entries(SET)){
    fs.mkdirSync(path.join(OUT, inst), {recursive: true}); const zones = [];
    for(const [rel, layer, rr, chartRoot] of o.files){
      const x = decode(path.join(VSCO, rel)), at = o.kind === 'swell' ? 0 : onset(x), named = chartRoot || (o.pitch === false || o.spec === 'timp' ? 60 : nameMidi(path.basename(rel)));
      let root = named, note = '';
      if(o.spec){ const m = specPitch(x, at, o.spec); root = Math.round(m*100)/100; note = `spectrum ${m.toFixed(2)}`; }
      else if(o.pitch !== false){ const p = pitch(x, at, named), base = named + 12*(o.oct || 0); if(p){ const k = Math.round((p.midi - base)/12), cents = (p.midi - base - 12*k)*100;
        root = Math.abs(cents) < 45 ? Math.round((base + cents/100)*100)/100 : base; note = `${cents >= 0 ? '+' : ''}${cents.toFixed(0)} c${k ? ` (read ${k > 0 ? '+' : ''}${k} oct)` : ''}`; } }
      const cut = o.kind === 'loop' ? cutLoop(x, at, o, 440*Math.pow(2, (root - 69)/12)) : o.kind === 'swell' ? cutSwell(x, o) : cutOne(x, at, o.max, o.fade);
      const y = cut.y, body = rms(y, 0, Math.min(y.length, Math.round(0.4*SR))) || 1e-6; let pk = 0; for(const v of y) pk = Math.max(pk, Math.abs(v));
      const g = Math.min(0.2/body, 0.97/pk); for(let i = 0; i < y.length; i++) y[i] *= g; // matched body loudness, never over -0.3 dBFS
      const file = `${inst}/${path.basename(rel, '.wav').replace(/[#\s]/g, m=> m === '#' ? 's' : '_')}.ogg`;
      cp.execSync(`ffmpeg -hide_banner -loglevel error -y -f f32le -ar ${SR} -ac 1 -i - -c:a libopus -b:a ${KBPS}k -vbr on -application audio "${path.join(OUT, file)}"`, {input: Buffer.from(y.buffer, y.byteOffset, y.byteLength)});
      const z = {file, root, layer, rr}; if(cut.loopStart != null){ z.loopStart = +cut.loopStart.toFixed(5); z.loopEnd = +cut.loopEnd.toFixed(5); } if(cut.peak != null) z.peak = +cut.peak.toFixed(4);
      const sz = fs.statSync(path.join(OUT, file)).size; z.bytes = sz; zones.push(z); total += sz; count++; log.push(`  ${file.padEnd(40)} root ${String(root).padStart(6)}  ${note.padEnd(18)} ${(y.length/SR).toFixed(2)} s  ${(sz/1024).toFixed(1)} KB`);
    }
    man.inst[inst] = {kind: o.kind, zones};
  }
  fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(man, null, 1));
  fs.writeFileSync(path.join(__dirname, 'manifest.json'), JSON.stringify(man, null, 1)); // the record (roots, loops, sizes) kept with the code; the audio stays out of git
  console.log(log.join('\n')); console.log(`${count} samples, ${(total/1024).toFixed(0)} KB (Opus mono ${KBPS} kbps) in ${OUT}`);
})();
