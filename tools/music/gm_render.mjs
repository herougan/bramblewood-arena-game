// 2026-12-16 (package AICAP2, owner 12-16 00:20 "improving music ... download, try, and measure, and execute"): the map themes (map_songs.js)
// through a General MIDI SoundFont, the listening page's B. The MIDI file comes from tools/music/gm_midi.js (2026-12-18, MUSIC8: moved there,
// with the lead phrasing and the biome palettes), played by SpessaSynth (spessasynth_core, Apache-2.0) twice through plus the tail, so
// tools/music/gm_master.py keeps the second loop with the first loop's reverb in it. Trial and numbers: docs/CHANGELOG.md, AICAP2 and MUSIC8.
//   npm install --prefix /home/claude/music-gm spessasynth_core      (outside the repo; the SoundFont too, see CREDITS.md)
//   node tools/music/gm_render.mjs --soundfont FluidR3Mono_GM.sf3 [--modules DIR] [--out DIR] [--only m1,mf]
//        [--palette desert-2 | off] [--phrasing off] [--solo flute | +] [--dry] [--midi]
//   --palette: one palette for every theme rendered (default: each map's biome, tools/music/biome_palettes.js; off: AICAP2's orchestra);
//   --phrasing off: AICAP2's flat notes; --solo: one part alone (+: only the palette's added voices); --dry: no reverb sends (for
//   tools/music/lead_shapes.py); --midi: the .mid file too. With --solo, info.json lists the part's notes.
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module'; import {fileURLToPath} from 'url';
const require = createRequire(import.meta.url), HERE = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d)=>{ const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, has = k=> process.argv.includes(k);
const SF = arg('--soundfont'), MODS = arg('--modules', '/home/claude/music-gm/node_modules'), OUT = arg('--out', '/home/claude/music-gm/raw'), ONLY = arg('--only');
const PALETTE = arg('--palette'), PHRASING = arg('--phrasing', 'on'), SOLO = arg('--solo'), DRY = has('--dry'), MIDI = has('--midi');
if(!SF) { console.log('usage: node tools/music/gm_render.mjs --soundfont <sf2|sf3> [--modules DIR] [--out DIR] [--only m1,mf] [--palette NAME|off] [--phrasing off] [--solo INST|+] [--dry] [--midi]'); process.exit(2); }
const {song2midi} = require(path.join(HERE, 'gm_midi.js')), SONGS = require(path.join(HERE, 'map_songs.js')), SR = 48000;

function wavF32(file, Lc, Rc){ const n = Lc.length, h = Buffer.alloc(44), d = Buffer.alloc(n * 8);
  h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(3, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 8, 28); h.writeUInt16LE(8, 32); h.writeUInt16LE(32, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
  for(let i = 0; i < n; i++){ d.writeFloatLE(Lc[i], i * 8); d.writeFloatLE(Rc[i], i * 8 + 4); } fs.writeFileSync(file, Buffer.concat([h, d])); }

const S = await import(path.join(MODS, 'spessasynth_core', 'dist', 'index.js'));
const sfb = fs.readFileSync(SF), bank = S.SoundBankLoader.fromArrayBuffer(sfb.buffer.slice(sfb.byteOffset, sfb.byteOffset + sfb.length));
fs.mkdirSync(OUT, {recursive: true}); const info = {}, only = ONLY ? ONLY.split(',') : null;
for(const song of SONGS){ if(only && !only.includes(song.key)) continue; const t0 = Date.now(), name = `${String(song.map).padStart(2, '0')}-${song.key}`;
  const r = song2midi(song, {palette: PALETTE === 'off' ? false : PALETTE, phrasing: PHRASING !== 'off', solo: SOLO, dry: DRY});
  if(MIDI) fs.writeFileSync(path.join(OUT, name + '.mid'), r.mid);
  const synth = new S.SpessaSynthProcessor(SR, {effectsEnabled: true, eventsEnabled: false}); synth.soundBankManager.addSoundBank(bank, 'main'); await synth.ready;
  const seq = new S.SpessaSynthSequencer(synth); seq.skipToFirstNoteOn = false; seq.loopCount = 0;
  seq.loadNewSongList([S.BasicMIDI.fromArrayBuffer(r.mid.buffer)]); seq.play();
  const n = Math.round(r.secs * SR), Lc = new Float32Array(n), Rc = new Float32Array(n);
  for(let f = 0; f < n; f += 128){ seq.processTick(); synth.process(Lc, Rc, f, Math.min(128, n - f)); }
  if(r.head !== 1) for(let i = 0; i < n; i++){ Lc[i] /= r.head; Rc[i] /= r.head; }   // the MIDI's headroom for level-matched swaps, given back (float: no clipping)
  wavF32(path.join(OUT, name + '.wav'), Lc, Rc);
  info[song.key] = {file: name, map: song.map, loopSec: r.loopSec, palette: r.palette, leads: r.leads, voices: r.voices, ...(SOLO ? {notes: r.notes} : {})};
  console.log(name, r.palette || 'orchestra', ((Date.now() - t0) / 1000).toFixed(1) + ' s'); }
fs.writeFileSync(path.join(OUT, 'info.json'), JSON.stringify(info, null, 1));
