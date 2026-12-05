// 2026-12-05 (package PERF1205d): the shipped index.html names its engine and app scripts as external files (assets/js/<name>.<hash>.js, stripped of comments
// and whitespace), so a test that greps the built page's text needs them put back in place. readBuilt() returns the page with each of those script tags
// replaced by an inline script of the file's text (what the page held before PERF1205d, minus comments / whitespace). Requiring this file with
// `node -r ./tests/lib/built-page.js` (tests/run.js does) also makes fs.readFileSync of <repo>/index.html return that text.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const real = fs.readFileSync;
function readBuilt(file){
  const html = real.call(fs, file || path.join(ROOT, 'index.html'), 'utf8');
  return html.replace(/<script id="(bwEngineBlock|bwAppBlock)" src="(assets\/js\/[^"]+)"><\/script>/g, (m, id, src)=> '<script id="' + id + '">\n' + real.call(fs, path.join(ROOT, src), 'utf8') + '\n</script>');
}
if(!fs.__bwBuiltPatched && !process.env.BW_RAW_PAGE){
  fs.__bwBuiltPatched = true; fs.readFileSync.real = real; // tests that need the raw page read it through fs.readFileSync.real
  fs.readFileSync = function(p, opt){
    try{ if(typeof p === 'string' && path.resolve(p) === path.join(ROOT, 'index.html') && opt && (opt === 'utf8' || opt.encoding === 'utf8')) return readBuilt(p); }catch(e){}
    return real.apply(fs, arguments);
  };
}
module.exports = { readBuilt, ROOT };
