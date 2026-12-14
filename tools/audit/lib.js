'use strict';
// 2026-12-06 (package AUDIT1): shared helpers for tools/audit (repo root, acorn, a static server with brotli like the live host, headless Chromium).
const fs = require('fs'), path = require('path'), zlib = require('zlib'), http = require('http');
const ROOT = process.env.AUDIT_ROOT ? path.resolve(process.env.AUDIT_ROOT) : path.resolve(__dirname, '..', '..'); // 2026-12-15 (package LAG1): AUDIT_ROOT serves another tree (a before-build) with the same tools
const rawRead = fs.readFileSync.real || fs.readFileSync;
function req(name){
  for(const p of [name, '/opt/npm-tools/node_modules/' + name, path.join(ROOT, 'tools/node_modules', name)]){ try{ return require(p); }catch(e){} }
  try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), name)); }catch(e){}
  throw new Error('cannot load ' + name + ' (npm install --prefix tools ' + name + ')');
}
const MIME = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg'};
const BR = new Set(['.html', '.js', '.css', '.json', '.svg']);
const brCache = new Map();
// Serves the repo like vercel.json does: index.html no-cache, assets/js immutable, brotli for text (level 5, like an edge host; the real level is higher).
function serve(){
  return new Promise(res=>{
    const stats = {requests: 0};
    const srv = http.createServer((rq, rs)=>{
      let p = decodeURIComponent(rq.url.split('?')[0]); if(p === '/') p = '/index.html';
      const f = path.join(ROOT, p); if(!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ rs.writeHead(404); return rs.end(); }
      const ext = path.extname(f), h = {'Content-Type': MIME[ext] || 'application/octet-stream'};
      h['Cache-Control'] = /^\/assets\/js\//.test(p) ? 'public, max-age=31536000, immutable' : (p === '/index.html' ? 'no-cache' : 'public, max-age=3600');
      let body = rawRead.call(fs, f); stats.requests++;
      if(BR.has(ext) && /\bbr\b/.test(rq.headers['accept-encoding'] || '')){ let b = brCache.get(f + body.length); if(!b){ b = zlib.brotliCompressSync(body, {params: {[zlib.constants.BROTLI_PARAM_QUALITY]: 5}}); brCache.set(f + body.length, b); } body = b; h['Content-Encoding'] = 'br'; }
      h['Content-Length'] = body.length; rs.writeHead(200, h); rs.end(body);
    });
    srv.listen(0, '127.0.0.1', ()=> res({srv, port: srv.address().port, stats}));
  });
}
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const FLAGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
// Skips the intro and the tutorial, Effects High (so the decorative modules load as they do for a player).
const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); localStorage.setItem('bramblewood_arena_faction','otters'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); sessionStorage.setItem('bramblewood_seen_splash','1');";
async function launch(){ const {chromium} = req('playwright'); return chromium.launch({executablePath: EXE, args: FLAGS}); }
const med = a=>{ const s = a.slice().sort((x, y)=> x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const kb = n=> Math.round(n / 102.4) / 10;
module.exports = {ROOT, rawRead, req, serve, launch, INIT, med, kb, fs, path, zlib};
