#!/usr/bin/env node
// 2027-01-01 (package SOUND3): the made cues, dry, as 44.1 kHz float files: the level each recorded take is matched to (tools/audio/build_bank.py --old) and the "before" of the listening page.
//   node tools/audio/old_cues.js <outdir> [name ...]     no names: every "was" in tools/audio/takes.json that is not there yet
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), K = require('../../tests/lib/sfxkit.js'), out = process.argv[2]; fs.mkdirSync(out, {recursive: true});
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'takes.json'), 'utf8')), names = process.argv.slice(3).length ? process.argv.slice(3) : [...new Set(Object.values(T.cues).map(c=> c.was))].filter(n=> !fs.existsSync(path.join(out, n + '.f32')));
const HIT = {hitS: [2, false], hitM: [5, false], hitL: [10, true], hitHQ: [6, true]}, fxv = ['v', 'h'].map(f=> fs.readFileSync(path.join(K.ROOT, 'bramblewood-fx-' + f + '.js'), 'utf8')).join('\n');
// 2027-01-01 (SOUND5): a cue of the effect files (FX.V, FX.H) wherever it stands in its table, with the three shorthands some of them use
const help = (/^const [^\n]*\bhiss = [^\n]*$/m.exec(fxv) || [''])[0], cueSrc = n=>{ const m = new RegExp('[\\s,{]' + n + '\\(P[^)]*\\)\\{').exec(fxv); if(!m) return null; let i = m.index + m[0].length, d = 1; while(d){ const c = fxv[i++]; if(c === '{') d++; else if(c === '}') d--; } return fxv.slice(m.index + 1, i); };
for(const n of names){ const w = K.loadSoundKit({sr: 44100, seed: 7}); w.K.uiClick(); w.runTimers(); w.tick(1000); w.ac.currentTime = 0; const from = w.ac.sources.length;
  const src = w.K[n] ? null : cueSrc(n); if(src) w.K[n] = ()=> vm.runInNewContext(help + ';({' + src + '}).' + n, {Math, Object})(w.K.prim); // FX.V's own cues
  if(HIT[n]) n === 'hitHQ' ? w.K.at({closest: ()=> ({}), getBoundingClientRect: ()=> ({left: 0, width: 10})}, ()=> w.K.hitAt(...HIT[n])) : w.K.hitAt(...HIT[n]); else w.K[n]();
  const {dry} = K.mix(w.ac, from, 2), e = K.audibleEnd(dry, 44100); if(!e) throw new Error(n + ': silent'); fs.writeFileSync(path.join(out, n + '.f32'), Buffer.from(dry.slice(0, Math.ceil(e*44100)).buffer)); console.log(n, e.toFixed(3)); }
