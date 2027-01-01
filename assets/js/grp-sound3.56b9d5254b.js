const SONGBOOK = {
  menu: {name:'Morning Mood', by:'Grieg', place:'Main Menu', slider:'menu', bpm:84, beats:3,
    ph:{A:{mel:'B5:1 G#5:.5 F#5:1 E5:.5 | F#5:1 G#5:.5 B5:1 G#5:.5 | F#5:1 E5:.5 F#5:.5 G#5:.5 F#5:.5 | G#5:1 B5:.5 G#5:1 B5:.5 | C#6:1 G#5:.5 C#6:1 B5:.5 | G#5:1 F#5:.5 E5:1.5 | r:3 | r:3',
      fill:'r:18 | B4:1 G#4:.5 F#4:1 E4:.5 | F#4:1.5 D#4:1.5', ch:'E | E | E | E | A | E | E | B7sus4 B7'}},
    form:[{ph:'A', lead:'flute', dyn:.6, acc:'arp68', bass:'root', fill:'clarinet'},
      {ph:'A', lead:'oboe', oct:-12, dyn:.74, acc:'arp68', bass:'root5', counter:'flute', clo:76, chi:88, move:true, fill:'flute', foct:12, perc:'lilt'},
      {ph:'A', lead:'strings', dyn:.8, dbl:'horn', doct:-24, dv:.4, acc:'arp68', bass:'root5', counter:'clarinet', clo:59, chi:71, move:true, fill:'oboe', perc:'lilt'},
      {ph:'A', lead:'flute', dyn:.5, dbl:'celesta', doct:0, dv:.22, acc:'still68', bass:'root', counter:'horn', clo:52, chi:62, fill:'clarinet'}]},
  road: {name:'Greensleeves', by:'Traditional', place:'Map and road', slider:'menu', bpm:116, beats:3,
    ph:{A:{mel:'C5:2 D5:1 | E5:1.5 F5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:2 A4:1 | A4:1.5 G#4:.5 A4:1 | B4:2 G#4:1 | E4:2 A4:1', ch:'Am | C | G | Em | F | Dm | E | E'},
      A2:{mel:'C5:2 D5:1 | E5:1.5 F5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:1.5 B4:.5 A4:1 | G#4:1.5 F#4:.5 G#4:1 | A4:3 | r:3', ch:'Am | C | G | Em | Am | E | Am | Am G'},
      B:{mel:'G5:3 | G5:1.5 F#5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:2 A4:1 | A4:1.5 G#4:.5 A4:1 | B4:2 G#4:1 | E4:3', ch:'C | G | G | Em | F | Dm | E | E'},
      B2:{mel:'G5:3 | G5:1.5 F#5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:1.5 B4:.5 A4:1 | G#4:1.5 F#4:.5 G#4:1 | A4:3 | r:2 A4:1', ch:'C | G | G | Em | Am | E | Am | Am'}},
    form:[{ph:'A', lead:'flute', dyn:.58, acc:'lute34', bass:'root'},
      {ph:'A2', lead:'strings', dyn:.66, acc:'lute34', bass:'root5', counter:'clarinet', clo:55, chi:67, perc:'waltz'},
      {ph:'B', lead:'oboe', dyn:.76, acc:'arp34', bass:'root5', counter:'clarinet', clo:55, chi:67, move:true, perc:'waltz'},
      {ph:'B2', lead:'flute', dbl:'strings', doct:-12, dyn:.64, acc:'arp34', bass:'root', perc:'shake3'}]},
  camp: {name:'Gymnopedie No. 1', by:'Satie', place:'Camp Grounds', slider:'menu', bpm:76, beats:3,
    ph:{I:{mel:'r:12', ch:'Gmaj7 | Dmaj7 | Gmaj7 | Dmaj7'},
      M:{mel:'r:1 F#5:1 A5:1 | G5:1 F#5:1 C#5:1 | B4:1 C#5:1 D5:1 | A4:3 | F#4:12', ch:'Gmaj7 | Dmaj7 | Gmaj7 | Dmaj7 | Gmaj7 | Dmaj7 | Gmaj7 | Dmaj7'}},
    form:[{ph:'I', lead:'flute', dyn:.55, acc:'gymno', bass:'gymno'},
      {ph:'M', lead:'flute', dyn:.6, acc:'gymno', bass:'gymno'},
      {ph:'M', lead:'strings', dbl:'celesta', doct:12, dv:.3, dyn:.66, acc:'gymno', bass:'gymno', counter:'clarinet', clo:62, chi:74, move:true}]},
  battle: {name:'Symphony No. 40', by:'Mozart', place:'Fights', slider:'battle', bpm:126, beats:4,
    ph:{S:{mel:'D5:1 Eb5:.5 D5:.5 D5:1 Eb5:.5 D5:.5 | D5:1 Bb5:1 r:1 Bb5:.5 A5:.5 | G5:1 G5:.5 F5:.5 Eb5:1 Eb5:.5 D5:.5 | C5:1 C5:1 r:1 D5:.5 C5:.5 | C5:1 D5:.5 C5:.5 C5:1 D5:.5 C5:.5 | C5:1 A5:1 r:1 A5:.5 G5:.5 | F#5:1 F#5:.5 Eb5:.5 D5:1 D5:.5 C5:.5 | Bb4:1 Bb4:1 r:1 Eb5:.5 D5:.5',
      ch:'Gm | Gm | Cm | D7 | D7 | D7 | D7 | Gm'}},
    form:[{ph:'S', lead:'strings', dyn:.6, acc:'pulse8', bass:'beat', perc:'pulse'},
      {ph:'S', lead:'strings', dbl:'flute', doct:12, dv:.4, dyn:.72, acc:'pulse8', bass:'beat', counter:'horn', clo:55, chi:67, move:true, perc:'drive'}]},
  boss: {name:'In the Hall of the Mountain King', by:'Grieg', place:'Boss and elite fights', slider:'battle', bpm:132, beats:4, bo:1,
    ph:{K:{mel:'B3:.5 C#4:.5 D4:.5 E4:.5 F#4:.5 D4:.5 F#4:1 | E#4:.5 C#4:.5 E#4:1 E4:.5 C4:.5 E4:1 | B3:.5 C#4:.5 D4:.5 E4:.5 F#4:.5 D4:.5 F#4:.5 B4:.5 | A4:.5 F#4:.5 D4:.5 F#4:.5 A4:2', ch:'Bm | C#7 C | Bm | D'}},
    form:[{ph:'K', lead:'clarinet', dyn:.56, bass:'beat', perc:'stalk'},
      {ph:'K', lead:'oboe', dbl:'clarinet', doct:-12, dv:.5, dyn:.66, bass:'beat', perc:'stalk', counter:'horn', clo:50, chi:62},
      {ph:'K', lead:'strings', oct:12, dbl:'oboe', dyn:.8, acc:'pulse8', bass:'ost8', counter:'horn', clo:50, chi:62, move:true, perc:'storm'},
      {ph:'K', lead:'strings', oct:12, dbl:'celesta', doct:12, dv:.35, dyn:.72, acc:'pulse8', bass:'ost8', counter:'horn', clo:50, chi:62, perc:'storm'}]},
  victory: {name:'Ode to Joy', by:'Beethoven', place:'Victory', slider:'battle', sting:true, bpm:144, beats:4,
    ph:{V:{mel:'F#5:1 F#5:1 G5:1 A5:1 | A5:1 G5:1 F#5:1 E5:1 | D5:1 D5:1 E5:1 F#5:1 | E5:1.5 D5:.5 D5:2 | r:4', ch:'D | D A | D | A7 D | D'}},
    form:[{ph:'V', lead:'flute', dbl:'strings', doct:-12, dv:.6, dyn:.8, acc:'roll', bass:'root', counter:'horn', clo:57, chi:69, perc:'fanfare'}]},
  defeat: {name:'Funeral March', by:'Chopin', place:'Defeat', slider:'battle', sting:true, bpm:76, beats:4,
    ph:{D:{mel:'Bb4:1 Bb4:.75 Bb4:.25 Bb4:2 | Db5:.75 C5:.25 C5:.75 Bb4:.25 Bb4:.75 A4:.25 Bb4:1 | r:4', ch:'Bbm | Bbm F | Bbm'}},
    form:[{ph:'D', lead:'strings', oct:-12, dbl:'clarinet', dv:.5, dyn:.6, bass:'root', perc:'dirge'}]},
};
const Music2 = (()=>{
  const PC = {C:0, D:2, E:4, F:5, G:7, A:9, B:11}, QUAL = {'':[0,4,7], m:[0,3,7], '7':[0,4,7,10], maj7:[0,4,7,11], m7:[0,3,7,10], dim:[0,3,6], sus4:[0,5,7], '7sus4':[0,5,7,10]};
  const acc = s=> s === '#' ? 1 : s === 'b' ? -1 : 0, pcOf = s=> (PC[s[0]] + acc(s[1]) + 12) % 12;
  const midiOf = s=>{ const m = /^([A-G])([#b]?)(-?\d)$/.exec(s); return 12*(+m[3] + 1) + PC[m[1]] + acc(m[2]); };
  const tokens = str=> str.split(/[\s|]+/).filter(Boolean).map(t=>{ const [n, d] = t.split(':'); return [n === 'r' ? null : midiOf(n), +d]; });
  function chordsOf(str, B){ return str.split('|').flatMap((bar, i)=>{ const syms = bar.trim().split(/\s+/); return syms.map((sym, k)=>{
    const m = /^([A-G][#b]?)(maj7|m7|7sus4|sus4|dim|m|7)?(?:\/([A-G][#b]?))?$/.exec(sym), root = pcOf(m[1]);
    return {sym, b: i*B + k*B/syms.length, d: B/syms.length, root, iv: QUAL[m[2] || ''], bass: m[3] ? pcOf(m[3]) : root}; }); }); }
  function tone(s, x, isBass){ const oct = Math.floor(x + 1e-6), i = Math.round((x - oct)*10), n = s.iv.length;
    return 12*(oct + 1) + (isBass && !i ? s.bass : s.root + (i < n ? s.iv[i] : s.iv[i - n] + 12)); }
  const ACC = {
    arp68: {inst:'harp', ev:[[0,3.0,.7],[.5,3.2,.5],[1,4.0,.55],[1.5,4.1,.5],[2,4.2,.55],[2.5,4.1,.45]]},
    still68: {inst:'harp', ev:[[0,[3.0,3.2],.6],[1.5,4.1,.5],[2.5,4.2,.35]]},
    arp34: {inst:'harp', ev:[[0,3.0,.7],[1,3.2,.5],[1.5,4.0,.45],[2,4.1,.5],[2.5,4.0,.4]]},
    lute34: {inst:'lute', ev:[[0,3.0,.75],[1,[3.2,4.0,4.1],.5],[2,[3.2,4.0,4.1],.45]]},
    gymno: {inst:'harp', ev:[[1,[3.1,3.2,3.3],.55],[2,[3.1,3.2,3.3],.45]]},
    pulse8: {inst:'pizz', ev:[0,.5,1,1.5,2,2.5,3,3.5].map((b, k)=> [b, [3.1,3.2], k % 2 ? .35 : .5])},
    roll: {inst:'harp', ev:[[0,[3.0,3.2,4.0,4.1,4.2,5.0],.6]]},
  };
  const ACC2 = {arp68: [[0,3.0,.7],[.5,3.2,.45],[1,4.1,.5],[1.5,4.0,.55],[2,3.2,.45],[2.5,4.0,.4]], arp34: [[0,3.0,.7],[.5,3.2,.35],[1,4.0,.5],[2,4.2,.5],[2.5,4.1,.35]],
    lute34: [[0,3.0,.75],[1,[3.2,4.0],.45],[1.5,4.1,.35],[2,[3.2,4.1],.5]], gymno: [[1,[3.1,3.2,3.3],.5],[2,[3.2,3.3,4.1],.42]],
    pulse8: [[0,[3.1,3.2],.55],[.5,[3.1,3.2],.32],[1.5,[3.1,3.2],.4],[2,[3.1,3.2],.5],[2.5,[3.1,3.2],.32],[3,[3.0,3.1],.36],[3.5,[3.1,3.2],.42]]};
  const FEEL = {mel:[.006, .009], dbl:[.01, .008], counter:[.008, .012], pad:[0, .012], acc:[.002, .011], bass:[-.005, .005], perc:[0, .005]};
  const PERC = {
    lilt: [[0,'drum',.4],[1.5,'shaker',.45],[2,'shaker',.3],[2.5,'shaker',.35]],
    waltz: [[0,'drum',.45],[1,'shaker',.35],[2,'shaker',.3]],
    shake3: [[1,'shaker',.35],[2,'shaker',.3]],
    pulse: [[0,'drum',.4],[2,'drum',.3],[1,'tick',.3],[3,'tick',.3]],
    drive: [[0,'drum',.5],[2,'drum',.4],[1,'tick',.3],[3,'tick',.3],[.5,'shaker',.25],[1.5,'shaker',.3],[2.5,'shaker',.25],[3.5,'shaker',.3]],
    stalk: [[0,'drum',.45],[2,'drum',.35],[1,'tick',.25],[3,'tick',.3]],
    storm: [[0,'timp',.6],[1,'drum',.4],[2,'drum',.5],[3,'drum',.4],[3.5,'drum',.3],[.5,'shaker',.3],[1.5,'shaker',.3],[2.5,'shaker',.3],[3.5,'shaker',.35]],
    fanfare: [[0,'timp',.5]],
    dirge: [[0,'drum',.45],[1,'drum',.25],[2,'drum',.35],[3,'drum',.25]],
  };
  const BASS = {
    root: (s, put)=> put(s.b, 0, s.d*0.97, .75),
    root5: (s, put)=>{ if(s.d < 2) return put(s.b, 0, s.d*0.95, .75); put(s.b, 0, s.d/2*0.95, .75); put(s.b + s.d/2, .2, s.d/2*0.95, .6); },
    beat: (s, put)=>{ for(let b = 0; b < s.d - 1e-6; b++) put(s.b + b, b % 2 ? .2 : 0, 0.7, b ? .55 : .75); },
    ost8: (s, put)=>{ for(let b = 0; b < s.d - 1e-6; b += 0.5) put(s.b + b, 0, 0.4, b % 1 ? .45 : .65); },
    gymno: (s, put)=> put(s.b, 0, s.d*0.95, .6),
  };
  const MIX = {mel:[1, 0, .32], dbl:[.75, .12, .4], counter:[.8, -.28, .4], padL:[.9, -.45, .5], padR:[.9, .45, .5], acc:[.85, .3, .42], bass:[1, 0, .08], perc:[.75, -.12, .18]};
  function seeded(s){ return ()=>{ s = (s*16807) % 2147483647; return (s - 1)/2147483646; }; }
  const hash = k=> Array.from(k).reduce((h, ch)=> (h*31 + ch.charCodeAt(0)) % 2147483646, 7) + 1;
  function arrange(key, lite){
    const P = SONGBOOK[key], spb = 60/P.bpm, B = P.beats, R = seeded(hash(key)), ev = [];
    let bar0 = 0;
    P.form.forEach(S=>{
      const ph = P.ph[S.ph], segs = chordsOf(ph.ch, B), n = segs.length ? Math.round((segs[segs.length - 1].b + segs[segs.length - 1].d)/B) : 0;
      const segAt = b=> segs.find(s=> b < s.b + s.d - 1e-6) || segs[segs.length - 1];
      const again = P.form.slice(0, P.form.indexOf(S)).filter(x=> x.ph === S.ph).length % 2;
      const add = (inst, part, b, m, dB, vel)=>{ const sw = 0.88 + 0.12*Math.sin(Math.PI*(Math.floor(b/B) + 0.5)/n);
        const [late, loose] = FEEL[part.replace(/^pad[LR]$/, 'pad')], on = b % B, beat = on < 1e-6 ? 1.05 : on % 1 < 1e-6 ? 1 : 0.93;
        ev.push({inst, part, t: (bar0*B + b)*spb + late + (R() + R() - 1)*loose, f: 440*Math.pow(2, (m - 69)/12), d: dB*spb, v: Math.min(1, vel*(S.dyn || 0.7)*sw*(part === 'perc' ? 1 : beat)*(1 + (R() + R() - 1)*0.1))}); };
      const line = (str, inst, part, oct, vel)=>{ let b = 0, ph = []; const say = ()=>{ if(!ph.length) return; const top = ph.reduce((a, x)=> x[1] > a[1] ? x : a), b0 = ph[0][0], b1 = ph[ph.length - 1][0];
          ph.forEach(([at, m, d], i)=>{ const x = at <= top[0] ? (at - b0)/Math.max(1, top[0] - b0) : 1 - (at - top[0])/Math.max(1, b1 - top[0]), nx = ph[i + 1];
            add(inst, part, at, m + (oct || 0), !nx ? d - Math.min(0.35, d*0.2) : nx[1] === m ? d*0.86 : d + 0.04, vel*(0.84 + 0.16*(1 - (1 - x)*(1 - x)))); }); ph = []; };
        tokens(str).forEach(([m, d])=>{ if(m == null) say(); else { ph.push([b, m, d]); if(d >= B || b + d - ph[0][0] >= 4*B) say(); } b += d; }); say(); };
      line(ph.mel, S.lead, 'mel', S.oct, 0.9);
      for(let i = 0, k = 0; i < segs.length; k++){ let j = i, d = 0; while(j < segs.length && segs[j].sym === segs[i].sym){ d += segs[j].d; j++; }
        const s = segs[i]; s.iv.forEach((iv, q)=> add('pad', (q + k) % 2 ? 'padR' : 'padL', s.b, 55 + ((s.root + iv + 5) % 12), d + 0.15, 0.55)); i = j; }
      segs.forEach(s=> BASS[S.bass || 'root'](s, (b, x, dB, vel)=> add('bass', 'bass', b, tone(s, x + (P.bo || 2), true), dB, vel)));
      if(lite) return void(bar0 += n);
      if(S.dbl) line(ph.mel, S.dbl, 'dbl', S.doct, S.dv || 0.45);
      if(S.fill && ph.fill) line(ph.fill, S.fill, 'counter', S.foct, 0.6);
      if(S.counter){ let prev = null; const near = (s, avoid)=>{ const c = []; [1, 3, 2, 0].forEach(q=>{ if(q >= s.iv.length) return; const pc = (s.root + s.iv[q]) % 12; for(let m = S.clo; m <= S.chi; m++) if(m % 12 === pc && m !== avoid) c.push(m); });
          return prev == null ? c[0] : c.reduce((a, m)=> Math.abs(m - prev) < Math.abs(a - prev) ? m : a, c[0]); };
        segs.forEach(s=>{ const halves = S.move && s.d >= 2 ? 2 : 1; for(let h = 0; h < halves; h++){ const m = near(s, h ? prev : null); if(m == null) continue; add(S.counter, 'counter', s.b + h*s.d/halves, m, s.d/halves*0.96, 0.55); prev = m; } }); }
      if(S.acc){ const A = ACC[S.acc], E = again && ACC2[S.acc] || A.ev; for(let bar = 0; bar < n; bar++) E.forEach(([b, x, vel], i)=>{ if(bar % 4 === 3 && i === E.length - 1 && E.length > 2) return;   const bb = bar*B + b, s = segAt(bb); [].concat(x).forEach((y, q)=> add(A.inst, 'acc', bb + q*0.02/spb, tone(s, y), 1.2, vel)); }); }
      if(S.perc) for(let bar = 0; bar < n; bar++) PERC[S.perc].forEach(([b, inst, vel])=>{ const bb = bar*B + b; add(inst, 'perc', bb, inst === 'timp' ? tone(segAt(bb), 2.0, true) : 50, 0.3, vel); });
      bar0 += n;
    });
    const L = bar0*B*spb;
    ev.forEach(e=>{ if(e.t < 0) e.t = P.sting ? 0 : e.t + L; });
    return {L, ev, sting: !!P.sting};
  }
  let R = Math.random;
  const ATK = 0.018;
  const WAVES = {soft: [1, .45, .2, .09, .04, .018], reed: [1, .55, .3, .16, .07, .03], hollow: [1, 0, .28, 0, .08, 0, .025]}, waveOf = new WeakMap();
  function wave(c, name){ let m = waveOf.get(c); if(!m) waveOf.set(c, m = {}); if(!m[name]){ const h = WAVES[name], im = new Float32Array(h.length + 1); h.forEach((x, i)=> im[i + 1] = x); m[name] = c.createPeriodicWave(new Float32Array(h.length + 1), im); } return m[name]; }
  function osc(c, type, f, t, stop, det){ const o = c.createOscillator(); if(WAVES[type]) o.setPeriodicWave(wave(c, type)); else o.type = type; o.frequency.value = f; if(det) o.detune.value = det; o.start(t); o.stop(stop); return o; }
  function env(c, t, a, peak, end, rel){ const g = c.createGain(), p = g.gain, e = Math.max(t + a, end); p.setValueAtTime(0, t); p.linearRampToValueAtTime(peak, t + a); p.setValueAtTime(peak, e); p.setTargetAtTime(0, e, rel/3); return g; }
  const envStop = (t, a, end, rel)=> Math.max(t + a, end) + rel*1.7;
  function decay(c, t, peak, tau, atk){ atk = atk || 0.003; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + atk); g.gain.setTargetAtTime(0, t + atk, tau); return g; }
  function vib(c, t, stop, f, depth, delay, rate){ const l = osc(c, 'sine', rate, t, stop), g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(f*depth, t + delay); l.connect(g); return g; }
  function lowpass(c, f, q){ const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; b.Q.value = q || 0.5; return b; }
  function noise(c, nz, t, stop, type, f, q){ const n = c.createBufferSource(); n.buffer = nz; n.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; n.connect(b); n.start(t, R()*0.5); n.stop(stop); return b; }
  function bowed(c, o, t, f, d, v, a, r, peak, det){ const end = t + d, stop = envStop(t, a, end, r), lp = lowpass(c, Math.min(2600, 400 + f*2.2)*(0.75 + 0.3*v), 0.5), g = env(c, t, a, peak*v, end, r), vb = vib(c, t, stop, f, 0.0035, a + 0.25, 4.6 + R()*0.8);
    [-det, det].forEach(dt=>{ const s = osc(c, 'soft', f, t, stop, dt); vb.connect(s.frequency); s.connect(lp); }); lp.connect(g); g.connect(o); return stop; }
  function pluck(c, o, t, f, v, type, tau, bright, peak, soft){ const stop = soft ? t + ATK + tau*4.8 : t + tau*4, s = osc(c, type, f, t, stop), lp = lowpass(c, 1, soft ? 0.7 : 0.8), g = decay(c, t, peak*v, tau, soft ? ATK : 0);
    lp.frequency.setValueAtTime(soft ? Math.min(3000, f*bright*(0.6 + 0.4*v)) : Math.min(9000, f*bright)*(0.6 + 0.6*v), t); lp.frequency.setTargetAtTime(Math.max(200, f*1.5), soft ? t + ATK : t, tau*0.35); s.connect(lp); lp.connect(g); g.connect(o); return stop; }
  const INST = {
    strings: (c, o, t, f, d, v)=> bowed(c, o, t, f, d, v, 0.09, 0.3, 0.085, 7),
    pad: (c, o, t, f, d, v)=> bowed(c, o, t, f, d, v, 0.7, 1.0, 0.045, 11),
    flute(c, o, t, f, d, v, nz){ const end = t + d, stop = end + 0.25, g = env(c, t, 0.07, 0.11*v, end, 0.15), vb = vib(c, t, stop, f, 0.005, 0.45, 5.1), s = osc(c, 'sine', f, t, stop), tr = osc(c, 'triangle', f, t, stop), tg = c.createGain(), ng = c.createGain();
      tg.gain.value = 0.22; ng.gain.value = 0.12; vb.connect(s.frequency); vb.connect(tr.frequency); s.connect(g); tr.connect(tg); tg.connect(g); noise(c, nz, t, stop, 'bandpass', Math.min(9000, f*2), 1.2).connect(ng); ng.connect(g); g.connect(o); return stop; },
    oboe(c, o, t, f, d, v){ const end = t + d, rel = 0.18, stop = envStop(t, 0.05, end, rel), g = env(c, t, 0.05, 0.075*v, end, rel), vb = vib(c, t, stop, f, 0.004, 0.35, 5.4), s = osc(c, 'reed', f, t, stop), pk = c.createBiquadFilter(), lp = lowpass(c, Math.min(2400, f*3.2)*(0.8 + 0.25*v), 0.6);
      pk.type = 'peaking'; pk.frequency.value = 1150; pk.Q.value = 1; pk.gain.value = 4; vb.connect(s.frequency); s.connect(pk); pk.connect(lp); lp.connect(g); g.connect(o); return stop; },
    clarinet(c, o, t, f, d, v){ const end = t + d, rel = 0.16, stop = envStop(t, 0.05, end, rel), g = env(c, t, 0.05, 0.07*v, end, rel), s = osc(c, 'hollow', f, t, stop), lp = lowpass(c, Math.min(2000, f*2.6)*(0.75 + 0.3*v), 0.5); s.connect(lp); lp.connect(g); g.connect(o); return stop; },
    horn(c, o, t, f, d, v){ const end = t + d, rel = 0.22, stop = envStop(t, 0.08, end, rel), g = env(c, t, 0.08, 0.09*v, end, rel), s = osc(c, 'triangle', f, t, stop), w = osc(c, 'soft', f, t, stop, 4), wg = c.createGain(), lp = lowpass(c, 1, 0.6), top = Math.min(1600, f*4)*(0.6 + 0.5*v);
      wg.gain.value = 0.35; lp.frequency.setValueAtTime(top*0.4, t); lp.frequency.linearRampToValueAtTime(top, t + 0.09); lp.frequency.setTargetAtTime(top*0.7, t + 0.09, 0.3); s.connect(lp); w.connect(wg); wg.connect(lp); lp.connect(g); g.connect(o); return stop; },
    harp(c, o, t, f, d, v){ const tau = 0.35 + 0.5*Math.sqrt(220/f), h = osc(c, 'sine', f*2, t, t + tau*2), hg = decay(c, t, 0.025*v, tau*0.4); h.connect(hg); hg.connect(o); return pluck(c, o, t, f, v, 'triangle', tau, 10, 0.12); },
    lute: (c, o, t, f, d, v)=> pluck(c, o, t, f, v, 'soft', 0.28 + 0.2*Math.sqrt(220/f), 4, 0.075, true),
    pizz: (c, o, t, f, d, v)=> pluck(c, o, t, f, v, 'triangle', 0.13, 5, 0.1),
    celesta(c, o, t, f, d, v){ [[1, 0.07, 1.1], [2, 0.022, 0.45], [4.02, 0.008, 0.18]].forEach(([k, a, tau])=>{ const s = osc(c, 'sine', f*k, t, t + tau*4), g = decay(c, t, a*v, tau); s.connect(g); g.connect(o); }); return t + 4.4; },
    bass(c, o, t, f, d, v){ const end = Math.max(t + d, t + 0.03), stop = end + 0.25, g = c.createGain(), p = g.gain, pk = 0.2*v, s = osc(c, 'sine', f, t, stop), tr = osc(c, 'triangle', f, t, stop), tg = c.createGain(), lp = lowpass(c, 520);
      p.setValueAtTime(0, t); p.linearRampToValueAtTime(pk, t + 0.012); p.setTargetAtTime(pk*0.6, t + 0.012, 0.25); p.setTargetAtTime(0, end, 0.05); tg.gain.value = 0.45; s.connect(lp); tr.connect(tg); tg.connect(lp); lp.connect(g); g.connect(o); return stop; },
    drum(c, o, t, f, d, v, nz){ const s = osc(c, 'sine', 1, t, t + 0.6), g = decay(c, t, 0.32*v, 0.1), ng = decay(c, t, 0.12*v, 0.025); s.frequency.setValueAtTime(140, t); s.frequency.exponentialRampToValueAtTime(70, t + 0.12); s.connect(g); g.connect(o); noise(c, nz, t, t + 0.2, 'lowpass', 1100, 0.7).connect(ng); ng.connect(o); return t + 0.6; },
    timp(c, o, t, f, d, v, nz){ const s = osc(c, 'sine', f, t, t + 2.5), g = decay(c, t, 0.3*v, 0.5), ng = decay(c, t, 0.08*v, 0.05); s.frequency.setTargetAtTime(f*0.97, t, 0.3); s.connect(g); g.connect(o); noise(c, nz, t, t + 0.3, 'lowpass', 400, 0.7).connect(ng); ng.connect(o); return t + 2.5; },
    shaker(c, o, t, f, d, v, nz){ const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16*v, t + 0.014); g.gain.setTargetAtTime(0, t + 0.014, 0.028); noise(c, nz, t, t + 0.18, 'bandpass', 6800, 0.9).connect(g); g.connect(o); return t + 0.18; },
    tick(c, o, t, f, d, v){ const s = osc(c, 'sine', 1250, t, t + 0.1), g = decay(c, t, 0.06*v, 0.014); s.connect(g); g.connect(o); return t + 0.1; },
  };
  function hallBuf(c, seed){ const R = seeded(seed), sr = c.sampleRate, n = Math.floor(sr*2), pre = Math.floor(sr*0.018), one = ()=>{ const d = new Float32Array(n);
    let lp = 0; for(let i = pre; i < n; i++){ const x = (i - pre)/(n - pre), k = 0.35 + 0.55*x; lp += (1 - k)*((R()*2 - 1) - lp); d[i] = lp*Math.pow(1 - x, 2.2); } return d; }; return {d: [one(), one()], len: n}; }
  function whiteBuf(c, seed){ const R = seeded(seed), n = c.sampleRate, d = new Float32Array(n); for(let i = 0; i < n; i++) d[i] = R()*2 - 1; return {d, len: n}; }
  const baker = typeof SoundKit !== 'undefined' && SoundKit.bake; if(baker) Object.assign(baker.FNS, {seeded, hallBuf, whiteBuf});
  const bake = (oc, fn, seed)=> new Promise(ok=> baker ? baker.ask(oc, fn, [seed], ok) : ok(fn(oc, seed).d));
  const TAIL = 2.4, TARGET_RMS = 0.14, WIN = 1;
  const idle = f=> typeof requestIdleCallback === 'function' ? requestIdleCallback(f, {timeout: 1500}) : setTimeout(f, 30);
  function breathe(plan, P){ const at = [0]; P.form.forEach(S=>{ const c = chordsOf(P.ph[S.ph].ch, P.beats), l = c[c.length - 1]; at.push(at[at.length - 1] + (l.b + l.d)*60/P.bpm); });
    return t=>{ let i = 0; while(i < at.length - 2 && t >= at[i + 1]) i++; const D = at[i + 1] - at[i], x = Math.min(1, Math.max(0, (t - at[i])/D)); return t - Math.min(0.07, D*0.008)*Math.pow(Math.sin(Math.PI*x), 2); }; }
  let bank = null;
  function render(key, o){ o = o || {};
    const OC = typeof OfflineAudioContext !== 'undefined' ? OfflineAudioContext : (typeof webkitOfflineAudioContext !== 'undefined' ? webkitOfflineAudioContext : null);
    if(!SONGBOOK[key] || !OC) return Promise.resolve(null);
    const plan = arrange(key, !!o.lite), air = breathe(plan, SONGBOOK[key]), real = o.made || !bank ? null : bank()  , sr = o.sr || 32000, solo = o.part ? new Set([].concat(o.part)) : null;
    let oc; try{ oc = new OC(2, Math.ceil((plan.L + TAIL)*sr), sr); }catch(e){ oc = new OC(2, Math.ceil((plan.L + TAIL)*44100), 44100); }
    const h = hash(key), myR = seeded(h + 1), nz = oc.createBuffer(1, oc.sampleRate, oc.sampleRate), noises = [bake(oc, whiteBuf, h + 2).then(d=> nz.getChannelData(0).set(d))];
    const out = oc.createGain(); out.connect(oc.destination);
    let verb = null; if(!o.lite && !solo){ verb = oc.createConvolver(); noises.push(bake(oc, hallBuf, h + 3).then(d=>{ const b = oc.createBuffer(2, d[0].length, oc.sampleRate); d.forEach((x, i)=> b.getChannelData(i).set(x)); verb.buffer = b; })); const w = oc.createGain(); w.gain.value = 0.5; verb.connect(w); w.connect(out); }
    const buses = {}, bus = part=>{ if(buses[part]) return buses[part]; const [lv, pan, send] = MIX[part], g = oc.createGain(), p = oc.createStereoPanner(); g.gain.value = lv; p.pan.value = pan; g.connect(p); p.connect(out);
      if(verb){ const s = oc.createGain(); s.gain.value = send; p.connect(s); s.connect(verb); } return (buses[part] = g); };
    const ev = (solo ? plan.ev.filter(e=> solo.has(e.part.replace(/^pad[LR]$/, 'pad'))) : plan.ev).map(e=> Object.assign({}, e, {t: Math.max(0, air(e.t))})).sort((a, b)=> a.t - b.t), total = plan.L + TAIL, live = [], t0 = Date.now();
    let i = 0, built = 0;
    const sched = upTo=> new Promise((done, no)=>{ const step = ()=>{ try{ const s0 = performance.now(); R = myR; while(i < ev.length && ev[i].t < upTo){ const e = ev[i++], vg = oc.createGain(); vg.connect(bus(e.part)); live.push([vg, real && real[e.inst] ? real[e.inst](oc, vg, e.t, e.f, e.d, e.v, R) : INST[e.inst](oc, vg, e.t, e.f, e.d, e.v, nz)]);
      if(performance.now() - s0 > 5 && !document.hidden){ built += performance.now() - s0; return setTimeout(step, 4); } } built += performance.now() - s0; done(); }catch(err){ no(err); } }; step(); });
    return Promise.all(noises).then(()=> new Promise((res, rej)=> idle(()=>{ try{
      for(let s = WIN; s < total - 0.1; s += WIN) oc.suspend(s).then(()=>{ for(let k = live.length - 1; k >= 0; k--) if(live[k][1] < s){ live[k][0].disconnect(); live.splice(k, 1); } return sched(s + WIN + 0.25); }).catch(rej).then(()=> oc.resume());
      sched(WIN + 0.25).then(()=> oc.startRendering()).then(buf=>{ const N = Math.round(plan.L*buf.sampleRate);
        for(let ch = 0; ch < buf.numberOfChannels; ch++){ const d = buf.getChannelData(ch); if(!plan.sting) for(let k = N; k < d.length; k++) d[k - N] += d[k]; }
        let sum = 0, cnt = 0, pk = 0; const a = buf.getChannelData(0), b = buf.getChannelData(1), end = plan.sting ? a.length : N;
        for(let k = 0; k < end; k += 7){ const x = Math.max(Math.abs(a[k]), Math.abs(b[k])); sum += a[k]*a[k] + b[k]*b[k]; cnt += 2; if(x > pk) pk = x; }
        const rms = Math.sqrt(sum/Math.max(1, cnt)) || 1e-9;
        res({buf, N, loop: !plan.sting, L: plan.L, gain: Math.min(TARGET_RMS/rms, 0.85/Math.max(pk, 1e-9))*(SONGBOOK[key].slider === 'battle' && !plan.sting ? 0.7 : 1),   real: !!real, rms, peak: pk, events: ev.length, buildMs: built, ms: Date.now() - t0}); }, rej);
    }catch(err){ rej(err); } })));
  }
  return {render, arrange, chordsOf, tokens, midiOf, voices: INST, setBank(b){ bank = b; }};
})();
const SOUND_BANK = {"notes":{"file":"notes.1531ef21ef.mp3?v=1531ef21ef","bytes":611865,"secs":122.29,"sr":32000,"zones":{"flute":[[0.2,1.77878,64.0,0,0.5,1.74878],[2.02878,1.7675,68.98,0,0.5,1.7375],[3.84628,1.77937,72.01,0,0.5,1.74937],[5.67566,1.77091,76.01,0,0.5,1.74091],[7.49656,1.77337,81.04,0,0.5,1.74337],[9.31994,1.77459,84.01,0,0.5,1.74459],[11.14453,1.77569,88.04,0,0.5,1.74569],[12.97022,1.77862,93.01,0,0.5,1.74863]],"oboe":[[14.79884,1.62728,58.04,0,0.5,1.59728],[16.47613,1.61353,61.98,0,0.5,1.58353],[18.13966,1.62813,65.0,0,0.5,1.59813],[19.81778,1.62912,69.97,0,0.5,1.59912],[21.49691,1.62831,74.02,0,0.5,1.59831],[23.17522,1.629,77.03,0,0.5,1.599]],"clarinet":[[24.85422,1.52956,50.04,0,0.5,1.49956],[26.43378,1.50781,58.0,0,0.5,1.47781],[27.99159,1.52928,65.06,0,0.5,1.49928],[29.57088,1.51781,70.03,0,0.5,1.48781],[31.13869,1.52809,74.04,0,0.5,1.49809]],"horn":[[32.71678,1.70409,49.9,0,0.5,1.67409],[34.47088,1.72978,57.0,0,0.5,1.69978],[36.25066,1.72772,59.95,0,0.5,1.69772]],"strings":[[38.02838,1.90347,55.0,0,0.5,1.87347],[39.98184,1.92725,62.01,0,0.5,1.89725],[41.95909,1.92856,66.01,0,0.5,1.89856],[43.93766,1.91675,69.0,0,0.5,1.88675],[45.90441,1.92944,72.01,0,0.5,1.89944],[47.88384,1.92778,76.0,0,0.5,1.89778],[49.86163,1.92956,79.01,0,0.5,1.89956],[51.84119,1.92478,83.0,0,0.5,1.89478]],"pad":[[53.81597,2.40437,55.0,0,0.5,2.37438],[56.27034,2.42347,59.01,0,0.5,2.39347],[58.74381,2.42922,61.99,0,0.5,2.39922],[61.22303,2.425,64.98,0,0.5,2.395]],"harp":[[63.69803,1.9,47.97,0],[65.64803,1.9,51.96,0],[67.59803,1.9,54.92,0],[69.54803,1.9,58.86,0],[71.49803,1.9,61.88,0],[73.44803,1.9,64.99,0],[75.39803,1.9,68.91,0],[77.34803,1.9,71.89,0],[79.29803,1.9,75.89,0],[81.24803,1.9,78.94,0]],"lute":[[83.19803,1.4,50.05,0],[84.64803,1.4,54.98,0],[86.09803,1.4,59.04,0],[87.54803,1.4,63.99,0],[88.99803,1.4,67.02,0],[90.44803,1.4,71.0,0]],"pizz":[[91.89803,0.45628,52.02,0],[92.40431,0.55,52.0,1],[93.00431,0.55,54.9,0],[93.60431,0.55,54.95,1],[94.20431,0.55,58.88,0],[94.80431,0.55,58.97,1],[95.40431,0.55,61.91,0],[96.00431,0.55,62.06,1],[96.60431,0.55,64.93,0],[97.20431,0.55,64.91,1]],"celesta":[[97.80431,1.7,79.08,0],[99.55431,1.7,84.12,0],[101.30431,1.7,91.12,0],[103.05431,1.7,96.15,0]],"bass":[[104.80431,1.5,27.99,0],[106.35431,1.5,34.06,0],[107.90431,1.5,38.07,0],[109.45431,1.5,42.22,0],[111.00431,1.5,45.18,0],[112.55431,1.5,52.01,0]],"timp":[[114.10431,1.6,41.5,0],[115.75431,1.6,49.49,0]],"drum":[[117.40431,1.1,0,0],[118.55431,1.1,0,1],[119.70431,1.1,0,2]],"shaker":[[120.85431,0.182,0,0],[121.08631,0.18928,0,1],[121.32559,0.2,0,2],[121.57559,0.15997,0,3]],"tick":[[121.78556,0.2,0,0],[122.03556,0.2,0,1]]}},"takes":{"file":"takes.3ff8471f7c.mp3?v=3ff8471f7c","bytes":438380,"secs":43.78,"sr":44100,"cues":{"hitS":{"gain":0.1193,"syn":0.25,"room":0.1,"spread":0.06,"t":[[0.2,0.16857],[0.41857,0.16136],[0.62993,0.16698],[0.84692,0.17136]]},"hitM":{"gain":0.2112,"syn":0.3,"room":0.14,"spread":0.06,"t":[[1.06828,0.27571],[1.39399,0.26937],[1.71336,0.23875],[2.00211,0.26274]]},"hitL":{"gain":0.2725,"syn":0.35,"room":0.2,"spread":0.05,"t":[[2.31485,0.41431],[2.77916,0.36098],[3.19014,0.42363]]},"hitHQ":{"gain":0.3076,"syn":0.3,"room":0.24,"spread":0.05,"t":[[3.66376,0.51703],[4.23079,0.46574],[4.74653,0.4568]]},"play":{"gain":0.0765,"syn":0,"room":0.12,"spread":0.04,"t":[[5.25333,0.21129],[5.51463,0.16819],[5.73281,0.23345],[6.01626,0.16707]]},"draw":{"gain":0.0559,"syn":0,"room":0.08,"spread":0.05,"t":[[6.23333,0.13329],[6.41662,0.14213],[6.60875,0.15376],[6.81252,0.16358]]},"cardFlip":{"gain":0.0793,"syn":0,"room":0.08,"spread":0.05,"t":[[7.0261,0.18168],[7.25778,0.1946],[7.50238,0.19594]]},"pickup":{"gain":0.0579,"syn":0,"room":0.05,"spread":0.05,"for":["pickup","shelfPick"],"t":[[7.74832,0.08667],[7.88499,0.08567],[8.02066,0.10592]]},"riffle":{"gain":0.0561,"syn":0,"room":0.08,"spread":0.03,"t":[[8.17658,0.55351],[8.78009,0.61855]]},"pageTurn":{"gain":0.0583,"syn":0,"room":0.08,"spread":0.03,"for":["pageTurn"],"t":[[9.44864,0.15005],[9.64868,0.35061]]},"mapOpen":{"gain":0.1797,"syn":0,"room":0.08,"spread":0.03,"for":["mapOpen","mapUnroll"],"t":[[10.0493,0.68993]]},"tapeRip":{"gain":0.3199,"syn":0,"room":0.08,"spread":0.03,"t":[[10.78923,0.37868],[11.21791,0.43701]]},"uiClick":{"gain":0.022,"syn":0,"room":0.03,"spread":0.04,"t":[[11.70492,0.0461],[11.80102,0.04576],[11.89678,0.04671],[11.99349,0.04673]]},"uiBack":{"gain":0.0261,"syn":0,"room":0.03,"spread":0.03,"t":[[12.09023,0.09878],[12.239,0.10347]]},"uiHover":{"gain":0.0082,"syn":0,"room":0,"spread":0.06,"t":[[12.39247,0.06952],[12.512,0.06923]]},"deny":{"gain":0.0534,"syn":0,"room":0.08,"spread":0.03,"t":[[12.63122,0.22769],[12.90891,0.2254]]},"woodKnock":{"gain":0.1558,"syn":0,"room":0.1,"spread":0.05,"t":[[13.18431,0.14512],[13.37943,0.16769],[13.59712,0.12367],[13.77079,0.16748]]},"readyChime":{"gain":0.154,"syn":0,"room":0.2,"spread":0.004,"t":[[13.98828,0.42413],[14.4624,0.36984],[14.88224,0.40388]]},"trigger":{"gain":0.0899,"syn":0,"room":0.22,"spread":0.004,"for":["trigger","trigRise"],"t":[[15.33612,0.37272],[15.75884,0.37449]]},"gold":{"gain":0.2842,"syn":0,"room":0.15,"spread":0.04,"t":[[16.18333,0.25177],[16.4851,0.25764],[16.79274,0.24769]]},"coinRegister":{"gain":0.2783,"syn":0,"room":0.18,"spread":0.03,"for":["coinRegister","rewardClaim","merchantBell"],"t":[[17.09043,0.6905]]},"pitchChime":{"gain":0.2026,"syn":0,"room":0.18,"spread":0.004,"t":[[17.83093,0.38782],[18.26875,0.3456]]},"growthSwell":{"gain":0.2104,"syn":0,"room":0.3,"spread":0.004,"t":[[18.66435,0.88905],[19.6034,0.93141]]},"healTone":{"gain":0.4848,"syn":0,"room":0.35,"spread":0.004,"t":[[20.58481,0.83873],[21.47354,0.80771]]},"rallyHorn":{"gain":0.4912,"syn":0,"room":0.25,"spread":0.006,"t":[[22.33125,0.81156]]},"peck":{"gain":0.1005,"syn":0,"room":0.08,"spread":0.05,"t":[[23.19281,0.18635],[23.42916,0.18676],[23.66592,0.18524]]},"swiftZip":{"gain":0.0416,"syn":0,"room":0.08,"spread":0.06,"t":[[23.90116,0.15395],[24.1051,0.12703],[24.28213,0.15043]]},"flySwoop":{"gain":0.0675,"syn":0,"room":0.12,"spread":0.06,"t":[[24.48256,0.29215],[24.82472,0.25156],[25.12628,0.27501]]},"dodge":{"gain":0.0512,"syn":0,"room":0.08,"spread":0.06,"t":[[25.45129,0.18927],[25.69057,0.18673],[25.9273,0.16989]]},"featherFlutter":{"gain":0.0229,"syn":0,"room":0.08,"spread":0.06,"t":[[26.14719,0.18934],[26.38653,0.20556],[26.64209,0.16265]]},"swipeTone":{"gain":0.0573,"syn":0,"room":0.08,"spread":0.05,"for":["swipeTone","sweepTone"],"t":[[26.85474,0.15646],[27.0612,0.16798],[27.27918,0.12968]]},"claw":{"gain":0.1023,"syn":0,"room":0.08,"spread":0.05,"for":["claw","rendTone"],"t":[[27.45887,0.23406],[27.74293,0.23431]]},"bite":{"gain":0.0954,"syn":0,"room":0.08,"spread":0.06,"t":[[28.02723,0.1895],[28.26673,0.21045]]},"death":{"gain":0.1377,"syn":0.25,"room":0.18,"spread":0.05,"t":[[28.52719,0.34113],[28.91832,0.29245],[29.26077,0.27993],[29.5907,0.42497]]},"knockOut":{"gain":0.1336,"syn":0.25,"room":0.18,"spread":0.05,"t":[[30.06567,0.52363],[30.6393,0.42472],[31.11401,0.41814]]},"markArmor":{"gain":0.2025,"syn":0,"room":0.16,"spread":0.04,"delay":0.075,"t":[[31.58215,0.2459],[31.87805,0.23549],[32.16354,0.23778]]},"clang":{"gain":0.2185,"syn":0,"room":0.16,"spread":0.04,"t":[[32.45132,0.30161],[32.80293,0.23757],[33.0905,0.27075]]},"markBlocked":{"gain":0.272,"syn":0,"room":0.2,"spread":0.02,"delay":0.075,"t":[[33.41125,0.38551],[33.84676,0.38365]]},"shield":{"gain":0.1024,"syn":0,"room":0.2,"spread":0.01,"for":["shield","shieldTone"],"t":[[34.28041,0.31401],[34.64442,0.35501],[35.04943,0.3488]]},"guardianBlock":{"gain":0.0597,"syn":0,"room":0.16,"spread":0.03,"t":[[35.44823,0.23925],[35.73748,0.26107]]},"castleCollapse":{"gain":0.1891,"syn":0.3,"room":0.3,"spread":0.03,"t":[[36.04855,1.11395]]},"boom":{"gain":0.5166,"syn":0.3,"room":0.22,"spread":0.04,"for":["boom","siegeTone"],"t":[[37.21249,0.5002],[37.7627,0.48338]]},"heartbeat":{"gain":0.0264,"syn":0.35,"room":0.05,"spread":0.01,"t":[[38.29608,0.43878]]},"dangerSting":{"gain":0.1092,"syn":0.75,"room":0.22,"spread":0.01,"t":[[38.78485,0.90676]]},"waitTickTone":{"gain":0.0539,"syn":0,"room":0.08,"spread":0.03,"t":[[39.74161,0.05494],[39.84655,0.05587]]},"bowDraw":{"gain":0.0172,"syn":0,"room":0.05,"spread":0.03,"t":[[39.95243,0.25141],[40.25383,0.22796]]},"arrowLoose":{"gain":0.1333,"syn":0,"room":0.08,"spread":0.04,"t":[[40.53179,0.13349],[40.71528,0.12701]]},"arrowThunk":{"gain":0.0757,"syn":0,"room":0.08,"spread":0.05,"t":[[40.89229,0.1385],[41.08079,0.1093]]},"berryPlip":{"gain":0.0644,"syn":0,"room":0.14,"spread":0.08,"t":[[41.24009,0.08039],[41.37048,0.08048],[41.50095,0.09621]]},"splash":{"gain":0.1472,"syn":0,"room":0.15,"spread":0.05,"for":["splash","waveSurge"],"t":[[41.64717,0.35605],[42.05322,0.35741],[42.46063,0.37261]]},"tideLap":{"gain":0.1472,"syn":0,"room":0.12,"spread":0.06,"t":[[42.88324,0.33213],[43.26537,0.46469]]}}}};
const Sound3 = (()=>{
  const TAKES = {}, stat = {asked: 0, takes: null, notes: null, played: 0}, SR = 44100;
  const conn = ()=> (typeof navigator !== 'undefined' && navigator.connection) || {};
  const thrifty = ()=> location.protocol === 'file:'   || !!conn().saveData || /(^|-)2g$/.test(conn().effectiveType || '');
  const small = ()=> navigator.deviceMemory && navigator.deviceMemory <= 2 || navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2;
  async function open(m, row){ const t0 = performance.now(), res = await fetch('assets/snd/' + m.file, {priority: 'low'}); if(!res.ok) throw new Error('sound file ' + res.status);
    const ab = await res.arrayBuffer(), OC = window.OfflineAudioContext || window.webkitOfflineAudioContext; let c; try{ c = new OC(1, 1, m.sr); }catch(e){ c = new OC(1, 1, SR); }
    const t1 = performance.now(), all = await new Promise((ok, no)=>{ const p = c.decodeAudioData(ab, ok, no); if(p && p.catch) p.catch(no); }), t2 = performance.now();
    const x = all.getChannelData(0), sr = all.sampleRate; let k = 0; for(let i = 1; i < sr*0.18; i++) if(x[i] > x[k]) k = i; if(x[k] < 0.3) throw new Error('no sync click'); const off = k - Math.round(0.05*sr);
    let busy = 0, worst = 0, laps = 0, s0 = performance.now(); const lap = ()=>{ const d = performance.now() - s0; busy += d; laps++; worst = Math.max(worst, d); }; for(const z of row){ const a = Math.max(0, off + Math.round(z[0]*sr)), n = Math.min(x.length - a, Math.round(z[1]*sr)), b = c.createBuffer(1, n, sr); b.getChannelData(0).set(x.subarray(a, a + n)); z.buf = b;
      if(performance.now() - s0 > 4){ lap(); await new Promise(r=> setTimeout(r, 0)); s0 = performance.now(); } }
    lap(); return {bytes: m.bytes, fetch: Math.round(t1 - t0), decode: Math.round(t2 - t1), page: Math.round(busy), worst: Math.round(worst), laps, pieces: row.length}; }
  const sizeOf = (dmg, heavy, castle)=> castle ? 'hitHQ' : heavy || dmg >= 8 ? 'hitL' : dmg >= 4 ? 'hitM' : 'hitS';
  function recorded(name, a, castle){ const set = TAKES[name === 'hitAt' ? sizeOf(+a[0] || 0, a[1], castle) : name]; if(!set) return null;
    return {syn: set.syn, play(k){ const c = SoundKit.audioNow(), n = set.t.length; let i = Math.floor(Math.random()*n); if(i === set.last) i = (i + 1) % n; set.last = i;
      const big = name === 'hitAt' ? Math.min(1, (+a[0] || 0)/14) : 0; k.j *= (1 + (Math.random() + Math.random() - 1)*set.spread)*(1 - big*0.12);
      if(!k.verb) k.verb = set.room; const lvl = Math.pow(10, (Math.random()*3 - 1.5 + big*3)/20); stat.played++;
      SoundKit.prim.buf(c, set.t[i].buf, set.gain*lvl*SoundKit.getSfxVolume(), set.delay || 0); }}; }
  const VOICE = {flute: [.53, .03, .09, .22, 1, .5], oboe: [.36, .03, .08, .18, .9, .5], clarinet: [.46, .03, .09, .2, .9, .4], horn: [.21, .05, .13, .28, .8, .45], strings: [.85, .06, .2, .35, .35, .5], pad: [.2, .5, .8, 1, .55, .3],
    harp: [.34, 0, 0, .5, 1, 0], lute: [.15, 0, 0, .35, .9, 0], pizz: [.115, 0, 0, .2, .8, 0], celesta: [.42, 0, 0, .8, .7, 0], bass: [.62, 0, 0, .25, .7, 0], timp: [.8, 0, 0, .5, .8, 0], drum: [.62, 0, 0, .4, .8, 0], shaker: [.3, 0, 0, .1, 18, 0], tick: [.09, 0, 0, .1, 1, 0]};
  function voice(inst, zones){ const [level, aL, aS, rel, bright, breath] = VOICE[inst], pitched = zones[0][2] > 0, near = {}; let rr = 0;
    return (c, o, t, f, d, v, dice)=>{ const m = 69 + 12*Math.log2(f/440); let z;
      if(pitched){ const key = Math.round(m); let of = near[key]; if(!of){ const d = Math.min(...zones.map(q=> Math.abs(q[2] - m))); of = near[key] = zones.filter(q=> Math.abs(q[2] - m) < d + 0.6); } z = of[rr++ % of.length]; } else z = zones[v < 0.3 && inst === 'drum' ? 0 : rr++ % zones.length];
      const s = c.createBufferSource(), g = c.createGain(), lp = c.createBiquadFilter(), rate = pitched ? Math.pow(2, (m - z[2])/12 + (dice() - 0.5)*0.07/12) : 0.97 + dice()*0.06; s.buffer = z.buf; s.playbackRate.value = rate;
      lp.type = 'lowpass'; lp.Q.value = 0.5; lp.frequency.value = Math.min(c.sampleRate*0.45, Math.max(700, f*1.9) + bright*(500 + 4200*v*v));
      const p = g.gain, pk = level*Math.pow(v, 1.15); s.connect(lp); lp.connect(g); g.connect(o);
      if(z[5]){
        s.loop = true; s.loopStart = z[4]; s.loopEnd = z[5]; const a = Math.min(d*0.45, aS + (aL - aS)*v), end = t + Math.max(d, a + 0.03), mid = t + a + (end - t - a)*0.4, stop = end + rel*1.7;
        p.setValueAtTime(0, t); p.linearRampToValueAtTime(pk*(1 - breath*0.35), t + a); if(end - t > 0.45){ p.linearRampToValueAtTime(pk, mid); p.linearRampToValueAtTime(pk*(1 - breath*0.4), end); } p.setTargetAtTime(0, end, rel/3); s.start(t); s.stop(stop); return stop; }
      const len = z[1]/rate, ring = inst === 'bass' || inst === 'lute' ? Math.min(len, Math.max(d, 0.12) + rel) : len, stop = t + ring;
      p.setValueAtTime(pk, t); if(ring < len - 0.02){ p.setValueAtTime(pk, Math.max(t, stop - rel)); p.setTargetAtTime(0, Math.max(t, stop - rel), rel/4); } s.start(t, 0); s.stop(stop); return stop; }; }
  async function cues(){ const T = SOUND_BANK.takes; if(!T || stat.takes) return; const row = Object.values(T.cues).flatMap(q=> q.t); stat.takes = await open(T, row);
    for(const [set, q] of Object.entries(T.cues)) (q.for || [set]).forEach(n=>{ TAKES[n] = Object.assign({last: -1}, q); }); SoundKit.recorded = recorded; }
  let bandP = null; const band = ()=> bandP || (bandP = notes());
  async function notes(){ const N = SOUND_BANK.notes; if(!N) return; stat.notes = await open(N, Object.values(N.zones).flat());
    Music2.setBank(()=> Object.fromEntries(Object.entries(N.zones).map(([k, z])=> [k, voice(k, z)]))); try{ Songbook.renew(); }catch(e){} }
  const wantsMusic = ()=>{ try{ return menuMusicVolume() > 0 || battleMusicVolume() > 0; }catch(e){ return false; } };
  function music(){ return thrifty() || small() ? Promise.resolve() : band(); }
  return {stat, sizeOf, cues, band, voice, VOICE, takes: TAKES,
    async start(){ if(stat.asked++) return; if(thrifty()) return; await cues().catch(e=>{ stat.takesErr = String(e); }); if(wantsMusic()) await music().catch(e=>{ stat.notesErr = String(e); }); },
    hold(){ const WAIT_MS = 7000; if(stat.notes || stat.held || !wantsMusic() || thrifty() || small() || !SOUND_BANK.notes) return Promise.resolve(); stat.held = true;
      return Promise.race([band().catch(e=>{ stat.notesErr = String(e); }), new Promise(ok=> setTimeout(ok, WAIT_MS))]); }};
})();
