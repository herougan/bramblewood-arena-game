// 2026-12-16 (package AICAP2, owner 12-16 00:20 "improving music ... download, try, and measure, and execute"): the map themes (map_songs.js)
// through a General MIDI SoundFont, the listening page's B. The notes come from the MUSIC4 sampler's own prepare() (its seeded timing,
// swing, rubato, rolled chords and pedal lengths), written as a MIDI file (one channel a track: GM program, CC7 gain, CC10 pan, CC91 from
// the plate / shimmer sends, CC11 the swell, CC1 a delayed vibrato, pitch bend for "~" glides; ghost notes have no GM path) and played by
// SpessaSynth (spessasynth_core, Apache-2.0) twice through plus the tail, so tools/music/gm_master.py keeps the second loop with the first
// loop's reverb in it. Trial and numbers: docs/CHANGELOG.md, AICAP2.
//   npm install --prefix /home/claude/music-gm spessasynth_core      (outside the repo; the SoundFont too, see CREDITS.md)
//   node tools/music/gm_render.mjs --soundfont GeneralUser-GS.sf2 [--modules /home/claude/music-gm/node_modules] [--out DIR] [--only m1,mf]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module'; import {fileURLToPath} from 'url';
const require = createRequire(import.meta.url), HERE = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d)=>{ const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const SF = arg('--soundfont'), MODS = arg('--modules', '/home/claude/music-gm/node_modules'), OUT = arg('--out', '/home/claude/music-gm/raw'), ONLY = arg('--only');
if(!SF) { console.log('usage: node tools/music/gm_render.mjs --soundfont <sf2|sf3> [--modules DIR] [--out DIR] [--only m1,mf]'); process.exit(2); }
require(path.join(HERE, 'sampler.js')); const {prepare} = globalThis.BWSampler, SONGS = require(path.join(HERE, 'map_songs.js'));
const SR = 48000, PPQ = 960, TPS = PPQ * 2;   // 120 bpm: 1920 ticks a second
const GM = {flute: 73, violins: 48, violas: 48, cellos: 48, horn: 60, piano: 0, harp: 46, glock: 9, bass: 45, vlaspic: 45, vcspic: 45, timp: 47, cymbal: 119};
const cc7 = g=> Math.max(1, Math.min(127, Math.round(127 * Math.sqrt(Math.min(1, g)))));   // SF2 CC7 / CC11 are about 40 log10(x) dB: amplitude ~ x^2
const vel = v=> Math.max(1, Math.min(127, Math.round(127 * Math.pow(v, 0.85))));          // the sampler's level v^1.7 against SF2's velocity curve
const vlq = n=>{ const b = [n & 0x7f]; while((n >>>= 7)) b.unshift((n & 0x7f) | 0x80); return b; };

function song2midi(song){
  const P = prepare(song, 2), chans = []; let c = 0;
  song.tracks.forEach((tr, ti)=>{ if(tr.inst === 'bdrum'){ chans[ti] = 9; return; } if(c === 9) c++; chans[ti] = c++; });
  const ev = [], at = (sec, o, bytes)=> ev.push([Math.max(0, Math.round(sec * TPS)), o, bytes]), CC = (ch, k, v)=> [0xb0 | ch, k, v];
  song.tracks.forEach((tr, ti)=>{ const ch = chans[ti], s = tr.send || {};
    if(ch === 9) at(0, 0, [0xc9, 48]);   // GS Orchestra kit: 36 = concert bass drum
    else { const strings = tr.inst === 'violins' || tr.inst === 'violas' || tr.inst === 'cellos';
      at(0, 0, CC(ch, 0, 0)); at(0, 0, [0xc0 | ch, strings ? ((tr.att || 0) >= 0.5 ? 49 : 48) : GM[tr.inst]]);
      [[101, 0], [100, 0], [6, 12], [38, 0]].forEach(([k, v])=> at(0, 0, CC(ch, k, v))); }   // pitch bend range 12
    at(0, 1, CC(ch, 7, cc7((tr.gain != null ? tr.gain : 1) * 0.9))); at(0, 1, CC(ch, 10, Math.round(64 + 63 * (tr.pan || 0))));
    at(0, 1, CC(ch, 91, Math.round(127 * Math.min(1, 0.8 * (s.plate || 0) + 0.6 * (s.shimmer || 0))))); at(0, 1, CC(ch, 93, 0)); at(0, 1, CC(ch, 11, 127));
    if(tr.swell) for(let k = 0; k < 2; k++) for(let bar = 1; bar <= song.bars + 1 - 1e-9; bar += 0.125){   // the swell: CC11 every eighth of a bar
      let v = tr.swell[0][1]; for(let i = 1; i < tr.swell.length; i++){ const [a, va] = tr.swell[i - 1], [b, vb] = tr.swell[i]; if(bar >= a && bar <= b){ v = va + (vb - va) * (bar - a) / ((b - a) || 1); break; } if(bar > b) v = vb; }
      at(k * P.loopSec + P.sec((bar - 1) * song.bpb), 2, CC(ch, 11, cc7(v))); } });
  P.ev.filter(e=> !e.ghost).forEach((e, id)=>{ const tr = song.tracks[e.ti], ch = chans[e.ti], m = ch === 9 ? 36 : e.m;
    if(e.from != null && ch !== 9 && tr.glide) for(let i = 0; i <= 8; i++){ const v = Math.round(8191 * (e.from - m) / 12 * (1 - i / 8)) + 8192;
      at(e.t0 + tr.glide * i / 8 - (i ? 0 : 0.001), 3, [0xe0 | ch, v & 0x7f, v >> 7]); }
    if(tr.vib && ch !== 9){ const d = Math.round(127 * Math.min(1, (tr.vib.depth || 10) / 50)), t0 = e.t0 + (tr.vib.delay || 0.3), f = tr.vib.fade || 0.5;
      at(e.t0, 3, CC(ch, 1, 0)); for(let i = 1; i <= 6; i++){ const t = t0 + f * i / 6; if(t < e.t1) at(t, 3, CC(ch, 1, Math.round(d * i / 6))); } }
    at(e.t0, 5, {on: [ch, m, vel(e.v), id]}); at(e.t1, 4, {off: [ch, m, id]}); });
  ev.sort((a, b)=> a[0] - b[0] || a[1] - b[1]);
  const trk = [0, 0xff, 0x51, 3, 0x07, 0xa1, 0x20], sounding = {}; let last = 0;   // tempo 500000 us a beat
  const put = (t, bytes)=>{ trk.push(...vlq(t - last), ...bytes); last = t; };
  for(const [t, , e] of ev){   // one sounding note per channel and pitch: a repeat cuts the one before
    if(e.on){ const [ch, m, v, id] = e.on, k = ch + ':' + m; if(sounding[k] != null) put(t, [0x80 | ch, m, 0]); sounding[k] = id; put(t, [0x90 | ch, m, v]); }
    else if(e.off){ const [ch, m, id] = e.off, k = ch + ':' + m; if(sounding[k] !== id) continue; delete sounding[k]; put(t, [0x80 | ch, m, 0]); }
    else put(t, e); }
  put(Math.max(last, Math.round((2 * P.loopSec + (song.tail || 3)) * TPS)), [0xff, 0x2f, 0]);
  const L = trk.length, head = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, PPQ >> 8, PPQ & 255, 0x4d, 0x54, 0x72, 0x6b, L >>> 24, (L >> 16) & 255, (L >> 8) & 255, L & 255];
  return {mid: new Uint8Array([...head, ...trk]), loopSec: P.loopSec, secs: 2 * P.loopSec + (song.tail || 3)};
}

function wavF32(file, Lc, Rc){ const n = Lc.length, h = Buffer.alloc(44), d = Buffer.alloc(n * 8);
  h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(3, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 8, 28); h.writeUInt16LE(8, 32); h.writeUInt16LE(32, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
  for(let i = 0; i < n; i++){ d.writeFloatLE(Lc[i], i * 8); d.writeFloatLE(Rc[i], i * 8 + 4); } fs.writeFileSync(file, Buffer.concat([h, d])); }

const S = await import(path.join(MODS, 'spessasynth_core', 'dist', 'index.js'));
const sfb = fs.readFileSync(SF), bank = S.SoundBankLoader.fromArrayBuffer(sfb.buffer.slice(sfb.byteOffset, sfb.byteOffset + sfb.length));
fs.mkdirSync(OUT, {recursive: true}); const info = {}, only = ONLY ? ONLY.split(',') : null;
for(const song of SONGS){ if(only && !only.includes(song.key)) continue; const t0 = Date.now(), r = song2midi(song), name = `${String(song.map).padStart(2, '0')}-${song.key}`;
  const synth = new S.SpessaSynthProcessor(SR, {effectsEnabled: true, eventsEnabled: false}); synth.soundBankManager.addSoundBank(bank, 'main'); await synth.ready;
  const seq = new S.SpessaSynthSequencer(synth); seq.skipToFirstNoteOn = false; seq.loopCount = 0;
  seq.loadNewSongList([S.BasicMIDI.fromArrayBuffer(r.mid.buffer)]); seq.play();
  const n = Math.round(r.secs * SR), Lc = new Float32Array(n), Rc = new Float32Array(n);
  for(let f = 0; f < n; f += 128){ seq.processTick(); synth.process(Lc, Rc, f, Math.min(128, n - f)); }
  wavF32(path.join(OUT, name + '.wav'), Lc, Rc); info[song.key] = {file: name, map: song.map, loopSec: r.loopSec};
  console.log(name, ((Date.now() - t0) / 1000).toFixed(1) + ' s'); }
fs.writeFileSync(path.join(OUT, 'info.json'), JSON.stringify(info, null, 1));
