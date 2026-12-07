#!/usr/bin/env node
// 2026-12-07 (package SFX1207): a WAV sampler of the main SoundKit cues, rendered offline from the game's own cue code (tests/lib/sfxkit.js mixes
// their baked samples, the bus reverb as a thinned copy of its impulse, the compressor and limiter as a model). Mono 22.05 kHz, 16-bit.
// The ambience beds are live filter graphs and are not in it. Usage: node tools/audio/sfx_sampler.js [out.wav]
'use strict';
const fs = require('fs'), path = require('path');
const K = require('../../tests/lib/sfxkit.js');
const OUT = process.argv[2] || path.join(K.ROOT, 'docs', 'audio', 'sfx1207-sampler.wav');
const SR = 22050, hq = {closest: ()=> ({}), getBoundingClientRect: ()=> ({left: 0, width: 10})};
// [gap before (s), call]: UI, cards, a skirmish's exchange, statuses, castle, the ending
const SEQ = [
  [0.3, k=> k.uiHover()], [0.35, k=> k.uiClick()], [0.35, k=> k.uiClick()], [0.4, k=> k.uiBack()],
  [0.6, k=> k.draw()], [0.3, k=> k.draw()], [0.45, k=> k.cardFlip()], [0.45, k=> k.play()], [0.5, k=> k.buzz()], [0.6, k=> k.gold()],
  [0.7, k=> k.arrowLoose(false)], [0.22, k=> k.arrowThunk(false)], [0.5, k=> k.hitAt(2, false)], [0.25, k=> k.hitAt(3, false)], [0.25, k=> k.hitAt(2, false)], [0.45, k=> k.hitAt(7, true)],
  [0.6, k=> k.dodge()], [0.5, k=> k.clang()], [0.45, k=> k.markArmor()], [0.5, k=> k.shield()], [0.5, k=> k.thornsTone()],
  [0.6, k=> k.poisonApply()], [0.45, k=> k.bubble()], [0.35, k=> k.bubble()], [0.5, k=> k.bleedApply()], [0.45, k=> k.bleedTick()],
  [0.6, k=> k.shockTone()], [0.45, k=> k.boltFire()], [0.4, k=> k.boltIce()], [0.45, k=> k.fireIgnite()], [0.8, k=> k.splash()],
  [0.7, k=> k.healTone()], [1.0, k=> k.overwhelmTone()], [0.7, k=> k.earthquakeTone()], [1.1, k=> k.death()], [0.6, k=> k.trigger()],
  [0.7, k=> k.at(hq, ()=> k.hitAt(4, true))], [0.7, k=> k.at(hq, ()=> k.hitAt(8, true))], [0.8, k=> k.castleCollapse()],
  [1.8, k=> k.victory()], [2.6, k=> k.defeat()],
];
const w = K.loadSoundKit({sr: SR, seed: 12}); w.K.uiClick(); w.runTimers();
const fxh = fs.readFileSync(path.join(K.ROOT, 'bramblewood-fx-h.js'), 'utf8'), cues = fxh.slice(fxh.indexOf('const CUES = {'), fxh.indexOf('\n};', fxh.indexOf('const CUES = {')) + 3);
require('vm').runInNewContext(cues + '\n;Object.keys(CUES).forEach(k=>{ S[k] = (...a)=> CUES[k](S.prim, ...a); });', {S: w.K, Math});
const from = w.ac.sources.length; let t = 0.2;
SEQ.forEach(([gap, call])=>{ t += gap; w.tick(Math.round(gap * 1000)); w.ac.currentTime = t; call(w.K); });
const secs = t + 2.6, {dry, wet} = K.mix(w.ac, from, secs), verb = w.ac.nodes.find(x=> x.kind === 'verb'), rv = K.reverb(wet, verb && verb.buffer);
const out = K.dynamics(dry.map((v, i)=> v + rv[i]), SR, w.DYN);
for(let i = 0; i < out.length; i++) if(out[i] !== out[i]) throw new Error('NaN in the render');
fs.mkdirSync(path.dirname(OUT), {recursive: true}); const buf = K.wav16(out, SR); fs.writeFileSync(OUT, buf);
console.log(`sampler: ${SEQ.length} cues, ${secs.toFixed(1)} s, peak ${K.peak(out).toFixed(3)}, ${(buf.length / 1024).toFixed(0)} KB -> ${path.relative(K.ROOT, OUT)}`);
