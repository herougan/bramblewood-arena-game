// 2026-12-14 (package MUSIC7, owner 12-14 15:09 item 7 "showing me examples of each map's song"): one short original theme per map, Maps 0-20,
// as data for the MUSIC4 sampler (tools/music/sampler.js; lines as songs.js: "note:beats[/velocity][~]", "+" a chord, "|" a checked bar line,
// parts [first bar, line]). Each is a seamless loop of 30-40 s (6/8 songs count eighths as beats); swells and phrase dynamics end where they
// start, so the loop has no jump. Every melody is new. Rendered and measured by tools/music/render_maps.js; nothing is wired into the game.
'use strict';
const sp = c=> c.trim().split(/\s+/);
// one bar per chord ('D3 A3 D4' low to high): the notes in the order of pat, each d beats, velocities cycled; a bar already written passes as is
const arp = (chords, pat, d, vel)=> chords.map(c=> c.includes(':') ? c : pat.map((i, k)=> `${sp(c)[i]}:${d}` + (vel ? '/' + vel[k % vel.length] : '')).join(' ')).join(' | ');
const hold = (chords, beats)=> chords.map(c=> sp(c).join('+') + ':' + beats).join(' | '); // each chord held for beats
const each = (pat, xs)=> xs.map(x=> x.includes(':') ? x : pat.replace(/X/g, sp(x).join('+'))).join(' | '); // a rhythm per bar, X its note or chord
const gl = (notes, d)=> sp(notes).map(n=> `${n}:${d}`).join(' '); // a glissando, each note d beats
const fall = (notes, v0)=> sp(notes).map((n, i)=> `${n}:.5/${(v0 - 0.03*i).toFixed(2)}`).join(' '); // falling eighths, each a little softer
const wave = (bars, lo, hi)=> Array.from({length: bars + 1}, (_, i)=> [1 + i, i % 2 ? hi : lo]); // a swell that breathes every bar

// per-instrument defaults (MUSIC4's settings): t(kind, {...}) a track; 'pad' needs its inst
const D = {
  flute: {inst: 'flute', vel: 0.52, att: 0.08, rel: 0.45, glide: 0.08, vib: {delay: 0.4, rate: 5, depth: 13, fade: 0.7}, human: {t: 0.016, v: 0.04}, lp: [2500, 9000], gain: 0.85, send: {plate: 0.35, shimmer: 0.15}},
  violins: {inst: 'violins', vel: 0.52, att: 0.15, rel: 0.7, glide: 0.09, human: {t: 0.02}, layerAt: [0.62], lp: [1400, 4000], steep: true, gain: 0.8, send: {plate: 0.4, shimmer: 0.12}},
  pad: {vel: 0.36, att: 0.7, rel: 1.4, human: {t: 0.03}, layerAt: [0.8], lp: [1100, 3200], steep: true, gain: 0.5, send: {plate: 0.45, shimmer: 0.1}},
  horn: {inst: 'horn', vel: 0.45, att: 0.25, rel: 0.8, layerAt: [1], lp: [1200, 4000], gain: 0.7, send: {plate: 0.45, shimmer: 0.05}},
  piano: {inst: 'piano', vel: 0.45, pedal: true, damp: true, rel: 0.35, roll: 0.012, layerAt: [0.5], human: {t: 0.014}, lp: [1500, 7000], spread: 0.4, gain: 0.85, send: {plate: 0.5, shimmer: 0.15}},
  harp: {inst: 'harp', vel: 0.42, roll: 0.05, human: {t: 0.008}, lp: [2500, 9000], spread: 0.4, ghost: 0.2, pan: -0.25, gain: 0.75, send: {plate: 0.4, shimmer: 0.4}},
  glock: {inst: 'glock', vel: 0.26, human: {t: 0.01}, lp: [2500, 6000], pan: 0.3, gain: 0.65, send: {plate: 0.3, shimmer: 0.6}},
  bass: {inst: 'bass', vel: 0.5, human: {t: 0.01}, lp: [600, 2500], gain: 0.8, send: {plate: 0.2}},
  vlaspic: {inst: 'vlaspic', vel: 0.5, layerAt: [0.7], human: {t: 0.006}, lp: [1300, 3600], steep: true, pan: 0.2, gain: 0.7, send: {plate: 0.3}},
  vcspic: {inst: 'vcspic', vel: 0.55, human: {t: 0.006}, lp: [1200, 4000], steep: true, pan: 0.05, gain: 0.8, send: {plate: 0.25}},
  timp: {inst: 'timp', vel: 0.5, layerAt: [0.6], lp: [800, 4000], pan: -0.15, gain: 0.75, send: {plate: 0.35}},
  bdrum: {inst: 'bdrum', vel: 0.4, layerAt: [0.58], lp: [500, 1800], gain: 0.65, send: {plate: 0.3}},
  cymbal: {inst: 'cymbal', vel: 0.36, lead: 3.2, lp: [1500, 3500], gain: 0.45, send: {plate: 0.3, shimmer: 0.2}},
};
const t = (kind, o)=> Object.assign({kind}, D[kind], o); // kind: 2026-12-18 MUSIC8, B's phrasing and biome palettes pick tracks by it
const ACC8 = [0.62, 0.42, 0.52, 0.42, 0.58, 0.42, 0.5, 0.42]; // eighths that lean on the beat

const S = [];

// Map 0, Bramblewood Outskirts: setting out at morning. D major, a flute tune that climbs and settles, harp arpeggios, a soft horn under the second phrase.
{ const ch = ['D3 A3 D4 F#4 A4', 'C#3 A3 C#4 E4 A4', 'B2 F#3 B3 D4 F#4', 'G2 D3 G3 B3 D4', 'D3 A3 D4 F#4 A4', 'A2 E3 A3 C#4 E4', 'G2 D3 G3 B3 D4', 'A2 E3 A3 C#4 E4',
    'B2 F#3 B3 D4 F#4', 'G2 D3 G3 B3 D4', 'E3 B3 D4 G4 B4', 'A2 E3 G3 C#4 E4'];
  S.push({key: 'm1', map: 0, name: 'Bramblewood Outskirts', title: 'Setting Out', scale: 'D major', mood: 'Hopeful morning, first steps past the walls',
    prompt: 'gentle orchestral folk, hopeful morning on a forest edge, flute melody, harp arpeggios, warm strings, soft horn, pizzicato bass, D major, 84 BPM',
    bpm: 84, bpb: 4, bars: 12, tail: 3, seed: 101, human: {t: 0.012, v: 0.05},
    rubato: [[1, 1], [4.6, 1], [4.95, 0.94], [5.05, 1], [8.6, 1], [8.95, 0.93], [9.05, 1], [12.4, 1], [12.95, 0.93], [13, 1]],
    dyn: [[1, 0.86], [5, 0.95], [9, 1.05], [11, 1], [13, 0.86]],
    fx: {plate: 2.2, plateWet: 0.22, shimmer: 4.5, shimmerWet: 0.26, shelf: -3, shelfF: 3000, warm: 1.8, lp: 11000, gain: 0.78},
    tracks: [
      t('flute', {parts: [[1, 'r:1 A4:.5 D5:.5 F#5:1.5/0.6~ E5:.5 | E5:2/0.58~ D5:.5 C#5:.5 E5:1 | D5:1 B4:1 F#4:1.5/0.46 A4:.5 | B4:3 r:1 | ' +
        'r:1 A4:.5 D5:.5 F#5:1.5/0.62 A5:.5 | B5:2/0.66~ A5:.5 F#5:.5 E5:1 | D5:1 E5:.5 F#5:.5 G5:1/0.6 B4:1 | A4:3 r:1 | ' +
        'r:.5 F#5:.5 F#5:.5 E5:.5 D5:1 C#5:1 | B4:1.5 D5:.5 G5:2/0.62 | F#5:1 E5:1 D5:1 B4:1 | E5:2 C#5:1 A4:1/0.46']], pan: 0.1,
        swell: [[1, 0.9], [6, 1.05], [9, 1], [11, 1.05], [13, 0.9]]}),
      t('harp', {parts: [[1, arp(ch, [0, 1, 2, 3, 4, 3, 2, 1], .5, [0.46, 0.36, 0.4, 0.36, 0.42, 0.34, 0.38, 0.34])]]}),
      t('pad', {inst: 'violas', parts: [[1, hold(['F#3 A3', 'E3 A3', 'F#3 B3', 'G3 B3', 'F#3 A3', 'E3 A3', 'G3 B3', 'E3 A3', 'F#3 B3', 'G3 B3', 'G3 B3', 'E3 G3'], 4)]], pan: 0.2,
        swell: [[1, 0.7], [5, 0.85], [9, 1], [12, 0.9], [13, 0.7]]}),
      t('pad', {inst: 'cellos', parts: [[1, hold(['D3', 'C#3', 'B2', 'G2', 'D3', 'A2', 'G2', 'A2', 'B2', 'G2', 'E2', 'A2'], 4)]], vel: 0.4, pan: 0.1, gain: 0.45}),
      t('bass', {parts: [[1, each('X:2 r:2', ['D2', 'C#2', 'B1', 'G1', 'D2', 'A1', 'G1', 'A1', 'B1', 'G1', 'E1', 'A1'])]], vel: 0.45}),
      t('horn', {parts: [[5, 'A3:4 | A3:2 C#4:2 | B3:4 | A3:4']], vel: 0.38, pan: 0.15, swell: [[1, 0.8], [5, 0.7], [7, 1], [9, 0.8], [13, 0.8]]}),
      t('glock', {parts: [[4, 'r:2 D6:.5 F#6:.5 A6:1'], [8, 'r:3 C#6:.5 E6:.5'], [12, 'r:2 A5:.5 C#6:.5 E6:1']]}),
    ]}); }

// Map 1, Thistlewood: small busy things in the hedgerows. G major, quick flute figures over scurrying viola spiccato, cello and bass on the beat.
{ const tones = {G: 'B3 D4 G4', C: 'C4 E4 G4', D: 'A3 D4 F#4', Em: 'B3 E4 G4', Am: 'A3 C4 E4'};
  const bars = ['G', 'C', 'G', 'D', 'Em', 'C', 'D', 'G', 'G', 'C', 'Am', 'D', 'Em', 'C', 'AmD', 'G'];
  const ROOT = {G: 'G2', C: 'C3', D: 'D3', Em: 'E3', Am: 'A2'}, LOW = {G: 'G1', C: 'C2', D: 'D2', Em: 'E1', Am: 'A1'};
  const A = 'G5:.5 D5:.25 E5:.25 G5:.5 A5:.5 B5:1/0.6 A5:.5 G5:.5 | E5:.5 C5:.25 D5:.25 E5:.5 G5:.5 A5:1~ G5:1';
  S.push({key: 'mf', map: 1, name: 'Thistlewood', title: 'Hedgerow Hurry', scale: 'G major', mood: 'Playful and busy: burrows, ferns, scurrying feet',
    prompt: 'playful light orchestral, busy small animals in a hedgerow, quick flute melody, staccato viola spiccato, pizzicato cello and bass, glockenspiel, G major, 116 BPM',
    bpm: 116, bpb: 4, bars: 16, tail: 2.5, seed: 202, human: {t: 0.008, v: 0.05},
    rubato: [[1, 1], [8.7, 1], [8.98, 0.95], [9.02, 1], [16.6, 1], [16.98, 0.95], [17, 1]],
    dyn: [[1, 0.9], [4, 0.95], [5, 1], [8, 0.92], [9, 0.95], [13, 1.05], [16, 0.95], [17, 0.9]],
    fx: {plate: 1.6, plateWet: 0.2, shimmer: 3.5, shimmerWet: 0.15, shelf: -3, shelfF: 3200, warm: 1.5, lp: 12000, gain: 0.76},
    tracks: [
      t('flute', {parts: [[1, A + ' | D5:.5 B4:.25 C5:.25 D5:.5 G5:.5 B5:.5 A5:.5 G5:.5 D5:.5 | F#5:1.5~ E5:.5 D5:1 r:1 | ' +
        'B4:.5 E5:.25 F#5:.25 G5:.5 B5:.5 A5:1 G5:.5 F#5:.5 | E5:.5 G5:.5 C6:1/0.6~ B5:.5 A5:.5 G5:1 | A5:.5 F#5:.5 D5:.5 E5:.5 F#5:.5 G5:.5 A5:1 | G5:2 r:2 | ' +
        A + ' | C5:.5 A4:.25 B4:.25 C5:.5 E5:.5 A5:1 G5:.5 E5:.5 | F#5:1 A5:1 D6:1/0.62~ C6:1 | ' +
        'B5:.5 A5:.5 G5:.5 F#5:.5 E5:1 B4:1 | C5:.5 E5:.5 G5:.5 C6:.5 B5:1 A5:1 | A5:.5 G5:.5 E5:1 F#5:.5 G5:.5 A5:1 | G5:1 D5:.5 B4:.5 G4:1 r:1']],
        att: 0.04, rel: 0.25, glide: 0.05, vib: {delay: 0.35, rate: 5.4, depth: 11, fade: 0.5}, pan: 0.12}),
      t('vlaspic', {parts: [[1, arp(bars.map(b=> b === 'AmD' ? 'A3:.5 C4:.5 E4:.5 C4:.5 A3:.5 D4:.5 F#4:.5 D4:.5' : tones[b]), [0, 1, 2, 1, 0, 1, 2, 1], .5, ACC8)]], gain: 0.6}),
      t('vcspic', {parts: [[1, each('X:1 r:1 X:1 r:1', bars.map(b=> b === 'AmD' ? 'A2:1 r:1 D3:1 r:1' : ROOT[b]))]], vel: 0.5}),
      t('bass', {parts: [[1, each('X:1 r:3', bars.map(b=> b === 'AmD' ? 'A1:1 r:1 D2:1 r:1' : LOW[b]))]], vel: 0.48}),
      t('harp', {parts: [[1, 'G2+D3+B3+G4+D5:4/0.44'], [9, 'G2+D3+B3+G4+D5:4/0.44'], [5, 'E3+B3+E4+G4:4/0.38'], [13, 'E3+B3+E4+G4:4/0.38']]}),
      t('glock', {parts: [[4, 'r:2.5 A6:.5 F#6:.5 D6:.5'], [8, 'r:2 G6:.5 B6:.5 D7:1'], [12, 'r:2.5 F#6:.5 A6:.5 C7:.5'], [16, 'r:2 D7:.5 B6:.5 G6:1']], vel: 0.28}),
    ]}); }

// Map 2, Clovermead: a clover meadow where nobody hurries. F major with a Lydian B natural, a lazy 3/4: piano tune and rolling left hand, a low
// flute answer, strings, harp glints, tape warmth.
{ const lh = ['F2 C3 A3', 'F2 D3 B3', 'F2 C3 A3', 'F2 D3 B3', 'A2 E3 C4', 'G2 D3 B3', 'F2 C3 A3', 'C3 G3 E4', 'D3 A3 F4', 'Bb2 F3 D4', 'A2 F3 C4', 'B2 G3 D4',
    'Bb2 F3 A3', 'C3 G3 E4', 'F2 C3 A3', 'F2 D3 B3'];
  S.push({key: 'mq', map: 2, name: 'Clovermead', title: 'Nobody Hurries', scale: 'F Lydian', mood: 'Lazy and sunny, a dreamy meadow',
    prompt: 'lazy dreamy lofi chamber music, sunny clover meadow, soft felt piano waltz, low breathy flute, warm strings, harp glints, tape warmth, F lydian, 80 BPM, 3/4',
    bpm: 80, bpb: 3, bars: 16, tail: 3.5, seed: 303, human: {t: 0.014, v: 0.05},
    rubato: [[1, 1], [8.5, 1], [8.95, 0.92], [9.05, 1], [16.4, 1], [16.95, 0.9], [17, 1]],
    dyn: [[1, 0.88], [5, 0.98], [8, 0.9], [9, 0.95], [12, 1.05], [15, 0.95], [17, 0.88]],
    fx: {lofi: true, drive: 1.2, plate: 2.4, plateWet: 0.24, shimmer: 5, shimmerWet: 0.3, lp: 6000, shelf: -3, shelfF: 2600, warm: 2, crackle: 0.03, gain: 0.8},
    tracks: [
      t('piano', {parts: [[1, 'A4:1 C5:1 F5:1 | G5:1.5 A5:.5 B5:1 | A5:2 F5:1 | G5:3 | E5:1 A5:1 C6:1/0.52 | B5:1.5 A5:.5 G5:1 | A5:1 G5:1 F5:1 | E5:2 r:1 | ' +
        'D5:1 F5:1 A5:1 | D6:1.5/0.52 C6:.5 Bb5:1 | A5:1 C6:1 F5:1 | G5:1.5 A5:.5 B5:1 | A5:2 F5:1 | G5:1 E5:1 C5:1 | F5:3 | G5:1 D5:1 B4:1']],
        vel: 0.46, ghost: 0.15, pan: 0.05, lp: [1500, 6500]}),
      t('piano', {parts: [[1, arp(lh, [0, 1, 2], 1, [0.36, 0.28, 0.28])]], gain: 0.75, lp: [1400, 5000]}),
      t('flute', {parts: [[9, 'A4:3 | Bb4:3 | C5:3 | B4:3 | A4:3 | G4:3 | A4:3 | B4:3']], vel: 0.42, att: 0.18, rel: 0.6, pan: 0.2,
        swell: [[1, 0.8], [9, 0.8], [11, 1], [13, 0.9], [15, 1], [17, 0.8]]}),
      t('pad', {inst: 'violas', parts: [[1, hold(['C4', 'D4', 'C4', 'D4', 'E4', 'D4', 'C4', 'E4', 'F4', 'D4', 'F4', 'D4', 'F4', 'E4', 'C4', 'D4'], 3)]], vel: 0.32, pan: -0.2,
        swell: [[1, 0.7], [5, 0.85], [9, 0.8], [13, 1], [17, 0.7]]}),
      t('pad', {inst: 'cellos', parts: [[1, hold(['F2', 'F2', 'F2', 'F2', 'A2', 'G2', 'F2', 'C3', 'D3', 'Bb2', 'A2', 'B2', 'Bb2', 'C3', 'F2', 'F2'], 3)]], vel: 0.36, gain: 0.45}),
      t('harp', {parts: [[1, 'F2+C3+A3+E4+G4+C5:3/0.45'], [4, 'r:1 B5:.5 G5:.5 D5:.5 B4:.5'], [8, 'r:1 C6:.5 G5:.5 E5:.5 C5:.5'], [9, 'D3+A3+F4+A4+E5:3/0.42'],
        [12, 'r:1 B5:.5 G5:.5 D5:.5 B4:.5'], [16, 'r:1 D6:.5 B5:.5 G5:.5 F5:.5']], swing: 0.55}),
      t('glock', {parts: [[2, 'r:2 B6:1'], [6, 'r:2 D7:1'], [10, 'r:1.5 F6:.5 D7:1'], [14, 'r:2 E7:1']], vel: 0.24}),
    ]}); }

// Map 3, Pebble Beach: rock pools and gulls. A Mixolydian in a lilting 6/8 (eighths as beats): harp waves up and down, a flute tune,
// violas that swell like the surf, glockenspiel gull calls.
{ const H = {A: 'A2 E3 A3 C#4', GA: 'A2 D3 G3 B3', DA: 'A2 D3 F#3 A3', Fm: 'F#2 C#3 F#3 A3', G: 'G2 D3 G3 B3', D: 'D3 A3 D4 F#4', Es: 'E2 B2 E3 A3', Bm: 'B2 F#3 B3 D4'};
  const bars = ['A', 'GA', 'A', 'DA', 'Fm', 'G', 'D', 'Es', 'A', 'GA', 'A', 'D', 'Bm', 'G', 'D', 'A'];
  S.push({key: 'mb', map: 3, name: 'Pebble Beach', title: 'Rock Pools', scale: 'A Mixolydian', mood: 'Bright, breezy seaside lilt',
    prompt: 'bright breezy seaside orchestral, lilting 6/8, rolling harp arpeggios like waves, flute melody, swelling strings, glockenspiel, A mixolydian, 56 BPM dotted quarter',
    bpm: 168, bpb: 6, bars: 16, tail: 3, seed: 404, human: {t: 0.01, v: 0.05},
    rubato: [[1, 1], [8.6, 1], [8.97, 0.93], [9.03, 1], [16.6, 1], [16.97, 0.93], [17, 1]],
    dyn: [[1, 0.88], [5, 1], [8, 0.92], [9, 0.95], [13, 1.05], [17, 0.88]],
    fx: {plate: 2, plateWet: 0.22, shimmer: 4.5, shimmerWet: 0.3, shelf: -3, shelfF: 3000, warm: 1.5, lp: 11000, gain: 0.78},
    tracks: [
      t('flute', {parts: [[1, 'E5:2 C#5:1 E5:2 A5:1 | G5:3~ F#5:1 E5:1 D5:1 | E5:2 C#5:1 A4:2 C#5:1 | D5:5 r:1 | C#5:2 F#5:1 A5:2 F#5:1 | G5:2 B5:1 D6:2/0.6 B5:1 | ' +
        'A5:3 F#5:2 D5:1 | E5:3 r:3 | A5:2 G5:1 E5:2 C#5:1 | D5:2 E5:1 G5:3 | E5:2 C#5:1 A4:3 | F#5:2 E5:1 D5:2 F#5:1 | B5:3/0.6 A5:2 F#5:1 | G5:2 F#5:1 D5:3 | ' +
        'E5:2 F#5:1 G5:2 F#5:1 | C#5:3 r:3']], pan: 0.12}),
      t('harp', {parts: [[1, arp(bars.map(b=> H[b]), [0, 1, 2, 3, 2, 1], 1, [0.44, 0.34, 0.38, 0.42, 0.36, 0.32])]]}),
      t('pad', {inst: 'violas', parts: [[1, hold(['C#4 E4', 'B3 D4', 'C#4 E4', 'D4 F#4', 'C#4 F#4', 'B3 D4', 'A3 D4', 'A3 B3', 'C#4 E4', 'B3 D4', 'C#4 E4', 'D4 F#4', 'B3 D4',
        'B3 D4', 'A3 F#4', 'C#4 E4'], 6)]], att: 0.5, pan: 0.2, swell: wave(16, 0.55, 0.95)}),
      t('pad', {inst: 'cellos', parts: [[1, 'A2:24 | F#2:6 | G2:6 | D3:6 | E2:6 | A2:18 | D3:6 | B2:6 | G2:6 | D3:6 | A2:6']], vel: 0.38, gain: 0.45}),
      t('bass', {parts: [[1, each('X:3 r:3', ['A1', 'G1', 'A1', 'D2', 'F#1', 'G1', 'D2', 'E1', 'A1', 'G1', 'A1', 'D2', 'B1', 'G1', 'D2', 'A1'])]], vel: 0.45}),
      t('glock', {parts: [[4, 'r:3 E6:1 A6:2'], [8, 'r:4 B6:1 E7:1'], [12, 'r:3 F#6:1 A6:2'], [16, 'r:3 E6:1 C#7:2']], vel: 0.28}),
    ]}); }

// Map 4, Lilypad Reach: a still pond. Eb major pentatonic droplets on the piano, a cello that sings slowly underneath, a pentatonic harp ripple,
// and a cheeky double pluck for the ducks.
S.push({key: 'mp', map: 4, name: 'Lilypad Reach', title: 'Still Water', scale: 'Eb major (pentatonic)', mood: 'Still water, calm and warm, one cheeky duck',
  prompt: 'calm warm lofi chamber music, still pond with lily pads, sparse pentatonic piano droplets, singing cello, harp ripples, soft strings, tape warmth, E flat major, 56 BPM',
  bpm: 56, bpb: 4, bars: 8, tail: 4, seed: 505, human: {t: 0.014, v: 0.05},
  rubato: [[1, 1], [4.6, 1], [4.95, 0.92], [5.05, 1], [8.5, 1], [8.95, 0.9], [9, 1]],
  dyn: [[1, 0.9], [3, 1], [5, 0.95], [7, 1.05], [9, 0.9]],
  fx: {lofi: true, drive: 1.2, plate: 2.6, plateWet: 0.25, shimmer: 6, shimmerWet: 0.35, lp: 5500, shelf: -3.5, shelfF: 2600, warm: 2, crackle: 0.02, gain: 0.8},
  tracks: [
    t('piano', {parts: [[1, 'r:1 Bb5:.5 G5:.5 F5:1 Eb5:1 | r:1 C6:.5 Bb5:.5 G5:1.5 r:.5 | r:1 Eb6:.5 C6:.5 Bb5:1 G5:1 | F5:3 r:1 | ' +
      'r:1 Bb5:.5 G5:.5 F5:1 Eb5:1 | r:1 C6:.5 Eb6:.5 F6:1.5/0.5 r:.5 | r:1 Eb6:.5 C6:.5 Ab5:1 F5:1 | F5:2 D5:1 r:1']], vel: 0.42, ghost: 0.2, lp: [1500, 6000]}),
    t('piano', {parts: [[1, 'Eb2:2 Bb2:2 | Ab2:2 Eb3:2 | C3:2 G3:2 | Bb2:2 F3:2 | Eb2:2 Bb2:2 | Ab2:2 Eb3:2 | F2:2 C3:2 | Bb2:2 F3:2']], vel: 0.3, gain: 0.75, lp: [1200, 4000]}),
    t('pad', {inst: 'cellos', phrase: true, parts: [[1, 'Bb2:4 | Ab2:2~ C3:2 | G2:3 Bb2:1 | F2:4 | Bb2:4 | C3:2~ Eb3:2 | F3:3 Eb3:1 | D3:4']], vel: 0.46, att: 0.3, rel: 1, glide: 0.1,
      lp: [1300, 4200], pan: 0.15, gain: 0.7, swell: [[1, 0.85], [3, 1], [5, 0.9], [7, 1.05], [9, 0.85]]}),
    t('pad', {inst: 'violas', parts: [[1, hold(['G3 Bb3', 'G3 C4', 'G3 Bb3', 'Ab3 Bb3', 'G3 Bb3', 'G3 C4', 'Ab3 C4', 'F3 Bb3'], 4)]], vel: 0.32, pan: -0.2,
      swell: [[1, 0.7], [4, 0.9], [5, 0.75], [8, 0.95], [9, 0.7]]}),
    t('harp', {parts: [[1, 'Eb3+Bb3+D4+G4+F5:4/0.42'], [4, 'r:2 ' + gl('Bb4 C5 Eb5 F5 G5 Bb5 C6 Eb6', .25)], [5, 'Eb3+Bb3+D4+G4+F5:4/0.4'],
      [8, 'r:2 ' + gl('F6 Eb6 C6 Bb5 G5 F5 Eb5 C5', .25)]], vel: 0.38}),
    t('glock', {parts: [[2, 'r:3 G6:1'], [6, 'r:2.5 Bb6:.5 F6:1']], vel: 0.22}),
    t('vcspic', {parts: [[4, 'r:3.5 F3:.25/0.5 F3:.25/0.44'], [8, 'r:3 Bb2:.25/0.52 Bb2:.25/0.46 r:.5']], pan: 0.3}),
  ]});

// Map 5, Gannet Cliffs: white cliffs in the wind. A horn call on open fifths, then the violins soar; C major with a Lydian F#, harp glissandi
// for the gusts, a cymbal that rises into the second phrase.
{ const glUp = gl('C4 D4 E4 F#4 G4 A4 B4 C5 D5 E5 F#5 G5 A5 B5 C6', .125), glDn = gl('D6 C6 A5 G5 F#5 E5 D5 C5 A4 G4 F#4 E4 D4 C4 A3', .125);
  S.push({key: 'mc', map: 5, name: 'Gannet Cliffs', title: 'White Ledges', scale: 'C Lydian', mood: 'Wide and windy: a horn call, birds wheeling',
    prompt: 'soaring cinematic orchestral, windswept white sea cliffs and seabirds, french horn call on open fifths, soaring violins, harp glissandi, timpani, cymbal swell, C lydian, 80 BPM',
    bpm: 80, bpb: 4, bars: 12, tail: 3, seed: 606, human: {t: 0.012, v: 0.05},
    rubato: [[1, 1], [4.5, 1], [4.95, 0.93], [5.05, 1], [12.5, 1], [12.95, 0.92], [13, 1]],
    dyn: [[1, 0.9], [4, 0.95], [5, 0.92], [8, 1], [9, 1.08], [11, 1], [13, 0.9]],
    fx: {plate: 2.4, plateWet: 0.22, shimmer: 5, shimmerWet: 0.3, shelf: -3, shelfF: 3200, warm: 1.6, lp: 12000, gain: 0.75},
    tracks: [
      t('horn', {parts: [[1, 'C3:1 G3:1 C4:2 | D4:2 C4:1 G3:1 | G3:4 | E3:2 r:2'], [9, 'C3:1 G3:1 C4:2 | D4:2 E4:1 D4:1 | C4:4 | B3:4']], vel: 0.52, att: 0.12, pan: 0.15,
        swell: [[1, 0.95], [3, 1.05], [5, 0.9], [9, 1], [11, 0.95], [13, 0.95]]}),
      t('violins', {parts: [[5, 'A4:1 C5:1 F5:2 | G5:3 D5:1 | E5:1.5 F5:.5 G5:2 | F#5:4 | G5:1 E5:1 C6:2/0.64 | B5:1.5 A5:.5 F#5:2 | E5:2 A5:2 | G5:3 r:1']], pan: -0.2,
        swell: [[1, 0.85], [5, 0.85], [8, 1], [9, 1.05], [12, 0.95], [13, 0.85]]}),
      t('pad', {inst: 'violins', parts: [[1, 'E5:4 | F#5:4 | G5:4 | E5:4']], vel: 0.3, pan: -0.3, gain: 0.4}),
      t('pad', {inst: 'violas', parts: [[1, hold(['E3 G3', 'F#3 A3', 'G3 B3', 'A3 C4', 'A3 C4', 'B3 D4', 'G3 C4', 'F#3 A3', 'E3 G3', 'F#3 A3', 'A3 C4', 'B3 D4'], 4)]], pan: 0.2,
        swell: [[1, 0.75], [5, 0.85], [9, 1], [13, 0.75]]}),
      t('pad', {inst: 'cellos', parts: [[1, hold(['C3', 'C3', 'B2', 'A2', 'F2', 'G2', 'E2', 'D2', 'C3', 'C3', 'A2', 'G2'], 4)]], vel: 0.42, gain: 0.5}),
      t('timp', {parts: [[1, 'C3:1/0.5 r:3'], [5, 'F2:1/0.45 r:3'], [9, 'C3:1/0.56 r:3'], [12, 'G2:1/0.4 r:1 G2:.5/0.34 G2:.5/0.4 G2:1/0.46']]}),
      t('harp', {parts: [[4, 'r:2 ' + glUp + ' r:.125'], [8, 'r:2 ' + glDn + ' r:.125'], [12, 'r:2 ' + glUp + ' r:.125']], vel: 0.4, roll: 0}),
      t('cymbal', {parts: [[9, 'C4:4/0.34']]}),
      t('glock', {parts: [[6, 'r:3 D7:1'], [10, 'r:3 F#6:.5 A6:.5']], vel: 0.24}),
    ]}); }

// Map 6, Gatorback Swamp: warm, green, lazy, with a wink. E Dorian, a walking pizzicato bass, swung piano chords on the off-beats, a low lazy
// flute, two croaks, and a low horn when the log opens its eyes.
{ const pc = ['G3 B3 D4 F#4', 'G3 C#4 E4 F#4', 'G3 B3 D4 F#4', 'G3 C#4 E4 F#4', 'F#3 B3 D4', 'E3 A3 C#4', 'G3 B3 D4', 'G3 C#4 E4', 'E3 G3 B3', 'D3 F#3 A3', 'G3 B3 D4 F#4', 'G3 D4 E4'];
  S.push({key: 'mw', map: 6, name: 'Gatorback Swamp', title: 'Logs With Eyes', scale: 'E Dorian', mood: 'Warm, lazy swamp groove; something is watching',
    prompt: 'lazy swampy swing groove, warm humid bayou by day, walking pizzicato upright bass, soft jazzy piano chords, low breathy flute, low french horn, soft kick, E dorian, 88 BPM, swing',
    bpm: 88, bpb: 4, bars: 12, tail: 2.5, seed: 707, human: {t: 0.014, v: 0.06},
    rubato: [[1, 1], [12.6, 1], [12.97, 0.95], [13, 1]],
    dyn: [[1, 0.92], [5, 1], [8, 0.95], [9, 1.02], [11, 1], [13, 0.92]],
    fx: {lofi: true, drive: 1.4, plate: 2.2, plateWet: 0.2, shimmer: 3.5, shimmerWet: 0.12, lp: 7000, shelf: -3, shelfF: 2800, warm: 2.2, gain: 0.78},
    tracks: [
      t('bass', {parts: [[1, 'E2:1 F#2:1 G2:1 G#2:1 | A1:1 C#2:1 E2:1 G2:1 | E2:1 B1:1 D2:1 G#1:1 | A1:1 B1:1 C#2:1 F#2:1 | G1:1 B1:1 D2:1 F#2:1 | F#1:1 A1:1 C#2:1 E2:1 | ' +
        'E2:1 D2:1 B1:1 G1:1 | A1:1 G1:1 E1:1 B1:1 | C2:1 E2:1 G2:1 E2:1 | B1:1 D2:1 F#2:1 D2:1 | E1:1 G1:1 B1:1 D2:1 | A1:2 B1:1 D#2:1']], vel: 0.55, gain: 0.85}),
      t('piano', {parts: [[1, each('r:1 X:.5 r:1 X:.5 r:1', pc)]], vel: 0.34, pedal: false, rel: 0.25, swing: 0.6, gain: 0.7, lp: [1300, 4500]}),
      t('flute', {parts: [[1, 'r:1 B4:1.5~ A4:.5 G4:1 | E4:3 r:1 | r:1 B4:1 D5:1~ C#5:1 | B4:3 r:1 | r:.5 D5:.5 F#5:1 E5:1 D5:1 | C#5:2 A4:2 | B4:1 G4:1 E4:2 | r:4 | ' +
        'r:.5 E5:.5 G5:1 F#5:1 E5:.5 D5:.5 | D5:2~ C#5:1 B4:1 | B4:4 | r:4']], vel: 0.48, swing: 0.6, glide: 0.11, pan: 0.15}),
      t('pad', {inst: 'violas', parts: [[1, hold(['B3 D4', 'C#4 E4', 'B3 D4', 'C#4 E4', 'B3 D4', 'A3 C#4', 'G3 B3', 'G3 C#4', 'G3 B3', 'F#3 A3', 'G3 B3', 'D4 E4'], 4)]], vel: 0.28, gain: 0.4, pan: -0.25}),
      t('horn', {parts: [[11, 'B2:4 | A2:4']], vel: 0.38, att: 0.5, pan: -0.1, swell: [[1, 0.6], [11, 0.6], [12, 1], [13, 0.6]]}),
      t('vcspic', {parts: [[3, 'r:3 E3:.25/0.5 E3:.25/0.42 r:.5'], [7, 'r:3 B2:.25/0.5 B2:.25/0.42 r:.5']], pan: 0.3}),
      t('bdrum', {parts: [[1, 'C4:1/0.42 r:3'], [5, 'C4:1/0.38 r:3'], [9, 'C4:1/0.42 r:3']]}),
    ]}); }

// Map 7, Sable Swampmire: the bayou after dark. B harmonic minor in a slow 3/4: the cellos carry a dark tune, the flute answers, glockenspiel and
// harp fireflies blink, a soft timpani heartbeat.
S.push({key: 'm8', map: 7, name: 'Sable Swampmire', title: 'Fireflies After Dark', scale: 'B minor (harmonic)', mood: 'Night bayou: fireflies above, hunger below',
  prompt: 'dark mysterious night bayou, slow 3/4, low cello melody, breathy flute answer, twinkling glockenspiel and harp like fireflies, soft timpani heartbeat, B harmonic minor, 66 BPM',
  bpm: 66, bpb: 3, bars: 12, tail: 4, seed: 808, human: {t: 0.016, v: 0.05},
  rubato: [[1, 1], [6.5, 1], [6.95, 0.93], [7.05, 1], [12.4, 1], [12.95, 0.9], [13, 1]],
  dyn: [[1, 0.9], [4, 1], [7, 0.95], [9, 1.02], [13, 0.9]],
  fx: {plate: 3, plateWet: 0.25, shimmer: 6.5, shimmerWet: 0.38, lp: 9000, shelf: -4, shelfF: 2800, warm: 2, gain: 0.8},
  tracks: [
    t('pad', {inst: 'cellos', phrase: true, parts: [[1, 'B2:2~ C#3:1 | D3:2 F#3:1 | E3:3 | A#2:2 C#3:1 | B2:2 D3:1 | G3:2~ F#3:1 | E3:1 D3:1 C3:1 | C#3:3 | B2:3 | G2:3 | E2:3 | F#2:3']],
      vel: 0.48, att: 0.3, rel: 1, glide: 0.1, lp: [1300, 4200], pan: 0.12, gain: 0.72, swell: [[1, 0.9], [4, 1.05], [7, 0.95], [9, 0.8], [13, 0.9]]}),
    t('flute', {parts: [[7, 'r:1 G5:1~ E5:1 | F#5:2 A#4:1 | B4:3 | r:1 D5:1~ B4:1 | G4:1.5 F#4:.5 E4:1 | F#4:3']], vel: 0.46, pan: -0.1, vib: {delay: 0.5, rate: 4.8, depth: 15, fade: 0.8}}),
    t('pad', {inst: 'violas', parts: [[1, hold(['D3 F#3', 'D3 F#3', 'D3 F#3', 'C#3 E3', 'D3 F#3', 'E3 G3', 'E3 G3', 'E3 A#3', 'D3 F#3', 'D3 G3', 'E3 G3', 'E3 A#3'], 3)]], vel: 0.32, pan: -0.2,
      swell: [[1, 0.7], [4, 0.9], [7, 0.8], [10, 0.95], [13, 0.7]]}),
    t('bass', {parts: [[1, each('X:1 r:2', ['B1', 'A1', 'G1', 'F#1', 'B1', 'B1', 'C2', 'F#1', 'B1', 'G1', 'E1', 'F#1'])]], vel: 0.42}),
    t('glock', {parts: [[1, 'r:1.5 F#6:.5 r:1'], [2, 'r:2 D7:1'], [3, 'r:.5 B6:.5 r:2'], [5, 'r:2.5 F#6:.5'], [6, 'r:1 G6:.5 r:1.5'], [9, 'r:1.5 B6:.5 D7:.5 r:.5'], [10, 'r:2 G6:1'],
      [11, 'r:.5 E7:.5 r:2']], vel: 0.22}),
    t('harp', {parts: [[2, 'r:1 B5:.5 r:1.5'], [4, 'r:2 A#5:1'], [6, 'r:.5 E6:.5 r:2'], [8, 'r:1.5 C#6:.5 r:1'],
      [9, arp(['B2 F#3 B3 D4', 'G2 D3 G3 B3', 'E3 B3 E4 G4', 'F#2 C#3 E3 A#3'], [0, 1, 2, 3, 2, 1], .5, [0.36, 0.28, 0.3, 0.32, 0.28, 0.26])]], vel: 0.32}),
    t('timp', {parts: [[4, 'F#2:1/0.4 r:.5 F#2:.5/0.32 r:1'], [8, 'F#2:1/0.42 r:.5 F#2:.5/0.34 r:1'], [12, 'F#2:1/0.38 r:2']], gain: 0.7}),
  ]});

// Map 8, The Morel Hollow: a strange little waltz under the toadstools. D Lydian (G#), borrowed minor colours, a whole-tone harp run that leads home;
// pizzicato oom, piano pah-pah, a flute that slides, tape wobble.
{ const ch = ['F#3 A3 D4', 'G#3 B3 E4', 'F#3 A3 D4', 'G#3 B3 E4', 'F#3 B3 D4', 'G3 B3 D4', 'G3 B3 E4', 'A3 C#4 E4', 'F#3 A3 D4', 'G#3 B3 E4', 'F#3 A3 C#4', 'F#3 A3 D#4',
    'F#3 B3 D4', 'G3 Bb3 E4', 'F#3 A3 D4', 'G3 C#4 F4'];
  S.push({key: 'mu', map: 8, name: 'The Morel Hollow', title: 'Toadstool Waltz', scale: 'D Lydian', mood: 'Curious and dreamy: a waltz under giant mushrooms',
    prompt: 'whimsical dreamy fairy-tale waltz, damp mushroom hollow under old oaks, gliding flute melody, plucked pizzicato bass, soft piano chords, glockenspiel, whole-tone harp runs, tape wobble, D lydian, 88 BPM, 3/4',
    bpm: 88, bpb: 3, bars: 16, tail: 3, seed: 909, human: {t: 0.014, v: 0.05},
    rubato: [[1, 1], [4.5, 1], [4.95, 0.95], [5.05, 1], [12.5, 1], [12.95, 0.93], [13.05, 1], [16.5, 1], [16.95, 0.9], [17, 1]],
    dyn: [[1, 0.9], [5, 1], [8, 0.92], [9, 0.95], [11, 1.05], [14, 0.95], [17, 0.9]],
    fx: {lofi: true, drive: 1.25, plate: 2.4, plateWet: 0.24, shimmer: 6, shimmerWet: 0.4, lp: 6500, shelf: -3, shelfF: 2600, warm: 1.8, gain: 0.8},
    tracks: [
      t('flute', {parts: [[1, 'A4:1 D5:1 E5:1 | G#5:2~ F#5:1 | E5:1 D5:1 A4:1 | B4:3 | D5:1 F#5:1 B5:1 | A5:1.5~ G5:.5 D5:1 | E5:1 G5:1 B4:1 | C#5:3 | ' +
        'A4:1 D5:1 E5:1 | G#5:1 B5:1 D6:1 | C#6:2~ A5:1 | D#5:1 F#5:1 A5:1 | B5:2~ F#5:1 | Bb5:2~ G5:1 | F#5:1 E5:1 D5:1 | C#5:1 F5:1 G5:1']], glide: 0.12, pan: 0.12}),
      t('piano', {parts: [[1, each('r:1 X:1 X:1', ch)]], vel: 0.28, pedal: false, rel: 0.22, gain: 0.7, lp: [1400, 4500], pan: -0.1}),
      t('bass', {parts: [[1, each('X:1 r:2', ['D2', 'D2', 'D2', 'D2', 'B1', 'G1', 'E1', 'A1', 'D2', 'D2', 'F#1', 'B1', 'G1', 'G1', 'A1', 'A1'])]], vel: 0.5}),
      t('pad', {inst: 'violas', parts: [[1, hold(['A3', 'B3', 'A3', 'B3', 'B3', 'B3', 'B3', 'C#4', 'A3', 'B3', 'C#4', 'D#4', 'B3', 'Bb3', 'A3', 'G3'], 3)]], vel: 0.3, gain: 0.4, pan: 0.25,
        swell: [[1, 0.7], [5, 0.9], [9, 0.8], [13, 1], [17, 0.7]]}),
      t('glock', {parts: [[2, 'r:2 G#6:1'], [6, 'r:2 D7:1'], [10, 'r:1 B6:.5 G#6:.5 D7:1'], [14, 'r:2 Bb6:1']], vel: 0.24}),
      t('harp', {parts: [[8, 'r:1 E5:.5 C#5:.5 A4:.5 E4:.5'], [16, 'r:1 ' + gl('F4 G4 A4 B4 C#5 D#5 F5 G5', .25)]], vel: 0.4}),
    ]}); }

// Map 9, Caves & Alcoves: drips and echoes in a limestone cave. A minor, slow: a piano phrase and its own softer echo half a beat behind,
// held cellos and violas whose common tones stay put, glow-worm sparks, a long dark reverb.
{ const echo = (a, b, c, d)=> `${a}:1/0.46 ${b}:.5/0.42 ${c}:.5/0.4 ${d}:2/0.42 | r:.5 ${a}:.5/0.3 ${b}:.5/0.27 ${c}:.5/0.25 ${d}:2/0.23`;
  S.push({key: 'm4', map: 9, name: 'Caves & Alcoves', title: 'Drip and Echo', scale: 'A minor', mood: 'Dark and echoing: drips, glow-worms, a river below',
    prompt: 'dark ambient cave music, slow sparse piano phrases with echoes, long cavernous reverb, sustained low cellos and violas, water drips on glockenspiel and harp, A minor, 56 BPM',
    bpm: 56, bpb: 4, bars: 8, tail: 5, seed: 1010, human: {t: 0.016, v: 0.04},
    rubato: [[1, 1], [8.5, 1], [8.95, 0.92], [9, 1]],
    dyn: [[1, 0.92], [3, 0.98], [5, 1.04], [7, 1], [9, 0.92]],
    fx: {plate: 3.5, plateWet: 0.3, shimmer: 8, shimmerWet: 0.45, lp: 8000, shelf: -3, shelfF: 2800, warm: 2, gain: 0.85},
    tracks: [
      t('piano', {parts: [[1, echo('E5', 'C5', 'B4', 'A4') + ' | ' + echo('F5', 'E5', 'C5', 'A4') + ' | ' + echo('D5', 'F5', 'E5', 'A5') + ' | ' + echo('B4', 'A4', 'E5', 'G#4')]],
        pedal: false, rel: 0.8, ghost: 0.2, lp: [1500, 6000], send: {plate: 0.6, shimmer: 0.3}}),
      t('piano', {parts: [[1, 'A2:4 | A2:4 | F2:4 | F2:4 | D2:4 | D2:4 | E2:4 | E2:4']], vel: 0.3, gain: 0.7, lp: [1000, 3000]}),
      t('pad', {inst: 'cellos', parts: [[1, 'A2:8 | F2:8 | D2:8 | E2:8']], vel: 0.4, gain: 0.55, swell: [[1, 0.8], [3, 1], [5, 0.9], [7, 1], [9, 0.8]]}),
      t('pad', {inst: 'violas', parts: [[1, 'E3+C4:8 | E3+C4:8 | F3+C4:8 | E3+B3:8']], vel: 0.32, gain: 0.45, pan: 0.2, swell: [[1, 0.7], [4, 0.95], [6, 0.85], [8, 1], [9, 0.7]]}),
      t('glock', {parts: [[1, 'r:3.5 E6:.5'], [2, 'r:2.25 B6:.25 r:1.5'], [4, 'r:1 A6:.5 r:2.5'], [6, 'r:3 C7:.5 r:.5'], [7, 'r:1.75 E7:.25 r:2'], [8, 'r:2.5 B6:.5 r:1']], vel: 0.2}),
      t('harp', {parts: [[2, 'r:2 A5:.5 r:1.5'], [4, 'r:3 E6:1'], [6, 'r:1.5 D6:.5 r:2'], [8, 'r:3 G#5:1']], vel: 0.3, ghost: 0.3}),
      t('bass', {parts: [[1, 'A1:4/0.36'], [5, 'D2:4/0.32']]}),
    ]}); }

// Map 10, Briar Garden: a sunny glade ringed by thorns. G major with dotted rhythms on the violins, off-beat viola spiccato, a B7 and a C minor
// for the thorns, and a stubborn low horn for the bison.
{ const off = {G: 'B3 D4', CG: 'C4 E4', D: 'D4 F#4', Em: 'B3 E4', C: 'C4 E4', Am7: 'C4 E4', D7: 'C4 F#4', B7: 'B3 D#4', G7: 'B3 F4', Cm: 'C4 Eb4'};
  const bars = ['G', 'CG', 'G', 'D', 'Em', 'C', 'Am7', 'D7', 'G', 'B7', 'Em', 'G7', 'C', 'Cm', 'GD', 'G'];
  const root = {G: 'G2', CG: 'G2', D: 'D3', Em: 'E3', C: 'C3', Am7: 'A2', D7: 'D3', B7: 'B2', G7: 'G2', Cm: 'C3'};
  const A1 = 'D5:.75 G5:.25 B5:1 A5:.75 G5:.25 D5:1';
  S.push({key: 'mh', map: 10, name: 'Briar Garden', title: 'Sun and Thorns', scale: 'G major', mood: 'Sunny and sprightly, a few thorns, a stubborn bison',
    prompt: 'sprightly sunny pastoral orchestral, garden glade ringed by brambles, dotted-rhythm violin melody, bouncy viola spiccato, pizzicato bass, harp, playful low horn, G major, 112 BPM',
    bpm: 112, bpb: 4, bars: 16, tail: 2.5, seed: 1111, human: {t: 0.008, v: 0.05},
    rubato: [[1, 1], [8.7, 1], [8.98, 0.95], [9.02, 1], [16.6, 1], [16.98, 0.94], [17, 1]],
    dyn: [[1, 0.9], [5, 1], [8, 0.95], [9, 0.98], [12, 1.05], [14, 1], [17, 0.9]],
    fx: {plate: 1.8, plateWet: 0.2, shimmer: 3.5, shimmerWet: 0.15, shelf: -3, shelfF: 3200, warm: 1.5, lp: 12000, gain: 0.75},
    tracks: [
      t('violins', {parts: [[1, A1 + ' | E5:.75 G5:.25 C6:1 B5:.75 A5:.25 G5:1 | B5:.75 A5:.25 G5:.75 F#5:.25 G5:1 D5:1 | A5:2 F#5:1 r:1 | ' +
        'G5:.75 E5:.25 B5:1 A5:.75 G5:.25 E5:1 | C6:.75 B5:.25 A5:.75 G5:.25 E5:2 | A5:.75 G5:.25 E5:.75 D5:.25 C5:1 E5:1 | D5:3 r:1 | ' +
        A1 + ' | D#5:.75 F#5:.25 B5:1 A5:.75 F#5:.25 D#5:1 | E5:.75 G5:.25 B5:1 E6:2/0.64 | D6:.75 B5:.25 G5:.75 F5:.25 D5:2 | ' +
        'E5:.75 G5:.25 C6:1 G5:2 | Eb5:.75 G5:.25 C6:1 Bb5:1 Ab5:1 | G5:1 B5:1 A5:1.5 F#5:.5 | G5:2 r:2']], att: 0.05, rel: 0.25, gap: 0.06, glide: 0.04, offset: 0.04, shortBelow: 0.3, pan: -0.2}),
      t('vlaspic', {parts: [[1, each('r:.5 X:.5 r:.5 X:.5 r:.5 X:.5 r:.5 X:.5', bars.map(b=> b === 'GD' ? 'r:.5 B3+D4:.5 r:.5 B3+D4:.5 r:.5 C4+F#4:.5 r:.5 C4+F#4:.5' : off[b]))]], vel: 0.48}),
      t('vcspic', {parts: [[1, each('X:1 r:1 X:1 r:1', bars.map(b=> b === 'GD' ? 'D3:1 r:1 D3:1 r:1' : root[b]))]], vel: 0.52}),
      t('bass', {parts: [[1, each('X:1 r:3', bars.map(b=> b === 'GD' ? 'D2:1 r:3' : root[b].replace('2', '1').replace('3', '2')))]], vel: 0.46}),
      t('horn', {parts: [[8, 'r:2 D3:.75/0.5 D3:.25/0.44 D3:1/0.55'], [16, 'r:2 G2:.75/0.5 G2:.25/0.44 G2:1/0.55']], att: 0.06, rel: 0.3, pan: 0.15}),
      t('harp', {parts: [[1, 'G2+D3+B3+G4+D5:4/0.45'], [9, 'G2+D3+B3+G4+D5:4/0.45'], [13, 'C3+G3+E4+G4+C5:4/0.42']]}),
      t('glock', {parts: [[4, 'r:3 F#6:.5 A6:.5'], [12, 'r:3 F6:.5 D7:.5']], vel: 0.24}),
    ]}); }

// Map 11, Windfall Orchard: apples falling in autumn rain. D minor turning to F: piano figures that fall and soften, a warm cello tune,
// harp raindrops, a soft horn under the second half, tape and a little crackle like rain.
S.push({key: 'mtg', map: 11, name: 'Windfall Orchard', title: 'Windfall', scale: 'D minor / F major', mood: 'Autumn rain, apples dropping: gentle, a little wistful',
  prompt: 'gentle wistful autumn lofi chamber music, apple orchard in soft rain, falling piano arpeggios, warm cello melody, harp raindrops, soft horn, light vinyl crackle, D minor, 84 BPM',
  bpm: 84, bpb: 4, bars: 12, tail: 3.5, seed: 1212, human: {t: 0.014, v: 0.05},
  rubato: [[1, 1], [8.5, 1], [8.95, 0.93], [9.05, 1], [12.4, 1], [12.95, 0.92], [13, 1]],
  dyn: [[1, 0.9], [5, 1], [8, 0.95], [9, 1.02], [11, 1], [13, 0.9]],
  fx: {lofi: true, drive: 1.25, plate: 2.4, plateWet: 0.24, shimmer: 5, shimmerWet: 0.3, lp: 6500, shelf: -3, shelfF: 2600, warm: 2, crackle: 0.04, gain: 0.8},
  tracks: [
    t('piano', {parts: [[1, fall('A5 F5 D5 A4 F4 D4', 0.46) + ' r:1 | r:2 F5:2/0.34 | ' + fall('C6 A5 F5 C5 A4 F4', 0.46) + ' r:1 | r:2 E5:2/0.34 | ' +
      fall('D6 A5 F5 D5 A4 F4', 0.48) + ' r:1 | r:2 D5:2/0.34 | ' + fall('D6 Bb5 G5 F5 D5 Bb4', 0.46) + ' r:1 | r:2 C#5:2/0.36 | ' +
      fall('D6 Bb5 F5 D5 Bb4 F4', 0.48) + ' r:1 | r:2 C5:2/0.34 | ' + fall('F5 D5 Bb4 G4 F4 D4', 0.44) + ' r:1 | r:2 E5:2/0.32']], ghost: 0.15, lp: [1500, 6000]}),
    t('pad', {inst: 'cellos', phrase: true, parts: [[1, 'A3:2 F3:1 D3:1 | D3:1.5 F3:.5 Bb3:2 | A3:3~ G3:1 | E3:2 C3:2 | A3:2 D4:1 C4:1 | Bb3:1.5 A3:.5 F3:2 | G3:1 Bb3:1 D4:1 F3:1 | E3:2 C#3:2 | ' +
      'D3:1 F3:1 Bb3:1 C4:1 | A3:3 G3:1 | F3:2 E3:1 D3:1 | C3:4']], vel: 0.48, att: 0.22, rel: 0.9, glide: 0.09, lp: [1300, 4200], pan: 0.12, gain: 0.72,
      swell: [[1, 0.9], [5, 1.02], [8, 0.95], [9, 1.05], [12, 0.92], [13, 0.9]]}),
    t('pad', {inst: 'violas', parts: [[1, hold(['F3 A3', 'F3 Bb3', 'F3 A3', 'E3 G3', 'F3 A3', 'F3 Bb3', 'F3 Bb3', 'E3 G3', 'F3 Bb3', 'F3 A3', 'F3 Bb3', 'E3 G3'], 4)]], vel: 0.3, gain: 0.4, pan: -0.2}),
    t('horn', {parts: [[9, 'D3:4 | C3:4 | Bb2:4 | C3:4']], vel: 0.36, att: 0.45, pan: 0.15, swell: [[1, 0.6], [9, 0.6], [10, 0.9], [12, 0.8], [13, 0.6]]}),
    t('bass', {parts: [[1, each('X:1 r:3', ['D2', 'Bb1', 'F1', 'C2', 'D2', 'Bb1', 'G1', 'A1', 'Bb1', 'A1', 'G1', 'C2'])]], vel: 0.42}),
    t('harp', {parts: [[2, 'r:.5 F6:.25 r:1.25 C6:.25 r:1.75'], [4, 'r:1 G6:.25 r:1.5 E6:.25 r:1'], [6, 'r:.25 D6:.25 r:2 A6:.25 r:1.25'], [8, 'r:1.5 E6:.25 r:.75 C#6:.25 r:1.25'],
      [10, 'r:.5 A6:.25 r:1.5 F6:.25 r:1.5'], [12, 'r:1 G6:.25 r:1 C6:.25 r:1.5']], vel: 0.3, ghost: 0.25}),
  ]});

// Map 12, Redwood Giants: ancient trees, slow and noble. D Dorian (B natural): a solo horn melody over string chords, deep pizzicato, a slow
// timpani, the violins high and quiet like light through the canopy.
S.push({key: 'mr', map: 12, name: 'Redwood Giants', title: 'Old as the Hills', scale: 'D Dorian', mood: 'Slow and noble: ancient trees, a horn in the red shade',
  prompt: 'slow noble majestic orchestral, ancient giant redwood forest, solo french horn melody, warm low strings, deep pizzicato bass, slow timpani, high quiet violins, D dorian, 54 BPM',
  bpm: 54, bpb: 4, bars: 8, tail: 4.5, seed: 1313, human: {t: 0.016, v: 0.04},
  rubato: [[1, 1], [4.5, 1], [4.95, 0.93], [5.05, 1], [8.4, 1], [8.95, 0.9], [9, 1]],
  dyn: [[1, 0.9], [3, 1], [5, 1.05], [7, 1], [9, 0.9]],
  fx: {plate: 3, plateWet: 0.25, shimmer: 6, shimmerWet: 0.3, lp: 10000, shelf: -3, shelfF: 3000, warm: 2.5, gain: 0.75},
  tracks: [
    t('horn', {parts: [[1, 'D3:2 A3:2 | G3:1.5 A3:.5 B3:2 | A3:3 D4:1 | C4:2 G3:2 | Bb3:3 A3:.5 G3:.5 | F3:2 A3:2 | G3:2 B3:1 D4:1 | E4:2~ C#4:2']], vel: 0.55, att: 0.15, glide: 0.08,
      pan: 0.1, gain: 0.8, swell: [[1, 0.9], [3, 1.05], [5, 1], [7, 1.1], [9, 0.9]]}),
    t('pad', {inst: 'violas', parts: [[1, hold(['F3 A3', 'G3 B3', 'F3 A3', 'E3 G3', 'F3 Bb3', 'F3 A3', 'G3 B3', 'E3 C#4'], 4)]], vel: 0.36, pan: -0.2}),
    t('pad', {inst: 'cellos', parts: [[1, hold(['D3', 'D3', 'D3', 'C3', 'Bb2', 'F2', 'G2', 'A2'], 4)]], vel: 0.44, gain: 0.55}),
    t('pad', {inst: 'violins', parts: [[1, 'A5:8 | A5:8 | F5:8 | E5:8']], vel: 0.26, gain: 0.35, pan: -0.3, swell: [[1, 0.6], [3, 0.9], [5, 0.7], [7, 1], [9, 0.6]]}),
    t('bass', {parts: [[1, 'D2:4 | D2:4 | D2:4 | C2:4 | Bb1:4 | F1:4 | G1:4 | A1:4']], vel: 0.5}),
    t('timp', {parts: [[1, 'D3:1/0.5 r:3'], [5, 'Bb2:1/0.48 r:3'], [8, 'A2:1/0.45 r:1 A2:1/0.4 A2:1/0.5']]}),
    t('harp', {parts: [[1, 'D2+A2+F3+A3+D4:4/0.4'], [5, 'Bb1+F2+D3+F3+Bb3:4/0.4']]}),
    t('bdrum', {parts: [[1, 'C4:1/0.36 r:3'], [5, 'C4:1/0.34 r:3']]}),
  ]});

// Map 13, Mangrove Shallows: salt water between the roots, smugglers on the tide. G Dorian in a swaying 6/8: tiptoeing cello spiccato, a sneaky
// low flute, the harp lapping like water in the second half.
{ const H = ['G2 D3 G3 Bb3', 'C3 G3 C4 E4', 'G2 D3 G3 Bb3', 'C3 G3 C4 E4', 'Eb3 Bb3 Eb4 G4', 'F2 C3 F3 A3', 'D3 A3 D4 F#4', 'D3 A3 C4 F#4'];
  S.push({key: 'mk', map: 13, name: 'Mangrove Shallows', title: "Smugglers' Channel", scale: 'G Dorian', mood: 'Sneaky and swaying: roots, tide, smugglers',
    prompt: 'sneaky swaying 6/8 orchestral, smugglers in mangrove channels at high tide, tiptoe staccato cellos, low sly flute melody, lapping harp arpeggios, pizzicato bass, G dorian, 60 BPM dotted quarter',
    bpm: 180, bpb: 6, bars: 16, tail: 3, seed: 1414, human: {t: 0.01, v: 0.05},
    rubato: [[1, 1], [8.6, 1], [8.97, 0.94], [9.03, 1], [16.6, 1], [16.97, 0.94], [17, 1]],
    dyn: [[1, 0.9], [5, 0.98], [8, 0.92], [9, 1], [13, 1.05], [17, 0.9]],
    fx: {plate: 2.2, plateWet: 0.22, shimmer: 4.5, shimmerWet: 0.25, lp: 9000, shelf: -3, shelfF: 3000, warm: 1.8, gain: 0.78},
    tracks: [
      t('flute', {parts: [[1, 'D5:2 Bb4:1 G4:2 A4:1 | C5:3~ Bb4:1 A4:1 F4:1 | G4:2 Bb4:1 D5:2 E5:1 | E5:3~ D5:2 r:1 | D5:2 Bb4:1 G4:2 A4:1 | C5:2 D5:1 F5:2 E5:1 | ' +
        'G5:3~ F5:1 Eb5:1 D5:1 | F#5:5 r:1 | G5:2 F5:1 D5:2 Bb4:1 | C5:2 E5:1 G5:3 | Bb5:2/0.58 A5:1 G5:2 F5:1 | E5:3 C5:3 | Eb5:2 G5:1 Bb5:2 G5:1 | A5:2 F5:1 C5:3 | ' +
        'D5:2 F#5:1 A5:2 F#5:1 | C5:3 A4:3']], vel: 0.5, glide: 0.1, pan: 0.15}),
      t('vcspic', {parts: [[1, each('r:1 X:1 X:1 r:1 X:1 X:1', ['Bb2', 'A2', 'Bb2', 'G2', 'Bb2', 'A2', 'G2', 'A2'])], [13, each('r:1 X:1 X:1 r:1 X:1 X:1', ['G2', 'A2', 'A2', 'C3'])]],
        vel: 0.46, pan: -0.15}),
      t('harp', {parts: [[9, arp(H, [0, 1, 2, 3, 2, 1], 1, [0.42, 0.32, 0.36, 0.4, 0.34, 0.3])]]}),
      t('pad', {inst: 'violas', parts: [[1, hold(['Bb3', 'A3', 'Bb3', 'G3', 'Bb3', 'A3', 'G3', 'A3', 'Bb3', 'G3', 'Bb3', 'G3', 'G3', 'A3', 'A3', 'C4'], 6)]], vel: 0.3, gain: 0.42, pan: 0.25,
        swell: wave(16, 0.6, 0.9)}),
      t('bass', {parts: [[1, 'G1:3 D2:3 | F1:3 C2:3 | G1:3 D2:3 | C2:3 G1:3 | G1:3 D2:3 | F1:3 C2:3 | Eb2:3 Bb1:3 | D2:3 A1:3 | G1:3 D2:3 | C2:3 G1:3 | G1:3 D2:3 | C2:3 G1:3 | ' +
        'Eb2:3 Bb1:3 | F1:3 C2:3 | D2:3 A1:3 | D2:3 A1:3']], vel: 0.48}),
    ]}); }

// Map 14, The Sea Grotto: a cave lit blue from below. F# Dorian: a slow violin line over a harp ostinato, piano bell tones, a deep shimmer.
{ const H = ['F#2 C#3 G#3 A3 C#4', 'B2 F#3 A3 C#4 D#4', 'F#2 C#3 G#3 A3 C#4', 'B2 F#3 A3 C#4 D#4', 'D3 A3 C#4 E4 F#4', 'E3 B3 C#4 E4 G#4', 'C#3 G#3 B3 E4 G#4',
    'F#2 C#3 G#3 A3 C#4', 'B2 F#3 A3 C#4 D4', 'D3 A3 C#4 E4 F#4', 'E3 B3 D#4 G#4 B4', 'C#3 G#3 B3 F#4 G#4'];
  S.push({key: 'm2', map: 14, name: 'The Sea Grotto', title: 'Blue Light Below', scale: 'F# Dorian', mood: 'Shimmering blue light, slow and mysterious',
    prompt: 'shimmering mysterious underwater cave ambient, blue light from below, harp ostinato, slow high violin melody, bell-like piano tones, sustained strings, long shimmer reverb, F# dorian, 80 BPM',
    bpm: 80, bpb: 4, bars: 12, tail: 5, seed: 1515, human: {t: 0.014, v: 0.04},
    rubato: [[1, 1], [8.5, 1], [8.95, 0.94], [9.05, 1], [12.4, 1], [12.95, 0.92], [13, 1]],
    dyn: [[1, 0.9], [5, 1], [8, 0.94], [9, 1], [11, 1.05], [13, 0.9]],
    fx: {plate: 3, plateWet: 0.28, shimmer: 7, shimmerWet: 0.5, lp: 10000, shelf: -3, shelfF: 3000, warm: 1.6, gain: 0.78},
    tracks: [
      t('harp', {parts: [[1, arp(H, [0, 1, 2, 3, 4, 3, 2, 1], .5, [0.42, 0.32, 0.36, 0.34, 0.4, 0.32, 0.34, 0.3])]], ghost: 0.25}),
      t('violins', {parts: [[1, 'G#4:2~ A4:1 C#5:1 | D#5:3 C#5:1 | C#5:2~ A4:2 | r:2 F#5:1 E5:1 | C#5:3 E5:1 | G#5:2~ F#5:1 E5:1 | E5:2 B4:2 | C#5:4 | ' +
        'D5:2 C#5:1 F#5:1 | A5:3/0.62 F#5:1 | G#5:2 B5:2/0.64 | F#5:2~ F5:2']], vel: 0.5, att: 0.3, rel: 1, glide: 0.12, pan: -0.15,
        swell: [[1, 0.85], [5, 0.95], [8, 0.9], [9, 1], [11, 1.08], [13, 0.85]]}),
      t('piano', {parts: [[1, 'r:2 A5+C#6:2/0.3'], [3, 'r:2 G#5+C#6:2/0.3'], [5, 'r:2 F#5+C#6:2/0.3'], [7, 'r:2 G#5+B5:2/0.28'], [9, 'r:2 A5+D6:2/0.32'], [11, 'r:2 G#5+D#6:2/0.3']],
        pedal: false, rel: 1.2, ghost: 0.3, lp: [1800, 6500], send: {plate: 0.5, shimmer: 0.45}}),
      t('pad', {inst: 'violas', parts: [[1, hold(['A3 C#4', 'A3 D#4', 'A3 C#4', 'A3 D#4', 'A3 C#4', 'G#3 C#4', 'G#3 B3', 'A3 C#4', 'A3 D4', 'A3 C#4', 'G#3 B3', 'G#3 B3'], 4)]], vel: 0.3, gain: 0.42,
        pan: 0.25, swell: [[1, 0.7], [5, 0.9], [9, 0.85], [11, 1], [13, 0.7]]}),
      t('pad', {inst: 'cellos', parts: [[1, hold(['F#2', 'B2', 'F#2', 'B2', 'D3', 'E3', 'C#3', 'F#2', 'B2', 'D3', 'E3', 'C#3'], 4)]], vel: 0.38, gain: 0.48}),
      t('glock', {parts: [[2, 'r:3 D#7:1'], [6, 'r:2.5 G#6:.5 B6:1'], [10, 'r:3 C#7:1']], vel: 0.22}),
    ]}); }

// Map 15, Coral Current: the open sea, fast and deep. D minor, driving: viola spiccato eighths, a bold violin tune (the flute joins the second time),
// horns under the second half, timpani and a cymbal into it, harp runs like currents.
{ const pul = {Dm: 'A3 D4', Bb: 'Bb3 D4', C: 'G3 C4', Gm: 'G3 Bb3', A: 'A3 C#4', F: 'A3 C4', A7: 'G3 C#4'};
  const bars = ['Dm', 'Bb', 'C', 'Dm', 'Dm', 'Bb', 'Gm', 'A', 'Dm', 'F', 'C', 'Bb', 'Gm', 'Bb', 'A', 'A7'];
  const root = {Dm: 'D3', Bb: 'Bb2', C: 'C3', Gm: 'G2', A: 'A2', F: 'F3', A7: 'A2'}, low = {Dm: 'D2', Bb: 'Bb1', C: 'C2', Gm: 'G1', A: 'A1', F: 'F1', A7: 'A1'};
  const B = 'F5:1 A5:1 D6:2 | C6:1.5 A5:.5 F5:2 | E5:1 G5:1 C6:1 Bb5:.5 A5:.5 | Bb5:2 F5:2 | G5:1.5 A5:.5 Bb5:1 G5:1 | D6:1.5 C6:.5 Bb5:1 D5:1 | C#6:2 E5:2 | A5:2 G5:1 E5:1';
  const run = gl('D4 E4 F4 G4 A4 Bb4 C5 D5 E5 F5 G5 A5 Bb5 C6 D6', .125);
  S.push({key: 'm7', map: 15, name: 'Coral Current', title: 'Open Blue Run', scale: 'D minor', mood: 'Driving and bold: fast currents, teeth below',
    prompt: 'driving adventurous orchestral, racing ocean currents over a coral reef, pulsing staccato strings, bold violin melody, horns, timpani, harp runs, cymbal swell, D minor, 108 BPM',
    bpm: 108, bpb: 4, bars: 16, tail: 3, seed: 1616, human: {t: 0.007, v: 0.05},
    rubato: [[1, 1], [16.7, 1], [16.98, 0.96], [17, 1]],
    dyn: [[1, 0.88], [4, 0.95], [5, 0.92], [8, 1], [9, 1.05], [12, 1], [13, 1.05], [16, 1], [17, 0.88]],
    fx: {plate: 1.8, plateWet: 0.2, shimmer: 4, shimmerWet: 0.18, lp: 11000, shelf: -3, shelfF: 3200, warm: 1.5, gain: 0.75},
    tracks: [
      t('violins', {parts: [[1, 'D5:1.5 E5:.5 F5:1 A5:1 | Bb5:1.5 A5:.5 F5:2 | G5:1 E5:.5 F5:.5 G5:1 C5:1 | D5:3 r:1 | D5:1.5 E5:.5 F5:1 A5:1 | D6:1.5/0.64 C6:.5 Bb5:1 F5:1 | ' +
        'G5:1 Bb5:1 D6:1 C6:.5 Bb5:.5 | A5:3 r:1 | ' + B]], att: 0.06, rel: 0.3, gap: 0.05, glide: 0.04, offset: 0.04, shortBelow: 0.3, pan: -0.2}),
      t('flute', {parts: [[9, B]], vscale: 0.7, att: 0.04, rel: 0.2, gap: 0.05, glide: 0.03, pan: 0.25, gain: 0.6}),
      t('vlaspic', {parts: [[1, arp(bars.map(b=> pul[b]), [0, 1, 0, 1, 0, 1, 0, 1], .5, ACC8)]], gain: 0.68}),
      t('vcspic', {parts: [[1, each('X:1 r:1 X:1 r:1', bars.map(b=> root[b]))]], vel: 0.55}),
      t('bass', {parts: [[1, each('X:2 X:2', bars.map(b=> low[b]))]], vel: 0.5}),
      t('horn', {parts: [[9, hold(['F3 A3 D4', 'F3 A3 C4', 'E3 G3 C4', 'F3 Bb3 D4', 'G3 Bb3 D4', 'F3 Bb3 D4', 'E3 A3 C#4', 'E3 G3 C#4'], 4)]], vel: 0.44, att: 0.3,
        swell: [[1, 0.6], [9, 0.7], [11, 0.9], [13, 1], [16, 1.05], [17, 0.6]]}),
      t('timp', {parts: [[1, 'D3:1/0.5 r:3'], [8, 'A2:1/0.48 r:1 A2:.5/0.4 A2:.5/0.45 A2:1/0.5'], [9, 'D3:1/0.6 r:3'], [16, 'A2:1/0.5 r:1 A2:1/0.48 A2:.5/0.5 A2:.5/0.55']]}),
      t('cymbal', {parts: [[9, 'C4:4/0.38']]}),
      t('harp', {parts: [[4, 'r:2 ' + run + ' r:.125'], [12, 'r:2 ' + run + ' r:.125']], vel: 0.42, roll: 0}),
    ]}); }

// Map 16, The Long Grass: a country jig on the open road. G Mixolydian in a quick 6/8: the flute plays the tune, the violins the second strain, then
// both; a galloping cello spiccato, a hunting horn holding underneath.
{ const A = 'D5:2 G5:1 B5:2 G5:1 | A5:2 G5:1 F5:2 D5:1 | C5:2 F5:1 A5:2 F5:1 | G5:3 D5:3 | D5:2 G5:1 B5:2 D6:1 | E6:2 D6:1 C6:2 A5:1 | F5:2 A5:1 C6:2 A5:1 | G5:3 r:3';
  const B = 'E5:1 F5:1 G5:1 C6:2 G5:1 | A5:2 F5:1 C5:3 | E5:1 F5:1 G5:1 C6:2 E6:1 | D6:3 A5:3 | B5:2 G5:1 E5:2 G5:1 | A5:2 F5:1 C6:2 A5:1 | F#5:2 A5:1 D6:2 C6:1 | A5:3 F#5:3';
  const bars = ['G', 'G', 'F', 'G', 'G', 'C', 'F', 'G', 'C', 'F', 'C', 'D', 'Em', 'F', 'D', 'D', 'G', 'G', 'F', 'G', 'G', 'C', 'F', 'G'];
  const gal = {G: 'G2', F: 'F2', C: 'C3', D: 'D3', Em: 'E3'}, bas = {G: 'G1:3 D2:3', F: 'F1:3 C2:3', C: 'C2:3 G1:3', D: 'D2:3 A1:3', Em: 'E1:3 B1:3'};
  S.push({key: 'ml', map: 16, name: 'The Long Grass', title: 'Road and Hedgerow', scale: 'G Mixolydian', mood: 'A country jig: horses, hounds, open road',
    prompt: 'lively rustic country jig, rolling farmland roads with horses and hounds, flute and fiddle melody, galloping staccato cellos, pizzicato bass, hunting horn, G mixolydian, fast 6/8, 84 BPM dotted quarter',
    bpm: 252, bpb: 6, bars: 24, tail: 2.5, seed: 1717, human: {t: 0.007, v: 0.05},
    rubato: [[1, 1], [24.7, 1], [24.98, 0.95], [25, 1]],
    dyn: [[1, 0.9], [8, 0.95], [9, 0.98], [16, 1.02], [17, 1.05], [24, 1], [25, 0.9]],
    fx: {plate: 1.6, plateWet: 0.18, shimmer: 3, shimmerWet: 0.12, lp: 12000, shelf: -3, shelfF: 3200, warm: 1.5, gain: 0.75},
    tracks: [
      t('flute', {parts: [[1, A], [17, A]], att: 0.04, rel: 0.2, glide: 0.04, vib: {delay: 0.3, rate: 5.4, depth: 10, fade: 0.4}, pan: 0.2}),
      t('violins', {parts: [[9, B], [17, A]], att: 0.05, rel: 0.25, gap: 0.04, glide: 0.04, offset: 0.04, shortBelow: 0.3, pan: -0.2, vscale: 0.92}),
      t('vcspic', {parts: [[1, each('X:2 X:1 X:2 X:1', bars.map(b=> gal[b]))]], vel: 0.5}),
      t('bass', {parts: [[1, bars.map(b=> bas[b]).join(' | ')]], vel: 0.46}),
      t('horn', {parts: [[9, hold(['E3', 'F3', 'E3', 'F#3', 'G3', 'F3', 'F#3', 'F#3'], 6)]], vel: 0.38, att: 0.35, pan: 0.15}),
      t('timp', {parts: [[1, 'G2:3/0.45 r:3'], [9, 'C3:3/0.45 r:3'], [17, 'G2:3/0.5 r:3'], [24, 'D3:1/0.4 D3:1/0.42 D3:1/0.48 r:3']]}),
      t('harp', {parts: [[1, 'G2+D3+B3+G4:6/0.42'], [5, 'G2+D3+B3+G4:6/0.4'], [9, 'C3+G3+E4+G4:6/0.42'], [13, 'E3+B3+E4+G4:6/0.4'], [17, 'G2+D3+B3+G4:6/0.44'], [21, 'G2+D3+B3+G4:6/0.4']]}),
    ]}); }

// Map 17, Savanna Reaches: a big sky over open grass. A minor pentatonic in a 3+3+2 drum pattern: a harp ostinato, timpani and bass drum,
// a distant flute call, then a wide horn melody, the violins high like heat shimmer.
{ const H = {Am: 'A3 E4 G4 A4 E4 C5', G: 'G3 D4 E4 G4 D4 A4', F: 'F3 C4 E4 A4 C4 E4', Es: 'E3 B3 E4 A4 B3 D4'};
  const bars = ['Am', 'G', 'F', 'G', 'Am', 'G', 'F', 'Es', 'F', 'G', 'Am', 'G'];
  const tim = {Am: 'A2', G: 'G2', F: 'F2', Es: 'E2'}, bas = {Am: 'A1:1.5 A1:1.5 E2:1', G: 'G1:1.5 G1:1.5 D2:1', F: 'F1:1.5 F1:1.5 C2:1', Es: 'E1:1.5 E1:1.5 B1:1'};
  S.push({key: 'm5', map: 17, name: 'Savanna Reaches', title: 'Big Sky', scale: 'A minor pentatonic', mood: 'Wide and warm: drums, a horn across the grass',
    prompt: 'wide warm cinematic savanna music, open grassland under a big sky, syncopated 3-3-2 drum pattern on timpani and bass drum, harp ostinato, distant flute call, broad french horn melody, high string shimmer, A minor pentatonic, 86 BPM',
    bpm: 86, bpb: 4, bars: 12, tail: 3, seed: 1818, human: {t: 0.008, v: 0.05},
    rubato: [[1, 1], [12.7, 1], [12.97, 0.96], [13, 1]],
    dyn: [[1, 0.9], [4, 0.95], [5, 1], [8, 0.96], [9, 1.05], [12, 1], [13, 0.9]],
    fx: {plate: 2, plateWet: 0.2, shimmer: 5, shimmerWet: 0.25, lp: 11000, shelf: -3, shelfF: 3200, warm: 2, gain: 0.75},
    tracks: [
      t('harp', {parts: [[1, bars.map(b=>{ const n = sp(H[b]); return `${n[0]}:.75 ${n[1]}:.75 ${n[2]}:.5 ${n[3]}:.75 ${n[4]}:.75 ${n[5]}:.5`; }).join(' | ')]], vel: 0.4, ghost: 0.15}),
      t('timp', {parts: [[1, each('X:1.5/0.5 X:1.5/0.36 X:1/0.42', bars.map(b=> tim[b]))]], gain: 0.7}),
      t('bdrum', {parts: [[5, each('X:1.5/0.42 r:1.5 X:1/0.3', Array(8).fill('C4'))]]}),
      t('bass', {parts: [[1, bars.map(b=> bas[b]).join(' | ')]], vel: 0.46}),
      t('flute', {parts: [[1, 'r:2 E5:.5~ G5:.5 A5:1 | r:4 | r:2 C6:.5~ A5:.5 G5:1 | E5:4']], vel: 0.46, glide: 0.12, pan: 0.3, send: {plate: 0.45, shimmer: 0.3}}),
      t('horn', {parts: [[5, 'E3:1.5 A3:.5 C4:2 | D4:1.5 C4:.5 A3:1 G3:1 | A3:3 C4:1 | B3:2~ A3:2 | C4:1.5 D4:.5 E4:2 | D4:1.5 C4:.5 A3:1 G3:1 | A3:3 G3:.5 E3:.5 | G3:2 A3:2']],
        vel: 0.52, att: 0.14, glide: 0.07, pan: -0.05, gain: 0.78, swell: [[1, 0.9], [5, 0.9], [7, 1], [9, 1.05], [12, 0.95], [13, 0.9]]}),
      t('pad', {inst: 'violins', parts: [[1, 'E5:8 | D5:8 | C5:8 | B4:8 | C5:8 | D5:8']], vel: 0.28, gain: 0.38, pan: -0.3, swell: wave(12, 0.7, 0.95)}),
      t('cymbal', {parts: [[5, 'C4:4/0.3']]}),
    ]}); }

// Map 18, The Canopy: rain on the leaves, drums in the trees. B Dorian: a timpani and bass drum groove, frog plucks on the cello spiccato,
// a flute that calls like a bird, harp and glockenspiel raindrops, a low horn for the jaguar.
{ const frog = {Bm7: 'F#3', E9: 'G#3', Gmaj7: 'F#3', 'F#m7': 'E3', A6: 'F#3', Dmaj7: 'F#3', A: 'E3'};
  const bars = ['Bm7', 'E9', 'Bm7', 'E9', 'Gmaj7', 'F#m7', 'Gmaj7', 'A6', 'Bm7', 'E9', 'Dmaj7', 'A'];
  const low = {Bm7: 'B1', E9: 'E2', Gmaj7: 'G1', 'F#m7': 'F#1', A6: 'A1', Dmaj7: 'D2', A: 'A1'};
  S.push({key: 'my', map: 18, name: 'The Canopy', title: "Jaguar's Path", scale: 'B Dorian', mood: 'Lush and drumming: rain, frogs, a jaguar',
    prompt: 'lush rainforest groove, rain on leaves, hand-drum style timpani and bass drum pattern, plucked frog-like cello staccato, bird-call flute melody, harp and glockenspiel raindrops, low horn, B dorian, 88 BPM',
    bpm: 88, bpb: 4, bars: 12, tail: 3, seed: 1919, human: {t: 0.009, v: 0.05},
    rubato: [[1, 1], [12.7, 1], [12.97, 0.96], [13, 1]],
    dyn: [[1, 0.9], [5, 1], [8, 0.95], [9, 1.05], [12, 1], [13, 0.9]],
    fx: {plate: 2, plateWet: 0.22, shimmer: 4.5, shimmerWet: 0.28, lp: 9000, shelf: -3, shelfF: 3000, warm: 1.8, gain: 0.76},
    tracks: [
      t('timp', {parts: [[1, rep('B2:.75/0.5 B2:.25/0.3 r:.5 F#2:.5/0.4 B2:1/0.45 r:1', 12)]], gain: 0.7}),
      t('bdrum', {parts: [[1, rep('C4:1/0.45 r:1.5 C4:.5/0.3 r:1', 12)]]}),
      t('vcspic', {parts: [[1, each('r:.5 X:.25 X:.25 r:1 r:.5 X:.25 X:.25 r:1', bars.map(b=> frog[b]))]], vel: 0.42, pan: 0.3}),
      t('bass', {parts: [[1, each('X:1.5 X:.5 r:2', bars.map(b=> low[b]))]], vel: 0.5}),
      t('flute', {parts: [[1, 'r:1 F#5:.5~ B5:1.5 A5:1 | G#5:1 F#5:.5 E5:.5 F#5:2 | r:1 D6:.5~ B5:.5 A5:1 F#5:1 | E5:3 r:1 | r:.5 D5:.5 F#5:1 A5:1 B5:1 | C#6:2~ A5:1 F#5:1 | ' +
        'G5:1 A5:1 B5:1 D6:1 | C#6:3 r:1 | B5:1.5 A5:.5 F#5:1 D5:1 | E5:1 F#5:1 G#5:1 B5:1 | A5:2 F#5:1 E5:1 | E5:2 C#5:1 r:1']], glide: 0.1, pan: -0.1}),
      t('pad', {inst: 'violins', parts: [[1, 'F#5:24 | E5:8 | F#5:8 | E5:8']], vel: 0.26, gain: 0.36, pan: -0.3, swell: wave(12, 0.7, 0.95)}),
      t('horn', {parts: [[9, 'B2:4 | B2:2 G#2:2 | A2:4 | A2:4']], vel: 0.4, att: 0.4, pan: 0.15, swell: [[1, 0.7], [9, 0.7], [10, 1], [12, 0.9], [13, 0.7]]}),
      t('harp', {parts: [[2, 'r:.5 F#6:.25 r:1.75 B5:.25 r:1.25'], [4, 'r:1.25 D6:.25 r:1.5 A6:.25 r:.75'], [6, 'r:.25 E6:.25 r:2.25 C#6:.25 r:1'], [8, 'r:1.75 F#6:.25 r:2'],
        [10, 'r:.5 B6:.25 r:1.5 G#6:.25 r:1.5'], [12, 'r:1 E6:.25 r:1.25 F#6:.25 r:1.25']], vel: 0.3}),
      t('glock', {parts: [[3, 'r:2.75 B6:.25 r:1'], [7, 'r:1.5 F#6:.25 r:2.25'], [11, 'r:3.25 D7:.25 r:.5']], vel: 0.2}),
    ]}); }

// Map 19, The Singing Dunes: hot wind and singing sand. D Phrygian dominant over a drone: a winding flute with slides and vibrato, the violins high
// and still like sand singing, harp plucks, a soft heartbeat drum, a scuttle in the cellos.
S.push({key: 'md', map: 19, name: 'The Singing Dunes', title: 'Sand That Sings', scale: 'D Phrygian dominant', mood: 'Hot wind, singing sand, a winding flute',
  prompt: 'hot desert wind ambient orchestral, singing sand dunes, winding flute melody with slides over a low string drone, high sustained violins, plucked harp, soft heartbeat drum, D phrygian dominant, 68 BPM',
  bpm: 68, bpb: 4, bars: 10, tail: 4, seed: 2020, human: {t: 0.016, v: 0.05},
  rubato: [[1, 1], [6.5, 1], [6.95, 0.94], [7.05, 1], [10.4, 1], [10.95, 0.9], [11, 1]],
  dyn: [[1, 0.9], [3, 0.95], [5, 1.02], [7, 1.05], [9, 1], [11, 0.9]],
  fx: {plate: 2.6, plateWet: 0.25, shimmer: 6.5, shimmerWet: 0.4, lp: 9000, shelf: -3, shelfF: 3000, warm: 1.5, gain: 0.78},
  tracks: [
    t('flute', {parts: [[2, 'r:2 A4:1~ Bb4:1 | A4:1.5~ G4:.5 F#4:2 | G4:1 A4:1 Bb4:.5 A4:.5 G4:1 | Bb4:1.5~ C5:.5 D5:2 | Eb5:1.5/0.6~ D5:.5 C5:1 Bb4:1 | G4:1.5 Bb4:.5 Eb5:2 | ' +
      'D5:3~ C5:1 | Bb4:1.5 A4:.5 G4:1 F#4:1 | F#4:1 Eb4:1~ D4:2']], vel: 0.52, glide: 0.14, vib: {delay: 0.35, rate: 5.6, depth: 18, fade: 0.6}, pan: 0.1,
      swell: [[1, 0.9], [5, 1], [7, 1.08], [9, 0.95], [11, 0.9]]}),
    t('pad', {inst: 'violins', parts: [[1, 'A5:16 | D6:8 | Bb5:8 | A5:8']], vel: 0.28, gain: 0.38, pan: -0.3, swell: [[1, 0.6], [3, 0.9], [5, 0.7], [7, 1], [9, 0.75], [11, 0.6]]}),
    t('pad', {inst: 'violas', parts: [[1, 'D3+A3:40']], vel: 0.32, gain: 0.42, pan: 0.2, swell: wave(10, 0.65, 0.9)}),
    t('pad', {inst: 'cellos', parts: [[1, 'D3:8 | Eb3:4 | D3:12 | Eb3:4 | D3:4 | G2:4 | D3:4']], vel: 0.4, gain: 0.5}),
    t('harp', {parts: [[1, 'D3:.5 Eb3:.5 F#3:.5 G3:.5 A3:1 r:1 | r:2 D3:.5 A3:.5 D4:1'], [5, 'G2:.5 D3:.5 G3:.5 Bb3:.5 D4:1 r:1 | D3:.5 Eb3:.5 F#3:.5 A3:.5 C4:1 r:1'],
      [9, 'G2:.5 D3:.5 G3:.5 Bb3:.5 D4:1 r:1 | D3:.5 A3:.5 Eb4:.5 D4:.5 r:2']], vel: 0.38, spread: 0.2}),
    t('bdrum', {parts: [[3, rep('C4:1/0.34 r:.5 C4:.5/0.24 r:2', 8)]]}),
    t('vcspic', {parts: [[8, 'r:3 D3:.25/0.46 Eb3:.25/0.42 D3:.25/0.44 r:.25']], pan: 0.3}),
  ]});

// Map 20, The Pale Desert: white sun at the end of the first road. A Phrygian, stark and grand: a horn motif over a pulsing cello spiccato,
// heavy timpani, the violins high like glare, cymbal swells, a heat-haze harp run.
{ const bars = ['A2', 'A2', 'A2', 'A2', 'F2', 'Bb2', 'D3', 'E3', 'F2', 'E3'], low = ['A1', 'A1', 'A1', 'A1', 'F1', 'Bb1', 'D2', 'E1', 'F1', 'E1'];
  const haze = gl('A3 Bb3 C4 D4 E4 F4 G4 A4 Bb4 C5 D5 E5 F5 G5 A5', .125);
  S.push({key: 'mpd', map: 20, name: 'The Pale Desert', title: 'Bone-White Sun', scale: 'A Phrygian', mood: 'Stark and grand: white sun, heat haze, a finale',
    prompt: 'stark epic desert finale, bone-white sand under a blazing sun, heat haze, ominous french horn motif, pulsing staccato low strings, heavy timpani, high glaring violins, cymbal swells, A phrygian, 70 BPM',
    bpm: 70, bpb: 4, bars: 10, tail: 3.5, seed: 2121, human: {t: 0.01, v: 0.04},
    rubato: [[1, 1], [10.5, 1], [10.95, 0.94], [11, 1]],
    dyn: [[1, 0.9], [4, 0.95], [5, 1.02], [8, 1.05], [9, 1.08], [11, 0.9]],
    fx: {plate: 2.4, plateWet: 0.22, shimmer: 5.5, shimmerWet: 0.3, lp: 10000, shelf: -3, shelfF: 3000, warm: 2, gain: 0.75},
    tracks: [
      t('horn', {parts: [[1, 'A2:2 E3:1 F3:1 | F3:3 E3:1 | A2:2 E3:1 A3:1 | Bb3:3 A3:1 | C4:2 A3:1 F3:1 | D4:2 Bb3:1 F3:1 | F3:1 A3:1 D4:2 | B3:2 G#3:1 E3:1 | A3:2 C4:1 F4:1 | E4:4']],
        vel: 0.56, att: 0.12, glide: 0.06, gain: 0.82, swell: [[1, 0.9], [5, 1], [8, 1.05], [9, 1.1], [11, 0.9]]}),
      t('vcspic', {parts: [[1, bars.map(n=> [0.62, 0.4, 0.45, 0.4, 0.58, 0.4, 0.5, 0.42].map(v=> `${n}:.5/${v}`).join(' ')).join(' | ')]]}),
      t('bass', {parts: [[1, each('X:1 r:3', low)]], vel: 0.52}),
      t('pad', {inst: 'violins', parts: [[1, 'E5:16 | F5:12 | E5:4 | F5:4 | E5:4']], vel: 0.3, gain: 0.4, pan: -0.3, swell: [[1, 0.7], [5, 0.85], [8, 1], [9, 1.05], [11, 0.7]]}),
      t('pad', {inst: 'violas', parts: [[1, hold(['C3 E3', 'D3 F3', 'C3 E3', 'D3 F3', 'C3 F3', 'D3 F3', 'D3 F3', 'E3 G#3', 'C3 F3', 'E3 G#3'], 4)]], vel: 0.34, gain: 0.45, pan: 0.2}),
      t('timp', {parts: [[1, 'A2:1/0.62 r:3'], [5, 'F2:1/0.55 r:3'], [8, 'E2:1/0.5 r:1 E2:1/0.48 E2:.5/0.5 E2:.5/0.56'], [10, 'E2:1/0.5 r:.5 E2:.5/0.45 E2:1/0.52 E2:.5/0.55 E2:.5/0.6']]}),
      t('bdrum', {parts: [[1, 'C4:1/0.5 r:3'], [5, 'C4:1/0.46 r:3'], [9, 'C4:1/0.5 r:3']]}),
      t('cymbal', {parts: [[5, 'C4:4/0.34'], [9, 'C4:4/0.38']]}),
      t('harp', {parts: [[4, 'r:2 ' + haze + ' r:.125'], [10, 'r:2 ' + haze + ' r:.125']], vel: 0.4, roll: 0}),
      t('glock', {parts: [[2, 'r:3 E7:1'], [6, 'r:3 F6:1']], vel: 0.2}),
    ]}); }

function rep(s, n){ return Array(n).fill(s).join(' | '); }
const BW_MAP_SONGS = S;
if(typeof module !== 'undefined') module.exports = BW_MAP_SONGS; else window.BW_MAP_SONGS = BW_MAP_SONGS;
