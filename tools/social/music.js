#!/usr/bin/env node
// 2026-12-09 (package SOCIAL1): the game's own music for a social cut. Renders one piece of the in-game Songbook (arena_app.js MUSIC2 block, the
// player the game uses, through tests/lib/music2kit.js as tools/audio/music3_sampler.js does) to a 16-bit stereo WAV, looped to length, at the
// piece's common loudness. tools/social/edit.py loudness-normalises it with the cut.
//   node tools/social/music.js --piece battle --secs 30 --from 0 --out /home/claude/social1-out/p01/music.wav
//   pieces: menu road camp battle boss victory defeat
'use strict';
const fs = require('fs'), path = require('path');
const M = require('../../tests/lib/music2kit.js');
const arg = (k, d)=>{ const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const piece = arg('piece', 'battle'), secs = Number(arg('secs', 30)), from = Number(arg('from', 0)), out = path.resolve(arg('out', `/home/claude/social1-out/music-${piece}.wav`));
function wavStereo(L, R, sr){ const n = L.length, b = Buffer.alloc(44 + n * 4);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
  for(let i = 0; i < n; i++){ b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(L[i] * 32767))), 44 + i * 4); b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(R[i] * 32767))), 46 + i * 4); }
  return b; }
(async()=>{
  const pw = M.playwright(), exe = M.chromium(); if(!pw || !exe){ console.error('needs playwright and chromium'); process.exit(2); }
  const browser = await pw.chromium.launch({executablePath: exe}); const p = await browser.newPage();
  await p.setContent('<html><body></body></html>'); await p.addScriptTag({content: M.block() + '\n;window.Music2 = Music2;\n'});
  const r = await p.evaluate(async ([key, from, secs])=>{ const r = await Music2.render(key), b = r.buf, sr = b.sampleRate, len = r.loop ? r.N : b.length;
    const a = b.getChannelData(0), c = b.numberOfChannels > 1 ? b.getChannelData(1) : a, n = Math.floor(secs * sr), L = new Array(n), R = new Array(n), g = (r.gain || 1) * 0.9;
    for(let i = 0; i < n; i++){ const j = Math.floor(from * sr + i); const k = r.loop ? j % len : Math.min(j, b.length - 1); L[i] = +(a[k] * g).toFixed(5); R[i] = +(c[k] * g).toFixed(5); }
    return {sr, L, R, loop: !!r.loop, len: len / sr}; }, [piece, from, secs]);
  await browser.close();
  fs.mkdirSync(path.dirname(out), {recursive: true}); fs.writeFileSync(out, wavStereo(r.L, r.R, r.sr));
  console.log(`${piece}: ${secs}s from ${from}s (${r.loop ? 'loop of ' + r.len.toFixed(1) + 's' : 'one-shot'}, ${r.sr} Hz) -> ${out}`);
})().catch(e=>{ console.error(e); process.exit(1); });
