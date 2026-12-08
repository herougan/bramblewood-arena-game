#!/usr/bin/env node
// 2026-12-07 (package MUSIC2, owner MUSIC1-1 a: "soft, and full of instrumentation"): the Songbook's public-domain arrangements and their player.
//   1. the pieces: seven (menu, road, camp, battle, boss, victory, defeat), credited, composers dead over 100 years; every phrase fills its bars
//   2. the arrangements (event plans): melody, counter line, pad, accompaniment, bass, percussion; 3+ parts at once; humanised velocity and timing;
//      gentle dynamics (sections differ, nothing at full velocity)
//   3. the player (Songbook on a recording Web Audio stand-in): each loop rides its slider, 0 / Master 0 play and render nothing, Reduced sound
//      renders the lite version, a new place crossfades in only once rendered, the cache stays under its byte cap (never the playing loop) and
//      is freed after a minute of silence, stings, warp, the settings hooks
//   4. the renders (headless Chromium's OfflineAudioContext, as in the game; "render part not run" without playwright or Chromium): non-silent; 3+ parts sounding together (solo stems); under full scale
//      past the bus's compressor and limiter at full sliders; the loop point joins without a click; render time per loop on this box
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const M = require('./lib/music2kit.js'), K = require('./lib/sfxkit.js');
const ROOT = M.ROOT, rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const app = rd('arena_app.js'), KEYS = ['menu', 'road', 'camp', 'battle', 'boss', 'victory', 'defeat'];
ok(/music2-2026-12-07/.test(rd('tests/run-all.sh')), 'run-all.sh lists this test');
ok(/Package MUSIC2/.test(rd('docs/CHANGELOG.md')), 'CHANGELOG entry');

// ---- 1. the pieces (the MUSIC2 block runs without Web Audio for its plans)
const ctx = {Math, Array, Object, Set, Map, Date, setTimeout}; vm.createContext(ctx); vm.runInContext(M.block(app) + '\n;this.Music2 = Music2; this.SONGBOOK = SONGBOOK;', ctx);
const {Music2, SONGBOOK} = ctx;
ok(JSON.stringify(Object.keys(SONGBOOK)) === JSON.stringify(KEYS), `1. seven pieces: ${Object.keys(SONGBOOK).join(', ')}`);
const DIED = {Grieg: 1907, Satie: 1925, Mozart: 1791, Beethoven: 1827, Chopin: 1849, Traditional: 1600};
const credits = fs.existsSync(path.join(ROOT, 'docs/audio/music2-credits.md')) ? rd('docs/audio/music2-credits.md') : '';
KEYS.forEach(k=>{ const P = SONGBOOK[k];
  ok(P && P.name && P.place && /^(menu|battle)$/.test(P.slider) && DIED[P.by] && 2026 - DIED[P.by] > 100, `1. ${k}: named, placed, on a slider, by a composer dead over 100 years (${P && P.by})`);
  ok(credits.includes(P.name) && credits.includes(P.by), `1. ${k}: credited in docs/audio/music2-credits.md`);
  ok(new RegExp(`// [^\\n]*${P.by}[^\\n]*\\n\\s*${k}: \\{name:'${P.name.replace(/[.()]/g, '\\$&')}'`).test(app), `1. ${k}: credited in a comment above its entry`);
  ok(['battle', 'boss', 'victory', 'defeat'].includes(k) === (P.slider === 'battle'), `1. ${k}: the fights and their stings ride Battle music, the rest Menu music`);
  Object.keys(P.ph).forEach(id=>{ const ph = P.ph[id], segs = Music2.chordsOf(ph.ch, P.beats), bars = segs.length ? (segs[segs.length - 1].b + segs[segs.length - 1].d) / P.beats : 0;
    [['melody', ph.mel], ['fill', ph.fill]].forEach(([w, str])=>{ if(!str) return; const beats = Music2.tokens(str).reduce((a, t)=> a + t[1], 0);
      ok(Math.abs(beats - bars * P.beats) < 1e-6, `1. ${k} ${id}: the ${w} fills its ${bars} bars (${beats} of ${bars * P.beats} beats)`); });
    ok(segs.every(s=> s.iv && s.iv.length >= 3), `1. ${k} ${id}: every chord parses (${ph.ch})`); });
  ok(P.form.every(S=> P.ph[S.ph]), `1. ${k}: its form names its phrases`);
});

// ---- 2. the arrangements
const PARTS = p=> p.replace(/^pad[LR]$/, 'pad');
KEYS.forEach(k=>{ const P = SONGBOOK[k], plan = Music2.arrange(k, false), lite = Music2.arrange(k, true), parts = new Set(plan.ev.map(e=> PARTS(e.part)));
  ok(['mel', 'pad', 'bass'].every(p=> parts.has(p)) && parts.size >= (P.sting ? 4 : 5), `2. ${k}: in parts (${[...parts].join(', ')})`);
  if(!P.sting) ok(parts.has('counter') && (parts.has('acc') || parts.has('dbl')) && (parts.has('perc') || k === 'camp'), `2. ${k}: a counter line, an accompaniment or doubling, and light percussion (the Satie stays without)`);
  ok(plan.ev.every(e=> e.t >= 0 && e.t < plan.L + 1e-6 && e.f > 20 && e.f < 8000 && e.d > 0 && e.v > 0 && e.v <= 1), `2. ${k}: every note inside the loop, audible range, velocity in (0, 1]`);
  // 3+ parts sounding at once over most of the piece (sampled every 0.25 s)
  let multi = 0, steps = 0; for(let t = 0.1; t < plan.L; t += 0.25){ steps++; const on = new Set(plan.ev.filter(e=> e.t <= t && t < e.t + Math.max(e.d, 0.25)).map(e=> PARTS(e.part))); if(on.size >= 3) multi++; }
  ok(multi / steps >= (P.sting ? 0.5 : 0.8), `2. ${k}: 3+ parts at once ${(100 * multi / steps).toFixed(0)}% of the time`);
  const vs = plan.ev.map(e=> e.v), vmax = Math.max(...vs), vmin = Math.min(...vs);
  ok(vmax < 0.95 && vmax - vmin > 0.3, `2. ${k}: velocities ${vmin.toFixed(2)}..${vmax.toFixed(2)} (never full, varied)`);
  const spb = 60 / P.bpm, off = plan.ev.filter(e=> e.part === 'mel').map(e=> Math.abs(e.t / spb * 4 - Math.round(e.t / spb * 4)) * spb / 4);
  ok(off.some(x=> x > 0.002) && off.every(x=> x < 0.02), `2. ${k}: the melody drifts off the grid by a few ms (max ${(1000 * Math.max(...off)).toFixed(1)} ms)`);
  if(P.form.length > 1){ const dyn = new Set(P.form.map(S=> S.dyn)); ok(dyn.size > 1, `2. ${k}: sections at different dynamics (${[...dyn].join(', ')})`); }
  const lp = new Set(lite.ev.map(e=> PARTS(e.part))); ok([...lp].every(p=> ['mel', 'pad', 'bass'].includes(p)) && lite.ev.length < plan.ev.length, `2. ${k}: Reduced sound keeps melody, pad and bass (${lite.ev.length} of ${plan.ev.length} notes)`);
  ok(JSON.stringify(Music2.arrange(k, false).ev) === JSON.stringify(plan.ev), `2. ${k}: the plan is the same every time (seeded)`);
});

// ---- 3. the player
function player(o = {}){
  const a = app.indexOf('\n// ---- Music (2026-12-07, package MUSIC2)'), s = app.indexOf('\nconst Songbook = (()=>{'), b = app.indexOf('\n})();\n', s) + 6;
  const store = Object.assign({}, o.store || {}), ac = K.mockCtx(32000), loops = [], timers = [], renders = [];
  const mix = {master: 1, reduced: false};
  const sb = {
    localStorage: {getItem: k=> k in store ? store[k] : null, setItem: (k, v)=>{ store[k] = String(v); }},
    SoundKit: {audioContext: ()=> ac, dest: g=> g === 'music' ? ac.musicBus : null, getMasterVolume: ()=> mix.master, getReducedSound: ()=> mix.reduced, victory(){ sb.cue = 'victory'; }, defeat(){ sb.cue = 'defeat'; }},
    bwLoop: (fn, ms, gate)=> loops.push({fn, ms, gate}), currentTab: 'home', matchState: null, playSubTab: 'conquest', document: {hidden: false},
    baseKind: k=> k, suddenDeathSky: ()=> false, ui27Away: ()=> false, reducedMotion: ()=> false, console, Math, Date: o.Date || Date, Promise, Object, Array, Set, Map, JSON, setTimeout: f=> timers.push(f)};
  ac.musicBus = ac.createGain();
  vm.createContext(sb); vm.runInContext(app.slice(a, b) + '\n;this.Songbook = Songbook; this.Music2 = Music2; this.songbookPlace = songbookPlace;', sb);
  // the renders resolve when the test says so (rel()), with buffers of the plan's length
  sb.Music2.render = (key, op)=> new Promise(res=>{ const L = SONGBOOK[key].sting ? 8 : 30, N = Math.round(L * 32000);
    renders.push({key, lite: !!(op && op.lite), res: ()=> res({buf: ac.createBuffer(2, N + 1000, 32000), N, loop: !SONGBOOK[key].sting, L, gain: 2})}); });
  const flush = ()=> new Promise(r=> setImmediate(r));
  return {sb, ac, store, mix, renders, loops, tick: ()=> loops[0].fn(), async rel(i){ const r = renders[i == null ? renders.length - 1 : i]; r.res(); await flush(); await flush(); }, srcs: ()=> ac.sources};
}
(async ()=>{
  { const w = player(); ok(w.loops.length === 1 && w.loops[0].ms === 300, '3. one 300 ms loop drives the music (asleep when idle)');
    w.tick(); ok(w.renders.length === 1 && w.renders[0].key === 'menu' && !w.renders[0].lite, `3. Home asks for the Main Menu piece first (${w.renders.map(r=> r.key)})`);
    ok(w.srcs().length === 0, '3. nothing plays before its loop is rendered');
    await w.rel(0); const s0 = w.srcs()[0];
    ok(s0 && s0.loop === true && s0.loopStart === 0 && Math.abs(s0.loopEnd - 30) < 1e-6, '3. the rendered loop plays, looping on its own length (the folded tail never plays)');
    const v0 = w.ac.nodes.find(x=> x.kind === 'gain' && s0.outs[0] === x); ok(v0 && Math.abs(v0.gain.value - 0.6) < 1e-9, `3. it rides the Menu music slider (default 60%: ${v0 && v0.gain.value})`);
    // 2026-12-08 (MUSIC3, owner 23:32): the fades are equal-power glides of linear segments (were exponential ramps); the same checks on any ramp
    const ramps = (g, f)=> g.gain.calls.some(c=> /RampToValueAtTime$/.test(c[0]) && f(c)), silent = c=> c[1] <= 1e-3;
    const g0 = v0 && v0.outs[0]; ok(g0 && ramps(g0, c=> c[1] === 2 && c[2] > 1.5), '3. and fades in to its loudness over ~2 s');
    const chain = []; let x = g0; while(x && x.outs[0]){ x = x.outs[0]; chain.push(x.kind); if(x === w.ac.musicBus) break; }
    ok(chain.join(',') === 'biquad,delay,gain,gain' && x === w.ac.musicBus, `3. through the warp filter and delay and the music master to the bus's music group (${chain})`);
    // a slider moves
    w.store.bramblewood_calm_music = '0.25'; w.sb.Songbook.setVolume(); ok(v0.gain.calls.some(c=> c[0] === 'setTargetAtTime' && c[1] === 0.25), '3. moving Menu music applies at once (setVolume)');
    // the next place: the old loop plays on until the new one is rendered, then crossfades
    w.tick(); const pre = w.renders.map(r=> r.key).join(','); ok(pre === 'menu,road', `3. while idle it renders the next likely place (${pre})`);
    w.sb.currentTab = 'play'; w.tick(); ok(!ramps(g0, silent), '3. the map asked: Home plays on while the map\'s loop renders');
    await w.rel(); w.tick(); const s1 = w.srcs()[1];
    ok(s1 && ramps(g0, silent) && s0.stopAt > 0, '3. once rendered, the map crossfades in and Home fades out and stops');
    // a fight: Battle music slider; Battle music 0 stops it and renders nothing
    w.sb.matchState = {over: false, mode: 'conquest', conquestNode: {kind: 'normal'}, players: {1: {hq: {hp: 30, maxHp: 30}}, 2: {hq: {hp: 30, maxHp: 30}}}};
    ok(w.sb.songbookPlace() === 'battle', '3. a fight plays the calm fight piece');
    w.sb.matchState.players[2].hq.hp = 8; ok(w.sb.songbookPlace() === 'boss', '3. a castle under 30%: the intense piece'); w.sb.matchState.players[2].hq.hp = 20; ok(w.sb.songbookPlace() === 'boss', '3. and it stays there for the fight');
    w.sb.matchState = {over: false, mode: 'conquest', conquestNode: {kind: 'boss'}, players: {1: {hq: {hp: 30, maxHp: 30}}, 2: {hq: {hp: 30, maxHp: 30}}}}; ok(w.sb.songbookPlace() === 'boss', '3. a boss node: the intense piece');
    w.sb.matchState.testKit = true; ok(w.sb.songbookPlace() === null, '3. a Test Lab fight plays no music'); w.sb.matchState.testKit = false;
    ['deck', 'nest', 'codex', 'shop'].forEach(t=>{ w.sb.matchState = null; w.sb.currentTab = t; ok(w.sb.songbookPlace() === 'camp', `3. ${t}: Camp Grounds`); });
    w.sb.currentTab = 'profile'; ok(w.sb.songbookPlace() === 'menu', '3. other pages: the Main Menu piece');
    w.sb.currentTab = 'play'; w.sb.matchState = {over: false, mode: 'conquest', conquestNode: {kind: 'normal'}, players: {1: {hq: {hp: 30, maxHp: 30}}, 2: {hq: {hp: 30, maxHp: 30}}}};
    w.store.bramblewood_battle_music = '0'; const r0 = w.renders.length, s2 = w.srcs().length; w.tick(); w.tick();
    ok(w.renders.length === r0 && w.srcs().length === s2 && s1.stopAt > 0, '3. Battle music 0: the map fades, nothing renders or plays for the fight');
    w.store.bramblewood_battle_music = '0.8'; w.tick(); ok(w.renders[w.renders.length - 1].key === 'battle', '3. Battle music back up: the fight piece renders');
    await w.rel(); w.tick(); const s3 = w.srcs()[w.srcs().length - 1], v3 = w.ac.nodes.find(x=> x.kind === 'gain' && s3.outs[0] === x);
    ok(v3 && Math.abs(v3.gain.value - 0.8) < 1e-9, `3. the fight rides Battle music (${v3 && v3.gain.value})`);
    // warp (Funky Spores) bends the playing fight loop
    ok(w.sb.Songbook.warp(900) === true && s3.playbackRate.calls.some(c=> c[0] === 'linearRampToValueAtTime' && c[1] === 0.88), '3. warp: the fight loop slows to 88% and back');
    // the stings were rendered ahead during the fight, and play once
    for(let i = 0; i < 4 && w.renders.filter(r=> r.key === 'victory' || r.key === 'defeat').length < 2; i++){ w.tick(); await w.rel(); }
    ok(['victory', 'defeat'].every(k=> w.renders.some(r=> r.key === k)), `3. the stings render ahead during a fight (${w.renders.map(r=> r.key)})`);
    const s4 = w.srcs().length; w.sb.Songbook.sting('victory'); const st = w.srcs()[s4];
    ok(w.sb.cue === 'victory' && st && !st.loop, '3. the victory sting plays once over the fight, with its cue');
    // the cache stays under its cap and never drops the playing loop
    await w.rel(); w.sb.matchState = null; w.sb.currentTab = 'deck'; w.tick(); await w.rel(); w.tick(); ok(w.sb.Songbook.info().playing === 'camp', '3. after the fight, Camp Grounds renders and plays');
    const info = w.sb.Songbook.info(); ok(info.bytes <= 30e6 && info.cached.includes(info.playing), `3. the cache: ${(info.bytes / 1e6).toFixed(1)} MB of ${info.cached.join(', ')} (cap 30 MB, the playing loop kept)`);
    ok(!info.cached.includes('menu'), `3. the least recently used loop (Home) was freed for the newer ones (${info.cached.join(', ')}; renders ${w.renders.map(r=> r.key)})`);
  }
  { const w = player({store: {bw_masterVolume: '0'}}); w.mix.master = 0; w.tick(); w.tick(); ok(w.renders.length === 0 && w.srcs().length === 0, '3. Master 0: nothing renders or plays'); }
  { const w = player({store: {bramblewood_calm_music: 'off'}}); w.tick(); ok(w.renders.length === 0, '3. an old "off" Menu music choice: nothing on Home'); }
  { const w = player(); w.mix.reduced = true; w.tick(); ok(w.renders[0] && w.renders[0].key === 'menu' && w.renders[0].lite, '3. Reduced sound renders the lite version');
    await w.rel(0); w.tick(); const p0 = w.sb.Songbook.info().playing; ok(p0 === 'menu|lite', `3. and plays it (${p0})`);
    w.mix.reduced = false; await w.rel(); w.tick(); ok(w.renders[w.renders.length - 1].key === 'menu' && !w.renders[w.renders.length - 1].lite, '3. turning it off renders the full version to crossfade to'); }
  { let now = 1e6; const D = function(){ return new Date(now); }; D.now = ()=> now; const w = player({Date: D}); w.tick(); await w.rel(0); w.tick();
    w.store.bramblewood_calm_music = '0'; w.tick(); await w.rel(); ok(w.sb.Songbook.info().playing === null && w.sb.Songbook.info().cached.length > 0, '3. Menu music 0: the loop stops, kept a while');
    now += 61000; w.tick(); ok(w.sb.Songbook.info().cached.length === 0, '3. after a minute of silence every loop is freed'); }
  // the hooks: the sliders' setters, Funky Spores, the ambience duck; no other music player left
  ok(/battleMusic: \{[^\n]*\n\s*set: v=>\{ setMusicLevel\(BATTLE_MUSIC_KEY, v\); try\{ Songbook\.setVolume\(\); \}/.test(app) && /set: v=>\{ setMusicLevel\(CALM_MUSIC_KEY, v\); try\{ Songbook\.setVolume\(\); \}/.test(app), '3. both music sliders call Songbook.setVolume');
  ok(/Songbook\.warp\(window\.FX/.test(app) && /try\{ Songbook\.duck\(keep, holdMs\); \}/.test(app), '3. Funky Spores warps and big moments duck the Songbook');
  ok(!/\bBattleMusic\b|\bCalmMusic\b/.test(app), '3. the old generative players are gone (one player)');
  ok(!/setInterval\(|requestAnimationFrame\(/.test(app.slice(app.indexOf('// MUSIC2:BEGIN'), app.indexOf('\n})();\n', app.indexOf('\nconst Songbook = (()=>{')))), '3. no timers or frame callbacks of its own (the 300 ms bwLoop only)');

  // ---- 4. the renders in Chromium
  // the renders need playwright and Chromium (tools/ci/setup_tests.sh installs both on CI); without them the checks above still run and this says so
  let kit = null; if(!M.playwright() || !M.chromium()) console.log(`  (render part not run: no ${M.playwright() ? 'Chromium (set BW_CHROMIUM)' : 'playwright'}; sections 1-3 ran)`);
  else try{ kit = await M.open(); }catch(e){ ok(false, '4. headless Chromium for the renders: ' + e.message); }
  if(kit){
    const DYN = vm.runInNewContext('(' + /const SFX_DYN = (\{[^\n]*\});/.exec(app)[1] + ')');
    const BOUND_MS = 15000; // measured 3.7-5.5 s a loop on this 2-core box
    for(const k of KEYS){
      const r = await kit.page.evaluate(async ([k, DYN])=>{
        const r = await Music2.render(k), b = r.buf, sr = b.sampleRate, N = r.N, ch = [b.getChannelData(0), b.getChannelData(1)], end = r.loop ? N : b.length;
        let pk = 0, sum = 0; for(let i = 0; i < end; i++){ for(const d of ch){ const a = Math.abs(d[i]); if(a > pk) pk = a; sum += d[i]*d[i]; } }
        // the join: the step from the last frame of the loop to its first, against the loop's own steps (99.9th percentile)
        let jump = 0, steps = []; if(r.loop){ for(const d of ch){ jump = Math.max(jump, Math.abs(d[N - 1] - d[0])); for(let i = 1; i < N; i += 3) steps.push(Math.abs(d[i] - d[i - 1])); } steps.sort((x, y)=> x - y); }
        const p999 = steps.length ? steps[Math.floor(steps.length*0.999)] : 0;
        // the live chain at full sliders: loudness gain x LEVEL 0.5 -> compressor -> trim -> limiter -> trim -> speakers
        const oc = new OfflineAudioContext(2, end, sr), src = oc.createBufferSource(), g = oc.createGain(), comp = oc.createDynamicsCompressor(), lim = oc.createDynamicsCompressor(), t1 = oc.createGain(), t2 = oc.createGain();
        const mk = d=> Math.pow(Math.pow(10, -(d.threshold - d.threshold/d.ratio)/20), 0.6); Object.keys(DYN.comp).forEach(q=> comp[q].value = DYN.comp[q]); Object.keys(DYN.lim).forEach(q=> lim[q].value = DYN.lim[q]);
        t1.gain.value = 1/mk(DYN.comp); t2.gain.value = 1/mk(DYN.lim); src.buffer = b; g.gain.value = r.gain*0.5; src.connect(g); g.connect(comp); comp.connect(t1); t1.connect(lim); lim.connect(t2); t2.connect(oc.destination); src.start(0);
        const o = await oc.startRendering(); let po = 0, nan = false; for(let c = 0; c < 2; c++){ const d = o.getChannelData(c); for(let i = 0; i < d.length; i++){ const a = Math.abs(d[i]); if(a !== a) nan = true; if(a > po) po = a; } }
        return {sr, N, len: b.length, L: r.L, loop: r.loop, peak: pk, rms: Math.sqrt(sum/(2*end)), gain: r.gain, jump, p999, out: po, nan, ms: r.ms, build: r.buildMs, mb: b.length*2*4/1e6};
      }, [k, DYN]);
      const P = SONGBOOK[k], bars = P.form.reduce((a, S)=> a + Music2.chordsOf(P.ph[S.ph].ch, P.beats).reduce((x, s)=> x + s.d, 0), 0) / P.beats;
      ok(r.rms > 0.01 && r.peak > 0.05, `4. ${k}: renders non-silent audio (rms ${r.rms.toFixed(3)}, peak ${r.peak.toFixed(3)})`);
      ok(Math.abs(r.N - bars * P.beats * 60 / P.bpm * r.sr) <= 1, `4. ${k}: ${bars} bars, ${r.L.toFixed(2)} s`);
      ok(!r.nan && r.out <= 1 && r.peak * r.gain <= 0.9 + 1e-6, `4. ${k}: under full scale past the limiter at full sliders (peak ${(r.peak * r.gain * 0.5).toFixed(3)} -> ${r.out.toFixed(3)})`);
      if(r.loop) ok(r.jump <= r.p999, `4. ${k}: the loop point joins without a click (step ${r.jump.toFixed(5)}, the loop's own 99.9th pct ${r.p999.toFixed(5)})`);
      ok(r.ms < BOUND_MS && r.build < 400, `4. ${k}: rendered in ${(r.ms / 1000).toFixed(1)} s (bound ${BOUND_MS / 1000} s), ${r.build} ms of it building the graph on the page`);
      console.log(`  ${k}: ${r.L.toFixed(1)} s, ${r.mb.toFixed(1)} MB, render ${(r.ms / 1000).toFixed(1)} s (graph ${r.build} ms), rms ${r.rms.toFixed(3)} x${r.gain.toFixed(2)}, out peak ${r.out.toFixed(3)}`);
      // the stems: each part alone, dry; 3+ parts above -50 dB in the same 0.25 s window over most of the piece
      const parts = [...new Set(Music2.arrange(k, false).ev.map(e=> PARTS(e.part)))];
      const act = await kit.page.evaluate(async ([k, parts])=>{ const out = [];
        for(const p of parts){ const r = await Music2.render(k, {part: p}), b = r.buf, w = Math.floor(b.sampleRate*0.25), end = r.loop ? r.N : b.length, a = b.getChannelData(0), c = b.getChannelData(1), on = [];
          for(let s = 0; s + w <= end; s += w){ let e = 0; for(let i = s; i < s + w; i++) e += a[i]*a[i] + c[i]*c[i]; on.push(Math.sqrt(e/(2*w)) > 0.00316); } out.push(on); }
        return out; }, [k, parts]);
      const wins = act[0].length; let multi = 0; for(let i = 0; i < wins; i++) if(act.filter(on=> on[i]).length >= 3) multi++;
      ok(multi / wins >= (P.sting ? 0.4 : 0.75), `4. ${k}: 3+ parts sound together in ${(100 * multi / wins).toFixed(0)}% of its quarter seconds (${parts.join(', ')})`);
    }
    ok(kit.errors.length === 0, `4. no page errors (${kit.errors.slice(0, 2).join(' | ')})`);
    await kit.close();
  }
  console.log(fail ? `music2: ${n - fail}/${n} passed, ${fail} failed` : `music2: all ${n} checks passed`);
  process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('  ✗ crashed:', e && e.stack || e); process.exit(1); });
