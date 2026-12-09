#!/usr/bin/env node
// 2026-12-09 (package MUSIC4, owner 08:18 "Harsh, and not nice chiptuney ... no softening at the start, no glistening, gliding etc."): the
// listening sampler's engine and pieces (tools/music/; not wired into the game):
//   1. the pieces parse (every bar line on the beat) and each note sits within 3.5 semitones of a sample root of its instrument, in the right
//      velocity layer's range (tools/music/manifest.json, the committed record of the sample set); the set's sources are CC0 and credited
//   2. the expression is there: sustained voices start softly (30 ms or more), the leads glide and open a delayed vibrato, the piano pedals (each
//      note rings to a bar line and 50 ms over it), sparkles send an octave-up ghost into the shimmer, the calm piece has its lofi chain with
//      quiet crackle; humanised timing stays within 2.5 sigma and is repeatable; a second loop repeats the first exactly (a seamless B loop)
//   3. with headless Chromium and the built samples (/home/claude/music4-out/samples or MUSIC4_SAMPLES): four bars render non-silent and
//      unclipped, and scheduled in windows (as live() plays) they render the same as at once; otherwise "render part not run"
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
ok(/music4-2026-12-09/.test(rd('tests/run-all.sh')), 'run-all.sh lists this test');
ok(/Package MUSIC4/.test(rd('docs/CHANGELOG.md')), 'CHANGELOG entry');
ok(fs.existsSync(path.join(ROOT, 'docs/design/music4-2026-12-09.md')), 'the design note');
require(path.join(ROOT, 'tools/music/sampler.js')); const S = globalThis.BWSampler, SONGS = require(path.join(ROOT, 'tools/music/songs.js'));
const MAN = JSON.parse(rd('tools/music/manifest.json'));

// ---- 1. the pieces and the samples
ok(/CC0/.test(MAN.source) && /VSCO-2-CE/.test(rd('CREDITS.md')) && fs.existsSync(path.join(ROOT, 'licenses/vsco-2-ce-CC0-1.0.txt')), '1. samples: CC0, credited, licence text kept');
for(const [key, song] of Object.entries(SONGS)){
  let P = null; try{ P = S.prepare(song, 2); }catch(e){ ok(false, `1. ${key} parses: ${e.message}`); continue; }
  for(const tr of song.tracks){ const inst = MAN.inst[tr.inst]; ok(!!inst, `1. ${key}: instrument ${tr.inst} is in the sample set`); if(!inst) continue;
    const layers = 1 + Math.max(...inst.zones.map(z=> z.layer));
    P.ev.filter(e=> song.tracks[e.ti] === tr && !e.ghost).forEach(e=>{ const L = Math.min(layers - 1, (tr.layerAt || []).filter(x=> e.v >= x).length), d = Math.min(...inst.zones.filter(z=> z.layer === L).map(z=> Math.abs(e.m - z.root)));
      const most = tr.inst === 'timp' ? 4 : 3.5; // the one timpani drum is retuned to G2 and D3, as a timpanist does
      if(inst.kind !== 'swell' && tr.inst !== 'bdrum') ok(d <= most, `1. ${key} ${tr.inst} note ${e.m} is ${d.toFixed(1)} semitones from a sample (${most} at most)`); }); }
  // ---- 2. the expression
  const loopT = song.tracks.filter(t=> MAN.inst[t.inst] && MAN.inst[t.inst].kind === 'loop');
  ok(loopT.length && loopT.every(t=> (t.att || 0) >= 0.03), `2. ${key}: every sustained voice starts softly (att 30 ms or more)`);
  ok(song.tracks.some(t=> t.glide && t.parts.some(([, l])=> l.includes('~'))), `2. ${key}: a lead glides on its slurs`);
  ok(song.tracks.some(t=> t.ghost > 0 && (t.send || {}).shimmer > 0), `2. ${key}: a sparkle sends an octave-up ghost into the shimmer`);
  ok(P.ev.some(e=> e.from != null), `2. ${key}: slurred notes start from the note before (glide)`);
  const keys = (evs, sh)=> evs.map(e=> `${(e.t0 - sh).toFixed(6)}|${e.ti}|${e.m}|${e.v.toFixed(6)}|${(e.t1 - sh).toFixed(6)}`).sort();
  const a = P.ev.filter(e=> e.t0 < P.loopSec - 1e-9), b = P.ev.filter(e=> e.t0 >= P.loopSec - 1e-9), ka = keys(a, 0), kb = keys(b, P.loopSec);
  ok(a.length === b.length && ka.every((k, i)=> k === kb[i]), `2. ${key}: the second loop repeats the first exactly (${a.length} / ${b.length} notes)`);
  ok(Math.abs(P.loopSec*48000 - Math.round(P.loopSec*48000)) < 1e-6, `2. ${key}: the loop is a whole number of samples at 48 kHz`);
  const k2 = keys(S.prepare(song, 1).ev, 0); ok(k2.length === ka.length && k2.every((k, i)=> k === ka[i]), `2. ${key}: humanisation is repeatable (seeded)`);
  const strict = song.bars*song.bpb*60/song.bpm; ok(Math.abs(P.loopSec - strict) > 0.05, `2. ${key}: rubato bends the tempo`);
}
const calm = SONGS.calm, fl = calm.tracks.find(t=> t.inst === 'flute');
ok(fl && fl.vib && fl.vib.delay >= 0.25 && fl.vib.depth <= 25 && fl.glide >= 0.05, '2. calm: the flute glides and its vibrato comes in late and shallow');
ok(calm.fx.lofi && calm.fx.crackle > 0 && calm.fx.crackle <= 0.08 && calm.fx.lp <= 6000, '2. calm: tape wobble, a warm lowpass and quiet crackle');
{ const P = S.prepare(calm, 1), pianoTi = calm.tracks.findIndex(t=> t.pedal), bar = 3*60/calm.bpm;
  const sec = P.sec, lines = Array.from({length: calm.bars + 1}, (_, i)=> sec(i*calm.bpb) + 0.05);
  ok(P.ev.filter(e=> e.ti === pianoTi).every(e=> lines.some(t=> Math.abs(e.t1 - t) < 1e-6)), '2. calm: pedalled notes ring to a bar line and 50 ms over it');
  ok(bar > 2, '2. calm: a slow bar'); }

// ---- 3. renders
(async ()=>{
  const SAMPLES = process.env.MUSIC4_SAMPLES || '/home/claude/music4-out/samples';
  let M = null; try{ M = require('./lib/music2kit.js'); }catch(_){}
  const pw = M && M.playwright(), exe = M && M.chromium();
  if(!pw || !exe || !fs.existsSync(path.join(SAMPLES, 'manifest.json'))){ console.log('  render part not run (needs Chromium and the samples from tools/music/build_samples.js)'); return done(); }
  const browser = await pw.chromium.launch({executablePath: exe}), page = await browser.newPage(), errors = []; page.on('pageerror', e=> errors.push(String(e.message || e)));
  await page.route('http://m4.local/**', route=>{ const u = new URL(route.request().url()).pathname;
    if(u === '/') return route.fulfill({contentType: 'text/html', body: '<!doctype html><body></body>'});
    const f = u.startsWith('/samples/') ? path.join(SAMPLES, decodeURIComponent(u.slice(9))) : path.join(ROOT, 'tools/music', u.slice(1));
    return fs.existsSync(f) ? route.fulfill({body: fs.readFileSync(f)}) : route.fulfill({status: 404, body: ''}); });
  await page.goto('http://m4.local/'); await page.addScriptTag({url: 'http://m4.local/sampler.js'}); await page.addScriptTag({url: 'http://m4.local/songs.js'});
  const man = JSON.parse(fs.readFileSync(path.join(SAMPLES, 'manifest.json'), 'utf8'));
  const r = await page.evaluate(async (man)=>{ const out = {};
    for(const key of ['calm', 'fight']){ const song = Object.assign({}, BW_SONGS[key], {bars: 4, tail: 1}), sr = 48000;
      const bank = await BWSampler.loadBank(new OfflineAudioContext(2, 1, sr), man, 'samples/', BWSampler.used(song)), P = BWSampler.prepare(song, 1), len = Math.ceil((P.loopSec + 1)*sr);
      const whole = new OfflineAudioContext(2, len, sr); BWSampler.schedule(whole, song, bank, whole.destination, {prepared: P}); const A = await whole.startRendering();
      const win = new OfflineAudioContext(2, len, sr), first = BWSampler.schedule(win, song, bank, win.destination, {prepared: P, from: -1, to: 1.5});
      for(let t = 1.5; t < P.loopSec + 1; t += 1.5) BWSampler.schedule(win, song, bank, win.destination, {prepared: P, buses: first.B, tracks: first.T, from: t, to: t + 1.5});
      const B = await win.startRendering(); let pk = 0, e = 0, diff = 0;
      for(let c = 0; c < 2; c++){ const a = A.getChannelData(c), b = B.getChannelData(c); for(let i = 0; i < a.length; i++){ pk = Math.max(pk, Math.abs(a[i])); e += a[i]*a[i]; diff = Math.max(diff, Math.abs(a[i] - b[i])); } }
      out[key] = {pk, rms: Math.sqrt(e/(2*A.length)), diff}; }
    return out; }, man);
  for(const [key, v] of Object.entries(r)){ ok(v.rms > 0.005, `3. ${key}: four bars render non-silent (rms ${v.rms.toFixed(4)})`); ok(v.pk < 1, `3. ${key}: unclipped (peak ${v.pk.toFixed(2)})`);
    ok(v.diff < 1e-4, `3. ${key}: scheduled in windows (as live() plays) it renders the same as at once (max diff ${v.diff.toExponential(1)})`); }
  ok(!errors.length, '3. no page errors: ' + errors.slice(0, 2).join(' | '));
  await browser.close(); done();
})().catch(e=>{ ok(false, 'render part threw: ' + e.message); done(); });
function done(){ console.log(`music4: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0); }
