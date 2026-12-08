#!/usr/bin/env node
// 2026-12-07 (package SFX1207): a WAV sampler of the main SoundKit cues, rendered offline from the game's own cue code (tests/lib/sfxkit.js mixes
// their baked samples, the bus reverb as a thinned copy of its impulse, the compressor and limiter as a model). Mono 22.05 kHz, 16-bit.
// The ambience beds are live filter graphs and are not in it. Usage: node tools/audio/sfx_sampler.js [--sfx2 | --sfx3 | --sfx4] [out.wav]
// 2026-12-07 (package SFX2): --sfx2 renders SFX2's cues (triggers, statuses, Swarm, keywords, field one-shots) to docs/audio/sfx2-sampler.wav.
// 2026-12-07 (package SFX3): --sfx3 renders the cues outside the fight (packs, Forge, progress, map, shop, deck, the soft nope) to docs/audio/sfx3-sampler.wav.
// 2026-12-08 (package SFX4): --sfx4 renders the skills' own cues by family (projectiles, water, earth, predators, light / mind, body) to docs/audio/sfx4-sampler.wav.
'use strict';
const fs = require('fs'), path = require('path');
const K = require('../../tests/lib/sfxkit.js');
const SFX2 = process.argv.includes('--sfx2'), SFX3 = process.argv.includes('--sfx3'), SFX4 = process.argv.includes('--sfx4'), ARGS = process.argv.slice(2).filter(a=> !a.startsWith('--'));
const OUT = ARGS[0] || path.join(K.ROOT, 'docs', 'audio', SFX4 ? 'sfx4-sampler.wav' : SFX3 ? 'sfx3-sampler.wav' : SFX2 ? 'sfx2-sampler.wav' : 'sfx1207-sampler.wav');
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
// SFX2's set: the four trigger cues, the statuses (dark then bright), Swarm, the keywords (each after a hit or the event it rides), the six field families
const SEQ2 = [
  [0.3, k=> k.trigRise()], [0.45, k=> k.trigWisp()], [0.45, k=> k.trigClash()], [0.45, k=> k.trigStruck()],
  [0.7, k=> k.witherTone()], [0.5, k=> k.witherTickTone()], [0.45, k=> k.frightTone()], [0.5, k=> k.chokeTone()],
  [0.6, k=> k.wakeTone()], [0.45, k=> k.douseTone()], [0.45, k=> k.rollTone()], [0.5, k=> k.resistTone()],
  [0.7, k=> k.hitAt(3, false)], [0.12, k=> k.swarmBuzz()], [0.45, k=> k.swarmBuzz()],
  [0.7, k=> k.flySwoop()], [0.17, k=> k.hitAt(2, false)], [0.6, k=> k.windGust('tail')], [0.55, k=> k.windGust('head')], [0.55, k=> k.windGust('cross')],
  [0.6, k=> k.hitAt(5, false)], [0.05, k=> k.bulldozeRumble()], [0.6, k=> k.volley()], [0.35, k=> k.arrowThunk(false)],
  [0.9, k=> k.fieldWind()], [1.3, k=> k.fieldWater()], [1.3, k=> k.fieldHeat()], [1.3, k=> k.fieldCold()], [1.3, k=> k.fieldSpores()], [1.3, k=> k.fieldStone()],
];
// SFX3's set: a pack (buy, tear, a reveal of each rarity band, a new card), the Forge, progress, the map, shop and rewards, the deck, the nope
const SEQ3 = [
  [0.3, k=> k.coinRegister()], [0.8, k=> k.tapeRip()], [0.5, k=> k.cardFlip()], [0.02, k=> k.packReveal(1)], [0.7, k=> k.cardFlip()], [0.02, k=> k.packReveal(4)],
  [0.7, k=> k.cardFlip()], [0.02, k=> k.packReveal(7)], [0.8, k=> k.cardFlip()], [0.02, k=> k.packReveal(11)], [1.4, k=> k.newCard()],
  [0.8, k=> k.forgeUpgrade()], [0.8, k=> k.disenchant()], [0.7, k=> k.xpFill()], [0.7, k=> k.achievement()],
  [0.8, k=> k.nodeUnlock()], [0.6, k=> k.mapOpen()], [1.5, k=> k.mapUnroll()], [0.8, k=> k.merchantBell()], [0.7, k=> k.rewardClaim()], [0.8, k=> k.energyRefill()],
  [0.8, k=> k.deckSave()], [0.6, k=> k.deny()], [0.5, k=> k.deny()],
];
// SFX4's set, by family: Snipe, Electricity | Wave, Delivery, Nursing, Frostbite | Landslide, Excavate | Pounce (then its hit), On Kill, Pack |
// Intimidate (then the cut hit), Daunt | Regenerate, Cure, Guardian (with the hit it takes), Poison Barbs
const SEQ4 = [
  [0.3, k=> k.snipeShot()], [0.35, k=> k.arrowThunk(false)], [0.6, k=> k.arcZap()],
  [0.8, k=> k.waveSurge()], [0.6, k=> k.deliveryDrop()], [0.55, k=> k.nurseMend()], [0.55, k=> k.frostNip()],
  [0.8, k=> k.landslideRumble()], [0.6, k=> k.excavateDig()],
  [0.8, k=> k.pounceLeap()], [0.2, k=> k.hitAt(3, false)], [0.55, k=> k.killSnap()], [0.5, k=> k.packYip()],
  [0.8, k=> k.intimidateGlare()], [0.16, k=> k.hitAt(1, false)], [0.55, k=> k.dauntShiver()],
  [0.8, k=> k.regenPulse()], [0.6, k=> k.cureRinse()], [0.55, k=> k.guardianBlock()], [0.04, k=> k.hitAt(2, false)], [0.55, k=> k.barbsSting()],
];
const w = K.loadSoundKit({sr: SR, seed: 12}); w.K.uiClick(); w.runTimers();
const fxh = fs.readFileSync(path.join(K.ROOT, 'bramblewood-fx-h.js'), 'utf8'), cues = fxh.slice(fxh.indexOf('const CUES = {'), fxh.indexOf('\n};', fxh.indexOf('const CUES = {')) + 3);
require('vm').runInNewContext(cues + '\n;Object.keys(CUES).forEach(k=>{ S[k] = (...a)=> CUES[k](S.prim, ...a); });', {S: w.K, Math});
// FX.V's cue tables, installed as the game does (a name SoundKit already has keeps its own)
const fxv = fs.readFileSync(path.join(K.ROOT, 'bramblewood-fx-v.js'), 'utf8'), v0 = fxv.indexOf('const CUES = {'); let vcues = fxv.slice(v0, fxv.indexOf('\n};', v0) + 3);
for(let i = fxv.indexOf('Object.assign(CUES, {', v0); i > 0; i = fxv.indexOf('Object.assign(CUES, {', i + 1)) vcues += '\n' + fxv.slice(i, fxv.indexOf('\n});', i) + 4);
require('vm').runInNewContext(vcues + '\n;Object.keys(CUES).forEach(k=>{ if(typeof S[k] !== "function") S[k] = (...a)=> CUES[k](S.prim, ...a); });', {S: w.K, Math});
const from = w.ac.sources.length; let t = 0.2;
const LIST = SFX4 ? SEQ4 : SFX3 ? SEQ3 : SFX2 ? SEQ2 : SEQ;
LIST.forEach(([gap, call])=>{ t += gap; w.tick(Math.round(gap * 1000)); w.ac.currentTime = t; call(w.K); });
const secs = t + 2.6, {dry, wet} = K.mix(w.ac, from, secs), verb = w.ac.nodes.find(x=> x.kind === 'verb'), rv = K.reverb(wet, verb && verb.buffer);
const out = K.dynamics(dry.map((v, i)=> v + rv[i]), SR, w.DYN);
for(let i = 0; i < out.length; i++) if(out[i] !== out[i]) throw new Error('NaN in the render');
fs.mkdirSync(path.dirname(OUT), {recursive: true}); const buf = K.wav16(out, SR); fs.writeFileSync(OUT, buf);
console.log(`sampler: ${LIST.length} cues, ${secs.toFixed(1)} s, peak ${K.peak(out).toFixed(3)}, ${(buf.length / 1024).toFixed(0)} KB -> ${path.relative(K.ROOT, OUT)}`);
