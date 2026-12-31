// 2027-01-01 (package SOUND3): the music's renderer and the recorded instruments in a blank page (no game), for tests/sound3-2027-01-01.js, tools/audio/voice_levels.js and the listening page.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), M = require('./music2kit.js'), ROOT = M.ROOT, rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
const bank = ()=> JSON.parse(rd('canonical/sound-bank.json'));
const source = app=> M.block(app) + '\n' + rd('bramblewood-sound3.js').replace('/*SOUND-BANK*/{}/*SOUND-BANK-END*/', JSON.stringify(bank())).replace(/\nSound3\.hold\(\);\s*$/, '\n') + '\n;window.Music2 = Music2; window.SONGBOOK = SONGBOOK; window.Sound3 = Sound3;';
async function open({app, plain} = {}){ const pw = M.playwright(), exe = M.chromium(); if(!pw || !exe) throw new Error(!pw ? 'no playwright' : 'no Chromium');
  const srv = http.createServer((q, r)=>{ const p = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, p); if(p === '/'){ r.writeHead(200, {'content-type': 'text/html'}); return r.end('<html><body></body></html>'); }
    if(!p.startsWith('/assets/snd/') || !fs.existsSync(f)){ r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type': 'audio/mpeg'}); r.end(fs.readFileSync(f)); });
  await new Promise(k=> srv.listen(0, '127.0.0.1', k)); const b = await pw.chromium.launch({executablePath: exe}), page = await b.newPage(), errors = []; page.on('pageerror', e=> errors.push(String(e && e.message || e)));
  await page.goto('http://127.0.0.1:' + srv.address().port + '/'); await page.addScriptTag({content: plain ? M.block(app) + '\n;window.Music2 = Music2; window.SONGBOOK = SONGBOOK;' : source(app)}); if(!plain) await page.evaluate(()=> Sound3.band());
  return {page, errors, close: async()=>{ await b.close(); srv.close(); }}; }
module.exports = {open, source, bank, rd, ROOT, M};
