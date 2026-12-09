#!/usr/bin/env node
// 2026-12-09 (package MUSIC4, owner 08:18): the listening sampler. In headless Chromium (whose Web Audio is the game's), per mood:
//   Today  - 20 s of the Songbook as it plays now (Music2.render from this tree's arena_app.js, the section tools/audio/music3_sampler.js cuts);
//   A      - the same tune through tools/music/sampler.js (real samples, expression), once through and its reverb tail, as the game would play it live;
//   B      - the same piece pre-rendered: two loops rendered, mastered with ffmpeg (gentle compression, two-pass loudnorm to -16 LUFS, peaks under
//            -1.5 dBTP), the second loop cut out (its start carries the first loop's tails, so it loops without a seam), Opus.
// Today and A are matched to -16 LUFS by a plain gain (a peak limiter at -1 dBFS only if a peak would pass it), so only loudness is evened out.
// Brightness as MUSIC3 measured it (tools/audio/brightness.js, whole loop): the A-weighted share of energy above 2 kHz, the share above 4 kHz,
// the A-weighted centroid. Writes <out>/{calm,fight}-{1-today,2-warm,3-loop}.{wav,opus,mp3}, <out>/stats.json and <out>/index.html (the clips as
// MP3 data URIs: MP3 plays everywhere and passes the artifact review; the Opus files are what a game would ship).
// Usage: node tools/music/render.js [--out /home/claude/music4-out] [--samples <out>/samples] [--only calm|fight] [--no-page]
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const M = require('../../tests/lib/music2kit.js'), {BRIGHT} = require('../audio/brightness.js'), SONGS = require('./songs.js');
const arg = (k, d)=>{ const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('--out', '/home/claude/music4-out'), SAMPLES = arg('--samples', path.join(OUT, 'samples')), ONLY = arg('--only', null), SR = 48000, TODAY_S = 20;
const HERE = __dirname;
const sh = (c)=> cp.execSync(c, {stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28}).toString();
const ff = (args)=> cp.execSync(`ffmpeg -hide_banner -nostats -y ${args}`, {stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28});
function wav16(b64, ch, sr, file){ const pcm = Buffer.from(b64, 'base64'), h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(ch, 22);
  h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr*ch*2, 28); h.writeUInt16LE(ch*2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40); fs.writeFileSync(file, Buffer.concat([h, pcm])); }
// integrated loudness and true peak (ffmpeg ebur128)
function loud(file, af){ const e = cp.spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', (af ? af + ',' : '') + 'ebur128=peak=true', '-f', 'null', '-'], {encoding: 'utf8'}).stderr;
  const tail = e.slice(e.lastIndexOf('Summary:')); return {I: +/I:\s+(-?[\d.]+) LUFS/.exec(tail)[1], TP: +/Peak:\s+(-?[\d.]+) dBFS/.exec(tail)[1]}; }
// Today and A: a plain gain to -16 LUFS; the limiter only touches a peak that would pass -1 dBFS
function match(src, dst){ const m = loud(src), gain = -16 - m.I; ff(`-i "${src}" -af "volume=${gain.toFixed(2)}dB,alimiter=limit=0.891:attack=5:release=60:level=disabled" -ar ${SR} -c:a pcm_s16le "${dst}"`); return {gain, before: m}; }
// B: gentle compression, two-pass loudnorm (linear) to -16 LUFS / -1.5 dBTP, then cut [from, from + dur)
function master(src, dst, from, dur){ const comp = 'acompressor=threshold=0.1:ratio=2:attack=20:release=250:knee=4';
  const e = cp.spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', src, '-af', `${comp},loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json`, '-f', 'null', '-'], {encoding: 'utf8'}).stderr, j = JSON.parse(e.slice(e.lastIndexOf('{'), e.lastIndexOf('}') + 1));
  const ln = `loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`;
  ff(`-i "${src}" -af "${comp},${ln},aresample=${SR},atrim=start=${from.toFixed(5)}:duration=${dur.toFixed(5)},asetpts=PTS-STARTPTS" -c:a pcm_s16le "${dst}"`); return j; }

(async ()=>{
  const pw = M.playwright(), exe = M.chromium(); if(!pw || !exe) throw new Error(!pw ? 'no playwright' : 'no Chromium (set BW_CHROMIUM)');
  fs.mkdirSync(OUT, {recursive: true});
  const browser = await pw.chromium.launch({executablePath: exe}), page = await browser.newPage(), errors = [];
  page.on('pageerror', e=> errors.push(String(e && e.message || e))); page.on('console', m=>{ if(m.type() === 'error') errors.push(m.text()); });
  await page.route('http://m4.local/**', route=>{ const u = new URL(route.request().url()).pathname; let f = null;
    if(u === '/' || u === '/index.html') return route.fulfill({contentType: 'text/html', body: '<!doctype html><html><body></body></html>'});
    if(u.startsWith('/samples/')) f = path.join(SAMPLES, decodeURIComponent(u.slice(9))); else if(/^\/(sampler|songs)\.js$/.test(u)) f = path.join(HERE, u.slice(1));
    if(!f || !fs.existsSync(f)) return route.fulfill({status: 404, body: 'no ' + u});
    route.fulfill({body: fs.readFileSync(f), contentType: f.endsWith('.js') ? 'text/javascript' : f.endsWith('.json') ? 'application/json' : 'audio/ogg'}); });
  await page.goto('http://m4.local/index.html');
  await page.addScriptTag({url: 'http://m4.local/sampler.js'}); await page.addScriptTag({url: 'http://m4.local/songs.js'});
  await page.addScriptTag({content: M.block(fs.readFileSync(path.join(M.ROOT, 'arena_app.js'), 'utf8')) + '\n;window.Music2 = Music2;\n' + BRIGHT + BRIGHT.replace('function bwBright(', 'function bwBrightAbs(').replace('return {hi:', 'return {ahi, atot, hi:') + `
    window.pcm = (b, from, n, gain, fade)=>{ const ch = [b.getChannelData(0), b.getChannelData(1)], len = b.length, out = new Int16Array(n*2), f = Math.floor((fade || 0)*b.sampleRate);
      for(let i = 0; i < n; i++){ const w = f ? Math.min(1, i/f, (n - i)/f) : 1; for(let c = 0; c < 2; c++){ const v = ch[c][(from + i) % len]*gain*w; out[i*2 + c] = Math.max(-32768, Math.min(32767, Math.round(v*32767))); } }
      let s = ''; const u8 = new Uint8Array(out.buffer); for(let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
    window.peak = (b, n)=>{ let p = 0; for(let c = 0; c < 2; c++){ const d = b.getChannelData(c); for(let i = 0; i < (n || d.length); i++) p = Math.max(p, Math.abs(d[i])); } return p; };`});
  const manifest = JSON.parse(fs.readFileSync(path.join(SAMPLES, 'manifest.json'), 'utf8'));
  await page.evaluate(async (man)=>{ window.MAN = man; window.BANK = await BWSampler.loadBank(new OfflineAudioContext(2, 1, 48000), man, 'samples/'); }, manifest);
  if(process.argv.includes('--bright')){ // quick: A's brightness only
    for(const key of Object.keys(SONGS)){ if(ONLY && key !== ONLY) continue; const r = await page.evaluate(async (key)=>{ const song = BW_SONGS[key], r = await BWSampler.render(song, MAN, 'samples/', {loops: 1, bank: BANK}); return bwBright(r.buf, Math.round(r.loopSec*r.buf.sampleRate)); }, key);
      console.log(`${key}: A-wtd above 2 kHz ${(100*r.a2).toFixed(2)}%, above 4 kHz ${(100*r.hi).toFixed(2)}%, centroid ${r.cen.toFixed(0)} Hz`); }
    await browser.close(); return; }
  if(process.argv.includes('--parts')){ // each track alone: its A-weighted share above 2 kHz and its part of the piece's A-weighted energy above 2 kHz
    for(const key of Object.keys(SONGS)){ if(ONLY && key !== ONLY) continue;
      const rows = await page.evaluate(async (key)=>{ const song = BW_SONGS[key], out = [];
        for(let i = 0; i < song.tracks.length; i++){ const solo = Object.assign({}, song, {tracks: song.tracks.map((t, j)=> j === i ? t : Object.assign({}, t, {gain: 0, ghost: 0}))});
          const r = await BWSampler.render(solo, MAN, 'samples/', {loops: 1, bank: BANK}), b = bwBrightAbs(r.buf, Math.round(r.loopSec*r.buf.sampleRate));
          out.push({i, inst: song.tracks[i].inst, a2: b.a2, ahi: b.ahi, hi: b.hi}); }
        return out; }, key);
      const tot = rows.reduce((s, r)=> s + r.ahi, 0); console.log(`${key}: track, its A-wtd share above 2 kHz, its part of the piece's A-wtd energy above 2 kHz`);
      rows.forEach(r=> console.log(`  ${String(r.i).padStart(2)} ${r.inst.padEnd(8)} ${(100*r.a2).toFixed(2).padStart(6)}%   ${(100*r.ahi/tot).toFixed(1).padStart(5)}%`)); }
    await browser.close(); return; }
  const stats = {when: new Date().toISOString(), moods: {}};
  for(const key of Object.keys(SONGS)){ if(ONLY && key !== ONLY) continue; const song = SONGS[key], [tkey, from] = song.today, base = path.join(OUT, key), st = stats.moods[key] = {title: song.title, today: tkey};
    // Today: the Songbook render, as MUSIC3's sampler (its common loudness gain), stereo
    const t = await page.evaluate(async ([k, from, secs])=>{ const r = await Music2.render(k), b = r.buf, n = Math.floor(secs*b.sampleRate), len = r.loop ? r.N : b.length;
      return {bright: bwBright(b, len), sr: b.sampleRate, b64: pcm(b, Math.floor(from*b.sampleRate), n, r.gain*0.9, 0.4), loopSec: len/b.sampleRate}; }, [tkey, from, TODAY_S]);
    wav16(t.b64, 2, t.sr, base + '-raw-today.wav'); st.todayBright = t.bright; st.todayLoopSec = t.loopSec;
    // A: once through and the tail (the last 2 s of it faded), as it would play live
    const t0 = Date.now(), a = await page.evaluate(async (key)=>{ const song = BW_SONGS[key], r = await BWSampler.render(song, MAN, 'samples/', {loops: 1, bank: BANK}), b = r.buf, L = Math.round(r.loopSec*b.sampleRate);
      const n = Math.min(b.length, L + Math.round(2.4*b.sampleRate)), pk = peak(b), g = pk > 0.891 ? 0.891/pk : 1;
      return {bright: bwBright(b, L), loopSec: r.loopSec, peak: pk, b64: pcm(b, 0, n, g, 0) , n, fadeFrom: L}; }, key);
    st.renderSecA = (Date.now() - t0)/1000; st.loopSec = a.loopSec; st.aBright = a.bright; st.aPeak = a.peak;
    wav16(a.b64, 2, SR, base + '-raw-warm0.wav'); ff(`-i "${base}-raw-warm0.wav" -af "afade=t=out:st=${(a.loopSec + 0.4).toFixed(3)}:d=2" "${base}-raw-warm.wav"`); fs.unlinkSync(base + '-raw-warm0.wav');
    // B: two identical loops, mastered whole, the second cut out: its start carries the first loop's tails, so the wrap has no seam
    const b = await page.evaluate(async (key)=>{ const song = BW_SONGS[key], r = await BWSampler.render(song, MAN, 'samples/', {loops: 2, bank: BANK}), bf = r.buf, pk = peak(bf), g = pk > 0.891 ? 0.891/pk : 1;
      return {b64: pcm(bf, 0, bf.length, g, 0), loopSec: r.loopSec}; }, key);
    wav16(b.b64, 2, SR, base + '-raw-loop2.wav'); st.master = master(base + '-raw-loop2.wav', base + '-3-loop.wav', b.loopSec, b.loopSec);
    st.match = {today: match(base + '-raw-today.wav', base + '-1-today.wav'), warm: match(base + '-raw-warm.wav', base + '-2-warm.wav')};
    for(const n of ['1-today', '2-warm', '3-loop']){ const w = `${base}-${n}.wav`;
      ff(`-i "${w}" -c:a libopus -b:a 96k -vbr on "${base}-${n}.opus"`); ff(`-i "${w}" -c:a libmp3lame -b:a 128k "${base}-${n}.mp3"`);
      st[n] = {secs: +sh(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${w}"`).trim(), wavKB: fs.statSync(w).size/1024, opusKB: fs.statSync(`${base}-${n}.opus`).size/1024, mp3KB: fs.statSync(`${base}-${n}.mp3`).size/1024, loud: loud(w)}; }
    ff(`-i "${base}-3-loop.wav" -c:a libopus -b:a 64k -vbr on "${base}-3-loop-64k.opus"`); st.loop64KB = fs.statSync(`${base}-3-loop-64k.opus`).size/1024;
    st.bBright = await page.evaluate(async (b64)=>{ const bin = Uint8Array.from(atob(b64), c=> c.charCodeAt(0)), buf = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(bin.buffer); return bwBright(buf, buf.length); }, fs.readFileSync(`${base}-3-loop.opus`).toString('base64'));
    ['raw-today', 'raw-warm', 'raw-loop2'].forEach(n=> fs.unlinkSync(`${base}-${n}.wav`));
    const p = x=> (100*x).toFixed(2) + '%';
    console.log(`${key}: loop ${a.loopSec.toFixed(1)} s, A rendered in ${st.renderSecA.toFixed(1)} s, peak ${a.peak.toFixed(2)}; A-wtd >2 kHz today (${tkey}) ${p(t.bright.a2)} -> A ${p(a.bright.a2)} -> B ${p(st.bBright.a2)}; >4 kHz ${p(t.bright.hi)} -> ${p(a.bright.hi)} -> ${p(st.bBright.hi)}; centroid ${t.bright.cen.toFixed(0)} -> ${a.bright.cen.toFixed(0)} -> ${st.bBright.cen.toFixed(0)} Hz`);
    console.log(`  B loop ${st['3-loop'].secs.toFixed(1)} s: ${st['3-loop'].opusKB.toFixed(0)} KB at 96 kbps (${(st['3-loop'].opusKB/st['3-loop'].secs*60).toFixed(0)} KB/min), ${st.loop64KB.toFixed(0)} KB at 64 kbps; loudness ${['1-today', '2-warm', '3-loop'].map(n=> st[n].loud.I + ' LUFS / ' + st[n].loud.TP + ' dBTP').join(', ')}`);
  }
  // page weight if A ships: the samples each mood uses, the engine and the songs
  const kb = f=> fs.statSync(f).size/1024, instKB = {}; for(const [n, inst] of Object.entries(manifest.inst)) instKB[n] = inst.zones.reduce((s, z)=> s + kb(path.join(SAMPLES, z.file)), 0);
  stats.weight = {instKB, code: {samplerKB: kb(path.join(HERE, 'sampler.js')), songsKB: kb(path.join(HERE, 'songs.js'))}, perMood: {}};
  for(const key of Object.keys(SONGS)){ const used = [...new Set(SONGS[key].tracks.map(t=> t.inst))]; stats.weight.perMood[key] = used.reduce((s, n)=> s + instKB[n], 0); }
  stats.weight.allKB = Object.values(instKB).reduce((s, v)=> s + v, 0); stats.errors = errors;
  const prev = fs.existsSync(path.join(OUT, 'stats.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'stats.json'), 'utf8')) : {moods: {}};
  stats.moods = Object.assign(prev.moods || {}, stats.moods); fs.writeFileSync(path.join(OUT, 'stats.json'), JSON.stringify(stats, null, 1));
  console.log(`samples: ${stats.weight.allKB.toFixed(0)} KB all; calm uses ${stats.weight.perMood.calm.toFixed(0)} KB, fight ${stats.weight.perMood.fight.toFixed(0)} KB; engine ${stats.weight.code.samplerKB.toFixed(1)} KB, songs ${stats.weight.code.songsKB.toFixed(1)} KB`);
  if(errors.length) console.log('page errors:', errors.slice(0, 5));
  await browser.close();
  if(!process.argv.includes('--no-page')) require('./page.js').build(OUT, stats);
})().catch(e=>{ console.error(e); process.exit(1); });
