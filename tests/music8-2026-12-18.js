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
//      lead's CC11 the same one loop later): a seamless cut; with palette and phrasing off the MIDI has AICAP2's events, 21/21 (hashes of
//      AICAP2's song2midi, HEAD~1 of this package: each theme's events decoded, sorted, sha256)
//   5. every swapped or added voice sounds at every pitch it plays (gm_levels.json's per-key levels above -100 dB; the drum keys too), in all 21
//      themes and the 6 desert renders (2026-12-18 review: FluidR3Mono's temple blocks sound only on keys 58-62, Map 18's frogs plucked 52-56)
//   4. the tools parse (gm_render.mjs, gm_levels.mjs, lead_shapes.py), gm_levels.json measured every palette voice, docs and CHANGELOG
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), crypto = require('crypto');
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
const AICAP2 = {"m1":"f79358b83ab5fe9e7790ad3e","mf":"40f30024eced6f70aaef67ea","mq":"0ea593fb297bca93499a9b7f","mb":"a96bc1775c50d50c81c77e1c","mp":"66f8e931ff6b0cafeb8b3757","mc":"ee87fabed5c559c655744ac5","mw":"1a73237b00dfe15b7b63b1b0","m8":"ad7f565f98018a354c4aee43","mu":"22ab32a17550ce8a310b6b1f","m4":"129c5a20648e55256f53d514","mh":"de06d85839cb25b48b42d792","mtg":"ff4703b14d6b96bd36346635","mr":"1de1ddf0e2d8b70b6f47a23b","mk":"309ac47be222b4bcc2698c69","m2":"9d8d82573970f2d66a95c982","m7":"0abfae932031a5a33c863352","ml":"84112f28c5154b97bc001b7a","m5":"cb879da763fdb7b8b2ad4239","my":"a5234cdf12027cd1bf3ed86f","md":"85ce945fa4710aec1a7d1c8f","mpd":"65a4c9406b48a21a45a4106f"};
const decode = mid=>{ let i = 22, t = 0; const out = [], vlq = ()=>{ let v = 0, b; do{ b = mid[i++]; v = (v << 7) | (b & 0x7f); }while(b & 0x80); return v; };
  while(i < mid.length){ t += vlq(); const st = mid[i]; if(st === 0xff){ const ty = mid[i + 1]; i += 2; const L = vlq(); out.push(t + ':ff' + ty + ':' + Array.from(mid.slice(i, i + L)).join(',')); i += L; continue; }
    const k = (st & 0xf0) === 0xc0 || (st & 0xf0) === 0xd0 ? 2 : 3; out.push(t + ':' + Array.from(mid.slice(i, i + k)).join(',')); i += k; }
  return out; };
let plain = 0;
for(const s of byMap){ const r = G.song2midi(s, {palette: false, phrasing: false}), h = crypto.createHash('sha256').update(decode(r.mid).sort().join('\n')).digest('hex').slice(0, 24);
  ok(!r.leads.length && !r.voices.some(v=> v.add || v.swapped), `3. ${s.key}: palette and phrasing off: no lead shapes, AICAP2's voices`);
  ok(h === AICAP2[s.key], `3. ${s.key}: palette and phrasing off: AICAP2's events exactly (${h} vs ${AICAP2[s.key]})`); if(h === AICAP2[s.key]) plain++; }
ok(plain === 21, `3. palette and phrasing off = AICAP2 event for event: ${plain}/21`);

// ---- 5. every swapped or added voice sounds where it plays
const KEYS = LEV.keys || {}; let voicesChecked = 0, notesChecked = 0;
const renders = [...byMap.map(s=> [s, undefined]), ...['desert-1', 'desert-2', 'desert-3'].flatMap(o=> ['md', 'mpd'].map(k=> [SONGS.find(s=> s.key === k), o]))];
for(const [s, o] of renders){ const r = G.song2midi(s, {palette: o}), label = s.key + (o ? ' ' + o : '');
  for(const v of r.voices){ if(!v.swapped && !v.add) continue; const kit = Array.isArray(v.prog) && v.prog[0] === 'kit';
    const keys = [...new Set(r.ev.filter(([, , b])=> b.on && b.on[0] === v.ch && (!kit || b.on[1] === v.prog[1])).map(([, , b])=> b.on[1]))];
    const dead = keys.filter(k=> kit ? !(LEV['kit:' + k] > -100) : !((KEYS[pk(v.prog)] || [])[k - 21] > -100)); voicesChecked++; notesChecked += keys.length;
    ok(keys.length > 0 && !dead.length, `5. ${label}: ${PAL.NAMES[kit ? 'kit:' + v.prog[1] : pk(v.prog)] || pk(v.prog)} (${v.add || v.inst}) sounds at the pitches it plays${dead.length ? ': silent at keys ' + dead.join(' ') : keys.length ? '' : ': plays nothing'}`); } }
ok(voicesChecked > 100, `5. voices checked: ${voicesChecked} (${notesChecked} distinct pitches) in ${renders.length} renders`);

// ---- 4. the tools
ok(cp.spawnSync('node', ['--check', 'tools/music/gm_render.mjs'], {cwd: ROOT}).status === 0 && cp.spawnSync('node', ['--check', 'tools/music/gm_levels.mjs'], {cwd: ROOT}).status === 0, '4. gm_render.mjs and gm_levels.mjs parse');
ok(cp.spawnSync('python3', ['-m', 'py_compile', 'tools/music/lead_shapes.py'], {cwd: ROOT}).status === 0, '4. lead_shapes.py compiles');
ok(Object.keys(JSON.parse(rd('tools/music/gm_levels.json')).levels.drop || {}).includes('0:77'), '4. gm_levels.json has the lead voices\' envelope drop');
console.log(`music8: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
