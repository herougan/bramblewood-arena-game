#!/usr/bin/env node
// 2027-01-01 (package SOUND3): each recorded instrument against the made voice it stands in for, at the notes the pieces play: A-weighted level and brightness. The levels in VOICE (bramblewood-sound3.js) come from it.
//   bash tools/pipeline/locked.sh --class test node tools/audio/voice_levels.js
'use strict';
const S = require('../../tests/lib/sound3kit.js');
(async()=>{ const k = await S.open(); const rows = await k.page.evaluate(async()=>{ const notes = {}, out = {}; Object.keys(SONGBOOK).forEach(p=> Music2.arrange(p).ev.forEach(e=> (notes[e.inst] = notes[e.inst] || []).push(e)));
    const A = f=>{ const q = f*f; return 12194**2*q*q/((q + 20.6**2)*Math.sqrt((q + 107.7**2)*(q + 737.9**2))*(q + 12194**2))*1.2589; };
    const level = async(play, e)=>{ const sr = 32000, N = 32768, oc = new OfflineAudioContext(1, N, sr); const nz = oc.createBuffer(1, sr, sr), z = nz.getChannelData(0); for(let i = 0; i < sr; i++) z[i] = Math.random()*2 - 1; play(oc, oc.destination, 0.01, e.f, Math.min(e.d, 0.8), e.v, nz);
      const x = (await oc.startRendering()).getChannelData(0), re = Float64Array.from(x), im = new Float64Array(N); let pw = 0, cen = 0;
      for(let i = 1, j = 0; i < N; i++){ let q = N >> 1; for(; j & q; q >>= 1) j ^= q; j ^= q; if(i < j){ const z = re[i]; re[i] = re[j]; re[j] = z; } } // radix-2 FFT
      for(let len = 2; len <= N; len <<= 1) for(let k = 0; k < len/2; k++){ const wr = Math.cos(2*Math.PI*k/len), wi = -Math.sin(2*Math.PI*k/len); for(let i = k; i < N; i += len){ const b = i + len/2, vr = re[b]*wr - im[b]*wi, vi = re[b]*wi + im[b]*wr; re[b] = re[i] - vr; im[b] = im[i] - vi; re[i] += vr; im[i] += vi; } }
      for(let b = 1; b < N/2; b++){ const f = b*sr/N, p = (re[b]*re[b] + im[b]*im[b])*A(f)**2; pw += p; cen += p*f; } return [10*Math.log10(pw + 1e-12), cen/(pw || 1)]; };
    for(const inst of Object.keys(notes)){ const ev = notes[inst].slice().sort((a, b)=> a.f - b.f), pick = [.15, .5, .85].map(q=> ev[Math.floor(q*(ev.length - 1))]), zones = SOUND_BANK.notes.zones[inst]; if(!zones){ out[inst] = 'made voice only'; continue; }
      const real = Sound3.voice(inst, zones), dice = ()=> .5; let r = []; for(const e of pick){ const a = await level(Music2.voices[inst], e), b = await level((c, o, t, f, d, v)=> real(c, o, t, f, d, v, dice), e); r.push([Math.round(69 + 12*Math.log2(e.f/440)), +(b[0] - a[0]).toFixed(1), Math.round(a[1]), Math.round(b[1])]); } out[inst] = r; } return out; });
  Object.entries(rows).forEach(([i, r])=> console.log(i.padEnd(10), typeof r === 'string' ? r : r.map(q=> `midi ${q[0]}: ${q[1] > 0 ? '+' : ''}${q[1]} dB, ${q[2]} -> ${q[3]} Hz`).join(' | '), typeof r === 'string' ? '' : '  mean ' + (r.reduce((a, q)=> a + q[1], 0)/r.length).toFixed(1))); console.log(k.errors.join('\n')); await k.close(); })().catch(e=>{ console.error(e); process.exit(1); });
