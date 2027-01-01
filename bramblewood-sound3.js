// 2027-01-01 (package SOUND3, owner 03:43 "claude uses some basic library that sounds very AI. Can we have access to more interesting sounds"): the recorded sounds.
// Loaded with the music's pieces (group "sound3") after the first touch, never waited for: SoundKit asks recorded() for each cue and plays the made sound alone until the takes are in.
//   takes  assets/snd/takes.*.mp3   two to four recordings for the cues players hear most; which cue plays what: tools/audio/takes.json
//   notes  assets/snd/notes.*.mp3   the instruments Music2 plays (VSCO-2-CE, VCSL); not on a phone with little memory, which keeps the made voices
// Places in the files: canonical/sound-bank.json (tools/audio/build_bank.py). Sources, all CC0: CREDITS.md. Refers to: (a) Hearthstone's box of real things · (b) game feel (Swink).
const SOUND_BANK = /*SOUND-BANK*/{}/*SOUND-BANK-END*/;
const Sound3 = (()=>{
  const TAKES = {}, stat = {asked: 0, takes: null, notes: null, played: 0}, SR = 44100;
  const conn = ()=> (typeof navigator !== 'undefined' && navigator.connection) || {};
  const thrifty = ()=> location.protocol === 'file:' /* a page opened from the disk cannot fetch */ || !!conn().saveData || /(^|-)2g$/.test(conn().effectiveType || '');
  const small = ()=> navigator.deviceMemory && navigator.deviceMemory <= 2 || navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2;
  // one file, decoded off the page's thread and cut into its pieces a few at a time. An MP3's lead-in differs by browser: the file's click (its top at 50 ms) says where it really starts.
  async function open(m, row){ const t0 = performance.now(), res = await fetch('assets/snd/' + m.file, {priority: 'low'}); if(!res.ok) throw new Error('sound file ' + res.status);
    const ab = await res.arrayBuffer(), OC = window.OfflineAudioContext || window.webkitOfflineAudioContext; let c; try{ c = new OC(1, 1, m.sr); }catch(e){ c = new OC(1, 1, SR); } // decoded at the file's own rate: a third less memory than at the speaker's
    const t1 = performance.now(), all = await new Promise((ok, no)=>{ const p = c.decodeAudioData(ab, ok, no); if(p && p.catch) p.catch(no); }), t2 = performance.now();
    const x = all.getChannelData(0), sr = all.sampleRate; let k = 0; for(let i = 1; i < sr*0.18; i++) if(x[i] > x[k]) k = i; if(x[k] < 0.3) throw new Error('no sync click'); const off = k - Math.round(0.05*sr);
    let busy = 0, worst = 0, laps = 0, s0 = performance.now(); const lap = ()=>{ const d = performance.now() - s0; busy += d; laps++; worst = Math.max(worst, d); }; for(const z of row){ const a = Math.max(0, off + Math.round(z[0]*sr)), n = Math.min(x.length - a, Math.round(z[1]*sr)), b = c.createBuffer(1, n, sr); b.getChannelData(0).set(x.subarray(a, a + n)); z.buf = b;
      if(performance.now() - s0 > 4){ lap(); await new Promise(r=> setTimeout(r, 0)); s0 = performance.now(); } }
    lap(); return {bytes: m.bytes, fetch: Math.round(t1 - t0), decode: Math.round(t2 - t1), page: Math.round(busy), worst: Math.round(worst), laps, pieces: row.length}; }

  // ---- the cues
  const sizeOf = (dmg, heavy, castle)=> castle ? 'hitHQ' : heavy || dmg >= 8 ? 'hitL' : dmg >= 4 ? 'hitM' : 'hitS';
  function recorded(name, a, castle){ const set = TAKES[name === 'hitAt' ? sizeOf(+a[0] || 0, a[1], castle) : name]; if(!set) return null;
    return {syn: set.syn, play(k){ const c = SoundKit.audioNow(), n = set.t.length; let i = Math.floor(Math.random()*n); if(i === set.last) i = (i + 1) % n; set.last = i; // never the same take twice running
      const big = name === 'hitAt' ? Math.min(1, (+a[0] || 0)/14) : 0; k.j *= (1 + (Math.random() + Math.random() - 1)*set.spread)*(1 - big*0.12); // a bigger blow is a lower one
      if(!k.verb) k.verb = set.room; const lvl = Math.pow(10, (Math.random()*3 - 1.5 + big*3)/20); stat.played++;
      SoundKit.prim.buf(c, set.t[i].buf, set.gain*lvl*SoundKit.getSfxVolume(), set.delay || 0); }}; }

  // ---- the instruments: [level, attack (loud, soft), release, brightness, breath]. Level: matched to the made voice it stands in for (tools/audio/voice_levels.js)
  const VOICE = {flute: [.53, .03, .09, .22, 1, .5], oboe: [.36, .03, .08, .18, .9, .5], clarinet: [.46, .03, .09, .2, .9, .4], horn: [.21, .05, .13, .28, .8, .45], strings: [.85, .06, .2, .35, .35, .5], pad: [.2, .5, .8, 1, .55, .3],
    harp: [.34, 0, 0, .5, 1, 0], lute: [.15, 0, 0, .35, .9, 0], pizz: [.115, 0, 0, .2, .8, 0], celesta: [.42, 0, 0, .8, .7, 0], bass: [.62, 0, 0, .25, .7, 0], timp: [.8, 0, 0, .5, .8, 0], drum: [.62, 0, 0, .4, .8, 0], shaker: [.3, 0, 0, .1, 18, 0], tick: [.09, 0, 0, .1, 1, 0]};
  function voice(inst, zones){ const [level, aL, aS, rel, bright, breath] = VOICE[inst], pitched = zones[0][2] > 0, near = {}; let rr = 0; // near: the zones for a key, found once
    return (c, o, t, f, d, v, dice)=>{ const m = 69 + 12*Math.log2(f/440); let z;
      if(pitched){ const key = Math.round(m); let of = near[key]; if(!of){ const d = Math.min(...zones.map(q=> Math.abs(q[2] - m))); of = near[key] = zones.filter(q=> Math.abs(q[2] - m) < d + 0.6); } z = of[rr++ % of.length]; } else z = zones[v < 0.3 && inst === 'drum' ? 0 : rr++ % zones.length];
      const s = c.createBufferSource(), g = c.createGain(), lp = c.createBiquadFilter(), rate = pitched ? Math.pow(2, (m - z[2])/12 + (dice() - 0.5)*0.07/12) : 0.97 + dice()*0.06; s.buffer = z.buf; s.playbackRate.value = rate;
      lp.type = 'lowpass'; lp.Q.value = 0.5; lp.frequency.value = Math.min(c.sampleRate*0.45, Math.max(700, f*1.9) + bright*(500 + 4200*v*v)); // a soft note is a darker one
      const p = g.gain, pk = level*Math.pow(v, 1.15); s.connect(lp); lp.connect(g); g.connect(o);
      if(z[5]){ // a held note: it opens, swells to its middle and tapers; the loop carries it
        s.loop = true; s.loopStart = z[4]; s.loopEnd = z[5]; const a = Math.min(d*0.45, aS + (aL - aS)*v), end = t + Math.max(d, a + 0.03), mid = t + a + (end - t - a)*0.4, stop = end + rel*1.7;
        p.setValueAtTime(0, t); p.linearRampToValueAtTime(pk*(1 - breath*0.35), t + a); if(end - t > 0.45){ p.linearRampToValueAtTime(pk, mid); p.linearRampToValueAtTime(pk*(1 - breath*0.4), end); } p.setTargetAtTime(0, end, rel/3); s.start(t); s.stop(stop); return stop; }
      const len = z[1]/rate, ring = inst === 'bass' || inst === 'lute' ? Math.min(len, Math.max(d, 0.12) + rel) : len, stop = t + ring; // struck and plucked: they ring; the bass and the lute are damped where their note ends
      p.setValueAtTime(pk, t); if(ring < len - 0.02){ p.setValueAtTime(pk, Math.max(t, stop - rel)); p.setTargetAtTime(0, Math.max(t, stop - rel), rel/4); } s.start(t, 0); s.stop(stop); return stop; }; }

  async function cues(){ const T = SOUND_BANK.takes; if(!T || stat.takes) return; const row = Object.values(T.cues).flatMap(q=> q.t); stat.takes = await open(T, row);
    for(const [set, q] of Object.entries(T.cues)) (q.for || [set]).forEach(n=>{ TAKES[n] = Object.assign({last: -1}, q); }); SoundKit.recorded = recorded; }
  let bandP = null; const band = ()=> bandP || (bandP = notes()); // the music and the first touch both ask
  async function notes(){ const N = SOUND_BANK.notes; if(!N) return; stat.notes = await open(N, Object.values(N.zones).flat());
    Music2.setBank(()=> Object.fromEntries(Object.entries(N.zones).map(([k, z])=> [k, voice(k, z)]))); try{ Songbook.renew(); }catch(e){} }
  const wantsMusic = ()=>{ try{ return menuMusicVolume() > 0 || battleMusicVolume() > 0; }catch(e){ return false; } };
  function music(){ return thrifty() || small() ? Promise.resolve() : band(); }
  return {stat, sizeOf, cues, band, voice, VOICE, takes: TAKES,
    async start(){ if(stat.asked++) return; if(thrifty()) return; await cues().catch(e=>{ stat.takesErr = String(e); }); if(wantsMusic()) await music().catch(e=>{ stat.notesErr = String(e); }); },
    // a piece waits for its instruments, at most WAIT_MS for the first (then it is played with the made voices)
    hold(){ const WAIT_MS = 7000; if(stat.notes || stat.held || !wantsMusic() || thrifty() || small() || !SOUND_BANK.notes) return Promise.resolve(); stat.held = true;
      return Promise.race([band().catch(e=>{ stat.notesErr = String(e); }), new Promise(ok=> setTimeout(ok, WAIT_MS))]); }};
})();
