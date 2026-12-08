#!/usr/bin/env node
// 2026-12-08 (package MUSIC3, owner 23:16 "Our Chiptune is too sharp to the ear. Can you use a gentler wave? It sounds like sawtooth sawing my
// ears.", 23:31 "Only some of them sound really jarring (chiptune sawtooth)", 23:32 "The songs should slowly transition into each other"):
//   1. the source: no saw or square oscillator anywhere in the music (the MUSIC2 block and the Songbook player)
//   2. the voices (Music2.voices) on a recording Web Audio stand-in, at the notes the arrangements give them: every oscillator is a sine, a
//      triangle or a soft wave (harmonics 5 and up under 1% of its power, 8 harmonics at most); the voices that were saws or squares (strings,
//      pad, oboe, clarinet, horn, lute) pass a lowpass at 3 kHz or under (Q 1 at most), swell in over 15 ms or more, are under 1% of their peak
//      when each source stops (no click) and report silence only once their last source stopped
//   3. the crossfade (Songbook on the stand-in): the incoming song glides in on a sine while the outgoing glides out on a cosine, together and
//      over the same 2-3 s (their power sums to one); about 0.8 s as a fight starts; a change mid-fade goes on from where the gain is (no jump);
//      the sliders and Reduced sound work through it; the results duck glides; faded songs stop and unplug, so voices never pile up
//   4. the renders (headless Chromium, as MUSIC2's; "render part not run" without it): each piece's energy above 4 kHz and its A-weighted
//      energy above 2 kHz (tools/audio/brightness.js) stay under their caps
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const M = require('./lib/music2kit.js'), K = require('./lib/sfxkit.js');
const ROOT = M.ROOT, rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const app = rd('arena_app.js'), KEYS = ['menu', 'road', 'camp', 'battle', 'boss', 'victory', 'defeat'];
ok(/music3-2026-12-08/.test(rd('tests/run-all.sh')), 'run-all.sh lists this test');
ok(/Package MUSIC3/.test(rd('docs/CHANGELOG.md')), 'CHANGELOG entry');

// ---- 1. the source
const MUSIC = app.slice(app.indexOf('\n// ---- Music (2026-12-07, package MUSIC2)'), app.indexOf('\n})();\n', app.indexOf('\nconst Songbook = (()=>{')));
ok(MUSIC.length > 5000 && !/['"](sawtooth|square)['"]/.test(MUSIC), '1. no sawtooth or square oscillator in the music');

// ---- 2. the voices
const ctx = {}; vm.createContext(ctx); vm.runInContext(M.block(app) + '\n;this.Music2 = Music2;', ctx);
const {Music2} = ctx, V = Music2.voices || {};
const SOFTENED = ['strings', 'pad', 'oboe', 'clarinet', 'horn', 'lute'];
ok(SOFTENED.every(k=> typeof V[k] === 'function') && Object.keys(V).length >= 15, `2. the voices are exported (${Object.keys(V).join(', ')})`);
function stand(){ const ac = K.mockCtx(32000), mk = ac.createOscillator; ac.waves = [];
  ac.createOscillator = ()=>{ const o = mk(); o.setPeriodicWave = w=>{ o.type = 'custom'; o.wave = w; }; return o; };
  ac.createPeriodicWave = (re, im)=>{ const w = {re: Array.from(re), im: Array.from(im)}; ac.waves.push(w); return w; }; return ac; }
// an AudioParam's timeline from its recorded calls (cancelScheduledValues drops events at or after its time; a ramp's time is its end) and its value at T
function timeline(calls){ const ev = []; calls.forEach(([k, x, t, tau])=>{ if(k === 'cancelScheduledValues'){ for(let i = ev.length - 1; i >= 0; i--) if(ev[i].t >= x - 1e-12) ev.splice(i, 1); } else ev.push({k, x, t, tau}); });
  return ev.map((e, i)=> [e, i]).sort((a, b)=> a[0].t - b[0].t || a[1] - b[1]).map(a=> a[0]); }
function valueAt(ev, T, v0){ let v = v0 || 0, t = 0, tgt = null; const cur = x=> tgt ? tgt.g + (tgt.v - tgt.g)*Math.exp(-(x - tgt.t)/tgt.tau) : v;
  for(const e of ev){
    if(e.k === 'setValueAtTime'){ if(e.t > T) break; v = e.x; t = e.t; tgt = null; }
    else if(e.k === 'linearRampToValueAtTime'){ const vs = cur(t); if(e.t > T) return vs + (e.x - vs)*(T - t)/(e.t - t); v = e.x; t = e.t; tgt = null; }
    else if(e.k === 'exponentialRampToValueAtTime'){ const vs = cur(t); if(e.t > T) return vs*Math.pow(e.x/vs, (T - t)/(e.t - t)); v = e.x; t = e.t; tgt = null; }
    else if(e.k === 'setTargetAtTime'){ if(e.t > T) break; const vs = cur(e.t); tgt = {g: e.x, v: vs, t: e.t, tau: e.tau}; t = e.t; v = vs; } }
  return cur(T); }
const isNode = x=> x && typeof x.kind === 'string';
function paths(from, to){ const out = [], walk = (x, trail)=>{ if(x === to) return out.push(trail); if(trail.length > 12) return; (x.outs || []).filter(isNode).forEach(y=> walk(y, trail.concat([y]))); }; walk(from, []); return out; }
const softWave = w=>{ const h = w.im.slice(1), tot = h.reduce((s, a)=> s + a*a, 0), hi = h.slice(4).reduce((s, a)=> s + a*a, 0); return w.re.every(x=> x === 0) && h.length <= 8 && tot > 0 && hi/tot < 0.01; };
const maxOf = p=> Math.max(p.value, ...p.calls.filter(c=> c[0] !== 'cancelScheduledValues').map(c=> c[1]));
// the notes each voice plays across the pieces: lowest, middle, highest
const notes = {}; KEYS.forEach(k=> Music2.arrange(k, false).ev.forEach(e=>{ (notes[e.inst] = notes[e.inst] || []).push(e.f); }));
Object.keys(V).forEach(name=>{
  const fs0 = (notes[name] || [220]).slice().sort((a, b)=> a - b), F = [fs0[0], fs0[Math.floor(fs0.length/2)], fs0[fs0.length - 1]], soft = SOFTENED.includes(name);
  const bad = {type: [], wave: [], lp: [], atk: [], click: [], ret: []};
  F.forEach(f=> [[0.4, 0.2], [0.95, 1.5]].forEach(([v, d])=>{
    const ac = stand(), o = ac.createGain(), nz = ac.createBuffer(1, 32000, 32000), t = 1, ret = V[name](ac, o, t, f, d, v, nz);
    const oscs = ac.nodes.filter(x=> x.kind === 'osc'), srcs = ac.nodes.filter(x=> (x.kind === 'osc' || x.kind === 'src') && paths(x, o).length);
    oscs.forEach(x=>{ if(!['sine', 'triangle', 'custom'].includes(x.type)) bad.type.push(`${x.type} at ${f.toFixed(0)} Hz`); if(x.type === 'custom' && !softWave(x.wave)) bad.wave.push(JSON.stringify(x.wave.im)); });
    if(!soft) return;
    // a lowpass at 3 kHz or under on every way from a non-sine oscillator to the voice's output
    oscs.filter(x=> x.type !== 'sine').forEach(x=> paths(x, o).forEach(pth=>{ if(!pth.some(y=> y.kind === 'biquad' && y.type === 'lowpass' && y.Q.value <= 1 && maxOf(y.frequency) <= 3000)) bad.lp.push(`${x.type} at ${f.toFixed(0)} Hz`); }));
    // envelopes: from 0, 15 ms or more to the first peak
    const envs = ac.nodes.filter(x=> x.kind === 'gain' && x !== o && x.gain.calls.length);
    envs.forEach(g=>{ const c = g.gain.calls; if(!(c[0][0] === 'setValueAtTime' && c[0][1] === 0)) return; const nx = c.find((q, i)=> i > 0 && q[1] > 0);
      if(nx && !(nx[0] === 'linearRampToValueAtTime' ? nx[2] - c[0][2] >= 0.015 - 1e-9 : nx[0] === 'setTargetAtTime' ? nx[3] >= 0.005 : nx[2] - c[0][2] >= 0.015)) bad.atk.push(`${((nx[2] - c[0][2])*1000).toFixed(1)} ms at ${f.toFixed(0)} Hz`); });
    // each source stops only once an envelope on each of its ways out is under 1% of its peak
    srcs.forEach(x=> paths(x, o).forEach(pth=>{ const gs = pth.filter(y=> y.kind === 'gain' && y !== o && y.gain.calls.length); const at = gs.map(g=>{ const ev = timeline(g.gain.calls); let pk = 0; for(let q = t; q <= x.stopAt; q += 0.002) pk = Math.max(pk, valueAt(ev, q)); return pk ? valueAt(ev, x.stopAt)/pk : 0; });
      if(!at.length || Math.min(...at) > 0.01) bad.click.push(`${x.kind} ${x.type || ''} stops at ${at.length ? (100*Math.min(...at)).toFixed(1) + '%' : 'no envelope'} (${f.toFixed(0)} Hz, ${d} s)`); }));
    const last = Math.max(...srcs.map(x=> x.stopAt)); if(!(ret >= last - 1e-9)) bad.ret.push(`${ret.toFixed(3)} < ${last.toFixed(3)}`);
  }));
  ok(!bad.type.length, `2. ${name}: sine, triangle or a soft wave only ${bad.type.slice(0, 2).join('; ')}`);
  ok(!bad.wave.length, `2. ${name}: its waves are soft (harmonics 5+ under 1% of the power) ${bad.wave.slice(0, 1).join('; ')}`);
  if(soft){ ok(!bad.lp.length, `2. ${name}: through a lowpass at 3 kHz or under ${bad.lp.slice(0, 2).join('; ')}`);
    ok(!bad.atk.length, `2. ${name}: swells in over 15 ms or more ${bad.atk.slice(0, 2).join('; ')}`);
    ok(!bad.click.length, `2. ${name}: each source stops under 1% of its peak ${bad.click.slice(0, 2).join('; ')}`);
    ok(!bad.ret.length, `2. ${name}: reports silence only once its last source stopped ${bad.ret.slice(0, 2).join('; ')}`); }
});

// ---- 3. the crossfade
function player(o = {}){
  const a = app.indexOf('\n// ---- Music (2026-12-07, package MUSIC2)'), s = app.indexOf('\nconst Songbook = (()=>{'), b = app.indexOf('\n})();\n', s) + 6;
  const store = Object.assign({}, o.store || {}), ac = K.mockCtx(32000), loops = [], renders = [], mix = {master: 1, reduced: false}, wrap = {inMatch: false};
  const sb = {
    localStorage: {getItem: k=> k in store ? store[k] : null, setItem: (k, v)=>{ store[k] = String(v); }},
    SoundKit: {audioContext: ()=> ac, dest: g=> g === 'music' ? ac.musicBus : null, getMasterVolume: ()=> mix.master, getReducedSound: ()=> mix.reduced, victory(){}, defeat(){}},
    bwLoop: (fn, ms, gate)=> loops.push({fn, ms, gate}), currentTab: 'home', matchState: null, playSubTab: 'conquest',
    document: {hidden: false, getElementById: id=> id === 'appWrap' ? {classList: {contains: c=> c === 'in-match' && wrap.inMatch}} : null},
    baseKind: k=> k, suddenDeathSky: ()=> false, ui27Away: ()=> false, reducedMotion: ()=> false, console, Math, Date, Promise, Object, Array, Set, Map, JSON, setTimeout: ()=> 0};
  ac.musicBus = ac.createGain();
  vm.createContext(sb); vm.runInContext(app.slice(a, b) + '\n;this.Songbook = Songbook; this.Music2 = Music2;', sb);
  sb.Music2.render = (key, op)=> new Promise(res=>{ const L = 30, N = L*32000; renders.push({key, lite: !!(op && op.lite), done: false, res: ()=> res({buf: ac.createBuffer(2, N + 1000, 32000), N, loop: true, L, gain: 2})}); });
  const flush = ()=> new Promise(r=> setImmediate(r));
  const w = {sb, ac, store, mix, wrap, renders, tick: ()=> loops[0].fn(),
    async rel(){ const r = renders.filter(x=> !x.done).pop(); if(!r) return false; r.done = true; r.res(); await flush(); await flush(); return true; },
    async settle(){ for(let i = 0; i < 6; i++){ w.tick(); if(!(await w.rel())) break; } w.tick(); },
    voiceOf: key=>{ const srcs = ac.sources.filter(x=> x.loop); for(let i = srcs.length - 1; i >= 0; i--){ const v = srcs[i].outs[0], g = v && v.outs[0]; if(g && srcs[i].key === key) return {src: srcs[i], v, g}; } return null; },
    tag(key){ ac.sources.filter(x=> !x.key).forEach(x=> x.key = key); }, // names the newest sources after the song that just started
    at(t){ ac.currentTime = t; },
    // as the browser: a param's value is its automation's value now (the stand-in only records calls)
    sync(){ ac.nodes.filter(x=> x.kind === 'gain' && x.gain.calls.length).forEach(g=>{ g.gain.value = valueAt(timeline(g.gain.calls), ac.currentTime, g.gain.value); }); },
    // sources whose stop time has passed end (their onended runs)
    end(){ ac.sources.filter(x=> x.stopAt != null && x.stopAt <= ac.currentTime && !x.ended).forEach(x=>{ x.ended = true; if(x.onended) x.onended(); }); }};
  return w;
}
const glideOf = g=>{ const ev = timeline(g.gain.calls), last = ev[ev.length - 1], hold = ev.filter(e=> e.k === 'setValueAtTime').pop(); return {ev, t0: hold.t, t1: last.t, from: hold.x, to: last.x}; };
(async ()=>{
  { const w = player(); w.at(10); w.tick(); await w.rel(); w.tag('menu'); const H = w.voiceOf('menu');
    const G = H && glideOf(H.g), dur = G ? G.t1 - G.t0 : 0, err = G ? Math.max(...[0.1, 0.25, 0.5, 0.75, 0.9].map(x=> Math.abs(valueAt(G.ev, G.t0 + x*dur)/2 - Math.sin(x*Math.PI/2)))) : 1;
    ok(G && G.from === 0 && G.to === 2 && G.t0 === 10 && dur >= 2 && dur <= 3 && err < 0.02, `3. the first song starts silent and fades in on a sine over ${dur.toFixed(2)} s (2-3 s; off the sine by ${err.toFixed(3)})`);
    // to the map: Home glides out on a cosine while the map glides in on a sine, together, over the same time
    w.tick(); w.sb.currentTab = 'play'; w.at(20); w.sync(); await w.settle(); w.tag('road'); const Mp = w.voiceOf('road');
    const A = glideOf(H.g), B = Mp && glideOf(Mp.g), dA = A.t1 - A.t0, dB = B ? B.t1 - B.t0 : 0;
    ok(B && A.t0 === 20 && B.t0 === 20 && Math.abs(dA - dB) < 1e-9 && dA >= 2 && dA <= 3, `3. Home and the map glide over the same ${dA.toFixed(2)} s, starting together`);
    const pw = [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95].map(x=>{ const t = 20 + x*dA; return Math.pow(valueAt(A.ev, t)/A.from, 2) + Math.pow(valueAt(B.ev, t)/B.to, 2); });
    ok(A.from === 2 && A.to === 0 && B.from === 0 && B.to === 2 && pw.every(p=> p > 0.97 && p < 1.03), `3. equal power: the two songs' power sums to ${Math.min(...pw).toFixed(3)}..${Math.max(...pw).toFixed(3)} through the fade (no hole mid-fade)`);
    ok(Math.abs(valueAt(A.ev, 20 + dA/2)/2 - Math.SQRT1_2) < 0.01, `3. mid-fade the outgoing song is at ${(valueAt(A.ev, 20 + dA/2)/2).toFixed(3)} of its level (cosine: 0.707; an exponential fade was at 0.01)`);
    ok(H.src.stopAt >= 20 + dA && H.src.stopAt <= 20 + dA + 0.2, `3. Home stops once its fade is done (${(H.src.stopAt - 20).toFixed(2)} s)`);
    // a fight starts: about 0.8 s
    w.at(40); w.end(); w.sync(); w.sb.matchState = {over: false, mode: 'conquest', conquestNode: {kind: 'normal'}, players: {1: {hq: {hp: 30, maxHp: 30}}, 2: {hq: {hp: 30, maxHp: 30}}}};
    await w.settle(); w.tag('battle'); const Bt = w.voiceOf('battle'), Mo = glideOf(Mp.g), Bi = Bt && glideOf(Bt.g);
    ok(Bi && Mo.t0 === Bi.t0 && Mo.t1 - Mo.t0 >= 0.5 && Mo.t1 - Mo.t0 <= 1 && Math.abs((Bi.t1 - Bi.t0) - (Mo.t1 - Mo.t0)) < 1e-9, `3. a fight starting crossfades in ${(Mo.t1 - Mo.t0).toFixed(2)} s (about 0.8)`);
    // the castle falls under 30%: the boss piece, 2-3 s (still a fight); then mid-fade the fight ends to Camp Grounds: the boss piece turns from where it is
    w.at(60); w.end(); w.sync(); w.sb.matchState.players[2].hq.hp = 5; await w.settle(); w.tag('boss'); const Bs = w.voiceOf('boss'), Bb = Bs && glideOf(Bs.g), Bo = glideOf(Bt.g);
    ok(Bb && Bb.t1 - Bb.t0 >= 2 && Bb.t1 - Bb.t0 <= 3 && Bo.t0 === Bb.t0, `3. the fight's own turn to the boss piece is a ${(Bb.t1 - Bb.t0).toFixed(2)} s crossfade`);
    const btCalls = Bt.g.gain.calls.length; w.at(61.3); w.sync(); const mid = Bs.g.gain.value;
    w.sb.matchState = null; w.sb.currentTab = 'deck'; await w.settle(); w.tag('camp'); const Cp = w.voiceOf('camp'), Bx = glideOf(Bs.g), Ci = Cp && glideOf(Cp.g);
    const after = valueAt(Bx.ev, 61.3 + 1e-4), mono = [0, 0.2, 0.4, 0.6, 0.8, 1].map(x=> valueAt(Bx.ev, 61.3 + x*(Bx.t1 - Bx.t0)));
    ok(mid > 0.3 && mid < 1.9 && Math.abs(after - mid) < 0.01*2 && Bx.t0 === 61.3 && Bx.to === 0 && mono.every((y, i)=> !i || y <= mono[i - 1] + 1e-9), `3. a change mid-fade: the boss piece goes on from ${mid.toFixed(3)} (just after: ${after.toFixed(3)}) down to silence, no jump`);
    ok(Ci && Ci.t0 === 61.3 && Ci.from === 0 && Ci.to === 2 && Bt.g.gain.calls.length === btCalls, '3. Camp Grounds fades in from silence; the song already fading out is left on its fade');
    // the Menu music slider moves mid-fade: the slider's gain moves, the fade goes on
    w.at(62); w.sync(); const cc = Cp.g.gain.calls.length; w.store.bramblewood_calm_music = '0.3'; w.sb.Songbook.setVolume();
    ok(Cp.g.gain.calls.length === cc && Cp.v.gain.calls.some(c=> c[0] === 'setTargetAtTime' && c[1] === 0.3), '3. a slider moved mid-fade moves the song\'s level, its fade goes on');
    // Reduced sound: the lite render crossfades in the same way
    w.at(70); w.end(); w.sync(); w.mix.reduced = true; await w.settle(); w.tag('camp|lite'); const Lt = w.voiceOf('camp|lite'), Cl = glideOf(Cp.g), Li = Lt && glideOf(Lt.g);
    ok(Li && w.sb.Songbook.info().playing === 'camp|lite' && Cl.t0 === Li.t0 && Cl.to === 0 && Li.to === 2 && Li.t1 - Li.t0 >= 2, '3. Reduced sound crossfades to the lite render the same way');
    // no leaks: once their fades are over the faded songs end and unplug; voices stay at one through a dozen changes
    w.at(80); w.end(); const ended = [H, Mp, Bt, Bs, Cp].filter(x=> x && x.src.ended);
    ok(w.sb.Songbook.info().voices === 1 && ended.length === 5 && ended.every(x=> !x.src.outs.length && !x.v.outs.length && !x.g.outs.length), `3. faded songs end and unplug their source, level and fade gains (${ended.length} of 5 ended, ${w.sb.Songbook.info().voices} voice left)`);
    w.mix.reduced = false; const linked = ()=> w.ac.nodes.filter(x=> x.outs.length && x.kind !== 'dest').length; let l4 = 0;
    for(let i = 0; i < 12; i++){ w.at(100 + i*5); w.end(); w.sync(); w.sb.currentTab = i % 2 ? 'deck' : 'play'; await w.settle(); w.tag(i % 2 ? 'camp' : 'road'); if(i === 3){ w.at(100 + i*5 + 4.9); w.end(); l4 = linked(); } }
    w.at(200); w.end(); const v12 = w.sb.Songbook.info().voices, l12 = linked();
    ok(v12 === 1 && l12 <= l4, `3. after a dozen changes: ${v12} voice sounding, ${l12} linked nodes (${l4} after four)`);
  }
  { // PL2: the fight's theme ducks under its results on a glide, from where it is
    const w = player(); w.sb.currentTab = 'play'; w.sb.matchState = {over: false, mode: 'conquest', conquestNode: {kind: 'normal'}, players: {1: {hq: {hp: 30, maxHp: 30}}, 2: {hq: {hp: 30, maxHp: 30}}}};
    w.at(5); await w.settle(); w.tag('battle'); const F = w.voiceOf('battle'); w.at(5.3); w.sync(); const v0 = F.g.gain.value;
    w.sb.matchState.over = true; w.wrap.inMatch = true; w.tick(); const D = glideOf(F.g);
    ok(v0 > 0 && D.t0 === 5.3 && Math.abs(D.from - v0) < 1e-9 && Math.abs(D.to - 0.6) < 1e-9 && D.t1 - D.t0 > 0.3, `3. the results duck: from where it was (${v0.toFixed(3)}) down to 30% (${D.to}) on a glide`);
  }

  // ---- 4. the renders in Chromium
  const CAP_HI = 0.0004, CAP_A2 = 0.02; // the MUSIC2 voices: 0.08% above 4 kHz and 8.6-10% A-weighted above 2 kHz in the fights (MUSIC3: 0.02% and 1.5% at most)
  let kit = null; if(!M.playwright() || !M.chromium()) console.log(`  (render part not run: no ${M.playwright() ? 'Chromium (set BW_CHROMIUM)' : 'playwright'}; sections 1-3 ran)`);
  else try{ kit = await M.open(); }catch(e){ ok(false, '4. headless Chromium for the renders: ' + e.message); }
  if(kit){
    await kit.page.addScriptTag({content: require('../tools/audio/brightness.js').BRIGHT});
    for(const k of KEYS){ const r = await kit.page.evaluate(async k=>{ const r = await Music2.render(k); return bwBright(r.buf, r.loop ? r.N : r.buf.length); }, k);
      ok(r.hi < CAP_HI && r.a2 < CAP_A2, `4. ${k}: ${(100*r.hi).toFixed(3)}% of its energy above 4 kHz (cap ${100*CAP_HI}%), ${(100*r.a2).toFixed(2)}% A-weighted above 2 kHz (cap ${100*CAP_A2}%)`);
      console.log(`  ${k}: above 4 kHz ${(100*r.hi).toFixed(3)}%, A-weighted above 2 kHz ${(100*r.a2).toFixed(2)}%, A-weighted centroid ${r.cen.toFixed(0)} Hz`); }
    ok(kit.errors.length === 0, `4. no page errors (${kit.errors.slice(0, 2).join(' | ')})`);
    await kit.close();
  }
  console.log(fail ? `music3: ${n - fail}/${n} passed, ${fail} failed` : `music3: all ${n} checks passed`);
  process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('  ✗ crashed:', e && e.stack || e); process.exit(1); });
