#!/usr/bin/env node
// 2026-12-24 (package CHESTVID1, owner 12-24 02:35: chest-opening videos to review): the chest lab (tools/chest-lab) stays filmable and honest.
//   1. its cards are the game's: names and rarities as canonical/cards.json, art in art/cards
//   2. the twelve chest clips share no chest, roll or big win; every clip is 6-12 s, its key frames inside it
//   3. every cue a clip plays is a known recipe, inside the clip; one clip's sound renders to a WAV
//   4. every clip's draw(t) runs every 0.05 s on a stub canvas without a throw or a NaN position
//   5. the lab stays out of the game bundle
// No browser and nothing written (render.js films; tests write nothing here).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), LAB = path.join(ROOT, 'tools/chest-lab');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
// a stub canvas: every call is a no-op; a drawing call with a non-finite number is recorded
const nan = [];
const ctx2d = new Proxy({}, {get:(o, k)=> k === 'createLinearGradient' || k === 'createRadialGradient' ? ()=> ({addColorStop(){}}) : k === 'measureText' ? ()=> ({width:10}) :
  (o[k] !== undefined ? o[k] : (...a)=>{ if(['fillRect', 'drawImage', 'arc', 'moveTo', 'lineTo', 'translate', 'ellipse', 'strokeText', 'fillText'].includes(k) && a.some(v=> typeof v === 'number' && !isFinite(v))) nan.push(k); }),
  set:(o, k, v)=>{ o[k] = v; return true; }});
const canvas = ()=> ({width:0, height:0, getContext:()=> ctx2d, style:{}, addEventListener(){}, toDataURL:()=> 'data:,'});
const G = {document:{getElementById:()=> canvas(), createElement:()=> canvas(), fonts:{add(){}}}, location:{search:''}, URLSearchParams, Image:function(){ this.naturalWidth = 0; this.addEventListener = ()=>{}; },
  FontFace:function(){ this.load = ()=> Promise.resolve(); }, btoa, performance, console, Math, setTimeout};
G.window = G; vm.createContext(G);
const html = fs.readFileSync(path.join(LAB, 'index.html'), 'utf8'), scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m=> m[1]).filter(s=> !s.startsWith('../'));
ok(scripts[0] === 'lab.js' && scripts.length === 19, 'index.html loads lab.js and 18 clips (' + scripts.length + ' scripts)');
scripts.forEach(s=>{ const f = path.join(LAB, s); ok(fs.existsSync(f), s + ' exists'); if(fs.existsSync(f)) vm.runInContext(fs.readFileSync(f, 'utf8'), G, {filename:s}); });
const L = G.L;
// ---- 1. cards
const canon = new Map(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/cards.json'), 'utf8')).map(c=> [c.id, c]));
Object.entries(L.CARDS).forEach(([id, [name, r]])=>{ const c = canon.get(id); ok(c && c.name === name && c.rarity === r, `card ${id}: "${name}" (${r}) as cards.json has it${c ? ` ("${c.name}", ${c.rarity})` : ' (missing)'}`);
  ok(fs.existsSync(path.join(ROOT, 'art/cards', id + '.png')), `card ${id} has art`); });
// ---- 2. the set
const clips = L.order.map(id=> L.clips[id]), chests = clips.filter(d=> typeof d.n === 'number');
ok(chests.length === 12 && clips.length - chests.length === 6, '12 chest clips and 6 dopamine clips');
['chest', 'roll', 'win'].forEach(k=> ok(new Set(chests.map(d=> d[k])).size === 12, `no two chest clips share a ${k}`));
ok(new Set(clips.map(d=> String(d.n))).size === clips.length, 'clip numbers are unique');
clips.forEach(d=>{ ok(d.dur >= 6 && d.dur <= 12, `${d.id}: ${d.dur} s (6-12)`); ok(d.key.length >= 3 && d.key.every(t=> t > 0 && t < d.dur), `${d.id}: key frames inside the clip`); });
// ---- 3. sound
clips.forEach(d=>{ if(d.init) d.init(); const cues = d.cues ? d.cues() : []; const bad = cues.filter(c=> !L.SND[c[1]] || !(c[0] >= 0 && c[0] <= d.dur));
  ok(cues.length > 0 && !bad.length, `${d.id}: ${cues.length} cues, all known and inside the clip${bad.length ? ' (bad: ' + bad.slice(0, 3).map(c=> c[1] + '@' + c[0]).join(', ') + ')' : ''}`); });
{ L.cur = L.clips['superbonk']; L.errors.length = 0; const wav = Buffer.from(L.wav(), 'base64'); ok(wav.slice(0, 4).toString() === 'RIFF' && wav.length > 44 + 48000 * 4 * 6, 'a clip\'s sound renders to a stereo 48 kHz WAV of its length'); ok(!L.errors.length, 'no sound errors'); }
// ---- 4. drawing
clips.forEach(d=>{ L.cur = d; nan.length = 0; let err = null;
  for(let t = 0; t <= d.dur + 1e-9 && !err; t += .05){ try{ L.frame(t); }catch(e){ err = `t=${t.toFixed(2)} ${e.message}`; } }
  ok(!err && !nan.length, `${d.id}: draws every 0.05 s${err ? ' (throws: ' + err + ')' : ''}${nan.length ? ' (NaN in ' + [...new Set(nan)].join(', ') + ')' : ''}`); });
// ---- 5. not in the game
ok(!/chest-lab/.test(fs.readFileSync(path.join(ROOT, 'assemble_arena.py'), 'utf8')), 'assemble_arena.py does not bundle the chest lab');
console.log(`chestlab: ${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
