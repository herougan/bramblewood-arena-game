#!/usr/bin/env node
// 2026-12-18 (package MUSIC8, owner 12-18 01:03 "the floutist simply plays each note flat - starts flat, ends flat ... as we cross into
// different biomes ... the instruments introduce or swap out ... In the desert of bones, I can imagine more tribal instruments"): the listening
// page's B (tools/music/, not in the game):
//   1. palettes: every Map 0-20 theme has a biome palette; each biome border along the road brings a voice the map before lacks; savanna and
//      desert get tribal voices (hand drums or taiko, a shaker, a breathy or pan-flute lead, a plucked lute colour, a drone in the desert); the
//      desert has three options and plays its default; every voice is a named FluidR3Mono preset, none a synth lead or pad (MUSIC3's soft rule)
//   2. phrasing: single-line leads (flute, violin and horn leads, the cello tunes marked phrase) are shaped, chords never; each lead note's CC11
//      starts below its peak and ends below it, short notes too; tongued notes scoop up in pitch; long notes swing in pitch (vibrato); notes
//      before a rest end earlier than written; harp, piano and pads keep only the swell's CC11
//   3. same tunes: every original track's note pitches and onsets are prepare()'s; the second loop repeats the first (notes one loop apart, the
//      lead's CC11 the same one loop later): a seamless cut; with palette and phrasing off: no per-note CC11, AICAP2's programs, no added voices
//   4. the tools parse (gm_render.mjs, gm_levels.mjs, lead_shapes.py), gm_levels.json measured every palette voice, docs and CHANGELOG
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
ok(/music8-2026-12-18/.test(rd('tests/run-all.sh')), 'run-all.sh lists this test');
ok(/Package MUSIC8/.test(rd('docs/CHANGELOG.md')), 'CHANGELOG entry');
ok(fs.existsSync(path.join(ROOT, 'docs/design/music8-palettes-2026-12-18.md')) && /Maps 21-40/.test(rd('docs/design/music8-palettes-2026-12-18.md')), 'the palette spec, Maps 21-40 included');
require(path.join(ROOT, 'tools/music/sampler.js')); const SMP = globalThis.BWSampler;
const SONGS = require(path.join(ROOT, 'tools/music/map_songs.js')), PAL = require(path.join(ROOT, 'tools/music/biome_palettes.js')), G = require(path.join(ROOT, 'tools/music/gm_midi.js'));
const LEV = JSON.parse(rd('tools/music/gm_levels.json')).levels, pk = p=> Array.isArray(p) ? p.join(':') : '0:' + p;

// ---- 1. palettes
const byMap = SONGS.slice().sort((a, b)=> a.map - b.map), R = {};
ok(byMap.map(s=> s.map).join() === Array.from({length: 21}, (_, i)=> i).join(), '1. Maps 0-20 each have a theme');
for(const s of byMap){ const name = PAL.of(s.key); ok(!!PAL.PALETTES[name], `1. Map ${s.map} (${s.key}) has a palette: ${name}`); R[s.key] = G.song2midi(s); }
const progs = r=> new Set(r.voices.map(v=> pk(v.prog)));
for(let i = 1; i < byMap.length; i++){ const a = byMap[i - 1], b = byMap[i]; if(PAL.of(a.key) === PAL.of(b.key)) continue;
  const A = progs(R[a.key]), fresh = [...progs(R[b.key])].filter(p=> !A.has(p)); ok(fresh.length > 0, `1. border Map ${a.map} -> ${b.map} (${PAL.of(a.key)} -> ${PAL.of(b.key)}) brings a new voice`); }
const has = (r, f)=> r.voices.some(v=> f(pk(v.prog)));
const HAND = p=> /^kit:(6[0-4]|8[67])$/.test(p) || p === '0:116' || p === '0:117', SHAKER = p=> /^kit:(69|70|82)$/.test(p), LUTE = p=> ['0:104', '0:106', '0:107', '0:108', '0:12'].includes(p);
const BREATH = p=> ['0:75', '0:76', '0:77'].includes(p), DRONE = r=> r.voices.some(v=> v.add === 'drone');
for(const key of ['m5', 'md', 'mpd']){ const r = R[key];
  ok(has(r, HAND), `1. ${key}: a hand drum or taiko`); ok(has(r, SHAKER), `1. ${key}: a shaker`); ok(has(r, LUTE), `1. ${key}: a plucked colour (kalimba, marimba, koto, sitar or shamisen)`); }
ok(has(R.m5, BREATH) && has(R.md, BREATH), '1. savanna and the dunes: a pan flute or an end-blown lead for the flute');
ok(DRONE(R.md) && DRONE(R.mpd), '1. the desert: a drone');
const OPTS = Object.keys(PAL.PALETTES).filter(k=> /^desert-\d$/.test(k));
ok(OPTS.length === 3 && OPTS.includes(PAL.DESERT_DEFAULT) && PAL.of('md') === PAL.DESERT_DEFAULT && PAL.of('mpd') === PAL.DESERT_DEFAULT, `1. three desert options (${OPTS.join(', ')}), the default ${PAL.DESERT_DEFAULT} on Maps 19 and 20`);
for(const o of OPTS){ const r = G.song2midi(SONGS.find(s=> s.key === 'md'), {palette: o}); ok(has(r, HAND) && has(r, LUTE) && DRONE(r), `1. ${o}: hand drum or taiko, a plucked colour, a drone`); }
const used = new Set(); Object.values(PAL.PALETTES).forEach(p=>{ Object.values(p.swap || {}).forEach(s=>{ if(s.prog != null) used.add(pk(s.prog)); if(s.key) used.add('kit:' + s.key); });
  (p.add || []).forEach(a=> used.add(a.perc ? 'kit:' + a.key : pk(a.prog))); });
for(const p of used){ const g = +p.split(':')[1]; ok(!!PAL.NAMES[p], `1. ${p} is a named FluidR3Mono voice`); ok(LEV[p] != null, `1. ${p} is measured in gm_levels.json`);
  if(!p.startsWith('kit')) ok(!(g >= 80 && g <= 103) && ![29, 30, 31, 55, 62, 63].includes(g), `1. ${p}: no synth lead, pad or harsh voice`); }

// ---- 2. phrasing, 3. same tunes
const TPS = G.TPS, isCC = (b, ch, k)=> Array.isArray(b) && b[0] === (0xb0 | ch) && b[1] === k, isPB = (b, ch)=> Array.isArray(b) && b[0] === (0xe0 | ch);
const line = (r, f)=> r.ev.filter(([, , b])=> f(b)).map(([t, , b])=> [t, b[0] >> 4 === 0xe ? b[1] + 128 * b[2] : b[2]]);
const valAt = (L, t)=>{ let v = null; for(const [u, x] of L){ if(u > t) break; v = x; } return v; };
let leadNotes = 0, breath = 0, taper = 0, shortN = 0, shortShaped = 0, scoopN = 0, scoops = 0, vibN = 0, vibs = 0, restN = 0, restCut = 0;
for(const s of byMap){ const r = R[s.key], P = SMP.prepare(s, 2), L = P.loopSec;
  s.tracks.forEach((tr, ti)=>{ const ch = r.chans[ti], evs = P.ev.filter(e=> e.ti === ti && !e.ghost), isL = r.leads.some(l=> l.ti === ti);
    const chord = evs.some(e=> e.nn > 1); if(chord) ok(!isL, `2. ${s.key} ${tr.inst}: a chordal track is never shaped as a lead`);
    if(['harp', 'piano', 'pad'].includes(tr.kind) && !tr.phrase){ const c11 = line(r, b=> isCC(b, ch, 11)).length, grid = tr.swell ? 2 * (s.bars * 8 + 1) : 0;
      ok(!isL && c11 <= grid + 1, `2. ${s.key} ${tr.kind} ${tr.inst}: only the swell's CC11 (${c11} events, swell grid ${grid})`); }
    // 3. the notes: pitches and onsets as prepare() wrote them (drums take the palette's key)
    if(ch !== 9){ const on = r.ev.filter(([, , b])=> b.on && b.on[0] === ch).map(([t, , b])=> t + ':' + b.on[1]).sort(), want = evs.map(e=> Math.max(0, Math.round(e.t0 * TPS)) + ':' + e.m).sort();
      ok(on.length === want.length && on.every((x, i)=> x === want[i]), `3. ${s.key} ${tr.inst}: same pitches and onsets as the tune (${on.length} / ${want.length})`); }
    const offs = r.ev.filter(([, , b])=> b.on && b.on[0] === ch).map(([t])=> t), A = offs.filter(t=> t < Math.round(L * TPS) - 2), B = offs.filter(t=> t >= Math.round(L * TPS) - 2);
    ok(A.length === B.length && A.every((t, i)=> Math.abs(B[i] - t - L * TPS) <= 1.01), `3. ${s.key} ${tr.inst}: the second loop's notes are the first's, one loop later`);
    if(!isL) return;
    const c11 = line(r, b=> isCC(b, ch, 11)), pb = line(r, b=> isPB(b, ch)), mine = r.notes.filter(x=> x.ti === ti);
    const same = [0.7, 3.1, 7.3, 11.9].filter(t=> t < L).every(t=> Math.abs(valAt(c11, Math.round(t * TPS)) - valAt(c11, Math.round((t + L) * TPS))) <= 1);
    ok(same, `3. ${s.key} ${tr.inst}: the lead's CC11 is the same one loop later`);
    mine.forEach(x=>{ const t0 = Math.round(x.t0 * TPS), t1 = Math.round(x.t1 * TPS), D = x.t1 - x.t0, inside = c11.filter(([t])=> t > t0 && t < t1).map(([, v])=> v);
      const peak = Math.max(valAt(c11, t0), ...inside), e = P.ev.find(p=> p.ti === ti && !p.ghost && Math.abs(p.t0 - x.t0) < 1e-9 && p.m === x.m);
      leadNotes++; if(valAt(c11, t0) < peak) breath++; if(valAt(c11, t1 - 1) < peak) taper++;
      if(D < 0.3){ shortN++; if(valAt(c11, t0) < peak && valAt(c11, t1 - 1) < peak) shortShaped++; }
      const Lb = s.bars * s.bpb, slurIn = e && evs.some(p=> p.slur && Math.abs(((p.b + p.d) % Lb) - e.b) < 1e-6);   // slurred into (the loop read as a cycle)
      if(e && e.from == null && D >= 0.3 && !slurIn){ scoopN++;
        const a = valAt(pb, t0), b = valAt(pb, t0 + Math.round(0.08 * TPS)); if(a != null && b != null && a < b) scoops++; }
      if(D >= 0.9){ vibN++; const w = pb.filter(([t])=> t > t0 + 0.6 * TPS && t < t1).map(([, v])=> v); if(w.length && Math.max(...w) - Math.min(...w) >= 12) vibs++; }
      if(e){ const nx = evs.find(p=> p.k === e.k && p.b > e.b + 1e-9), rest = nx ? nx.b - (e.b + e.d) > 1e-6 : false; if(rest){ restN++; if(x.t1 < e.t1 - 0.025) restCut++; } } }); }); }
const pct = (a, b)=> (100 * a / Math.max(1, b)).toFixed(0) + '%';
ok(Object.values(R).reduce((s, r)=> s + r.leads.length, 0) >= 21, `2. lead tracks found: ${Object.values(R).reduce((s, r)=> s + r.leads.length, 0)}`);
for(const key of ['m1', 'mb', 'md']) ok(R[key].leads.some(l=> l.inst === 'flute'), `2. ${key}: the flute is shaped`);
ok(breath >= 0.97 * leadNotes, `2. lead notes start below their peak (a breath): ${breath} / ${leadNotes} (${pct(breath, leadNotes)})`);
ok(taper >= 0.97 * leadNotes, `2. lead notes end below their peak (a taper): ${taper} / ${leadNotes} (${pct(taper, leadNotes)})`);
ok(shortN > 50 && shortShaped >= 0.95 * shortN, `2. short notes in runs get a quick shape: ${shortShaped} / ${shortN}`);
ok(scoopN > 50 && scoops >= 0.9 * scoopN, `2. tongued notes scoop up in pitch: ${scoops} / ${scoopN}`);
ok(vibN > 20 && vibs >= 0.9 * vibN, `2. long notes swing in pitch (vibrato): ${vibs} / ${vibN}`);
ok(restN > 30 && restCut >= 0.95 * restN, `2. notes before a rest end early (a breath): ${restCut} / ${restN}`);
for(const s of byMap){ const r = G.song2midi(s, {palette: false, phrasing: false});
  ok(!r.leads.length && !r.voices.some(v=> v.add || v.swapped), `3. ${s.key}: palette and phrasing off: no lead shapes, AICAP2's voices`); }

// ---- 4. the tools
ok(cp.spawnSync('node', ['--check', 'tools/music/gm_render.mjs'], {cwd: ROOT}).status === 0 && cp.spawnSync('node', ['--check', 'tools/music/gm_levels.mjs'], {cwd: ROOT}).status === 0, '4. gm_render.mjs and gm_levels.mjs parse');
ok(cp.spawnSync('python3', ['-m', 'py_compile', 'tools/music/lead_shapes.py'], {cwd: ROOT}).status === 0, '4. lead_shapes.py compiles');
ok(Object.keys(JSON.parse(rd('tools/music/gm_levels.json')).levels.drop || {}).includes('0:77'), '4. gm_levels.json has the lead voices\' envelope drop');
console.log(`music8: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
