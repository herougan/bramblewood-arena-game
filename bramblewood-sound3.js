// 2027-01-01 (package SOUND3, owner 03:43 "claude uses some basic library that sounds very AI. Can we have access to more interesting sounds"): the recorded sounds.
// Loaded with the music's pieces (group "sound3") after the first touch, never waited for: SoundKit asks recorded() for each cue and plays the made sound alone until the takes are in.
//   takes  assets/snd/takes.*.mp3   two to four recordings for the cues players hear most; which cue plays what: tools/audio/takes.json
//   notes  assets/snd/notes.*.mp3   the instruments Music2 plays (VSCO-2-CE, VCSL); not on a phone with little memory, which keeps the made voices
// 2027-01-01 (package SOUND5, owner 14:14 "SFX imporvements using a better bigger open sourcel library"): creature voices by family, water, fire, ice, wind and the arrivals have takes; places have recorded loops:
//   beds   assets/snd/beds.*.mp3    one loop's bytes at a time, for the place you are in; not on a data saver nor on a phone with little memory; on the Ambience slider
// Places in the files: canonical/sound-bank.json (tools/audio/build_bank.py). Sources, all CC0: CREDITS.md. Refers to: (a) Hearthstone's box of real things · (b) game feel (Swink).
const SOUND_BANK = /*SOUND-BANK*/{}/*SOUND-BANK-END*/;
const Sound3 = (()=>{
  const TAKES = {}, stat = {asked: 0, takes: null, notes: null, played: 0}, SR = 44100;
  const conn = ()=> (typeof navigator !== 'undefined' && navigator.connection) || {};
  const thrifty = ()=> location.protocol === 'file:' /* a page opened from the disk cannot fetch */ || !!conn().saveData || /(^|-)2g$/.test(conn().effectiveType || '');
  const small = ()=> navigator.deviceMemory && navigator.deviceMemory <= 2 || navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2;
  // one file, decoded off the page's thread and cut into its pieces a few at a time. An MP3's lead-in differs by browser: the file's click (its top at 50 ms) says where it really starts.
  async function open(m, row){ const t0 = performance.now(), res = await fetch('assets/snd/' + m.file, {priority: 'low'}); if(!res.ok) throw new Error('sound file ' + res.status);
    const ab = await res.arrayBuffer();
    return cut(ab, m, row, t0); }
  async function cut(ab, m, row, t0){ const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext; let c; try{ c = new OC(1, 1, m.sr); }catch(e){ c = new OC(1, 1, SR); } // decoded at the file's own rate: a third less memory than at the speaker's
    const t1 = performance.now(), all = await new Promise((ok, no)=>{ const p = c.decodeAudioData(ab, ok, no); if(p && p.catch) p.catch(no); }), t2 = performance.now();
    const x = all.getChannelData(0), sr = all.sampleRate; let k = 0; for(let i = 1; i < sr*0.18; i++) if(x[i] > x[k]) k = i; if(x[k] < 0.3) throw new Error('no sync click'); const off = k - Math.round(0.05*sr);
    let busy = 0, worst = 0, laps = 0, s0 = performance.now(); const lap = ()=>{ const d = performance.now() - s0; busy += d; laps++; worst = Math.max(worst, d); }; for(const z of row){ const a = Math.max(0, off + Math.round(z[0]*sr)), n = Math.min(x.length - a, Math.round(z[1]*sr)), b = c.createBuffer(1, n, sr); b.getChannelData(0).set(x.subarray(a, a + n)); z.buf = b;
      if(performance.now() - s0 > 4){ lap(); await new Promise(r=> setTimeout(r, 0)); s0 = performance.now(); } }
    lap(); return {bytes: m.bytes, fetch: Math.round(t1 - t0), decode: Math.round(t2 - t1), page: Math.round(busy), worst: Math.round(worst), laps, pieces: row.length}; }

  // 2027-01-02 (STORYFX1): the story scenes' own file, asked for when a scene opens: {name: [buffer, ...]}
  async function openPieces(m, cues){ if(thrifty()) throw new Error('no sound files here'); const row = Object.values(cues).flatMap(z=> z.map(q=> q.slice())), out = {}; let i = 0; stat.story = await open(m, row); for(const [n, z] of Object.entries(cues)) out[n] = z.map(()=> row[i++].buf); return out; }

  // ---- the cues
  const sizeOf = (dmg, heavy, castle)=> castle ? 'hitHQ' : heavy || dmg >= 8 ? 'hitL' : dmg >= 4 ? 'hitM' : 'hitS';
  // a swarm sounds like its tribe (SWARM_OF: the families FX.V names), a creature like its family
  const SWARM_OF = {birds: 'call_hummer', fish: 'call_fish', rodents: 'call_rodent', canines: 'call_dog', reptiles: 'call_frog'};
  const setOf = (name, a, castle)=> TAKES[name === 'hitAt' ? sizeOf(+a[0] || 0, a[1], castle) : name === 'creatureCall' ? 'call_' + a[0] : name === 'swarmBuzz' ? SWARM_OF[a[0]] || name : name];
  const draw = set=>{ const n = set.t.length; let i = Math.floor(Math.random()*n); if(i === set.last) i = (i + 1) % n; set.last = i; return set.t[i].buf; }; // never the same take twice running
  // 1.77 below: a voice lies 3 dB over a card's landing where the Voice slider starts (0.8)
  function recorded(name, a, castle){ const set = setOf(name, a, castle); if(!set) return null;
    return {syn: set.syn, play(k){ const c = SoundKit.audioNow(), buf = draw(set), big = name === 'hitAt' ? Math.min(1, (+a[0] || 0)/14) : 0; k.j *= (1 + (Math.random() + Math.random() - 1)*set.spread)*(1 - big*0.12); // a bigger blow is a lower one
      if(!k.verb) k.verb = set.room; const lvl = Math.pow(10, (Math.random()*3 - 1.5 + big*3)/20); stat.played++;
      SoundKit.prim.buf(c, buf, set.gain*lvl*(name === 'creatureCall' ? SoundKit.getVoiceVolume()*1.77 : 1)*SoundKit.getSfxVolume(), set.delay || 0); }}; }

  // ---- the creatures' voices: animal first, then family (SOUND5). Who has no voice of its own (elementals, jellyfish, worms) stays silent
  const CALL_OF = {otter: 'chitter', hummingbird: 'hummer', owl: 'owl', 'great horned owl': 'owl', 'snowy owl': 'owl', eagle: 'raptor', hawk: 'raptor', condor: 'raptor', vulture: 'raptor', crow: 'crow', raven: 'crow', magpie: 'crow', duck: 'duck', mallard: 'duck', goose: 'duck', swan: 'duck',
      heron: 'duck', pelican: 'duck', bittern: 'duck', gull: 'gull', gannet: 'gull', sanderling: 'gull', bee: 'bee', 'honey bee': 'bee', wasp: 'bee', hornet: 'bee', fly: 'bee', 'carrion fly': 'bee', gnat: 'bee', wolf: 'wolf', lion: 'bigcat', lynx: 'bigcat', jaguar: 'bigcat', panther: 'bigcat',
      'snow leopard': 'bigcat', 'clouded leopard': 'bigcat', cheetah: 'bigcat', tiger: 'bigcat', elephant: 'elephant', mammoth: 'elephant', dolphin: 'whale', crab: 'crab', goat: 'bleat', 'mountain goat': 'bleat', ibex: 'bleat', ram: 'bleat', giraffe: null, butterfly: null, 'monarch butterfly': null, caterpillar: null, grub: null, maggot: null, moth: null, firefly: null, glowworm: null},
    CALL_FAMILY = {Bird: 'bird', Insect: 'insect', Mustelid: 'chitter', Procyonid: 'chitter', Herpestid: 'chitter', Erinaceid: 'rodent', Reptile: 'snake', Rodent: 'rodent', Lagomorph: 'rodent', Fish: 'fish', Cephalopod: 'fish', Canid: 'dog', Hyaenid: 'dog', Amphibian: 'frog', Crustacean: 'crab', Felid: 'cat', Feline: 'cat',
      Bovine: 'bovine', Bat: 'bat', Primate: 'monkey', Cervid: 'bleat', Dragon: 'dragon', Ursid: 'bear', Bear: 'bear', Pinniped: 'seal', Cetacean: 'whale', Suid: 'boar', Equid: 'horse', Megafauna: 'elephant', Elephant: 'elephant', Plant: 'leaf'};
  function callOf(d){ if(!d) return null; const a = String(d.animal || '').toLowerCase(); if(a in CALL_OF) return CALL_OF[a]; for(const s of d.species || []) if(CALL_FAMILY[s]) return CALL_FAMILY[s]; return null; }
  // an ambience event (a bird, a drip, far thunder) as a recording on the scene's own bus; true when it is taken care of: the forest's loop has its birds, the cave's its drips, the peaks' its gusts
  const HAS = {forest: ['bird'], jungle: ['bird'], cave: ['wetPlip'], desert: ['gust'], peaks: ['gust'], shore: ['wave'], rain: ['wetPlip']};
  function far(name, sc, gain){ const on = sc.loop && sc.loop.src; if(on && (HAS[sc.loop.name] || []).includes(name)) return true; const set = TAKES['call_' + name] || TAKES[name]; if(!set) return false;
    const c = SoundKit.audioNow(), s = c.createBufferSource(), g = c.createGain(); s.buffer = draw(set); s.playbackRate.value = 0.94 + Math.random()*0.12; g.gain.value = gain*(0.6 + Math.random()*0.4); s.connect(g); g.connect(sc.bus); s.start(); stat.far = (stat.far || 0) + 1; return true; }

  // ---- the places' loops: [first byte, bytes, start, length, level]. The made bed plays until the loop is in, then gives way to it
  const BEDS = new Map();
  function bed(name){ const B = SOUND_BANK.beds, z = B && B.loops[name]; if(!z || !stat.takes || thrifty() || small()) return Promise.resolve(null);
    if(!BEDS.has(name)){ if(BEDS.size >= 2) BEDS.delete(BEDS.keys().next().value); // 3.8 MB each in memory: this place's and the rain's, or the one before
      BEDS.set(name, (async()=>{ const t0 = performance.now(), res = await fetch('assets/snd/' + B.file, {priority: 'low', headers: {Range: `bytes=${z[0]}-${z[0] + z[1] - 1}`}}); if(!res.ok) throw new Error('sound file ' + res.status);
        let ab = await res.arrayBuffer(); if(res.status !== 206) ab = ab.slice(z[0], z[0] + z[1]); const row = [[z[2], z[3]]]; await cut(ab, {sr: B.sr, bytes: z[1]}, row, t0); stat.beds = (stat.beds || 0) + 1; return row[0].buf; })().catch(e=>{ stat.bedsErr = String(e); setTimeout(()=> BEDS.delete(name), 60000); return null; })); }
    return BEDS.get(name); }
  // sc: a scene or a layer of the Ambience {bus, bedBus, madeBus, nodes, alive}
  function place(sc, name){ name = name || null; if(!sc || (sc.loop ? sc.loop.name : null) === name) return; const old = sc.loop, c = SoundKit.audioNow(); if(!c) return;
    if(old && old.src){ old.g.gain.setTargetAtTime(0, c.currentTime, 0.6); try{ old.src.stop(c.currentTime + 4); }catch(e){} sc.madeBus.gain.setTargetAtTime(1, c.currentTime, 0.6); } const me = sc.loop = name ? {name} : null; if(!name) return;
    bed(name).then(buf=>{ if(sc.loop !== me || !sc.alive) return; if(!buf){ sc.loop = null; return; } /* not in yet, or not for this device: asked again with the next change */ const s = me.src = c.createBufferSource(), g = me.g = c.createGain(), t = c.currentTime; s.buffer = buf; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(SOUND_BANK.beds.loops[name][4], t, 1); s.connect(g); g.connect(sc.bedBus);
      s.start(t, Math.random()*buf.duration); sc.nodes.push(s); sc.madeBus.gain.setTargetAtTime(0, t, 1); }); }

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
  return {stat, openPieces, sizeOf, callOf, far, place, bed, cues, band, voice, VOICE, takes: TAKES,
    async start(){ if(stat.asked++) return; if(thrifty()) return; await cues().catch(e=>{ stat.takesErr = String(e); }); try{ Ambience.refresh(); }catch(e){} /* the place's loop can come now */ if(wantsMusic()) await music().catch(e=>{ stat.notesErr = String(e); }); },
    // a piece waits for its instruments, at most WAIT_MS for the first (then it is played with the made voices)
    hold(){ const WAIT_MS = 7000; if(stat.notes || stat.held || !wantsMusic() || thrifty() || small() || !SOUND_BANK.notes) return Promise.resolve(); stat.held = true;
      return Promise.race([band().catch(e=>{ stat.notesErr = String(e); }), new Promise(ok=> setTimeout(ok, WAIT_MS))]); }};
})();
