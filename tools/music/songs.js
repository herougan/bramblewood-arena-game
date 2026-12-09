// 2026-12-09 (package MUSIC4): the two listening-sampler pieces as data for tools/music/sampler.js: the same tunes the Songbook plays today
// (arena_app.js SONGBOOK camp and battle), so the owner hears only the change in voices and expression. Lines are "note:beats[/velocity][~]"
// ("~" slurs and glides into the next note), "+" joins a chord, "|" is a checked bar line; parts are [first bar, line]. Per track: att / rel (s)
// shape each note, vel and the line's velocities set the dynamic (song.dyn bends a phrase), swell [[bar, level]] is a bow's or breath's swell,
// glide (s) and vib {delay, rate, depth cents} the lead's portamento and delayed vibrato, pedal the sustain pedal, roll (s) spreads a chord,
// swing moves off-beat eighths, ghost sends an octave-up halo into the shimmer reverb, lp [soft, loud] Hz darkens soft notes, send the reverbs.
'use strict';
const rep = (s, n)=> Array(n).fill(s).join(' | ');
const acc8 = [0.74, 0.5, 0.62, 0.5, 0.7, 0.5, 0.62, 0.5]; // the violas' pulse: the beat leans, the off-beats breathe
const pulse = chords=> chords.map(c=> acc8.map(v=> `${c}:.5/${v}`).join(' ')).join(' | ');
const GM = 'Bb3+D4', CM = 'C4+Eb4', D7 = 'C4+F#4'; // voice-led: Bb-D, C-Eb, C-F#, Bb-D
// the cellos on beats 1 and 3: G G | G G | C C | D D | C C (D7 over C) | C C | D D | G G
const BASS = ['G2', 'G2', 'C3', 'D3', 'C3', 'C3', 'D3', 'G2'].map(n=> `${n}:1/0.62 r:1 ${n}:1/0.5 r:1`).join(' | ');

// Erik Satie (1866-1925), Gymnopedie No. 1 (1888), public domain: as the Songbook's camp (two bars of the left hand, the tune twice), now a warm
// lofi chamber piece: soft upright piano (sustain pedal), flute lead with glides and a late vibrato, a string pad in Gmaj9 / Dmaj9 whose common
// tones hold while the others step, harp arpeggios and glockenspiel sparkles in a shimmer, a cello counter-line, tape wobble and a little crackle.
const calm = {
  key: 'calm', title: 'Gymnopedie No. 1 (Satie), warm sampled', today: ['camp', 27.4], bpm: 77, bpb: 3, bars: 18, tail: 4.5, seed: 5,
  human: {t: 0.012, v: 0.06},
  rubato: [[1, 0.95], [2.8, 1], [10.4, 1], [10.95, 0.9], [11.05, 1], [17, 0.98], [18, 0.9], [19, 0.8]],
  dyn: [[1, 0.85], [3, 0.92], [5, 1], [7, 0.92], [10, 0.88], [11, 0.95], [13, 1.05], [15, 1], [17, 0.95], [19, 0.85]],
  fx: {lofi: true, drive: 1.3, plate: 2.6, plateWet: 0.25, shimmer: 5.5, shimmerWet: 0.35, lp: 4800, shelf: -3.5, shelfF: 2600, warm: 2, crackle: 0.06, gain: 0.8},
  tracks: [
    {inst: 'piano', parts: [[1, rep('G2:1/0.46 B3+D4+F#4:2/0.34 | D2:1/0.46 A3+C#4+F#4:2/0.34', 9)]], pedal: true, damp: true, rel: 0.35, roll: 0.014, layerAt: [0.5],
      lp: [1500, 7000], spread: 0.5, gain: 0.9, send: {plate: 0.5, shimmer: 0.08}},
    {inst: 'flute', parts: [[3, 'r:1 F#5:1/0.55~ A5:1/0.62 | G5:1/0.6~ F#5:1/0.55~ C#5:1/0.5 | B4:1/0.5~ C#5:1/0.52~ D5:1/0.55 | A4:3/0.5 | F#4:12/0.52']],
      att: 0.09, rel: 0.5, glide: 0.08, vib: {delay: 0.4, rate: 5, depth: 14, fade: 0.8}, human: {t: 0.018, v: 0.04}, lp: [2500, 9000], pan: 0.12, gain: 0.9,
      swell: [[3, 0.8], [5, 1], [6.5, 0.9], [7, 0.95], [8.5, 1.05], [10, 0.85], [10.9, 0.5]], send: {plate: 0.35, shimmer: 0.15}},
    // the pad: A3 and F#4 hold all through (in both chords), B3-C#4 and D4-E4 step; the cellos walk G2-F#2
    {inst: 'violas', parts: [[1, 'A3:54'], [1, rep('B3:3 | C#4:3', 9)]], vel: 0.38, att: 0.7, rel: 1.4, human: {t: 0.03}, layerAt: [0.8], lp: [1100, 3200], steep: true, pan: 0.2, gain: 0.5,
      swell: [[1, 0], [2.5, 0.45], [3, 0.55], [6, 0.7], [8, 0.62], [10.5, 0.6], [11, 0.85], [14, 1], [16, 0.9], [18, 0.7], [19, 0.4]], send: {plate: 0.45, shimmer: 0.1}},
    {inst: 'violins', parts: [[1, rep('D4:3 | E4:3', 9)], [1, 'F#4:54']], vel: 0.36, att: 0.7, rel: 1.4, human: {t: 0.03}, layerAt: [0.8], lp: [1100, 3000], steep: true, pan: -0.25, gain: 0.45,
      swell: [[1, 0], [2.5, 0.45], [3, 0.55], [6, 0.7], [8, 0.62], [10.5, 0.6], [11, 0.85], [14, 1], [16, 0.9], [18, 0.7], [19, 0.4]], send: {plate: 0.45, shimmer: 0.1}},
    {inst: 'cellos', parts: [[1, rep('G2:3 | F#2:3', 9)]], vel: 0.4, att: 0.6, rel: 1.2, human: {t: 0.03}, layerAt: [0.8], lp: [1200, 4000], steep: true, pan: 0.1, gain: 0.5,
      swell: [[1, 0], [2.5, 0.5], [3, 0.6], [10.5, 0.65], [11, 0.85], [16, 0.95], [19, 0.5]], send: {plate: 0.35}},
    // glisten: a rolled Gmaj9 to open, eighth-note arpeggios (lightly swung) under the held F#4, falling arpeggios, a rolled Dmaj9 to close
    {inst: 'harp', parts: [[1, 'G2+D3+A3+B3+F#4+A4:3/0.5'],
      [7, 'G3:.5 D4:.5 F#4:.5 A4:.5 B4:.5 D5:.5 | D3:.5 A3:.5 C#4:.5 E4:.5 F#4:.5 A4:.5 | G3:.5 D4:.5 F#4:.5 A4:.5 B4:.5 F#5:.5 | D3:.5 A3:.5 C#4:.5 E4:.5 A4:.5 C#5:.5'],
      [13, 'r:1 F#5:.5 D5:.5 B4:.5 A4:.5 | r:1 E5:.5 C#5:.5 A4:.5 F#4:.5 | r:1 D5:.5 B4:.5 A4:.5 F#4:.5 | r:1 C#5:.5 A4:.5 F#4:.5 E4:.5 | r:1 B4:.5 A4:.5 F#4:.5 D4:.5'],
      [18, 'D2+A2+E3+F#3+C#4+E4+A4:3/0.48']],
      vel: 0.45, swing: 0.56, roll: 0.055, human: {t: 0.008}, lp: [2500, 9000], pan: -0.3, spread: 0.4, ghost: 0.22, gain: 0.8, send: {plate: 0.4, shimmer: 0.45}},
    {inst: 'glock', parts: [[2, 'r:2 F#6:.5/0.4 A6:.5/0.45'], [6, 'r:1 C#7:.5/0.38 A6:.5/0.34 F#6:1/0.36'], [10, 'r:1.5 E6:.5/0.34 F#6:.5/0.38 A6:.5/0.42'],
      [11, 'r:1 F#6:1 A6:1 | G6:1 F#6:1 C#6:1 | B5:1 C#6:1 D6:1 | A5:3'], [17, 'r:1.5 D7:.5/0.3 B6:.5/0.3 A6:.5/0.32 | r:1 C#7:.5/0.34 A6:.5/0.3 F#6:1/0.32']],
      vel: 0.26, human: {t: 0.01}, lp: [2500, 6000], pan: 0.35, gain: 0.7, send: {plate: 0.3, shimmer: 0.6}},
    // the second time: the violins sing the tune (the piano doubles it softly), the piano answers under the held note, the cellos walk down
    {inst: 'violins', parts: [[11, 'r:1 F#5:1/0.5~ A5:1/0.58 | G5:1/0.56~ F#5:1/0.52~ C#5:1/0.48 | B4:1/0.48~ C#5:1/0.5~ D5:1/0.54 | A4:3/0.5 | F#4:12/0.5']],
      att: 0.18, rel: 0.7, glide: 0.1, human: {t: 0.02}, layerAt: [0.62], lp: [1300, 3800], steep: true, pan: -0.1, gain: 0.8,
      swell: [[11, 0.85], [13, 1], [14.5, 0.92], [15, 0.95], [17, 1.05], [18.6, 0.8], [19, 0.5]], send: {plate: 0.4, shimmer: 0.12}},
    {inst: 'piano', parts: [[11, 'r:1 F#5:1 A5:1 | G5:1 F#5:1 C#5:1 | B4:1 C#5:1 D5:1 | A4:3 | r:1 A5:1 G5:1 | F#5:2 E5:1 | D5:2 B4:1 | C#5:3']],
      vel: 0.36, pedal: true, damp: true, rel: 0.35, layerAt: [0.5], human: {t: 0.015}, lp: [1500, 6500], spread: 0.4, ghost: 0.15, gain: 0.85, send: {plate: 0.5, shimmer: 0.2}},
    {inst: 'cellos', parts: [[15, 'D3:3/0.45 | C#3:3/0.48 | B2:3/0.5 | A2:3/0.46']], att: 0.35, rel: 1, layerAt: [0.8], lp: [1500, 4500], steep: true, pan: 0.15, gain: 0.75, send: {plate: 0.4}},
    {inst: 'bass', parts: [[11, rep('G1:3 | D2:3', 4)]], vel: 0.38, human: {t: 0.01}, lp: [600, 2500], gain: 0.8, send: {plate: 0.2}},
  ]};

// Wolfgang Amadeus Mozart (1756-1791), Symphony No. 40, first movement (1788), public domain: as the Songbook's battle (the theme twice), now a
// chamber orchestra: the violas' pulse (spiccato, round robins, leaning beats), the violins' theme with slurred sighs, cellos and basses on the
// beats, horns swelling under the second time with the flute doubling, timpani, a cymbal roll that peaks on the downbeat, harp glissandi.
const fight = {
  key: 'fight', title: 'Symphony No. 40 (Mozart), warm sampled', today: ['battle', 10.5], bpm: 128, bpb: 4, bars: 18, tail: 3, seed: 9,
  human: {t: 0.007, v: 0.05},
  rubato: [[1, 1], [10.6, 1], [10.95, 0.95], [11.05, 1], [17.8, 1], [18.9, 0.97]],
  dyn: [[1, 0.62], [2.5, 0.78], [3, 0.82], [5, 0.9], [7, 0.86], [9, 0.95], [10.5, 0.88], [11, 0.95], [13, 1], [15, 0.95], [17, 1.05], [18.5, 0.92]],
  fx: {plate: 1.8, plateWet: 0.2, shimmer: 4, shimmerWet: 0.18, shelf: -3, shelfF: 3200, warm: 1.5, lp: 11000, gain: 0.75},
  tracks: [
    {inst: 'vlaspic', parts: [[1, pulse([GM, GM, GM, GM, CM, D7, D7, D7, D7, GM, GM, GM, CM, D7, D7, D7, D7, GM])]], layerAt: [0.7], human: {t: 0.006}, lp: [1300, 3600], steep: true, pan: 0.2, gain: 0.75, send: {plate: 0.3}},
    {inst: 'violins', parts: [[2, 'r:3 Eb5:.5/0.6~ D5:.5/0.5'], [3, THEME(true)], [11, THEME(false)]],
      att: 0.03, rel: 0.18, gap: 0.08, glide: 0.035, offset: 0.04, shortBelow: 0.3, layerAt: [0.74], lp: [1500, 4200], steep: true, pan: -0.2, gain: 0.85, send: {plate: 0.35, shimmer: 0.06}},
    {inst: 'flute', parts: [[11, THEME(false)]], vscale: 0.72, att: 0.03, rel: 0.15, gap: 0.08, glide: 0.03, offset: 0.03, shortBelow: 0.3, vib: {delay: 0.3, rate: 5.2, depth: 12},
      lp: [2500, 8000], pan: 0.25, gain: 0.6, send: {plate: 0.35, shimmer: 0.1}},
    {inst: 'horn', parts: [[8, 'F#3+A3+C4:8 | G3+Bb3+D4:4'], [11, 'G3+Bb3+D4:8 | G3+C4+Eb4:4 | F#3+A3+C4:16 | G3+Bb3+D4:4']], vel: 0.45, att: 0.3, rel: 0.8, layerAt: [1], lp: [1200, 4000], pan: 0.15, gain: 0.7,
      swell: [[1, 0.6], [8, 0.55], [9.8, 0.85], [10, 0.7], [11, 0.75], [13, 0.9], [14, 0.8], [17.5, 1.05], [18, 0.85], [19, 0.6]], send: {plate: 0.45, shimmer: 0.05}},
    {inst: 'vcspic', parts: [[1, rep('G2:1/0.62 r:1 G2:1/0.5 r:1', 2)], [3, BASS], [11, BASS]], human: {t: 0.006}, lp: [1200, 4000], steep: true, pan: 0.05, gain: 0.85, send: {plate: 0.25}},
    {inst: 'bass', parts: [[3, 'G1:4 | G1:4 | C2:4 | D2:4 | C2:4 | C2:4 | D2:4 | G1:4'], [11, 'G1:4 | G1:4 | C2:4 | D2:4 | C2:4 | C2:4 | D2:4 | G1:4']], vel: 0.55, lp: [500, 2200], gain: 0.8, send: {plate: 0.2}},
    {inst: 'timp', parts: [[1, 'G2:1/0.45 r:3'], [11, 'G2:1/0.7 r:3 | G2:1/0.55 r:1 G2:1/0.6 r:1 | r:4 | D3:1/0.65 r:3 | D3:1/0.55 r:3 | D3:1/0.6 r:3 | D3:1/0.6 r:1 D3:1/0.6 r:.5 D3:.5/0.65 | G2:1/0.75 r:3']],
      layerAt: [0.6], lp: [800, 4000], pan: -0.15, gain: 0.8, send: {plate: 0.35}},
    {inst: 'bdrum', parts: [[11, 'C4:1/0.6 r:3'], [18, 'C4:1/0.55 r:3']], layerAt: [0.58], lp: [500, 1800], gain: 0.7, send: {plate: 0.3}},
    {inst: 'cymbal', parts: [[11, 'C4:4/0.42'], [18, 'C4:4/0.38']], lead: 3.2, lp: [1500, 3500], gain: 0.5, send: {plate: 0.3, shimmer: 0.2}},
    {inst: 'harp', parts: [[2, 'r:1.5 G3:.125 A3:.125 Bb3:.125 C4:.125 D4:.125 Eb4:.125 F#4:.125 G4:.125 A4:.125 Bb4:.125 C5:.125 D5:.125 Eb5:.125 F#5:.125 G5:.125 A5:.125 r:.5'],
      [10, 'r:2.5 D4:.125 Eb4:.125 F#4:.125 G4:.125 A4:.125 Bb4:.125 C5:.125 D5:.125 Eb5:.125 F#5:.125 r:.25'], [18, 'G2+D3+G3+Bb3+D4+G4:4/0.5']],
      vel: 0.45, roll: 0.05, human: {t: 0.004}, lp: [2500, 9000], pan: -0.35, spread: 0.3, ghost: 0.2, gain: 0.75, send: {plate: 0.35, shimmer: 0.4}},
    {inst: 'glock', parts: [[12, 'r:1 Bb5:1/0.38'], [16, 'r:1 A5:1/0.36']], human: {t: 0.005}, lp: [3000, 8000], pan: 0.3, gain: 0.7, send: {plate: 0.3, shimmer: 0.6}},
  ]};
// the theme (8 bars) with its sighs slurred (the Eb-D pairs glide); the first time ends on the pickup into the second, the second rests
function THEME(pickup){ return 'D5:1/0.6 Eb5:.5/0.66~ D5:.5/0.5 D5:1/0.6 Eb5:.5/0.66~ D5:.5/0.5 | D5:1/0.62 Bb5:1/0.75 r:1 Bb5:.5/0.62 A5:.5/0.56 | ' +
  'G5:1/0.66 G5:.5/0.6 F5:.5/0.55 Eb5:1/0.62 Eb5:.5/0.58 D5:.5/0.52 | C5:1/0.6 C5:1/0.55 r:1 D5:.5/0.6 C5:.5/0.55 | ' +
  'C5:1/0.6 D5:.5/0.66~ C5:.5/0.5 C5:1/0.6 D5:.5/0.66~ C5:.5/0.5 | C5:1/0.62 A5:1/0.75 r:1 A5:.5/0.62 G5:.5/0.56 | ' +
  'F#5:1/0.66 F#5:.5/0.6 Eb5:.5/0.55 D5:1/0.62 D5:.5/0.58 C5:.5/0.52 | Bb4:1/0.6 Bb4:1/0.55 ' + (pickup ? 'r:1 Eb5:.5/0.6~ D5:.5/0.5' : 'r:2'); }

const BW_SONGS = {calm, fight};
if(typeof module !== 'undefined') module.exports = BW_SONGS; else window.BW_SONGS = BW_SONGS;
