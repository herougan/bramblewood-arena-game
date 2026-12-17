// 2026-12-18 (package MUSIC8, owner 12-18 01:03 "the floutist simply plays each note flat - starts flat, ends flat, except the last note ...
// make sure as we cross into different biomes ... the instruments introduce or swap out"): the listening page's B as a MIDI file, moved out of
// gm_render.mjs (AICAP2) so the tests can read it. The notes are the MUSIC4 sampler's prepare() (seeded timing, swing, rubato, rolled chords,
// pedal lengths), one channel a track: GM program, CC7 gain, CC10 pan, CC91 from the plate / shimmer sends, CC11 the track's swell.
//  - phrasing, on single-line lead tracks only (flute, violin and horn leads, the cello tunes marked `phrase`; never on harp, piano, pads or
//    chords): each note's breath (CC11 starts low and rises over 25-80 ms, a small rise, a taper into the end; short notes a quicker shape, so a
//    run has a pulse), the phrase leaning to its peak note and relaxing after it, velocity accents on strong beats, a tongued gap between
//    unslurred notes (slurs stay joined), a shorter note before a rest or a phrase end (the breath); pitch bend: a scoop into tongued notes,
//    a few cents of intonation drift per note, a vibrato that grows on notes long enough, its depth and rate varying a little, with the
//    flute's breath swing in CC11; glides on slurs as before. Seeded: every loop the same, so the pre-rendered loop stays seamless.
//  - a palette per biome (tools/music/biome_palettes.js): swapped GM programs level-matched to the voice they replace (gm_levels.json), doubled
//    parts, hand percussion on the drum channel (Orchestra kit), drones on the scale's tonic.
// song2midi(song, {palette: name | false, phrasing: false, solo: inst, dry: true}) -> {mid, loopSec, secs, ev, chans, leads, voices, notes}
'use strict';
const fs = require('fs'), path = require('path');
require('./sampler.js'); const {prepare, midi: noteNum} = globalThis.BWSampler; const PAL = require('./biome_palettes.js');
const LEVELS = (()=>{ try{ return JSON.parse(fs.readFileSync(path.join(__dirname, 'gm_levels.json'), 'utf8')).levels; }catch(_){ return {}; } })();
const PPQ = 960, TPS = PPQ * 2;   // 120 bpm: 1920 ticks a second
const GM = {flute: 73, violins: 48, violas: 48, cellos: 48, horn: 60, piano: 0, harp: 46, glock: 9, bass: 45, vlaspic: 45, vcspic: 45, timp: 47, cymbal: 119};
const cc7 = g=> Math.max(1, Math.min(127, Math.round(127 * Math.sqrt(Math.min(1, g)))));   // SF2 CC7 / CC11 are about 40 log10(x) dB: amplitude ~ x^2
const vel = v=> Math.max(1, Math.min(127, Math.round(127 * Math.pow(v, 0.85))));          // the sampler's level v^1.7 against SF2's velocity curve
const vlq = n=>{ const b = [n & 0x7f]; while((n >>>= 7)) b.unshift((n & 0x7f) | 0x80); return b; };
const rng = s=>{ let a = s >>> 0; return ()=>{ a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const gauss = r=> (r() + r() + r() + r() - 2) * 1.732;
const clamp = (x, a, b)=> Math.max(a, Math.min(b, x)), lerp = (a, b, u)=> a + (b - a) * u, easeOut = u=> 1 - (1 - u) * (1 - u), smooth = u=> u * u * (3 - 2 * u);
const PITCH = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
const tonicPc = song=>{ const m = /^([A-G])([#b]?)/.exec(song.scale || 'C'); return (PITCH[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12; };

// how loud a voice is at a pitch (dB, gm_levels.json), for level-matched swaps; null where not measured
function levelAt(prog, m){ const row = LEVELS[Array.isArray(prog) ? prog.join(':') : '0:' + prog]; if(!row) return null;
  const pts = Object.entries(row).map(([k, v])=> [+k, v]).filter(([, v])=> v > -100).sort((a, b)=> a[0] - b[0]); if(!pts.length) return null;
  if(m <= pts[0][0]) return pts[0][1]; for(let i = 1; i < pts.length; i++) if(m <= pts[i][0]){ const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va) * (m - a) / (b - a); }
  return pts[pts.length - 1][1]; }
const key = p=> Array.isArray(p) ? p.join(':') : '0:' + p;
const match = (from, to, m)=>{ const a = levelAt(from, m), b = levelAt(to, m); return a == null || b == null ? 1 : clamp(Math.pow(10, (a - b) / 20), 0.4, 2.5); };
const median = xs=>{ const s = xs.slice().sort((a, b)=> a - b); return s.length ? s[s.length >> 1] : 60; };

// ---- phrasing (lead lines)
const LEADS = new Set(['flute', 'violins', 'horn']);
const VIB = {flute: {delay: 0.4, rate: 5, depth: 13, fade: 0.7}, violins: {delay: 0.25, rate: 5.6, depth: 14, fade: 0.45}, horn: {delay: 0.5, rate: 4.6, depth: 5, fade: 0.6},
  cellos: {delay: 0.3, rate: 5.2, depth: 12, fade: 0.5}};
const TREM = {flute: 0.09, violins: 0.03, horn: 0.03, cellos: 0.03};   // a flute's vibrato is mostly breath: an amplitude swing with the pitch
const isLead = (tr, evs)=> (LEADS.has(tr.kind || tr.inst) || !!tr.phrase) && evs.length > 1 && evs.every(e=> e.nn === 1);

function lead(song, P, ti, tr, loops, depth){   // depth: how much of the breath shape to use (a voice whose sample already breathes takes less)
  const bpb = song.bpb, Lb = song.bars * bpb, L = P.loopSec, fam = tr.kind === 'pad' ? tr.inst : (tr.kind || tr.inst), gapS = (tr.gap || 0) * 60 / song.bpm;
  const V = Object.assign({}, VIB[fam] || VIB.flute, tr.vib || {}), trem = TREM[fam] || 0.03, r = rng((song.seed || 1) * 7919 + ti * 613);
  const base = P.ev.filter(e=> e.ti === ti && !e.ghost && e.k === 0).sort((a, b)=> a.t0 - b.t0), N = base.length;
  // one loop read as a cycle: rests, slurs; phrases split at rests, at long tongued notes and past four bars; each phrase's peak note
  const X = base.map((e, i)=>{ const nx = base[(i + 1) % N], gapB = nx.b + (i === N - 1 ? Lb : 0) - (e.b + e.d); return {e, rest: gapB > 1e-6, slurOut: e.slur && gapB <= 1e-6}; });
  X.forEach((x, i)=>{ x.slurIn = X[(i + N - 1) % N].slurOut; x.R = Array.from({length: 8}, ()=> r()); x.g = gauss(r); });
  const s0 = Math.max(0, X.findIndex((x, i)=> X[(i + N - 1) % N].rest)), order = X.map((_, j)=> X[(s0 + j) % N]);
  order.forEach((x, j)=>{ x.ub = x.e.b + (s0 + j >= N ? Lb : 0); });
  const raw = []; let cur = [];
  order.forEach((x, j)=>{ cur.push(x); if(x.rest || (!x.slurOut && x.e.t1 - x.e.t0 >= 1.2) || j === N - 1){ raw.push(cur); cur = []; } });
  const split = ph=>{ const last = ph[ph.length - 1], span = last.ub + last.e.d - ph[0].ub; if(span <= 4 * bpb + 1e-6 || ph.length < 4) return [ph]; let best = -1;
    ph.forEach((x, j)=>{ const u = (x.ub + x.e.d - ph[0].ub) / span; if(j < ph.length - 1 && !x.slurOut && u >= 0.3 && u <= 0.7 && (best < 0 || x.e.d >= ph[best].e.d)) best = j; });
    return best < 0 ? [ph] : [...split(ph.slice(0, best + 1)), ...split(ph.slice(best + 1))]; };
  const phrases = raw.flatMap(split);
  phrases.forEach(ph=>{ let p = 0; ph.forEach((x, j)=>{ const q = ph[p]; if(x.e.m > q.e.m || (x.e.m === q.e.m && x.e.d > q.e.d)) p = j; });
    ph.forEach((x, j)=>{ x.lev = j <= p ? lerp(0.86, 1, p ? j / p : 1) : lerp(1, 0.84, (j - p) / (ph.length - 1 - p)); x.end = j === ph.length - 1; x.peak = j === p; }); });
  phrases.forEach(ph=> ph.forEach((x, j)=>{ x.lev1 = j < ph.length - 1 ? ph[j + 1].lev : x.lev; }));
  const acc = b=>{ const p = ((b % bpb) + bpb) % bpb, q = Math.abs(p - bpb) < 1e-6 ? 0 : p, on = Math.abs(q - Math.round(q)) < 1e-6;
    if(q < 1e-6) return 1.08; if(on && ((bpb === 4 && Math.abs(q - 2) < 1e-6) || (bpb === 6 && Math.abs(q - 3) < 1e-6))) return 1.04; return on ? (bpb === 6 ? 0.98 : 1) : 0.95; };
  const inst = (x, k)=>{ const e = x.e, R = x.R, sh = k * L, t0 = e.t0 + sh, D0 = e.t1 - e.t0;
    const cut = (x.rest || x.end) ? clamp(0.1 * D0, 0.03, 0.09) : x.slurOut ? 0 : Math.max(0, clamp(0.06 * D0, 0.012, 0.03) - gapS);
    const t1 = Math.max(t0 + 0.05, e.t1 + sh - cut), D = t1 - t0, short = D < 0.3, slurIn = x.slurIn;
    const a0 = slurIn ? (short ? 0.86 : 0.8) : short ? 0.58 + 0.08 * R[0] : 0.42 + 0.1 * R[0], ta = slurIn ? 0.04 : short ? clamp(0.3 * D, 0.025, 0.04) : clamp(0.2 * D, 0.035, 0.08);
    const tp = short ? t0 + ta : t0 + Math.max(ta + 0.02, 0.4 * D), eEnd = x.slurOut ? 0.88 : (x.end || x.rest) ? 0.6 : short ? 0.8 : 0.72;
    const glide = e.from != null && tr.glide ? {c: (e.from - e.m) * 100, T: tr.glide} : null, scoop = glide || slurIn ? 0 : -(short ? 4 + 4 * R[1] : 8 + 10 * R[1]);
    let vib = null; if(D >= 0.4 && V.depth > 0){ const delay = Math.min(V.delay * (0.8 + 0.4 * R[3]), 0.35 * D);
      vib = {tv0: t0 + delay, T: t1 - t0 - delay, rate: V.rate * (0.94 + 0.12 * R[4]), depth: V.depth * (0.85 + 0.3 * R[5]) * clamp((D - 0.25) / 1.0, 0.45, 1), fade: Math.max(0.1, Math.min(V.fade * (0.8 + 0.4 * R[6]), D - delay))}; }
    return {x, e, k, t0, t1, D, a0, ta, aPk0: short ? 1 : 0.9, tp, eEnd, glide, scoop, ts: short ? 0.02 : 0.03 + 0.03 * R[2], drift: clamp(2.5 * x.g, -5, 5), vib,
      v: e.v * acc(e.b) * (0.94 + 0.12 * (x.lev - 0.84) / 0.16), lev0: x.lev, lev1: x.lev1}; };
  const seq = []; for(let k = -1; k <= loops; k++) X.forEach(x=> seq.push(inst(x, k)));   // loops -1 and `loops`: neighbours only, never played
  seq.forEach((n, j)=>{ const p = seq[j - 1]; n.prev = p; n.pre = !p || n.glide ? 0 : clamp(n.t0 - p.t1, 0, 0.02); n.own = n.t0 - n.pre; });
  const amp = (n, t)=> 1 - depth * (1 - amp0(n, t)), amp0 = (n, t)=>{ if(t <= n.t0) return n.a0; const u = t - n.t0;
    if(u < n.ta) return lerp(n.a0, n.aPk0, easeOut(u / n.ta)); if(t < n.tp) return lerp(n.aPk0, 1, (u - n.ta) / Math.max(1e-3, n.tp - n.t0 - n.ta));
    if(t < n.t1) return lerp(1, n.eEnd, (t - n.tp) / Math.max(1e-3, n.t1 - n.tp)); return n.eEnd; };
  const lev = (n, t)=> lerp(n.lev0, n.lev1, clamp((t - n.t0) / n.D, 0, 1));
  const vibAt = (n, t)=>{ const w = n.vib; if(!w || t <= w.tv0) return [0, 0]; const u = t - w.tv0;
    let dep = w.depth * smooth(Math.min(1, u / w.fade)); if(t > n.t1) dep *= Math.max(0, 1 - (t - n.t1) / 0.15); else if(t > n.t1 - 0.15) dep *= 1 - 0.25 * (t - n.t1 + 0.15) / 0.15;
    const ph = 2 * Math.PI * w.rate * (u + 0.03 * u * u / Math.max(0.2, w.T)); return [dep * Math.sin(ph), dep / V.depth * (0.5 - 0.5 * Math.sin(ph))]; };
  const cents = (n, t)=>{ const u = t - n.t0; let c = n.drift;
    if(n.glide) c += n.glide.c * (1 - easeOut(clamp(u / n.glide.T, 0, 1))); else if(n.scoop) c += n.scoop * (1 - easeOut(clamp(u / n.ts, 0, 1)));
    return c + vibAt(n, t)[0]; };
  const own = (n, t)=>{ if(t < n.t0 && n.prev){ const u = (t - n.own) / (n.pre || 1);
      return [lerp(amp(n.prev, n.own) * lev(n.prev, n.own), n.a0 * n.lev0, u), lerp(cents(n.prev, n.own), cents(n, n.t0), u)]; }
    return [amp(n, t) * (1 - depth * trem * vibAt(n, t)[1]) * lev(n, t), cents(n, t)]; };
  // the track's own swell (per bar), read at a time through the tempo map
  const tab = []; for(let i = 0; i <= Lb * 48; i++) tab.push(P.sec(i / 48));
  const barAt = t=>{ const tl = ((t % L) + L) % L; let lo = 0, hi = tab.length - 1; while(hi - lo > 1){ const mi = (lo + hi) >> 1; if(tab[mi] <= tl) lo = mi; else hi = mi; }
    return 1 + (lo + (tl - tab[lo]) / ((tab[hi] - tab[lo]) || 1)) / 48 / bpb; };
  const swell = t=>{ const s = tr.swell; if(!s) return 1; const bar = barAt(t); if(bar <= s[0][0]) return s[0][1];
    for(let i = 1; i < s.length; i++) if(bar <= s[i][0]){ const [a, va] = s[i - 1], [b, vb] = s[i]; return va + (vb - va) * (bar - a) / ((b - a) || 1); } return s[s.length - 1][1]; };
  // CC7 makes up the level the shapes take away (power mean over the notes), so the lead sits where it did against the band
  let pw = 0, tw = 0; seq.filter(n=> n.k === 0).forEach(n=>{ for(let t = n.t0; t < n.t1; t += 0.005){ const a = own(n, t)[0]; pw += a * a; tw++; } });
  const comp = clamp(1 / Math.sqrt(pw / Math.max(1, tw)), 1, 1.6);
  const play = seq.filter(n=> n.k >= 0 && n.k < loops);
  return {play, comp, phrases: phrases.length, fam, sample(t){ let j = this.j || 0; while(j + 1 < seq.length && seq[j + 1].own <= t) j++; while(j > 0 && seq[j].own > t) j--; this.j = j;
    const [a, c] = own(seq[j], t); return [Math.min(1, a * swell(t)), c]; }};
}

// ---- the MIDI file
function song2midi(song, o){ o = o || {};
  const loops = 2, P = prepare(song, loops), pal = o.palette === false ? null : PAL.palette(o.palette || PAL.of(song.key)), phr = o.phrasing !== false;
  const HEAD = !pal && !phr ? 1 : 0.6;   // headroom for level-matched swaps; gm_render.mjs scales the render back by 1 / HEAD
  const solo = ti=> !o.solo || song.tracks[ti].inst === o.solo, addOn = !o.solo || o.solo === '+', chans = [], ev = [], voices = []; let c = 0;
  const nextCh = ()=>{ if(c === 9) c++; return c < 16 ? c++ : null; };
  song.tracks.forEach((tr, ti)=>{ chans[ti] = tr.inst === 'bdrum' ? 9 : nextCh(); });
  const at = (sec, ord, bytes)=> ev.push([Math.max(0, Math.round(sec * TPS)), ord, bytes]), CC = (ch, k, v)=> [0xb0 | ch, k, v];
  const send = s=> o.dry ? 0 : Math.round(127 * Math.min(1, 0.8 * ((s || {}).plate || 0) + 0.6 * ((s || {}).shimmer || 0)));
  const setup = (ch, prog, g, pan, snd)=>{ if(ch !== 9){ const [bk, pg] = Array.isArray(prog) ? prog : [0, prog]; at(0, 0, CC(ch, 0, bk)); at(0, 0, [0xc0 | ch, pg]);
      [[101, 0], [100, 0], [6, 12], [38, 0]].forEach(([k, v])=> at(0, 0, CC(ch, k, v))); }   // pitch bend range 12
    at(0, 1, CC(ch, 7, cc7(g))); at(0, 1, CC(ch, 10, Math.round(64 + 63 * clamp(pan || 0, -1, 1)))); at(0, 1, CC(ch, 91, snd)); at(0, 1, CC(ch, 93, 0)); at(0, 1, CC(ch, 11, 127)); };
  const swellEv = (ch, sw)=>{ if(sw) for(let k = 0; k < loops; k++) for(let bar = 1; bar <= song.bars + 1 - 1e-9; bar += 0.125){   // the swell: CC11 every eighth of a bar
    let v = sw[0][1]; for(let i = 1; i < sw.length; i++){ const [a, va] = sw[i - 1], [b, vb] = sw[i]; if(bar >= a && bar <= b){ v = va + (vb - va) * (bar - a) / ((b - a) || 1); break; } if(bar > b) v = vb; }
    at(k * P.loopSec + P.sec((bar - 1) * song.bpb), 2, CC(ch, 11, cc7(v))); } };
  let id = 0; const note = (ch, m, t0, t1, v)=>{ at(t0, 5, {on: [ch, m, vel(v), ++id]}); at(t1, 4, {off: [ch, m, id]}); };
  const leads = [], notes = [], drumUsed = song.tracks.some(t=> t.inst === 'bdrum');
  if(!drumUsed && pal && (pal.add || []).some(a=> a.perc)) { at(0, 0, [0xc9, 48]); at(0, 1, CC(9, 7, cc7(0.6 * HEAD))); at(0, 1, CC(9, 10, 64)); at(0, 1, CC(9, 91, send({plate: 0.3}))); at(0, 1, CC(9, 93, 0)); }
  song.tracks.forEach((tr, ti)=>{ const ch = chans[ti]; if(ch == null) return; const sw = PAL.swapFor(pal, tr), evs = P.ev.filter(e=> e.ti === ti && !e.ghost);
    const strings = tr.inst === 'violins' || tr.inst === 'violas' || tr.inst === 'cellos', prog0 = strings ? ((tr.att || 0) >= 0.5 ? 49 : 48) : GM[tr.inst];
    const prog = sw && sw.prog != null ? sw.prog : prog0, mm = median(evs.map(e=> e.m)), lv = ch === 9 ? 1 : match(prog0, prog, mm) * ((sw && sw.gain) || 1);
    const kitKey = ch === 9 ? ((sw && sw.key) || 36) : null;   // a swapped drum key is level-matched by velocity (the kit shares one channel): level ~ v^1.7
    const kitV = kitKey && kitKey !== 36 ? Math.pow(clamp(Math.pow(10, (LEVELS['kit:36'] - LEVELS['kit:' + kitKey]) / 20), 0.4, 2.5) * ((sw && sw.gain) || 1), 1 / 1.7) : 1;
    // a swapped lead whose sample drops more after its attack than the voice it replaces (gm_levels.json drop: the shakuhachi about 10 dB more than the
    // flute) is shaped less and lifted by half the difference, so its long notes do not sink under the band
    const dropRel = prog !== prog0 && LEVELS.drop ? (LEVELS.drop[key(prog)] || 0) - (LEVELS.drop[key(prog0)] || 0) : 0, depth = dropRel > 6 ? 0.4 : dropRel > 3 ? 0.75 : 1;
    const L = phr && ch !== 9 && isLead(tr, evs) ? lead(song, P, ti, tr, loops, depth) : null, lift = L ? Math.pow(10, clamp(dropRel / 2, 0, 5) / 20) : 1;
    const g = (tr.gain != null ? tr.gain : 1) * 0.9 * HEAD * lv * lift * (L ? L.comp : 1);
    if(ch === 9) at(0, 0, [0xc9, 48]);   // GS Orchestra kit: 36 concert bass drum, 60-87 hand percussion
    setup(ch, prog, solo(ti) || (ch === 9 && o.solo === '+') ? g : 0, tr.pan, send(tr.send));   // soloing the added voices keeps the drum channel open for the hand percussion
    voices.push({ti, inst: tr.inst, kind: tr.kind, ch, prog: ch === 9 ? ['kit', kitKey] : prog, swapped: ch === 9 ? kitKey !== 36 : prog !== prog0, level: +(20 * Math.log10(lv * Math.pow(kitV, 1.7))).toFixed(2), lead: !!L});
    if(!solo(ti)) return;
    if(L){ leads.push({ti, inst: tr.inst, fam: L.fam, comp: L.comp, depth, lift: +(20 * Math.log10(lift)).toFixed(2), phrases: L.phrases, notes: L.play.length / loops}); at(0, 1, CC(ch, 1, 0));
      L.play.forEach(n=>{ note(ch, n.e.m, n.t0, n.t1, n.v * ((sw && sw.vel) || 1)); notes.push({t0: n.t0, t1: n.t1, m: n.e.m, v: n.v, ti}); });
      let last11 = -1, lastPb = -1; const end = loops * P.loopSec + (song.tail || 3);
      for(let k = 0; k <= loops; k++) for(let u = 0; u < P.loopSec && k * P.loopSec + u < end; u += 0.005){ const t = k * P.loopSec + u;   // a grid that restarts each loop: loops alike
        const [a, cents] = L.sample(t), v11 = cc7(a), pb = clamp(8192 + Math.round(cents / 1200 * 8192), 0, 16383);
        if(v11 !== last11){ at(t, 3, CC(ch, 11, v11)); last11 = v11; } if(pb !== lastPb){ at(t, 3, [0xe0 | ch, pb & 0x7f, pb >> 7]); lastPb = pb; } }
      return; }
    swellEv(ch, tr.swell);
    evs.forEach(e=>{ const m = ch === 9 ? kitKey : e.m;
      if(e.from != null && ch !== 9 && tr.glide) for(let i = 0; i <= 8; i++){ const v = Math.round(8191 * (e.from - m) / 12 * (1 - i / 8)) + 8192;
        at(e.t0 + tr.glide * i / 8 - (i ? 0 : 0.001), 3, [0xe0 | ch, v & 0x7f, v >> 7]); }
      if(tr.vib && ch !== 9){ const d = Math.round(127 * Math.min(1, (tr.vib.depth || 10) / 50)), t0 = e.t0 + (tr.vib.delay || 0.3), f = tr.vib.fade || 0.5;
        at(e.t0, 3, CC(ch, 1, 0)); for(let i = 1; i <= 6; i++){ const t = t0 + f * i / 6; if(t < e.t1) at(t, 3, CC(ch, 1, Math.round(d * i / 6))); } }
      note(ch, m, e.t0, e.t1, e.v * kitV * ((sw && sw.vel) || 1)); if(o.solo) notes.push({t0: e.t0, t1: e.t1, m: e.m, v: e.v, ti}); }); });
  // the palette's added voices (none when soloing a part)
  const barSec = b=> P.sec((b - 1) * song.bpb);
  if(pal && addOn) (pal.add || []).forEach((a, ai)=>{
    if(a.double){ song.tracks.forEach((tr, ti)=>{ if(!PAL.matches(a.double, tr)) return; const evs = P.ev.filter(e=> e.ti === ti && !e.ghost);
        if(a.chords && !evs.some(e=> e.nn > 1)) return; const ch = nextCh(); if(ch == null) return;
        const src = chans[ti] === 9 ? ['kit', 36] : (tr.inst === 'violins' || tr.inst === 'violas' || tr.inst === 'cellos' ? ((tr.att || 0) >= 0.5 ? 49 : 48) : GM[tr.inst]);
        const pitch = e=> a.pitch === 'tonic' ? tonicPc(song) + 12 * ((a.oct || 2) + 1) : e.m + 12 * (a.oct || 0), mm = median(evs.map(pitch));
        const lv = chans[ti] === 9 ? clamp(Math.pow(10, (LEVELS['kit:36'] - (levelAt(a.prog, mm) || LEVELS['kit:36'])) / 20), 0.4, 2.5) : match(src, a.prog, mm);
        setup(ch, a.prog, (tr.gain != null ? tr.gain : 1) * 0.9 * HEAD * lv * (a.gain || 1), a.pan != null ? a.pan : tr.pan, send(tr.send)); swellEv(ch, tr.swell);
        voices.push({add: 'double', of: a.double, ch, prog: a.prog, level: +(20 * Math.log10(lv * (a.gain || 1))).toFixed(2)});
        evs.forEach(e=> note(ch, pitch(e), e.t0, Math.max(e.t1, e.t0 + (chans[ti] === 9 ? 0.6 : 0)), e.v * (a.vel || 1))); }); }
    if(a.perc){ const pat = (a.pat || {})[song.bpb]; if(!pat) return; const step = song.bpb / pat.length, LV = {X: 1, x: 0.75, o: 0.5};
      voices.push({add: 'perc', name: a.perc, ch: 9, prog: ['kit', a.key]});
      for(let k = 0; k < loops; k++){ const rr = rng((song.seed || 1) * 4241 + 97 * ai); for(let bar = a.from || 1; bar <= song.bars; bar++){ if(a.every && (bar - (a.from || 1)) % a.every) continue;   // reseeded each loop: loops alike
        [...pat].forEach((ch, i)=>{ const l = LV[ch]; if(!l) return; const b = (bar - 1) * song.bpb + i * step, t0 = Math.max(0, P.sec(b) + gauss(rr) * 0.006) + k * P.loopSec;
          note(9, a.key, t0, t0 + 0.3, a.vel * l * (1 + 0.06 * gauss(rr))); }); } } }
    if(a.drone){ const ch = nextCh(); if(ch == null) return; const span = a.span || song.bars, base = 12 * ((a.oct || 3) + 1) + tonicPc(song);
      const ms = typeof a.drone === 'string' ? [noteNum(a.drone)] : a.drone.map(iv=> base + iv), lv = match(48, a.prog, median(ms));
      setup(ch, a.prog, 0.9 * HEAD * lv * (a.gain || 0.4), a.pan || 0, send({plate: 0.4, shimmer: 0.2})); voices.push({add: 'drone', ch, prog: a.prog, notes: ms});
      const [inn, out] = a.env || [1.5, 1.5];
      for(let k = 0; k < loops; k++) for(let bar = 1; bar <= song.bars; bar += span){ const t0 = barSec(bar) + k * P.loopSec, t1 = barSec(Math.min(bar + span, song.bars + 1)) + k * P.loopSec;
        ms.forEach(m=> note(ch, m, t0, t1, a.vel || 0.4));
        for(let i = 0; i <= 8; i++){ at(t0 + inn * i / 8, 2, CC(ch, 11, cc7(0.35 + 0.65 * smooth(i / 8)))); at(t1 - out + out * i / 8 - 0.01, 2, CC(ch, 11, cc7(1 - 0.65 * smooth(i / 8)))); } } }
  });
  ev.sort((a, b)=> a[0] - b[0] || a[1] - b[1]);
  const trk = [0, 0xff, 0x51, 3, 0x07, 0xa1, 0x20], sounding = {}; let last = 0;   // tempo 500000 us a beat
  const put = (t, bytes)=>{ trk.push(...vlq(t - last), ...bytes); last = t; };
  for(const [t, , e] of ev){   // one sounding note per channel and pitch: a repeat cuts the one before
    if(e.on){ const [ch, m, v, nid] = e.on, k = ch + ':' + m; if(sounding[k] != null) put(t, [0x80 | ch, m, 0]); sounding[k] = nid; put(t, [0x90 | ch, m, v]); }
    else if(e.off){ const [ch, m, nid] = e.off, k = ch + ':' + m; if(sounding[k] !== nid) continue; delete sounding[k]; put(t, [0x80 | ch, m, 0]); }
    else put(t, e); }
  put(Math.max(last, Math.round((loops * P.loopSec + (song.tail || 3)) * TPS)), [0xff, 0x2f, 0]);
  const Ln = trk.length, head = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, PPQ >> 8, PPQ & 255, 0x4d, 0x54, 0x72, 0x6b, Ln >>> 24, (Ln >> 16) & 255, (Ln >> 8) & 255, Ln & 255];
  return {mid: new Uint8Array([...head, ...trk]), loopSec: P.loopSec, secs: loops * P.loopSec + (song.tail || 3), head: HEAD, ev, chans, leads, voices, notes, palette: pal && pal.name, TPS};
}

module.exports = {song2midi, isLead, levelAt, tonicPc, GM, TPS};
