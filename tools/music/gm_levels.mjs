// 2026-12-18 (package MUSIC8): how loud each General MIDI voice of the SoundFont is, so a biome palette's swap (tools/music/biome_palettes.js:
// a kalimba for the harp, a shakuhachi for the flute) keeps the part's level instead of guessing it. One dry note a voice and pitch
// (C2 C3 C4 C5 C6, velocity 90, held 0.8 s, measured over 1.2 s: what a listener hears of it, decay included), drum keys on the Orchestra kit.
// Lead voices also get their own envelope (an A4 held 2 s: "drop", the first 0.4 s peak over the 0.4-1.9 s mean, dB): a shakuhachi's sample
// already breathes hard (about 10 dB down after its attack), so gm_midi.js shapes it less and lifts its level.
// And every key 21-108 of every voice ("keys": {"bank:prog": [dB at 21, 22, ...]}, -199 where the SoundFont has no sample: 2026-12-18 review, the
// temple blocks sound only on keys 58-62), so tests/music8 can check each palette voice sounds at the pitches it plays.
// Writes tools/music/gm_levels.json ({"bank:prog": {"36": dB, ...}, "kit:key": dB, "drop": {"0:77": dB}, "keys": {...}}); gm_midi.js reads it.
//   node tools/music/gm_levels.mjs --soundfont FluidR3Mono_GM.sf3 [--modules /home/claude/music-gm/node_modules]
import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), arg = (k, d)=>{ const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const SF = arg('--soundfont'), MODS = arg('--modules', '/home/claude/music-gm/node_modules'); if(!SF){ console.log('usage: node tools/music/gm_levels.mjs --soundfont <sf>'); process.exit(2); }
const S = await import(path.join(MODS, 'spessasynth_core', 'dist', 'index.js')), SR = 48000;
const sfb = fs.readFileSync(SF), bank = S.SoundBankLoader.fromArrayBuffer(sfb.buffer.slice(sfb.byteOffset, sfb.byteOffset + sfb.length));
const vlq = n=>{ const b = [n & 0x7f]; while((n >>>= 7)) b.unshift((n & 0x7f) | 0x80); return b; };
function mid(ch, bk, pg, key, on = 1536, off = 768){ const trk = [0, 0xff, 0x51, 3, 0x07, 0xa1, 0x20, 0, 0xb0 | ch, 0, bk, 0, 0xc0 | ch, pg, 0, 0xb0 | ch, 91, 0, 0, 0xb0 | ch, 93, 0,
    0, 0x90 | ch, key, 90, ...vlq(on), 0x80 | ch, key, 0, ...vlq(off), 0xff, 0x2f, 0], L = trk.length;   // 1920 ticks a second: on 0.8 s, then 0.4 s
  return new Uint8Array([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 3, 0xc0, 0x4d, 0x54, 0x72, 0x6b, L >>> 24, (L >> 16) & 255, (L >> 8) & 255, L & 255, ...trk]); }
async function render(ch, bk, pg, key, secs, on, off){ const synth = new S.SpessaSynthProcessor(SR, {effectsEnabled: false, eventsEnabled: false}); synth.soundBankManager.addSoundBank(bank, 'main'); await synth.ready;
  const seq = new S.SpessaSynthSequencer(synth); seq.skipToFirstNoteOn = false; seq.loopCount = 0; seq.loadNewSongList([S.BasicMIDI.fromArrayBuffer(mid(ch, bk, pg, key, on, off).buffer)]); seq.play();
  const n = Math.round(secs * SR), Lc = new Float32Array(n), Rc = new Float32Array(n); for(let f = 0; f < n; f += 128){ seq.processTick(); synth.process(Lc, Rc, f, Math.min(128, n - f)); }
  return Lc.map((v, i)=> (v * v + Rc[i] * Rc[i]) / 2); }
const dB = (p, a, b)=>{ let e = 0; for(let i = a; i < b; i++) e += p[i]; return 10 * Math.log10(e / (b - a) + 1e-12); };
async function db(ch, bk, pg, key){ const p = await render(ch, bk, pg, key, 1.2); return +dB(p, 0, p.length).toFixed(2); }
async function drop(bk, pg){ const p = await render(0, bk, pg, 69, 2.4, 3840, 768), w = 480; let pk = -200;   // an A4 held 2 s
  for(let i = 0; i + w <= 0.4 * SR; i += w / 2) pk = Math.max(pk, dB(p, i, i + w)); return +(pk - dB(p, 0.4 * SR, 1.9 * SR)).toFixed(2); }
const PROGS = [[0, 0], [0, 8], [0, 9], [0, 10], [0, 11], [0, 12], [0, 14], [0, 21], [0, 22], [0, 24], [8, 24], [16, 25], [0, 32], [0, 43], [0, 45], [0, 46], [0, 47], [0, 48],
  [0, 49], [0, 52], [0, 53], [0, 60], [0, 68], [0, 71], [0, 73], [0, 74], [0, 75], [0, 76], [0, 77], [0, 78], [0, 79], [0, 104], [0, 105], [0, 106], [0, 107], [0, 108],
  [0, 110], [0, 114], [0, 115], [1, 115], [0, 116], [0, 117], [0, 119], [0, 122]];
const out = {};
for(const [bk, pg] of PROGS){ const row = out[bk + ':' + pg] = {}; for(const k of [36, 48, 60, 72, 84]) row[k] = await db(0, bk, pg, k); }
for(const k of [36, 41, 43, 60, 61, 62, 63, 64, 69, 70, 73, 74, 75, 76, 77, 80, 81, 82, 86, 87]) out['kit:' + k] = await db(9, 0, 48, k);   // the drum channel, Orchestra kit
out.keys = {}; for(const [bk, pg] of PROGS){ const row = out.keys[bk + ':' + pg] = []; for(let k = 21; k <= 108; k++) row.push(Math.max(-199, Math.round(10 * await db(0, bk, pg, k)) / 10)); }
out.drop = {}; for(const [bk, pg] of [[0, 22], [0, 42], [0, 48], [0, 49], [0, 60], [0, 71], [0, 73], [0, 74], [0, 75], [0, 76], [0, 77], [0, 78], [0, 79], [0, 110]]) out.drop[bk + ':' + pg] = await drop(bk, pg);
fs.writeFileSync(path.join(HERE, 'gm_levels.json'), JSON.stringify({note: 'dB (mean power) of one dry note, velocity 90, 0.8 s held, 1.2 s measured; made by gm_levels.mjs from ' + path.basename(SF), levels: out}, null, 0).replace(/},"/g, '},\n"'));
console.log(Object.keys(out).length, 'voices measured');
