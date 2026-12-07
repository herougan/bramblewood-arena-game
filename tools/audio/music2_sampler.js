#!/usr/bin/env node
// 2026-12-07 (package MUSIC2): docs/audio/music2-sampler.wav, an excerpt of each Songbook piece rendered by the game's own renderer in headless
// Chromium (tests/lib/music2kit.js), at its common loudness, mono 22.05 kHz, faded in and out. Usage: node tools/audio/music2_sampler.js [out.wav]
'use strict';
const fs = require('fs'), path = require('path');
const M = require('../../tests/lib/music2kit.js'), K = require('../../tests/lib/sfxkit.js');
const OUT = process.argv[2] || path.join(M.ROOT, 'docs/audio/music2-sampler.wav'), SR = 22050;
const CUTS = [['menu', 0, 7], ['road', 12.4, 7], ['camp', 9.2, 7], ['battle', 15.2, 6], ['boss', 14.5, 6], ['victory', 0, 99], ['defeat', 0, 99]]; // [piece, from s, seconds]
(async ()=>{
  const kit = await M.open(), parts = [];
  for(const [key, from, secs] of CUTS){
    const arr = await kit.page.evaluate(async ([key, from, secs, SR])=>{
      const r = await Music2.render(key), b = r.buf, a = b.getChannelData(0), c = b.getChannelData(1), sr = b.sampleRate, n = Math.min(Math.floor(secs*SR), Math.floor((b.length/sr - from)*SR)), out = new Float32Array(n), fade = Math.floor(0.4*SR);
      for(let i = 0; i < n; i++){ const p = from*sr + i*sr/SR, k = Math.floor(p), f = p - k, at = j=> (a[j % b.length] + c[j % b.length])/2; out[i] = (at(k)*(1 - f) + at(k + 1)*f)*r.gain*0.9*Math.min(1, i/fade, r.loop ? (n - i)/fade : 1); }
      return Array.from(out); }, [key, from, secs, SR]);
    parts.push(Float32Array.from(arr), new Float32Array(Math.floor(0.3*SR)));
    console.log(`  ${key}: ${(parts[parts.length - 2].length/SR).toFixed(1)} s`);
  }
  await kit.close();
  const all = new Float32Array(parts.reduce((a, p)=> a + p.length, 0)); let o = 0; parts.forEach(p=>{ all.set(p, o); o += p.length; });
  fs.writeFileSync(OUT, K.wav16(all, SR));
  console.log(`wrote ${path.relative(M.ROOT, OUT)}: ${(all.length/SR).toFixed(1)} s, ${(fs.statSync(OUT).size/1e6).toFixed(2)} MB`);
})().catch(e=>{ console.error(e); process.exit(1); });
