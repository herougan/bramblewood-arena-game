#!/usr/bin/env node
// 2026-12-14 (package MUSIC7, owner 12-14 15:09 item 7): renders the map themes (tools/music/map_songs.js) through the MUSIC4 sampler in headless
// Chromium and masters each as MUSIC4's B loop (render.js master(): two loops, gentle compression, two-pass loudnorm to -16 LUFS / -1.5 dBTP, the
// second loop cut out so the wrap has no seam); MP3 for the listening page. Measures each clip, since nobody here can listen: loudness, true peak,
// sample peak, clipped samples, silences of 1 s or more, the jump at the loop seam. --check only validates the songs (bars, ranges, lengths).
// Usage: nice -n 19 node tools/music/render_maps.js [--out /home/claude/music7-out] [--work /home/claude/music7-work] [--samples <music4-out>/samples] [--only m1,mf] [--check]
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const arg = (k, d)=>{ const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('--out', '/home/claude/music7-out'), WORK = arg('--work', '/home/claude/music7-work'), SAMPLES = arg('--samples', '/home/claude/music4-out/samples');
const ONLY = arg('--only', null), SR = 48000, HERE = __dirname, SONGS = require('./map_songs.js');
require('./sampler.js'); const {prepare, parseLine} = globalThis.BWSampler;
const ff = (args)=> cp.execSync(`ffmpeg -hide_banner -nostats -y ${args}`, {stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28});
const ffErr = (file, af)=> cp.spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', af, '-f', 'null', '-'], {encoding: 'utf8', maxBuffer: 1 << 26}).stderr;

// the songs as written: every bar line on a bar, no part past the loop, notes within a fifth of the instrument's sampled range, 30-40 s
function check(){ const man = JSON.parse(fs.readFileSync(path.join(SAMPLES, 'manifest.json'), 'utf8')), bad = [];
  for(const s of SONGS){ const L = s.bars*s.bpb, P = prepare(s, 1), insts = new Set();
    s.tracks.forEach((tr, i)=>{ const z = man.inst[tr.inst].zones.map(z=> z.root), lo = Math.min(...z) - 7, hi = Math.max(...z) + 7; insts.add(tr.inst);
      (tr.parts || []).forEach(([at, line])=>{ const ns = parseLine(line, s.bpb, at), end = ns.length ? Math.max(...ns.map(n=> n.b + n.d)) : 0;
        if(end > L + 1e-6) bad.push(`${s.key} track ${i} (${tr.inst}) runs to beat ${end} of ${L}`);
        const len = line.trim().split(/\s+/).filter(x=> x !== '|').reduce((a, x)=> a + +x.split(':')[1].split('/')[0].replace('~', ''), 0);
        if(Math.abs(len/s.bpb - Math.round(len/s.bpb)) > 1e-6) bad.push(`${s.key} track ${i} (${tr.inst}) part at bar ${at} is ${len} beats, not whole bars`);
        if(tr.inst !== 'bdrum' && tr.inst !== 'cymbal') ns.forEach(n=> n.notes.forEach(m=>{ if(m < lo || m > hi) bad.push(`${s.key} track ${i} (${tr.inst}) note ${m} outside ${lo}-${hi}`); })); }); });
    if(P.loopSec < 30 || P.loopSec > 40) bad.push(`${s.key} loop ${P.loopSec.toFixed(1)} s`);
    console.log(`Map ${String(s.map).padStart(2)} ${s.key.padEnd(4)} ${s.name.padEnd(22)} ${s.bpm} bpm ${s.bpb}/${s.bpb === 6 ? 8 : 4} x${s.bars}  loop ${P.loopSec.toFixed(1)} s  ${P.ev.filter(e=> !e.ghost).length} notes  ${[...insts].join(' ')}`); }
  bad.forEach(b=> console.log('  !! ' + b)); return bad.length === 0; }

function wav16(b64, file){ const pcm = Buffer.from(b64, 'base64'), h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR*4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40); fs.writeFileSync(file, Buffer.concat([h, pcm])); }
function loud(file){ const e = ffErr(file, 'ebur128=peak=true'), tail = e.slice(e.lastIndexOf('Summary:'));
  return {I: +/I:\s+(-?[\d.]+) LUFS/.exec(tail)[1], LRA: +/LRA:\s+(-?[\d.]+) LU/.exec(tail)[1], TP: +/Peak:\s+(-?[\d.]+) dBFS/.exec(tail)[1]}; }
function master(src, dst, from, dur){ const comp = 'acompressor=threshold=0.1:ratio=2:attack=20:release=250:knee=4'; // as render.js master()
  const e = ffErr(src, `${comp},loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json`), j = JSON.parse(e.slice(e.lastIndexOf('{'), e.lastIndexOf('}') + 1));
  const ln = `loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`;
  ff(`-i "${src}" -af "${comp},${ln},aresample=${SR},atrim=start=${from.toFixed(5)}:duration=${dur.toFixed(5)},asetpts=PTS-STARTPTS" -c:a pcm_s16le "${dst}"`); return j; }
// the decoded clip: sample peak, samples at full scale, and the seam: the jump where the loop wraps, and the share of the clip's ordinary
// sample-to-sample steps smaller than it (under 99.9% means the wrap moves no more than the music itself does: no click)
function pcmStats(file){ const raw = cp.execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'f32le', '-ac', '2', '-ar', String(SR), '-'], {maxBuffer: 1 << 28}), x = new Float32Array(raw.buffer, raw.byteOffset, raw.length/4);
  const n = x.length/2, steps = new Float32Array(n - 1); let pk = 0, clip = 0;
  for(let i = 0; i < x.length; i++){ const a = Math.abs(x[i]); if(a > pk) pk = a; if(a >= 0.999) clip++; }
  for(let i = 1; i < n; i++) steps[i - 1] = Math.max(Math.abs(x[2*i] - x[2*i - 2]), Math.abs(x[2*i + 1] - x[2*i - 1]));
  const jump = Math.max(Math.abs(x[0] - x[2*n - 2]), Math.abs(x[1] - x[2*n - 1])); let below = 0; for(const s of steps) if(s < jump) below++;
  return {secs: n/SR, peakDb: 20*Math.log10(pk || 1e-9), clipped: clip, seamJump: jump, seamPct: 100*below/steps.length}; }
function silences(file){ const e = ffErr(file, 'silencedetect=noise=-50dB:d=1'); return [...e.matchAll(/silence_duration: ([\d.]+)/g)].map(m=> +m[1]); }

(async ()=>{
  if(!check()){ console.log('songs need fixing'); process.exit(1); } if(process.argv.includes('--check')) return;
  const M = require('../../tests/lib/music2kit.js'), pw = M.playwright(), exe = M.chromium(); if(!pw || !exe) throw new Error(!pw ? 'no playwright' : 'no Chromium (set BW_CHROMIUM)');
  fs.mkdirSync(path.join(OUT, 'clips'), {recursive: true}); fs.mkdirSync(WORK, {recursive: true});
  const browser = await pw.chromium.launch({executablePath: exe}), page = await browser.newPage(), errors = [];
  page.on('pageerror', e=> errors.push(String(e && e.message || e))); page.on('console', m=>{ if(m.type() === 'error') errors.push(m.text()); });
  await page.route('http://m7.local/**', route=>{ const u = new URL(route.request().url()).pathname; let f = null;
    if(u === '/' || u === '/index.html') return route.fulfill({contentType: 'text/html', body: '<!doctype html><html><body></body></html>'});
    if(u.startsWith('/samples/')) f = path.join(SAMPLES, decodeURIComponent(u.slice(9))); else if(/^\/(sampler|map_songs)\.js$/.test(u)) f = path.join(HERE, u.slice(1));
    if(!f || !fs.existsSync(f)) return route.fulfill({status: 404, body: 'no ' + u});
    route.fulfill({body: fs.readFileSync(f), contentType: f.endsWith('.js') ? 'text/javascript' : 'audio/ogg'}); });
  await page.goto('http://m7.local/index.html');
  await page.addScriptTag({url: 'http://m7.local/sampler.js'}); await page.addScriptTag({url: 'http://m7.local/map_songs.js'});
  await page.addScriptTag({content: `window.pcm = (b, g)=>{ const ch = [b.getChannelData(0), b.getChannelData(1)], n = b.length, out = new Int16Array(n*2);
      for(let i = 0; i < n; i++) for(let c = 0; c < 2; c++) out[i*2 + c] = Math.max(-32768, Math.min(32767, Math.round(ch[c][i]*g*32767)));
      let s = ''; const u8 = new Uint8Array(out.buffer); for(let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
    window.peak = b=>{ let p = 0; for(let c = 0; c < 2; c++){ const d = b.getChannelData(c); for(let i = 0; i < d.length; i++) p = Math.max(p, Math.abs(d[i])); } return p; };`});
  await page.evaluate(async (man)=>{ window.MAN = man; window.BANK = await BWSampler.loadBank(new OfflineAudioContext(2, 1, 48000), man, 'samples/'); }, JSON.parse(fs.readFileSync(path.join(SAMPLES, 'manifest.json'), 'utf8')));
  const statsFile = path.join(WORK, 'stats.json'), stats = fs.existsSync(statsFile) ? JSON.parse(fs.readFileSync(statsFile, 'utf8')) : {};
  const only = ONLY ? ONLY.split(',') : null;
  for(const s of SONGS){ if(only && !only.includes(s.key)) continue; const t0 = Date.now(), base = path.join(WORK, `${String(s.map).padStart(2, '0')}-${s.key}`);
    const r = await page.evaluate(async (key)=>{ const song = BW_MAP_SONGS.find(x=> x.key === key), r = await BWSampler.render(song, MAN, 'samples/', {loops: 2, bank: BANK}), pk = peak(r.buf);
      return {b64: pcm(r.buf, pk > 0.891 ? 0.891/pk : 1), loopSec: r.loopSec, peak: pk}; }, s.key);
    wav16(r.b64, base + '-raw2.wav'); const mj = master(base + '-raw2.wav', base + '-cut.wav', r.loopSec, r.loopSec);
    // the cut loop to -16 LUFS by a plain gain, never past -1 dBTP
    const m0 = loud(base + '-cut.wav'), g = Math.min(-16 - m0.I, -1 - m0.TP);
    ff(`-i "${base}-cut.wav" -af "volume=${g.toFixed(2)}dB" -c:a pcm_s16le "${base}.wav"`); fs.unlinkSync(base + '-raw2.wav'); fs.unlinkSync(base + '-cut.wav');
    // MP3 at 96 kbps for the page, with 10 ms edge fades (MP3 framing and the browser's own loop gap would otherwise click at the wrap; the WAV is the
    // seamless loop); this ffmpeg's LAME comes out about 0.5 dB quieter, so a second encode makes up the measured difference
    const mp3 = path.join(OUT, 'clips', path.basename(base) + '.mp3'), edge = `afade=t=in:d=0.01,afade=t=out:st=${(r.loopSec - 0.01).toFixed(4)}:d=0.01`;
    ff(`-i "${base}.wav" -af "${edge}" -c:a libmp3lame -b:a 96k "${mp3}"`);
    const m1 = loud(mp3), g2 = Math.min(-16 - m1.I, -1 - m1.TP); if(Math.abs(g2) > 0.15) ff(`-i "${base}.wav" -af "volume=${g2.toFixed(2)}dB,${edge}" -c:a libmp3lame -b:a 96k "${mp3}"`);
    const st = stats[s.key] = {map: s.map, name: s.name, loopSec: r.loopSec, rawPeak: r.peak, renderSec: (Date.now() - t0)/1000, masterIn: +mj.input_i, trimDb: g,
      wav: Object.assign(loud(base + '.wav'), pcmStats(base + '.wav'), {silences: silences(base + '.wav')}),
      mp3: Object.assign(loud(mp3), pcmStats(mp3), {silences: silences(mp3), kB: fs.statSync(mp3).size/1000, file: 'clips/' + path.basename(mp3)})};
    fs.writeFileSync(statsFile, JSON.stringify(stats, null, 1));
    const w = st.mp3; console.log(`Map ${s.map} ${s.key}: ${w.secs.toFixed(1)} s, ${w.I} LUFS, ${w.TP} dBTP, peak ${w.peakDb.toFixed(1)} dBFS, clipped ${w.clipped}, silences>=1s ${w.silences.length}, seam ${st.wav.seamPct.toFixed(1)}% (wav) ${w.seamPct.toFixed(1)}% (mp3), ${w.kB.toFixed(0)} kB, rendered in ${st.renderSec.toFixed(0)} s`); }
  if(errors.length) console.log('page errors:', errors.slice(0, 5));
  await browser.close();
})().catch(e=>{ console.error(e); process.exit(1); });
