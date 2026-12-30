// 2026-12-05 (package PERF1205d): the shipped index.html names its engine and app scripts as external files (assets/js/<name>.<hash>.js, stripped of comments), so a test that greps the built page's text needs them put back in place. readBuilt() returns the page with each of those script tags
// replaced by an inline script of the file's text (what the page held before PERF1205d, minus comments). Requiring this file with
// `node -r ./tests/lib/built-page.js` (tests/run.js does) also makes fs.readFileSync of <repo>/index.html return that text.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const real = fs.readFileSync;
function readBuilt(file){
  const html = real.call(fs, file || path.join(ROOT, 'index.html'), 'utf8');
  // 2026-12-07 (package AUDIT2): the app loads its two big tables (skill costs, reference decks) from assets/js data files on first use; a test that evaluates the page text gets them inline ahead of the app, so they are there from the start
  const data = fs.readdirSync(path.join(ROOT, 'assets/js')).filter(f=> /^(skill-costs|ref-decks)\.[0-9a-f]+\.js$/.test(f)).map(f=> '<script>\n' + real.call(fs, path.join(ROOT, 'assets/js', f), 'utf8') + '\n</script>').join('\n');
  // 2026-12-09 (package LOAD2): the deferred screen groups (assets/js/grp-<name>.<hash>.js) go behind the app text, in the same script: their function declarations replace the app's stubs, so a test that reads or evaluates the page sees the whole app
  const groups = fs.readdirSync(path.join(ROOT, 'assets/js')).filter(f=> /^grp-(?!vfxreel).*\.[0-9a-f]+\.js$/.test(f)) /* 2026-12-25 (VFXREEL1): not the Admin effects reel, it is the Effects Lab's demos, no part of the app */ .map(f=> '\n' + real.call(fs, path.join(ROOT, 'assets/js', f), 'utf8')).join('');
  // 2026-12-30 (package OPT1): the admin tables and the PRO fights go back where the page's source has them, so a test sees the same text as before
  const tables = {}; for(const f of fs.readdirSync(path.join(ROOT, 'assets/js')).filter(f=> /^(admin-data|pro-fights)\.[0-9a-f]+\.js$/.test(f))){ const w = {}; new Function('window', real.call(fs, path.join(ROOT, 'assets/js', f), 'utf8'))(w); Object.assign(tables, w.__BW_DATA); }
  const fill = text=> text.replace(/bwDataInit\('(admin-data|pro-fights)', '(\w+)'\)/g, (m, file, name)=> JSON.stringify(tables[file][name]));
  return html.replace(/(<script id="bwAppBlock")/, data + '\n$1').replace(/<script id="(bwEngineBlock|bwAppBlock)" src="(assets\/js\/[^"]+)"><\/script>/g, (m, id, src)=> '<script id="' + id + '">\n' + fill(real.call(fs, path.join(ROOT, src), 'utf8')) + (id === 'bwAppBlock' ? groups : '') + '\n</script>');
}
if(!fs.__bwBuiltPatched && !process.env.BW_RAW_PAGE){
  fs.__bwBuiltPatched = true;
  fs.readFileSync = function(p, opt){
    try{ if(typeof p === 'string' && path.resolve(p) === path.join(ROOT, 'index.html') && opt && (opt === 'utf8' || opt.encoding === 'utf8')) return readBuilt(p); }catch(e){}
    return real.apply(fs, arguments);
  };
  fs.readFileSync.real = real; // tests that need the raw page read it through fs.readFileSync.real
}
module.exports = { readBuilt, ROOT };
