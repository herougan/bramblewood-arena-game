#!/usr/bin/env node
// 2026-12-09 (package SOCIAL1, owner 12-09 08:18: "Social media content: Skills able to produce tiktoks and instagrams of my game (tutorial) and
// secrets in a systematic manner"): records one scripted, seeded scene of the built game (index.html) in a 1080x1920 portrait frame, for
// tools/social/edit.py to cut. The phone layout at 360x640 CSS px, device scale 3. Frames come from Chrome's screencast (one JPEG per painted
// frame, with its timestamp), which is what Playwright's own video uses, at full resolution instead of Playwright's low-bitrate VP8.
//
//   node tools/social/capture.js --scene tutorial --out /home/claude/social1-out/p01/cap      # scenes: see SCENES below (--list)
//   node tools/social/capture.js --scene secret-cave --seed 7 --max 30 --out DIR
//   node tools/social/capture.js --scene boss --shots                                          # also a PNG at every mark, to look at
//
// Writes DIR/frames/*.jpg, DIR/frames.ffconcat (each frame with its real duration), DIR/raw.mp4 (30 fps), DIR/marks.json
// ({duration, marks: {name: seconds}}: the editor trims and punches in by these names) and, with --shots, DIR/mark-<name>.png.
// The page is served from the worktree under http://bramblewood.test/ through Playwright's routing: not 127.0.0.1, so isDevHost() is false
// and no admin or dev UI shows; every other host is aborted (no Supabase, no fonts CDN), so a run is offline and repeatable.
// Math.random is seeded (mulberry32, --seed); the tutorial also plays its own fixed TUTORIAL_SEED run.
// Keep runs short: the box has 2 cores (swiftshader paints at about 8-15 frames a second there; the editor holds frames to 30 fps).
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } } // as tests/chest2-2026-12-09.js
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const HOST = 'http://bramblewood.test';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wav': 'audio/wav'};
const VIEW = {width: 360, height: 640, scale: 3}; // 1080x1920

const args = (()=>{ const a = process.argv.slice(2), o = {seed: 7, max: 40}; for(let i = 0; i < a.length; i++){ const k = a[i].replace(/^--/, '');
  if(['shots', 'list'].includes(k)) o[k] = true; else o[k] = a[++i]; } o.seed = Number(o.seed); o.max = Number(o.max); return o; })();

// Seen-marks every scene gets (name: selector), stamped page-side when the element first appears: FIGHT!, the end sign, the result card,
// the first toast, speech bubble, chest and pack reveal
const WATCH = {fight: '.fight-sign:not(.end-sign)', victory: '.fight-sign.end-victory', defeat: '.fight-sign.end-defeat', result: '.wl-title',
  toast: '#toastHost .toast', bubble: '.speech-bubble', chest: '.fxv-chest2', packshow: '#packOpenOverlay:not([hidden])'};
// Every scene starts from a returning player with the intro and coach tips seen (as tools/shot.py), the game's effects on High, sound off.
const COACH_SEEN = ['wait', 'lumber', 'leader', 'handLimit', 'g-peek', 'castle-shield', 'g-hand', 'g-play', 'g-castle', 'g-pass', 'g-combat', 'g-deck'];
const initScript = (seed, coachSeen)=> `(()=>{
  let s = ${seed >>> 0}; Math.random = ()=>{ s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try{ localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_pitch_open_v1','1');
    localStorage.setItem('bramblewood_world_open_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1');
    localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); localStorage.setItem('bw_sfxVolume','0');
    localStorage.setItem('bramblewood_coach_seen', JSON.stringify(${JSON.stringify(coachSeen)})); }catch(e){}
  // page-side marks: the wall time each of these first appears (a MutationObserver runs before the frame paints; Node polling can lag seconds on a busy box)
  const W = ${JSON.stringify(WATCH)}; window.__socialSeen = {};
  const scan = ()=>{ for(const k in W) if(!(k in window.__socialSeen) && document.querySelector(W[k])) window.__socialSeen[k] = Date.now() / 1000; };
  document.addEventListener('DOMContentLoaded', ()=> new MutationObserver(scan).observe(document.documentElement, {subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden']}));
})();`;

// ---- page helpers (each runs page-side calls the tests already use: tests/e2e/flows.py, tests/chest2-2026-12-09.js, tools/shot.py)
const sleep = (pg, ms)=> pg.waitForTimeout(ms);
async function waitGame(pg){ await pg.waitForFunction(()=> typeof switchTab === 'function' && typeof startConquestMatch === 'function' && document.fonts && document.fonts.status === 'loaded', null, {timeout: 120000}); await sleep(pg, 600); }
async function unlockAll(pg){ await pg.evaluate(()=>{ try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} try{ skipTriggerLesson(); }catch(e){} }); }
async function center(pg, sel){ const el = await pg.$(sel); if(!el) return null; const b = await el.boundingBox(); return b ? {x: b.x + b.width / 2, y: b.y + b.height / 2, b} : null; }
// a drag along a gentle curve that bows right first (a straight line up from the hand crosses the deck widget, whose hover tooltip is desktop-only),
// then the pointer parks over the empty right edge of the field, as a thumb leaves the screen
async function drag(pg, from, to){ await pg.mouse.move(from.x, from.y); await pg.mouse.down(); const n = 9, bow = Math.min(110, VIEW.width - 20 - Math.max(from.x, to.x));
  for(let i = 1; i <= n; i++){ const k = i / n; await pg.mouse.move(from.x + (to.x - from.x) * k + bow * Math.sin(Math.PI * k), from.y + (to.y - from.y) * k); await sleep(pg, 12); }
  await pg.mouse.up(); await sleep(pg, 120); await pg.mouse.move(VIEW.width - 8, VIEW.height * 0.42); }
const fightState = pg=> pg.evaluate(()=>{ const m = typeof matchState !== 'undefined' && matchState; if(!m) return {none: true};
  const ok = document.querySelector('.coach-tip .coach-ok'); const over = !!m.over;
  let mine = false; try{ mine = !m.resolving && !m.awaitingPass && activePlayerId(m) === 1; }catch(e){}
  const winner = over ? (m.winner != null ? m.winner : (m.players && m.players[2] && m.players[2].hq && m.players[2].hq.hp <= 0 ? 1 : null)) : null;
  return {over, winner, mine, round: m.round, coach: !!ok, coachId: (typeof coachOpen !== 'undefined' && coachOpen && coachOpen.tip) ? coachOpen.tip.id : '', playable: document.querySelectorAll('#handStrip .card-tile.playable').length}; });

// Plays a fight like a person on a phone: reads each coach tip for a beat, drags a playable card (the highlighted one first) onto your row,
// else taps Pass; marks the first play, the first coach tip of each kind and the end. Stops at --max seconds or a few seconds after the end.
async function driveFight(pg, rec, o = {}){
  const t0 = Date.now(), maxMs = (o.maxSec || args.max) * 1000; let plays = 0, endAt = 0;
  // the opening coach tip comes a moment after the board: give it up to 3 s before the first move, so the tutorial plays in its own order
  for(let i = 0; i < 15 && !(await fightState(pg)).coach; i++) await sleep(pg, 200);
  while(Date.now() - t0 < maxMs){
    const st = await fightState(pg);
    if(st.none){ if(endAt) break; await sleep(pg, 200); continue; }
    if(st.over){ if(!endAt){ endAt = Date.now(); rec.mark(st.winner === 1 ? 'win' : 'end'); } if(Date.now() - endAt > (o.tailMs || 3500)) break; await sleep(pg, 200); continue; }
    if(st.coach){ if(st.coachId) rec.markOnce('coach-' + st.coachId); await sleep(pg, o.readMs || 1600); const okb = await center(pg, '.coach-tip .coach-ok'); if(okb) await pg.mouse.click(okb.x, okb.y); await sleep(pg, 350); continue; }
    if(st.mine){
      const card = await center(pg, '#handStrip .card-tile.playable.tut-highlight') || await center(pg, '#handStrip .card-tile.playable');
      const row = await center(pg, '#rowMine');
      if(card && row && plays < (o.maxPlays || 99)){
        // aim at an open slot of your row when there is one (the tutorial's phantom aims there too), else the row's middle
        const slot = await center(pg, '#rowMine .slot-target, #rowMine .center-slot-empty');
        await sleep(pg, plays ? 500 : 900); const tag = plays ? 'play' + (plays + 1) : 'play'; rec.markOnce(tag); await drag(pg, card, slot || row); plays++; rec.markOnce(tag.replace('play', 'drop'));
        await sleep(pg, 700); continue; }
      // nothing playable: look again after a beat (a hand still re-rendering on a busy machine reads as empty), then Pass
      await sleep(pg, 700); const again = await fightState(pg);
      if(!again.mine || again.coach || again.playable || again.over) continue;
      const pass = await center(pg, '#skipZone');
      if(pass){ await pg.mouse.click(pass.x, pass.y); rec.markOnce('pass'); await sleep(pg, 600); continue; }
    }
    await sleep(pg, 200);
  }
}
async function conquest(pg, rec, mapId, nodeKey, o){
  await pg.evaluate(([mp, k])=>{ playSubTab = 'conquest'; switchTab('play'); startConquestMatch(mp, k); }, [mapId, nodeKey]);
  await sleep(pg, 400); rec.mark('start');
  await driveFight(pg, rec, o);
}
// Before recording: the Conquest maps on the unlock chain up to mapId cleared, and its first n fights (all with n = 99), written straight to the
// save and reloaded, so no milestone toast fires on camera (saveConquestProgress would check milestones).
async function clearUpTo(pg, mapId, n){
  await pg.evaluate(([mp, k])=>{
    const byId = id=> CONQUEST_MAPS.find(x=> x.id === id), pr = loadConquestProgress(), done = new Set(pr.completed || []);
    for(let m = byId(byId(mp).unlockAfter), guard = 0; m && guard < 80; m = byId(m.unlockAfter), guard++) m.nodes.forEach(nd=> done.add(conquestNodeId(m.id, nd.key)));
    byId(mp).nodes.slice(0, k).forEach(nd=> done.add(conquestNodeId(mp, nd.key)));
    pr.completed = [...done]; localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(pr));
    ['lesson:leaders', 'lesson:leaderRule', 'world_revealed_toast'].forEach(k=> setDialogueFlag(k, true)); // one-time lessons a returning player has seen
    // a fight needs every deck card owned (startConquestMatch refuses "Your deck has 3 X, but you own 0") and Energy (as tests/e2e/flows.py fresh())
    try{ Object.entries(myDeckCounts).forEach(([id, c])=>{ const have = (myCardCopies[id] || []).length; for(let i = have; i < c; i++) unlockCardForPlayer(id, 'test'); }); }catch(e){}
    try{ myCurrencies.energy = 60; saveCurrencies(); }catch(e){}
    try{ localStorage.setItem(SPEED_ANNOUNCED_KEY, JSON.stringify([2, 3, 4, 8])); }catch(e){} // the one-time "2× unlocked!" banner, already seen
  }, [mapId, n]);
  // one load off camera lets the one-time grants and their toasts fire (map bosses' leader cards, the Wardrobe catch-up), then a clean load
  await pg.reload(); await waitGame(pg); await unlockAll(pg); await pg.evaluate(()=>{ playSubTab = 'conquest'; switchTab('play'); }); await sleep(pg, 6000);
  await pg.reload(); await waitGame(pg); await unlockAll(pg);
}
// scrolls the map so an element sits at a given height of the frame (0..1), clear of TikTok's bottom 320 px
const scrollTo = (pg, sel, at = 0.45)=> pg.evaluate(([q, a])=>{ const el = document.querySelector(q); if(!el) return false;
  let sc = el.parentElement; while(sc && !(sc.scrollHeight > sc.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
  sc = sc || document.scrollingElement; const r = el.getBoundingClientRect(); sc.scrollTop += r.top + r.height / 2 - innerHeight * a; return true; }, [sel, at]);
const openMap = (pg, mapId)=> pg.evaluate(mp=>{ playSubTab = 'conquest'; conquestSelectedMap = mp; conquestSelectedNodeKey = null; switchTab('play'); }, mapId);

// page-side: the first node of a kind on the main road, from Map n on (maps in their road order, mapNumberOf)
const firstNode = ([n, kind])=>{ const maps = CONQUEST_MAPS.filter(m=> !m.sub && mapNumberOf(m.id) != null && mapNumberOf(m.id) >= n).sort((a, b)=> mapNumberOf(a.id) - mapNumberOf(b.id));
  for(const m of maps){ const nd = m.nodes.find(x=> x.kind === kind); if(nd) return {map: m.id, key: nd.key, name: nd.name, num: mapNumberOf(m.id)}; } return null; };

const SCENES = {
  // the tutorial's first fight (T-1), from the first coach tip to the win: the fixed TUTORIAL_SEED run, so every capture plays the same
  tutorial: {coach: COACH_SEEN.filter(k=> !k.startsWith('g-')), async run(pg, rec){
    await pg.evaluate(()=>{ localStorage.removeItem('bramblewood_arena_tutorial_done'); localStorage.removeItem('bramblewood_tutorial2_done_v1'); GUIDED_STEPS.forEach(st=> coachSeen.delete(st.id)); beginTutorialStage(1); });
    rec.mark('start'); await driveFight(pg, rec, {readMs: 1500, tailMs: 4500});
  }},
  // a skill's premiere: the first time a skill shows on the board its coach tip names it ("✨ Flying: ..."). Map 1's first skirmish (--map N for another)
  skill: {async setup(pg){ this.f = await pg.evaluate(firstNode, [Number(args.map || 1), 'skirmish']); if(!this.f) throw new Error('no skirmish found'); await clearUpTo(pg, this.f.map, 0); },
    async run(pg, rec){ const f = this.f; console.log(`  fight ${f.map} ${f.key} ${f.name} (Map ${f.num})`); await conquest(pg, rec, f.map, f.key, {readMs: 2200}); }},
  // a boss fight: the first boss on the road from Map 1 (--map N to start further on), your starter deck
  boss: {async setup(pg){ this.f = await pg.evaluate(firstNode, [Number(args.map || 1), 'boss']); if(!this.f) throw new Error('no boss found'); await clearUpTo(pg, this.f.map, 99); },
    async run(pg, rec){ const f = this.f; console.log(`  fight ${f.map} ${f.key} ${f.name} (Map ${f.num})`); await conquest(pg, rec, f.map, f.key, {maxSec: args.max}); }},
  // a pack opening: one Bronze pack (grantFreePack opens it at once). The player's gestures: drag across the top strip to tear it, then tap each card
  pack: {async run(pg, rec){
    await pg.evaluate(()=>{ switchTab('shop'); }); await sleep(pg, 700); rec.mark('start');
    await pg.evaluate(()=>{ grantFreePack('bronze', 1); }); rec.mark('open'); await sleep(pg, 1600);
    const st = await pg.$('#poStrip'); const b = st && await st.boundingBox();
    if(b){ await pg.mouse.move(b.x + 6, b.y + b.height / 2); await pg.mouse.down(); for(let i = 1; i <= 10; i++){ await pg.mouse.move(b.x + 6 + (b.width - 12) * i / 10, b.y + b.height / 2); await sleep(pg, 30); } await pg.mouse.up(); rec.mark('tear'); }
    await sleep(pg, 1500); const t0 = Date.now(); let n = 0;
    while(Date.now() - t0 < args.max * 1000){
      const c = await center(pg, '#packOpenOverlay .po2-card.is-current:not(.is-revealed), #packOpenOverlay .po2-card:not(.is-revealed):not(.is-collected)');
      if(!c) break;
      await pg.mouse.click(c.x, c.y); n++; rec.mark('card' + n); await sleep(pg, 1500);
    }
    rec.mark('revealed'); await sleep(pg, 2200); rec.mark('end');
  }},
  // a loot chest (package CHEST2): the slots flip, plain ones fast, the rarest last and slowest. Items as a chest fight pays them
  chest: {async run(pg, rec){
    await pg.evaluate(()=>{ switchTab('play'); }); await sleep(pg, 600); rec.mark('start');
    await pg.evaluate(()=>{ const it = []; for(let i = 0; i < 4; i++) it.push(chest1Item('🍂', 'common', 10 + 5 * i, 'Leaves +' + (10 + 5 * i))); it.push(chest1Item('🪙', 'common', 25, 'Gold +25'));
      it.push(chest1Item('✨', 'rare', 5, 'Dust +5')); it.push(chest1Item('✨', 'rare', 8, 'Dust +8')); it.push(chest1Item('🥚', 'legendary', 0, 'Egg')); it.slots = true; window.__chest = chest1Play(it); });
    rec.mark('open'); await sleep(pg, 5200); rec.mark('rarest'); await sleep(pg, 2200); rec.mark('end');
  }},
  // secret: the small cave on The Sea Grotto (m2): tap it four times, the dweller talks, the fourth tap gives the Tiny Cave Dweller (source "secret")
  'secret-cave': {setup: pg=> clearUpTo(pg, 'm2', 99), async run(pg, rec){
    await openMap(pg, 'm2'); await sleep(pg, 2200); await scrollTo(pg, '#mapCave', 0.5); await sleep(pg, 600); rec.mark('start');
    for(let i = 0; i < 4; i++){ const c = await center(pg, '#mapCave'); if(!c) break; await pg.mouse.click(c.x, c.y); rec.mark('tap' + (i + 1)); await sleep(pg, 2600); }
    rec.mark('unlock'); await sleep(pg, 3200);
    // the payoff: the card itself, as the Codex opens it (openCardDetail)
    await pg.evaluate(()=>{ try{ openCardDetail('tiny-cave-dweller'); }catch(e){} }); rec.mark('card'); await sleep(pg, 3000); rec.mark('end');
  }},
  // secret: Caves & Alcoves (m4): the torch bracket beside the lowest fire pit lights once that pit's fight is cleared; a tap takes the Torch card
  'secret-torch': {setup: pg=> clearUpTo(pg, 'm4', 99), async run(pg, rec){
    await openMap(pg, 'm4'); await sleep(pg, 1500); await scrollTo(pg, '.ui13-torch', 0.5); await sleep(pg, 3000); rec.mark('start');
    const t = await center(pg, '.ui13-torch.is-lit, .ui13-torch'); if(t){ await sleep(pg, 600); await pg.mouse.click(t.x, t.y); rec.mark('tap'); }
    await sleep(pg, 3500); rec.mark('end');
  }},
};

// ---- recorder: Chrome's screencast at device resolution, one JPEG per painted frame with its timestamp
async function recorder(pg, dir){
  const cdp = await pg.context().newCDPSession(pg); const frames = []; const marks = {}; let t0 = null, stopped = false, pending = Promise.resolve();
  fs.mkdirSync(path.join(dir, 'frames'), {recursive: true});
  const lag = []; // receipt time minus the frame's own timestamp: how far behind delivery runs
  cdp.on('Page.screencastFrame', f=>{ if(stopped) return; const ts = f.metadata.timestamp; if(t0 == null) t0 = ts; lag.push(Date.now() / 1000 - ts);
    const file = path.join(dir, 'frames', String(frames.length).padStart(5, '0') + '.jpg'); frames.push({file, t: ts - t0});
    pending = pending.then(()=> fs.promises.writeFile(file, Buffer.from(f.data, 'base64'))); cdp.send('Page.screencastFrameAck', {sessionId: f.sessionId}).catch(()=>{}); });
  await cdp.send('Page.startScreencast', {format: 'jpeg', quality: 92, maxWidth: VIEW.width * VIEW.scale, maxHeight: VIEW.height * VIEW.scale, everyNthFrame: 1});
  // a mark is on the frames' own clock (the screencast timestamp is wall time in seconds, the same clock as Date.now here)
  const now = ()=> t0 == null ? 0 : Date.now() / 1000 - t0;
  const rec = {
    mark(name){ marks[name] = +now().toFixed(3); process.stdout.write(`  mark ${name} @ ${marks[name]}s\n`); },
    markOnce(name){ if(!(name in marks)) rec.mark(name); },
    async stop(){ stopped = true; await cdp.send('Page.stopScreencast').catch(()=>{}); await pending; lag.sort((a, b)=> a - b); console.log(`delivery lag ${lag[0].toFixed(3)}..${lag[lag.length - 1].toFixed(3)} s`); return {frames, marks, t0}; },
  };
  return rec;
}

(async()=>{
  if(args.list || !SCENES[args.scene]){ console.log('scenes: ' + Object.keys(SCENES).join(', ')); process.exit(args.list ? 0 : 2); }
  if(!fs.existsSync(path.join(ROOT, 'index.html'))){ console.error('build first: python3 assemble_arena.py && mv bramblewood-arena.html index.html'); process.exit(2); }
  const out = path.resolve(args.out || path.join('/home/claude/social1-out', 'cap-' + args.scene));
  fs.rmSync(path.join(out, 'frames'), {recursive: true, force: true}); fs.mkdirSync(out, {recursive: true});
  const scene = SCENES[args.scene];
  const b = await pw().chromium.launch({executablePath: EXE, args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']});
  const ctx = await b.newContext({viewport: {width: VIEW.width, height: VIEW.height}, deviceScaleFactor: VIEW.scale, isMobile: true, hasTouch: false, reducedMotion: 'no-preference', locale: 'en-US'});
  await ctx.route('**/*', r=>{ const u = new URL(r.request().url());
    if(u.origin !== HOST) return r.abort();
    let p = decodeURIComponent(u.pathname); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    if(!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({status: 404, body: ''});
    return r.fulfill({status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f)}); });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e=> errs.push(String(e)));
  pg.on('dialog', d=> d.accept().catch(()=>{}));
  await pg.addInitScript(initScript(args.seed, scene.coach || COACH_SEEN));
  await pg.goto(HOST + '/index.html'); await waitGame(pg); await unlockAll(pg);
  if(scene.setup) await scene.setup(pg);
  const rec = await recorder(pg, out); await pg.evaluate(()=>{ window.__socialSeen = {}; }); await sleep(pg, 300);
  console.log(`scene ${args.scene} (seed ${args.seed}, max ${args.max}s) -> ${out}`);
  try{ await scene.run(pg, rec); }catch(e){ console.error('scene error:', e.message); }
  await sleep(pg, 300); const seen = await pg.evaluate(()=> window.__socialSeen || {}).catch(()=> ({})); const {frames, marks, t0} = await rec.stop();
  Object.entries(seen).forEach(([k, t])=>{ if(t >= t0 && !(k in marks)) marks[k] = +(t - t0).toFixed(3); }); // before recording began: not a mark
  console.log('  seen: ' + Object.keys(seen).filter(k=> k in marks).map(k=> `${k} @ ${marks[k]}s`).join(', '));
  await b.close();
  if(frames.length < 2){ console.error('no frames recorded'); process.exit(1); }
  // each frame shown until the next one's timestamp; the last for 1/30 s
  const lines = ['ffconcat version 1.0']; frames.forEach((f, i)=>{ const d = i + 1 < frames.length ? frames[i + 1].t - f.t : 1 / 30; lines.push(`file '${path.relative(out, f.file)}'`, `duration ${Math.max(d, 0.001).toFixed(4)}`); });
  lines.push(`file '${path.relative(out, frames[frames.length - 1].file)}'`);
  fs.writeFileSync(path.join(out, 'frames.ffconcat'), lines.join('\n') + '\n');
  const duration = +frames[frames.length - 1].t.toFixed(3);
  // --shots: the recorded frame showing at each mark (a page screenshot during the screencast would put a stray frame in the video)
  if(args.shots) Object.entries(marks).forEach(([k, t])=>{ let f = frames[0]; frames.forEach(x=>{ if(x.t <= t + 0.05) f = x; }); execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', f.file, path.join(out, `mark-${k}.png`)]); });
  // lossless-ish 30 fps intermediate (the editor's only input); 2 threads, the box is shared
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(out, 'frames.ffconcat'), '-vf', 'fps=30,scale=1080:1920:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-threads', '2', path.join(out, 'raw.mp4')]);
  fs.writeFileSync(path.join(out, 'marks.json'), JSON.stringify({scene: args.scene, seed: args.seed, duration, fps: +(frames.length / Math.max(duration, 0.001)).toFixed(1), marks, pageErrors: errs.slice(0, 5)}, null, 1));
  console.log(`${frames.length} frames over ${duration}s (${(frames.length / duration).toFixed(1)} fps painted) -> raw.mp4, marks.json${errs.length ? '\npage errors: ' + errs.slice(0, 3).join(' | ') : ''}`);
})().catch(e=>{ console.error(e); process.exit(1); });
