// 2026-12-08 (package MUSIC3, owner 23:16 "too sharp to the ear"): how bright a rendered piece is, for tools/audio/music3_sampler.js and
// tests/music3-2026-12-08.js. BRIGHT is page source (added to a Chromium page beside the Songbook): bwBright(buffer, end) gives the buffer's mono
// mix over [0, end) as {hi: the share of its power above 4 kHz, a2: the A-weighted share above 2 kHz (the band the ear finds harsh, weighted
// as it hears loudness), cen: the A-weighted spectral centroid (Hz)}, from Hann frames of 4096 at half overlap.
'use strict';
const BRIGHT = `function bwBright(b, end){ const N = 4096, sr = b.sampleRate, a = b.getChannelData(0), c = b.getChannelData(1), w = new Float64Array(N), re = new Float64Array(N), im = new Float64Array(N), P = new Float64Array(N/2);
  for(let i = 0; i < N; i++) w[i] = 0.5 - 0.5*Math.cos(2*Math.PI*i/N);
  const fft = ()=>{ for(let i = 1, j = 0; i < N; i++){ let bit = N >> 1; for(; j & bit; bit >>= 1) j ^= bit; j ^= bit; if(i < j){ let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for(let len = 2; len <= N; len <<= 1){ const ang = -2*Math.PI/len, wr = Math.cos(ang), wi = Math.sin(ang); for(let i = 0; i < N; i += len){ let cr = 1, ci = 0; for(let k = 0; k < len/2; k++){
      const ur = re[i + k], ui = im[i + k], vr = re[i + k + len/2]*cr - im[i + k + len/2]*ci, vi = re[i + k + len/2]*ci + im[i + k + len/2]*cr;
      re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len/2] = ur - vr; im[i + k + len/2] = ui - vi; const nr = cr*wr - ci*wi; ci = cr*wi + ci*wr; cr = nr; } } } };
  for(let s = 0; s + N <= end; s += N/2){ for(let i = 0; i < N; i++){ re[i] = (a[s + i] + c[s + i])*0.5*w[i]; im[i] = 0; } fft(); for(let k = 1; k < N/2; k++) P[k] += re[k]*re[k] + im[k]*im[k]; }
  // A-weighting (IEC 61672) as the ear hears loudness: the bass counts far less, 1-5 kHz fully
  const aw = f=>{ const f2 = f*f, r = 12194*12194*f2*f2/((f2 + 20.6*20.6)*Math.sqrt((f2 + 107.7*107.7)*(f2 + 737.9*737.9))*(f2 + 12194*12194)); return r*r; };
  let tot = 0, hi = 0, atot = 0, ahi = 0, acen = 0; for(let k = 1; k < N/2; k++){ const f = k*sr/N; if(f < 20) continue; tot += P[k]; if(f >= 4000) hi += P[k]; const q = P[k]*aw(f); atot += q; acen += f*q; if(f >= 2000) ahi += q; }
  return {hi: hi/(tot || 1), a2: ahi/(atot || 1), cen: acen/(atot || 1)}; }`;
module.exports = {BRIGHT};
