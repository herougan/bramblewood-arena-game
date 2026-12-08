#!/usr/bin/env node
// 2026-12-08 (package MUSIC3, owner 23:16 "too sharp to the ear ... sounds like sawtooth sawing my ears"): docs/audio/music3-sampler.wav, before / after.
// About 20 s of each theme (fight, boss, map, camp), first with the MUSIC2 voices (arena_app.js at --before, default f96c1048d, the batch head
// MUSIC3 started from), then with this tree's voices: the same bars, each at its common loudness, mono 22.05 kHz. It prints each piece's
// brightness, before and after: the share of its energy above 4 kHz, the A-weighted share above 2 kHz (the band the ear finds harsh, weighted
// as it hears loudness) and its A-weighted spectral centroid (whole loop, 32 kHz render, Hann frames of 4096).
// Usage: node tools/audio/music3_sampler.js [--before <rev>] [--parts] [out.wav]   (--parts: each part's brightness too, no wav)
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const M = require('../../tests/lib/music2kit.js'), K = require('../../tests/lib/sfxkit.js'), {BRIGHT} = require('./brightness.js');
const arg = (k, d)=>{ const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const REV = arg('--before', 'f96c1048d'), PARTS = process.argv.includes('--parts');
const OUT = process.argv.slice(2).filter((a, i, all)=> !a.startsWith('--') && all[i - 1] !== '--before').pop() || path.join(M.ROOT, 'docs/audio/music3-sampler.wav'), SR = 22050;
const CUTS = [['battle', 10.5], ['boss', 9], ['road', 12.4], ['camp', 27.4]], SECS = 20; // [piece, from s]: the fuller sections of each
const KEYS = ['menu', 'road', 'camp', 'battle', 'boss', 'victory', 'defeat'];

async function page(browser, app){ const p = await browser.newPage(); await p.setContent('<html><body></body></html>');
  await p.addScriptTag({content: M.block(app) + '\n;window.Music2 = Music2; window.SONGBOOK = SONGBOOK;\n' + BRIGHT}); return p; }
const measure = (p, key, part)=> p.evaluate(async ([key, part])=>{ const r = await Music2.render(key, part ? {part} : {}); return bwBright(r.buf, r.loop ? r.N : r.buf.length); }, [key, part || null]);
// SECS s of a piece from `from`, mono SR, at its common loudness, faded in and out
const excerpt = (p, key, from)=> p.evaluate(async ([key, from, secs, SR])=>{
  const r = await Music2.render(key), b = r.buf, a = b.getChannelData(0), c = b.getChannelData(1), sr = b.sampleRate, n = Math.floor(secs*SR), out = new Float32Array(n), fade = Math.floor(0.4*SR), len = r.loop ? r.N : b.length;
  for(let i = 0; i < n; i++){ const q = from*sr + i*sr/SR, k = Math.floor(q), f = q - k, at = j=> (a[j % len] + c[j % len])/2; out[i] = (at(k)*(1 - f) + at(k + 1)*f)*r.gain*0.9*Math.min(1, i/fade, (n - i)/fade); }
  return Array.from(out); }, [key, from, SECS, SR]);
const pct = x=> (100*x).toFixed(2) + '%';

(async ()=>{
  const pw = M.playwright(), exe = M.chromium(); if(!pw || !exe) throw new Error(!pw ? 'no playwright' : 'no Chromium (set BW_CHROMIUM)');
  const before = cp.execSync(`git show ${REV}:arena_app.js`, {cwd: M.ROOT, maxBuffer: 1 << 30}).toString(), after = fs.readFileSync(path.join(M.ROOT, 'arena_app.js'), 'utf8');
  const browser = await pw.chromium.launch({executablePath: exe}), pb = await page(browser, before), pa = await page(browser, after);
  console.log(`brightness, whole loops (before = ${REV}, after = this tree): energy above 4 kHz, A-weighted energy above 2 kHz, A-weighted centroid`);
  const rows = [];
  for(const key of KEYS){ const b = await measure(pb, key), a = await measure(pa, key); rows.push({key, b, a});
    console.log(`  ${key.padEnd(8)} above 4 kHz ${pct(b.hi).padStart(7)} -> ${pct(a.hi).padStart(7)}   A-wtd above 2 kHz ${pct(b.a2).padStart(7)} -> ${pct(a.a2).padStart(7)}   centroid ${b.cen.toFixed(0).padStart(5)} -> ${a.cen.toFixed(0).padStart(5)} Hz`);
    if(PARTS){ const parts = [...new Set((await pa.evaluate(k=> Music2.arrange(k, false).ev.map(e=> e.part.replace(/^pad[LR]$/, 'pad')), key)))];
      for(const part of parts){ const pb1 = await measure(pb, key, part), pa1 = await measure(pa, key, part); console.log(`      ${part.padEnd(8)} ${pct(pb1.hi).padStart(7)} -> ${pct(pa1.hi).padStart(7)}   ${pct(pb1.a2).padStart(7)} -> ${pct(pa1.a2).padStart(7)}   ${pb1.cen.toFixed(0).padStart(5)} -> ${pa1.cen.toFixed(0).padStart(5)} Hz`); } } }
  const mean = (w, f)=> rows.filter(r=> w.includes(r.key)).reduce((s, r)=> s + f(r), 0)/w.length, four = CUTS.map(c=> c[0]);
  [['fight, boss, map, camp', four], ['all seven', KEYS]].forEach(([name, w])=> console.log(`  mean of ${name}: above 4 kHz ${pct(mean(w, r=> r.b.hi))} -> ${pct(mean(w, r=> r.a.hi))}, A-wtd above 2 kHz ${pct(mean(w, r=> r.b.a2))} -> ${pct(mean(w, r=> r.a.a2))}, centroid ${mean(w, r=> r.b.cen).toFixed(0)} -> ${mean(w, r=> r.a.cen).toFixed(0)} Hz`));
  if(PARTS){ await browser.close(); return; }
  const parts = [], gap = s=> new Float32Array(Math.floor(s*SR));
  for(const [key, from] of CUTS){ parts.push(Float32Array.from(await excerpt(pb, key, from)), gap(0.6), Float32Array.from(await excerpt(pa, key, from)), gap(1.2)); console.log(`  sampler: ${key} from ${from} s, ${SECS} s before then ${SECS} s after`); }
  await browser.close();
  const all = new Float32Array(parts.reduce((s, p)=> s + p.length, 0)); let o = 0; parts.forEach(p=>{ all.set(p, o); o += p.length; });
  fs.writeFileSync(OUT, K.wav16(all, SR));
  console.log(`wrote ${path.relative(M.ROOT, OUT)}: ${(all.length/SR).toFixed(1)} s, ${(fs.statSync(OUT).size/1e6).toFixed(2)} MB`);
})().catch(e=>{ console.error(e); process.exit(1); });
