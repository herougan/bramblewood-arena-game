#!/usr/bin/env node
// 2026-12-30 (package OPT1): what a start reads and downloads, from the built files (no browser): node tools/perf/weight.js [repo dir]
// script = every script index.html runs at start; download = index.html + those scripts + its stylesheets, brotli 5 (art and fonts are not counted);
// The cold functions (OPT5: appc files, loaded after the first screen) count in download, not in script.
// fix = the most a one-line fix in an app function makes a returning player download: index.html + the largest function file.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
function weigh(root){
  const rd = f=> fs.readFileSync.real ? fs.readFileSync.real.call(fs, path.join(root, f)) : fs.readFileSync(path.join(root, f));
  const br = b=> zlib.brotliCompressSync(b, {params: {[zlib.constants.BROTLI_PARAM_QUALITY]: 5}}).length;
  const page = rd('index.html'), html = page.toString('utf8');
  const scripts = [...html.matchAll(/<script[^>]*? src="(assets\/[^"]+)"/g)].map(m=> m[1]);
  const sheets = [...html.matchAll(/<link rel="stylesheet"[^>]*? href="(page\d+\.[0-9a-f]+\.css)"/g)].map(m=> m[1]);
  let script = 0; for(const m of html.matchAll(/<script(?![^>]* src=)[^>]*>([\s\S]*?)<\/script>/g)) script += Buffer.byteLength(m[1]);
  let download = br(page); const appf = [];
  for(const f of scripts.concat(sheets)){ const b = rd(f), z = br(b); download += z; if(!sheets.includes(f)) script += b.length; if(/appf\d\d\./.test(f)) appf.push(z); }
  for(const m of html.matchAll(/"(assets\/js\/appc\d\d\.[0-9a-f]+\.js)"/g)){ const z = br(rd(m[1])); download += z; appf.push(z); }
  return {script, download, fix: appf.length ? br(page) + Math.max(...appf) : null, index: br(page)};
}
module.exports = {weigh};
if(require.main === module){ const w = weigh(path.resolve(process.argv[2] || path.join(__dirname, '../..')));
  const mb = v=> v == null ? '-' : (v / 1e6).toFixed(3) + ' MB';
  console.log('script read at start ' + mb(w.script) + ' | first download (page, scripts, styles) ' + mb(w.download) + ' | one-line app fix at most ' + mb(w.fix) + ' | index.html ' + mb(w.index)); }
