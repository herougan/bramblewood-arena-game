#!/usr/bin/env node
// 2026-12-07 (package SFX3, owner 08:26: "beefup the sfx"): sound outside the fight (docs/design/sfx3-2026-12-07.md): pack reveals by rarity, a new card,
// the Forge's upgrade and melt, the XP fill, an achievement, the map (a node found, a map opening, a sub-map), the merchant, reward claims, the daily
// Energy, a saved deck, and deny as a soft low "nope".
//   1. every new cue renders audible, ends by its length (600 ms; a Legendary reveal and mapOpen 1.5 s), no NaN, under full scale past the limiter, no
//      louder than a light hit (peak and RMS); reveals grow with rarity (longer each band, Rare brighter than Common); deny is low and soft
//   2. the gates: Master 0 and Effects 0 build nothing; Reduced sound plays them dry (no reverb); a repeat inside 45 ms is dropped; the cue cap holds
//   3. the wiring: each moment's function calls its cue (source), and every cue it names exists
//   4. the built page (headless Chromium; "browser part not run" without playwright or Chromium): buying a pack plays coinRegister, a revealed card plays
//      packReveal with its rarity band; a saved deck plays deckSave; Master 0 plays nothing; no page errors
//   5. files: run-all.sh, CHANGELOG, catalogue, the sampler (its list and the WAV), the audit doc, no player text
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const K = require('./lib/sfxkit.js');
const ROOT = K.ROOT, rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } else if(process.env.SFX_VERBOSE) console.log('  ok', m); };
const app = rd('arena_app.js');
const kit = o=>{ const w = K.loadSoundKit(o || {}); w.K.uiClick(); w.runTimers(); w.tick(1000); return w; };

// ---- 1. the cues: [label, call, max length s]
const CUES = [['Reveal: Common', k=> k.packReveal(1), 0.6], ['Reveal: Rare', k=> k.packReveal(4), 0.6], ['Reveal: Epic', k=> k.packReveal(7), 0.6],
  ['Reveal: Legendary', k=> k.packReveal(11), 1.5], ['New card', k=> k.newCard(), 0.6], ['Forge upgrade', k=> k.forgeUpgrade(), 0.6], ['Disenchant', k=> k.disenchant(), 0.6],
  ['XP fill', k=> k.xpFill(), 0.6], ['Achievement', k=> k.achievement(), 0.6], ['Node found', k=> k.nodeUnlock(), 0.6], ['Map opens', k=> k.mapOpen(), 1.5],
  ['Merchant bell', k=> k.merchantBell(), 0.6], ['Reward claim', k=> k.rewardClaim(), 0.6], ['Energy refill', k=> k.energyRefill(), 0.6], ['Deck saved', k=> k.deckSave(), 0.6],
  ['Not allowed (deny)', k=> k.deny(), 0.6]];
const NAMES = ['packReveal', 'newCard', 'forgeUpgrade', 'disenchant', 'xpFill', 'achievement', 'nodeUnlock', 'mapOpen', 'merchantBell', 'rewardClaim', 'energyRefill', 'deckSave'];
const rms = (x, end, sr)=>{ let s = 0; const N = Math.max(1, Math.ceil(end * sr)); for(let i = 0; i < N; i++) s += x[i] * x[i]; return Math.sqrt(s / N); };
const zcr = (x, end, sr)=>{ let z = 0; const N = Math.ceil(end * sr); for(let i = 1; i < N; i++) if((x[i - 1] < 0) !== (x[i] < 0)) z++; return z / Math.max(1e-3, end); };
const render = (w, call)=>{ w.tick(1000); w.ac.currentTime = 0; const from = w.ac.sources.length; call(w.K); const m = K.mix(w.ac, from, 2.6); return {dry: m.dry, wet: m.wet, built: w.ac.sources.length - from}; };
{ const w = kit({seed: 5}), sr = w.ac.sampleRate, hit = render(w, k=> k.hitAt(2, false)).dry, hitEnd = K.audibleEnd(hit, sr), hitPk = K.peak(hit), hitRms = rms(hit, hitEnd, sr);
  const f = {};
  CUES.forEach(([label, call, len])=>{ const {dry, built} = render(w, call), pk = K.peak(dry), end = K.audibleEnd(dry, sr), pOut = K.peak(K.dynamics(dry, sr, w.DYN)), r = rms(dry, end, sr);
    ok(built > 0 && pk > 0.005, `1. ${label}: audible (peak ${pk.toFixed(3)})`);
    ok(end > 0 && end <= len, `1. ${label}: ends by ${len} s (${end.toFixed(3)} s)`);
    ok(pk === pk && pOut === pOut && pOut <= 1, `1. ${label}: no NaN, under full scale past the limiter (${pOut.toFixed(3)})`);
    ok(pk <= hitPk && r <= hitRms, `1. ${label}: no louder than a light hit (peak ${pk.toFixed(3)} <= ${hitPk.toFixed(3)}, RMS ${r.toFixed(4)} <= ${hitRms.toFixed(4)})`);
    f[label] = {end, z: zcr(dry, end, sr), pk}; });
  const R = ['Common', 'Rare', 'Epic', 'Legendary'].map(x=> f['Reveal: ' + x]);
  ok(R.every((x, i)=> !i || x.end > R[i - 1].end * 1.2), `1. reveals grow with rarity: each band rings longer (${R.map(x=> x.end.toFixed(3)).join(' < ')} s)`);
  ok(R[1].z > R[0].z * 1.2, `1. Rare is brighter than Common (zero crossings a second ${R[1].z.toFixed(0)} vs ${R[0].z.toFixed(0)})`);
  ok(R[3].end >= 0.8, `1. Legendary swells (${R[3].end.toFixed(3)} s)`);
  const d = f['Not allowed (deny)']; ok(d.z < 900 && d.pk <= hitPk * 0.8, `1. deny is a soft low nope (zero crossings ${d.z.toFixed(0)}/s, peak ${d.pk.toFixed(3)} <= 80% of a light hit)`);
  const denySrc = (app.match(/\n    deny\(\)\{[^\n]*/) || [''])[0]; ok(denySrc && !/square/.test(denySrc.split('//')[0]), '1. deny has no square-wave buzz');
}
// ---- 2. the gates
{ const each = (w, label)=> CUES.forEach(([l, call])=>{ const t0 = w.ac.sources.length; w.tick(1000); call(w.K); ok(w.ac.sources.length === t0, `2. ${label}: ${l} builds nothing`); });
  each(kit({store: {bw_masterVolume: '0'}}), 'Master 0');
  { const w = kit({}); w.K.setSfxVolume(0); each(w, 'Effects 0'); }
  { const w = kit({seed: 7}), on = render(w, k=> k.packReveal(11)), wetOn = on.wet.reduce((a, v)=> a + Math.abs(v), 0);
    w.K.setReducedSound(true); const off = render(w, k=> k.packReveal(11)), wetOff = off.wet.reduce((a, v)=> a + Math.abs(v), 0);
    ok(wetOn > 0 && off.built > 0 && wetOff === 0, `2. Reduced sound: the Legendary reveal still plays (${off.built} sources), dry (reverb ${wetOn.toFixed(2)} -> ${wetOff.toFixed(2)})`);
    CUES.forEach(([l, call])=>{ w.tick(1000); const s = w.ac.sources.length; call(w.K); ok(w.ac.sources.length > s, `2. Reduced sound: ${l} still plays`); }); }
  { const w = kit({}); w.tick(1000); let s = w.ac.sources.length; w.K.packReveal(4); const a = w.ac.sources.length - s; w.tick(10); s = w.ac.sources.length; w.K.packReveal(4); const b = w.ac.sources.length - s;
    ok(a > 0 && b === 0, `2. a repeat inside 45 ms is dropped (${a} then ${b} sources)`); }
  { const w = kit({}); for(let r = 0; r < 2; r++) CUES.forEach(([, call])=> call(w.K)); ok(w.K.stats().peakLive <= 14, `2. a burst of every new cue twice: at most 14 at once (peak ${w.K.stats().peakLive})`); }
  { const w = kit({}); w.K.setReducedSound(true); for(let r = 0; r < 2; r++) CUES.forEach(([, call])=> call(w.K)); ok(w.K.stats().peakLive <= 7, `2. Reduced sound: at most 7 at once (peak ${w.K.stats().peakLive})`); }
}
// ---- 3. the wiring (source): each moment's function names its cue
const body = name=>{ const m = new RegExp('\\n(async )?function ' + name + '\\(').exec(app); if(!m) return ''; const rest = app.slice(m.index + 10), e = /\n(async )?function [A-Za-z0-9_]+\(/.exec(rest); return app.slice(m.index, m.index + 10 + (e ? e.index : rest.length)); };
[['openPackAnimation', /sfx\('packReveal', tierOf\(r\.id\)\)/, 'a revealed card: packReveal by its rarity band'], ['openPackAnimation', /is-new-moment'\); sfx\('newCard'\)/, 'a new card in a pack: newCard'],
  ['rewardCardsReveal', /Card unlocked!'[^\n]{0,60}SoundKit\.newCard\(\)/, 'a card unlocked on the rewards: newCard'], ['renderForge', /upgradeForge\(\)[^\n]{0,90}SoundKit\.forgeUpgrade\(\)/, 'the Forge levels up: forgeUpgrade'],
  ['renderForge', /SoundKit\.disenchant\(\)[^\n]{0,60}melted-down-back/, 'Melt: disenchant'], ['openForgeBulk', /: SoundKit\.disenchant\(\)/, 'bulk melt: disenchant (fuse keeps materiaForm)'],
  ['pl1XpOnMapShow', /if\(!calm\) setTimeout\(\(\)=>\{ try\{ SoundKit\.xpFill\(\);/, 'the XP bar fills: xpFill (not when calm)'], ['wireAchievementsPanel', /SoundKit\.achievement\(\)/, 'an achievement claimed: achievement'],
  ['renderConquestSubTab', /hidden-skirmish-found[^\n]{0,80}SoundKit\.nodeUnlock\(\)/, 'a hidden node found: nodeUnlock'], ['renderConquestSubTab', /SoundKit\.mapOpen\(\)/, 'the world map revealed: mapOpen'],
  ['showMapVeil', /SoundKit\.mapOpen\(\)/, "a map's first look: mapOpen"], ['visitWanderer', /SoundKit\.merchantBell\(\)/, 'the merchant found: merchantBell'],
  ['rewardRush', /SoundKit\.rewardClaim\(\)/, 'a reward rush: rewardClaim'], ['questRewardFlight', /SoundKit\.rewardClaim\(\)/, 'a quest reward: rewardClaim'],
  ['commitDeckDraft', /SoundKit\.deckSave\(\)/, 'a deck saved: deckSave']].forEach(([fn, re, label])=> ok(re.test(body(fn)), `3. ${fn}: ${label}`));
ok((body('openEnergyPanel').match(/SoundKit\.energyRefill\(\)/g) || []).length === 2, '3. openEnergyPanel: the free daily Energy and a capsule play energyRefill');
{ const b = body('enterSubMap'); ok((b.match(/SoundKit\.mapUnroll\(\)/g) || []).length === 2 && !/play\('whoosh'\)/.test(b), "3. enterSubMap: the paper unroll, not the card-slap play('whoosh')"); }
{ const kb = app.slice(app.indexOf('const SoundKit = (()=>{'), app.indexOf('\n  const CUE_CAP = 14'));
  NAMES.forEach(nm=> ok(new RegExp('\\n    ' + nm + '\\(').test(kb), `3. SoundKit has ${nm}`)); }
// ---- 4. the built page
(async()=>{
  let M = null; try{ M = require('./lib/music2kit.js'); }catch(e){}
  if(!M || !M.playwright() || !M.chromium()){ console.log('  (browser part not run: no ' + (M && M.playwright() ? 'Chromium (set BW_CHROMIUM)' : 'playwright') + '; sections 1-3 and 5 ran)'); }
  else { const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml'};
    const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
      fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
    await new Promise(r=> srv.listen(0, r)); const port = srv.address().port, b = await M.playwright().chromium.launch({executablePath: M.chromium()}), errs = [];
    try{
      const pg = await b.newPage({viewport: {width: 390, height: 844}}); pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off');");
      await pg.goto(`http://127.0.0.1:${port}/`);
      await pg.waitForFunction(()=> typeof buyPack === 'function' && typeof SoundKit !== 'undefined' && typeof shopPacksAll === 'function', null, {timeout: 120000});
      await pg.evaluate(()=>{ window.__snd = []; const NOT = new Set(['isMuted','setMuted','getSfxVolume','setSfxVolume','getVoiceVolume','setVoiceVolume','getMusicVolume','setMusicVolume','getMasterVolume','setMasterVolume','getReducedSound','setReducedSound','audioContext','dest','duck','stats','stopAll','at','prim','voiceTone','barkBabble','babble','hookCue','hookFallback']);
        Object.keys(SoundKit).forEach(k=>{ const f = SoundKit[k]; if(typeof f !== 'function' || NOT.has(k)) return; Object.defineProperty(SoundKit, k, {value: (...a)=>{ const c0 = SoundKit.stats().cues, r = f(...a); if(SoundKit.stats().cues > c0) window.__snd.push([k, a[0]]); return r; }, writable: true, configurable: true, enumerable: true}); }); });
      // a pack: buy one (signed in, gold to spare), reveal its first card
      const pk = await pg.evaluate(async()=>{ window.isSignedIn = ()=> true; myCurrencies.gold = 99999; myCurrencies.gems = 9999; try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){}
        const p = shopPacksAll().find(x=> packOnSale(x) && packPoolReady(x) && (x.pool || 1) !== 99 && !(x.cost && x.cost.gems)); if(!p) return {err: 'no pack on sale'};
        window.__snd = []; buyPack(p.id, null, 1); const nap = t=> new Promise(r=> setTimeout(r, t)); const bought = window.__snd.map(x=> x[0]);
        let card = null; for(let k = 0; k < 40 && !card; k++){ await nap(150); card = document.querySelector('#packOpenOverlay .po2-card:not(.is-revealed)'); if(!card){ const strip = document.querySelector('#packOpenOverlay #poStrip:not(.is-gone)'); if(strip) strip.click(); } } // a click tears the pack open
        if(!card) return {bought, err: 'no card to reveal'};
        window.__snd = []; card.click(); for(let k = 0; k < 20 && !window.__snd.some(x=> x[0] === 'packReveal'); k++) await nap(100);
        return {bought, rv: window.__snd.slice(), pack: p.id}; });
      ok(!pk.err, '4. the pack opener reached a card to reveal' + (pk.err ? ': ' + pk.err : ''));
      ok((pk.bought || []).includes('coinRegister'), `4. buying a pack plays coinRegister (${(pk.bought || []).join(',')})`);
      const rv = (pk.rv || []).find(x=> x[0] === 'packReveal');
      ok(rv && Number.isInteger(rv[1]) && rv[1] >= 0, `4. a revealed card plays packReveal with its rarity band (${(pk.rv || []).map(x=> x.join(':')).join(',')})`);
      const s2 = await pg.evaluate(()=>{ window.__snd = []; try{ commitDeckDraft(); }catch(e){ return ['ERR ' + e.message]; } return window.__snd.map(x=> x[0]); });
      ok(s2.includes('deckSave'), `4. a saved deck plays deckSave (${s2.join(',')})`);
      const s3 = await pg.evaluate(()=>{ SoundKit.setMasterVolume(0); window.__snd = []; ['packReveal', 'mapOpen', 'deny', 'rewardClaim'].forEach(k=> SoundKit[k](11)); const r = window.__snd.length; SoundKit.setMasterVolume(1); return r; });
      ok(s3 === 0, `4. Master 0: the new cues play nothing (${s3})`);
      await pg.close();
      ok(!errs.length, '4. no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    }catch(e){ ok(false, '4. the browser part ran: ' + e.message); }
    await b.close(); srv.close(); }
  // ---- 5. files
  const ra = rd('tests/run-all.sh'), cl = rd('docs/CHANGELOG.md'), cat = rd('docs/effects-catalogue.md'), smp = rd('tools/audio/sfx_sampler.js');
  ok(/run node tests\/sfx3-2026-12-07\.js/.test(ra), '5. run-all.sh runs this test');
  ok(/^## 2026-12-07 Package SFX3 /m.test(cl), '5. a CHANGELOG entry (## 2026-12-07 Package SFX3)');
  ok(/^## 2026-12-07 Sound outside the fight \(package SFX3\)/m.test(cat), '5. a section in the effects catalogue'); // 2026-12-08 (coordinator): by heading; later sections append below it
  const seq3 = smp.slice(smp.indexOf('const SEQ3'), smp.indexOf('];', smp.indexOf('const SEQ3')));
  NAMES.concat(['deny']).forEach(k=> ok(seq3.includes('k.' + k + '('), `5. the sampler's SFX3 set plays ${k}`));
  { const p = path.join(ROOT, 'docs/audio/sfx3-sampler.opus'), st = fs.existsSync(p) && fs.statSync(p); ok(st && st.size > 20000 && fs.readFileSync(p).slice(0, 4).toString() === 'OggS', '5. docs/audio/sfx3-sampler.opus is rendered') /* 2026-12-16 (SHRINK2): the tracked sampler is Opus (48 kbit/s); the tool still renders a WAV */; }
  ok(fs.existsSync(path.join(ROOT, 'docs/design/sfx3-2026-12-07.md')), '5. the audit doc');
  const mine = app.split('\n').filter(l=> /package SFX3\)/.test(l)).join('\n');
  ok(mine.length > 200 && !/TX\(|floatText|showToast/.test(mine), '5. no player text in the SFX3 lines');
  console.log(fail ? `sfx3: ${n - fail}/${n} passed, ${fail} failed` : `sfx3: all ${n} checks passed`);
  process.exit(fail ? 1 : 0);
})();
