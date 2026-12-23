#!/usr/bin/env node
// 2026-12-24 (package CHESTVID1, owner 12-24 02:35: chest-opening videos to review): films the chest lab's clips. Each clip is draw(t), so this
// steps its clock at 30 fps, takes a JPEG of the canvas per frame (canvas.toDataURL), renders the clip's cues to a WAV in the page (the SoundKit's
// maths) and encodes once: H.264 high, CRF 19 capped at 5 Mb/s (every clip under 8 MB; the cap also keeps the box's ffmpeg launcher from swapping in its
// veryfast preset), yuv420p (BT.709, limited range), 1280x720, 30 fps, AAC 48 kHz. Writes OUT/<n>-<id>.mp4 (not committed).
//   bash tools/pipeline/locked.sh --class ui node tools/chest-lab/render.js                       # every clip
//   ... node tools/chest-lab/render.js --clip iron-reel,gilded-grid --out DIR
//   ... node tools/chest-lab/render.js --clip iron-reel --stills 1.5,4,8.2      # JPEG stills only (key = the clip's key times), to look at
// The page is served from the worktree under http://chestlab.test/ through Playwright's routing; every other host is aborted (offline, repeatable).
// Before filming it checks the lab's card names and rarities against canonical/cards.json and that their art exists.
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } } // as tools/social/capture.js
// the newest headless shell installed (BW_CHROMIUM wins)
function exe(){
  if(process.env.BW_CHROMIUM) return process.env.BW_CHROMIUM;
  const base = '/opt/pw-browsers', dirs = fs.readdirSync(base).filter(d=> /^chromium_headless_shell-\d+$/.test(d)).sort((a, b)=> +b.split('-')[1] - +a.split('-')[1]);
  for(const d of dirs) for(const f of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell']){ const p = path.join(base, d, f); if(fs.existsSync(p)) return p; }
  throw new Error('no headless shell under ' + base);
}
const FFMPEG = fs.existsSync('/usr/local/bin/ffmpeg') ? '/usr/local/bin/ffmpeg' : 'ffmpeg';
const HOST = 'http://chestlab.test', FPS = 30;
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const args = (()=>{ const a = process.argv.slice(2), o = {out: '/home/claude/out/chestvid1'}; for(let i = 0; i < a.length; i++){ const k = a[i].replace(/^--/, ''); if(['no-audio', 'keep'].includes(k)) o[k] = true; else o[k] = a[++i]; } return o; })();

(async()=>{
  const out = path.resolve(args.out); fs.mkdirSync(out, {recursive: true});
  const b = await pw().chromium.launch({executablePath: exe(), args: ['--disable-gpu', '--font-render-hinting=none', '--disable-background-networking', '--disable-component-update', '--no-first-run']});
  const ctx = await b.newContext({viewport: {width: 1280, height: 720}, deviceScaleFactor: 1});
  await ctx.route('**/*', r=>{ const u = new URL(r.request().url());
    if(u.origin !== HOST) return r.abort();
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if(!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({status: 404, body: ''});
    return r.fulfill({status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f)}); });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e=> errs.push(String(e))); pg.on('console', m=>{ if(m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  // the clip list and the card check
  await pg.goto(HOST + '/tools/chest-lab/index.html'); await pg.waitForFunction(()=> window.L && L.order);
  const {order, cards} = await pg.evaluate(()=> ({order: L.order.slice(), cards: L.CARDS}));
  const canon = new Map(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/cards.json'), 'utf8')).map(c=> [c.id, c]));
  const bad = Object.entries(cards).filter(([id, [name, r]])=>{ const c = canon.get(id); return !c || c.name !== name || c.rarity !== r || !fs.existsSync(path.join(ROOT, 'art/cards', id + '.png')); });
  if(bad.length){ console.error('lab cards differ from canonical/cards.json (or have no art): ' + bad.map(([id])=> id).join(', ')); process.exit(1); }
  const want = args.clip ? args.clip.split(',') : order;
  const unknown = want.filter(id=> !order.includes(id)); if(unknown.length){ console.error('unknown clip(s): ' + unknown.join(', ') + ' (have: ' + order.join(', ') + ')'); process.exit(2); }
  let failed = 0;
  for(const id of want){
    errs.length = 0;
    await pg.goto(`${HOST}/tools/chest-lab/index.html?clip=${id}&render=1${args.caption === '0' ? '&caption=0' : ''}`);
    await pg.waitForFunction(()=> window.L && L.ready === true, null, {timeout: 60000});
    const meta = await pg.evaluate(()=> L.meta());
    const tag = String(meta.n).padStart(2, '0') + '-' + id;
    if(meta.errors.length) errs.push(...meta.errors);
    if(args.stills){
      const times = args.stills === 'key' ? meta.key : args.stills.split(',').map(Number);
      const dir = path.join(out, 'stills'); fs.mkdirSync(dir, {recursive: true});
      for(const t of times){ const jpg = await pg.evaluate(tt=> L.shot(tt, .9), t); fs.writeFileSync(path.join(dir, `${tag}-${t.toFixed(2)}.jpg`), Buffer.from(jpg, 'base64')); }
      console.log(`${tag}: ${times.length} stills -> ${dir}${errs.length ? '  ERRORS: ' + errs.slice(0, 4).join(' | ') : ''}`);
      if(errs.length) failed++;
      continue;
    }
    const n = Math.round(meta.dur * FPS), fdir = path.join(out, '_frames', id); fs.rmSync(fdir, {recursive: true, force: true}); fs.mkdirSync(fdir, {recursive: true});
    const t0 = Date.now();
    for(let i = 0; i < n; i++){ const jpg = await pg.evaluate(tt=> L.shot(tt), i / FPS); fs.writeFileSync(path.join(fdir, String(i).padStart(5, '0') + '.jpg'), Buffer.from(jpg, 'base64')); }
    const secs = (Date.now() - t0) / 1000;
    let audio = [];
    if(!args['no-audio']){ const wav = path.join(fdir, 'audio.wav'); fs.writeFileSync(wav, Buffer.from(await pg.evaluate(()=> L.wav()), 'base64'));
      audio = ['-i', wav]; }
    const mp4 = path.join(out, tag + '.mp4');
    // JPEG frames are full-range BT.601: zscale converts to BT.709 limited (a plain scale darkens them)
    execFileSync(FFMPEG, ['-y', '-v', 'error', '-framerate', String(FPS), '-i', path.join(fdir, '%05d.jpg'), ...audio,
      '-vf', 'zscale=min=170m:rin=full:m=709:r=limited,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-maxrate', '5000k', '-bufsize', '10000k', '-profile:v', 'high', '-level', '4.1',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-r', String(FPS),
      ...(audio.length ? ['-af', 'loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.84:level=false', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000'] : ['-an']),
      '-t', meta.dur.toFixed(3), '-movflags', '+faststart', '-threads', '2', mp4]);
    const mb = fs.statSync(mp4).size / 1e6;
    // the clip list the contact sheet reads (tools/chest-lab/sheet.py)
    const listF = path.join(out, 'clips.json'), list = fs.existsSync(listF) ? JSON.parse(fs.readFileSync(listF, 'utf8')) : {};
    list[id] = Object.assign({}, meta, {file: path.basename(mp4), mb: +mb.toFixed(2), frames: n, renderSecs: Math.round(secs), audio: !args['no-audio']}); delete list[id].errors;
    fs.writeFileSync(listF, JSON.stringify(list, null, 1));
    console.log(`${tag}: ${n} frames in ${secs.toFixed(0)} s, ${meta.dur} s, ${mb.toFixed(2)} MB -> ${mp4}${errs.length ? '  ERRORS: ' + errs.slice(0, 4).join(' | ') : ''}`);
    if(errs.length || mb >= 8) failed++;
    if(!args.keep) fs.rmSync(fdir, {recursive: true, force: true});
  }
  await b.close();
  process.exit(failed ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
