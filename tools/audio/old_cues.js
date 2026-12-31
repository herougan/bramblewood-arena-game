#!/usr/bin/env node
// 2027-01-01 (package SOUND3): the made cues, dry, as 44.1 kHz float files: the level each recorded take is matched to (tools/audio/build_bank.py --old) and the "before" of the listening page.
//   node tools/audio/old_cues.js <outdir> [name ...]     no names: every "was" in tools/audio/takes.json that is not there yet
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), K = require('../../tests/lib/sfxkit.js'), out = process.argv[2]; fs.mkdirSync(out, {recursive: true});
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'takes.json'), 'utf8')), names = process.argv.slice(3).length ? process.argv.slice(3) : [...new Set(Object.values(T.cues).map(c=> c.was))].filter(n=> !fs.existsSync(path.join(out, n + '.f32')));
const HIT = {hitS: [2, false], hitM: [5, false], hitL: [10, true], hitHQ: [6, true]}, fxv = fs.readFileSync(path.join(K.ROOT, 'bramblewood-fx-v.js'), 'utf8');
for(const n of names){ const w = K.loadSoundKit({sr: 44100, seed: 7}); w.K.uiClick(); w.runTimers(); w.tick(1000); w.ac.currentTime = 0; const from = w.ac.sources.length;
  const line = new RegExp('^  (' + n + '\\(P\\)\\{.*\\}),?$', 'm').exec(fxv); if(!w.K[n] && line) w.K[n] = ()=> vm.runInNewContext('({' + line[1] + '}).' + n, {Math})(w.K.prim); // FX.V's own cues
  if(HIT[n]) n === 'hitHQ' ? w.K.at({closest: ()=> ({}), getBoundingClientRect: ()=> ({left: 0, width: 10})}, ()=> w.K.hitAt(...HIT[n])) : w.K.hitAt(...HIT[n]); else w.K[n]();
  const {dry} = K.mix(w.ac, from, 2), e = K.audibleEnd(dry, 44100); if(!e) throw new Error(n + ': silent'); fs.writeFileSync(path.join(out, n + '.f32'), Buffer.from(dry.slice(0, Math.ceil(e*44100)).buffer)); console.log(n, e.toFixed(3)); }
