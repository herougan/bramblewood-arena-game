// 2026-12-18 (package MUSIC8, owner 12-18 01:03 "make sure as we cross into different biomes, or into major 'sectors' of biomes, the instruments
// introduce or swap out for differently themed ones. In the desert of bones, I can imagine more tribal instruments."): a General MIDI palette
// per biome (and sector) for the listening page's B (tools/music/gm_midi.js). Same tunes and notes; only the voices change. The page's biome
// colours: forest, meadow and farmland, shore and sea, swamp, hollow and cave, rainforest, savanna and desert. Spec and reasons, Maps 21-40
// included: docs/design/music8-palettes-2026-12-18.md.
//   swap: {role: {prog: n | [bank, n], vel, gain, key}}  role: a track's kind ('flute', 'harp', 'pad', ...) or kind:inst ('pad:violas'); level-
//         matched to the voice it replaces (gm_levels.json), gain on top; key: the drum key for 'bdrum' (Orchestra kit, 27-87)
//   add:  {double: role, prog, vel, gain, oct, pan, chords}     the role's notes again on another voice (chords: only tracks that hold chords)
//         {perc: name, key, pat: {beatsPerBar: 'X.x.o...'}, vel, from, every}   hand percussion on the drum channel; a step is a 16th (a 32nd in 6/8,
//         whose beats are eighths); X 1, x 0.75, o 0.5; from: the first bar; every: every n-th bar
//         {drone: [0, 7] | 'note', oct, prog, vel, gain, span, env}  the scale's tonic (and fifth) held, struck every span bars (default: once a loop),
//         env [in, out] seconds of swell at each strike
// GM programs by name (FluidR3Mono_GM's presets): see NAMES.
'use strict';
const NAMES = {'0:0': 'grand piano', '0:8': 'celesta', '0:9': 'glockenspiel', '0:10': 'music box', '0:11': 'vibraphone', '0:12': 'marimba', '0:14': 'tubular bells',
  '0:21': 'accordion', '0:22': 'harmonica', '0:24': 'nylon-string guitar', '16:25': 'mandolin', '0:32': 'upright bass', '0:43': 'contrabass', '0:45': 'pizzicato strings',
  '0:46': 'harp', '0:47': 'timpani', '0:48': 'strings', '0:49': 'slow strings', '0:52': 'choir (aah)', '0:53': 'voices (ooh)', '0:60': 'French horn', '0:71': 'clarinet',
  '0:73': 'concert flute', '0:74': 'recorder', '0:75': 'pan flute', '0:76': 'blown bottle', '0:77': 'shakuhachi', '0:78': 'tin whistle', '0:79': 'ocarina', '0:104': 'sitar',
  '0:105': 'banjo', '0:106': 'shamisen', '0:107': 'koto', '0:108': 'kalimba', '0:110': 'fiddle', '0:114': 'steel drum', '1:115': 'temple blocks', '0:116': 'taiko',
  '0:117': 'melodic tom', '0:119': 'cymbal swell', '0:122': 'ocean drum (sea-shore wash)',
  'kit:36': 'concert bass drum', 'kit:60': 'high bongo', 'kit:61': 'low bongo', 'kit:62': 'muted conga', 'kit:63': 'open conga', 'kit:64': 'low conga', 'kit:69': 'cabasa',
  'kit:70': 'maracas', 'kit:74': 'long guiro', 'kit:77': 'low wood block', 'kit:81': 'open triangle', 'kit:82': 'shaker', 'kit:86': 'muted surdo', 'kit:87': 'open surdo'};

const WASH = {drone: 'C4', prog: 122, span: 4, vel: 0.34, gain: 0.32, env: [1.6, 1.6]};   // the ocean drum: one slow wave every four bars

const PALETTES = {
  forest: {biome: 'forest', name: 'Woodland orchestra',
    why: 'Where the road starts: concert flute, harp, strings, horn and glockenspiel are the home sound that every other biome is heard against.', swap: {}, add: []},
  meadow: {biome: 'meadow and farmland', sector: 'meadow', name: 'Pastoral folk',
    why: 'Open fields where nobody hurries: a recorder for the flute and a nylon-string guitar for the harp, everything else as at home.',
    swap: {flute: {prog: 74}, harp: {prog: 24}}, add: []},
  farmland: {biome: 'meadow and farmland', sector: 'farmland', name: 'Country band',
    why: 'Orchards and the long road: a tin whistle and a fiddle take the tunes, a mandolin plucks, an accordion breathes under the strings, a bodhran (muted surdo) on the jig.',
    swap: {flute: {prog: 78, gain: 0.85}, violins: {prog: 110}, harp: {prog: [16, 25]}},
    add: [{double: 'pad:violas', prog: 21, vel: 0.8, gain: 0.9}, {perc: 'bodhran', key: 86, pat: {6: 'X...o...o...x...o...o...'}, vel: 0.42, from: 1}]},
  shore: {biome: 'shore and sea', sector: 'shore', name: 'Seaside',
    why: 'Rock pools, a pond and the cliffs: the harp stays as the waves, a vibraphone for the glockenspiel, soft voices doubling the violas like wind off the water, an ocean-drum wash.',
    swap: {glock: {prog: 11}}, add: [{double: 'pad:violas', prog: 53, vel: 0.85, gain: 0.9}, WASH]},
  deepsea: {biome: 'shore and sea', sector: 'deep sea', name: 'Open water',
    why: 'Mangroves, the grotto and the open current: a gentle steel drum for the glockenspiel, a choir under the violas and the horn chords, the ocean-drum wash.',
    swap: {glock: {prog: 114, vel: 0.8, gain: 0.8}}, add: [{double: 'pad:violas', prog: 52, vel: 0.8, gain: 0.9}, {double: 'horn', chords: true, prog: 52, vel: 0.8, gain: 0.7}, WASH]},
  swamp: {biome: 'swamp', name: 'Bayou',
    why: 'Warm, lazy, something watching: a clarinet for the flute, an upright bass walking, a banjo for the piano and harp, a harmonica under the violas, a guiro croak every other bar.',
    swap: {flute: {prog: 71}, bass: {prog: 32}, piano: {prog: 105, vel: 0.85, gain: 0.85}, harp: {prog: 105, vel: 0.9}},
    add: [{double: 'pad:violas', prog: 22, vel: 0.65, gain: 1.2}, {perc: 'croak', key: 74, pat: {4: '..........x.....', 3: '........x...'}, vel: 0.75, every: 2}]},
  hollow: {biome: 'hollow and cave', sector: 'hollow', name: 'Toadstool parlour',
    why: 'A waltz under the mushrooms: an ocarina for the flute, a music box for the glockenspiel, a kalimba for the harp runs.',
    swap: {flute: {prog: 79}, glock: {prog: 10}, harp: {prog: 108}}, add: []},
  cave: {biome: 'hollow and cave', sector: 'cave', name: 'Echo chamber',
    why: 'Drips and echoes: celesta drops for the glockenspiel, a kalimba for the harp, a low choir doubling the string pads.',
    swap: {glock: {prog: 8}, harp: {prog: 108}}, add: [{double: 'pad:violas', prog: 52, vel: 0.8, gain: 0.5}, {double: 'pad:cellos', prog: 52, vel: 0.7, gain: 0.35}]},
  savanna: {biome: 'savanna and desert', sector: 'savanna', name: 'Big-sky drums',
    why: 'Warm and bouncy, a horn across the grass: a pan flute, a kalimba with a soft marimba for the harp, an open conga on the 3+3+2 over a low conga, bongo chatter, maracas, melodic toms for the timpani, an upright bass.',
    swap: {flute: {prog: 75}, harp: {prog: 108}, timp: {prog: 117, gain: 0.9}, bdrum: {key: 64}, bass: {prog: 32}},
    add: [{double: 'harp', prog: 12, vel: 0.6, gain: 0.45}, {perc: 'conga', key: 63, pat: {4: 'X.....x.....x...'}, vel: 0.42},
      {perc: 'bongo', key: 60, pat: {4: '..o..o.o..o...o.'}, vel: 0.36, from: 3}, {perc: 'maracas', key: 70, pat: {4: 'x.o.x.o.x.o.x.o.'}, vel: 0.36, from: 5}]},
  rainforest: {biome: 'rainforest', name: 'Canopy',
    why: 'Rain, frogs, a jaguar: an ocarina for the flute, marimba for the harp and the glockenspiel drips, temple blocks for the frog plucks, melodic toms for the timpani groove, a muted surdo, a soft shaker for the rain.',
    swap: {flute: {prog: 79}, harp: {prog: 12}, glock: {prog: 12}, vcspic: {prog: [1, 115], gain: 0.8}, timp: {prog: 117, gain: 0.9}, bdrum: {key: 86}},
    add: [{perc: 'rain', key: 82, pat: {4: 'oxoxoxoxoxoxoxox'}, vel: 0.48}]},
  // the desert: three options for the owner (owner 12-16 "generate examples, leaving for me to review"); DESERT_DEFAULT plays on the page
  'desert-1': {biome: 'savanna and desert', sector: 'desert', option: 1, name: 'Ney and frame drum',
    why: 'Stark and tribal, still soft: a breathy end-blown shakuhachi for the flute (the nearest GM voice to a ney), a koto for the harp, an open surdo as the frame drum\'s low "doum" with a muted-conga "tek", a soft cabasa, voices humming the drone, taiko for the timpani.',
    swap: {flute: {prog: 77}, harp: {prog: 107}, bdrum: {key: 87}, timp: {prog: 116}},
    add: [{perc: 'tek', key: 62, pat: {4: '..x.......x.x...'}, vel: 0.55, from: 3}, {perc: 'cabasa', key: 69, pat: {4: 'o.x.o.x.o.x.o.x.'}, vel: 0.4, from: 5},
      {drone: [0, 7], oct: 3, prog: 53, vel: 0.42, gain: 0.5, env: [2, 2]}]},
  'desert-2': {biome: 'savanna and desert', sector: 'desert', option: 2, name: 'Sitar caravan',
    why: 'Warmer and bouncier, a camel walk: a pan flute, a sitar for the harp, bongos over a low conga, maracas, a triangle like finger cymbals every other downbeat, a contrabass drone.',
    swap: {flute: {prog: 75}, harp: {prog: 104, gain: 0.85}, bdrum: {key: 64}, timp: {prog: 117, gain: 0.9}},
    add: [{perc: 'bongo', key: 60, pat: {4: 'x..o..x.o.x..o..'}, vel: 0.36}, {perc: 'bongo-low', key: 61, pat: {4: '....x.......x...'}, vel: 0.34, from: 3},
      {perc: 'maracas', key: 70, pat: {4: 'x.o.x.o.x.o.x.o.'}, vel: 0.28, from: 3}, {perc: 'zills', key: 81, pat: {4: 'x...............'}, vel: 0.3, every: 2},
      {drone: [0], oct: 2, prog: 43, vel: 0.45, gain: 0.4, env: [2, 2]}]},
  'desert-3': {biome: 'savanna and desert', sector: 'desert', option: 3, name: 'Bone wind',
    why: 'The desert of bones, starkest: a blown bottle (hollow and breathy, like a bone flute), a shamisen for the harp, taiko doubling the drum, a low wood block knocking like bones, a contrabass and choir drone; no shakers.',
    swap: {flute: {prog: 76}, harp: {prog: 106, gain: 0.85}, timp: {prog: 116}},
    add: [{double: 'bdrum', prog: 116, pitch: 'tonic', oct: 2, vel: 1, gain: 0.5}, {perc: 'bones', key: 77, pat: {4: '............x.x.'}, vel: 0.45, every: 2},
      {drone: [0], oct: 2, prog: 43, vel: 0.45, gain: 0.4, env: [2.5, 2.5]}, {drone: [0, 7], oct: 3, prog: 52, vel: 0.32, gain: 0.32, env: [3, 3]}]},
};
const DESERT_DEFAULT = 'desert-1';   // why: the owner asked for tribal; the ney-like lead, frame drum and hum are the clearest "desert" and stay soft (numbers: page-notes)
const OF_KEY = {m1: 'forest', mf: 'forest', mq: 'meadow', mb: 'shore', mp: 'shore', mc: 'shore', mw: 'swamp', m8: 'swamp', mu: 'hollow', m4: 'cave', mh: 'meadow',
  mtg: 'farmland', mr: 'forest', mk: 'deepsea', m2: 'deepsea', m7: 'deepsea', ml: 'farmland', m5: 'savanna', my: 'rainforest', md: DESERT_DEFAULT, mpd: DESERT_DEFAULT};

const of = key=> OF_KEY[key] || 'forest';
const palette = name=> name == null ? null : (PALETTES[name] || (()=>{ throw new Error('no palette ' + name); })());
const swapFor = (pal, tr)=>{ const k = tr.kind || tr.inst; return pal && pal.swap ? pal.swap[k + ':' + tr.inst] || pal.swap[k] || null : null; };
const matches = (role, tr)=>{ const k = tr.kind || tr.inst; return role === k || role === k + ':' + tr.inst; };
const name = p=> NAMES[Array.isArray(p) ? p.join(':') : '0:' + p] || ('GM ' + p);

module.exports = {PALETTES, DESERT_DEFAULT, OF_KEY, NAMES, of, palette, swapFor, matches, name};
