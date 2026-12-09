#!/usr/bin/env node
// 2026-12-09 (package SOCIAL1): renders tools/social/cover.html to a 1080x1920 PNG with Playwright (the cover, or the end card).
//   node tools/social/cover.js --spec '{"kind":"cover","title":"Win your *first* fight","kicker":"Tutorial 01"}' --bg frame.png --out cover.png
//   node tools/social/cover.js --spec '{"kind":"end","cta":"Play free\nin your browser"}' --out end.png [--guides]
// --bg: a still to put under the cover (a frame from the capture; edit.py passes one). Served from the worktree under http://bramblewood.test/
// so the game's fonts (fonts/) and art (assets/, the acorn mark in electron/build/icons/) load; every other host is aborted.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const M = require('../../tests/lib/music2kit.js'); // its playwright() and chromium() finders
const arg = (k, d)=>{ const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const TYPES = {'.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml'};
(async()=>{
  const spec = JSON.parse(arg('spec', '{}')), out = path.resolve(arg('out', '/home/claude/social1-out/cover.png')), bg = arg('bg');
  if(process.argv.includes('--guides')) spec.guides = true;
  if(bg) spec.bg = 'data:image/' + (/\.jpe?g$/i.test(bg) ? 'jpeg' : 'png') + ';base64,' + fs.readFileSync(bg).toString('base64');
  const b = await M.playwright().chromium.launch({executablePath: M.chromium()});
  const pg = await b.newPage({viewport: {width: 1080, height: 1920}});
  await pg.route('**/*', r=>{ const u = new URL(r.request().url()); if(u.origin !== 'http://bramblewood.test') return r.abort();
    const f = path.join(ROOT, decodeURIComponent(u.pathname)); if(!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({status: 404, body: ''});
    return r.fulfill({status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f)}); });
  await pg.goto('http://bramblewood.test/tools/social/cover.html');
  await pg.evaluate(s=> window.render(s), spec); await pg.waitForTimeout(150);
  fs.mkdirSync(path.dirname(out), {recursive: true}); await pg.screenshot({path: out}); await b.close();
  console.log(out);
})().catch(e=>{ console.error(e); process.exit(1); });
