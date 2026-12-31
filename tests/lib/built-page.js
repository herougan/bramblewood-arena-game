// 2026-12-05 (package PERF1205d): the shipped index.html names its engine and app scripts as external files (assets/js/<name>.<hash>.js, stripped of comments), so a test that greps the built page's text needs them put back in place. readBuilt() returns the page with each of those script tags
// replaced by an inline script of the file's text (what the page held before PERF1205d, minus comments). Requiring this file with
// `node -r ./tests/lib/built-page.js` (tests/run.js does) also makes fs.readFileSync of <repo>/index.html return that text.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const real = fs.readFileSync;
const AJ = path.join(ROOT, 'assets/js');
const js = re=> fs.readdirSync(AJ).filter(f=> re.test(f));
const text = f=> real.call(fs, path.join(AJ, f), 'utf8');
function dataFile(re){ const w = {}; for(const f of js(re)) new Function('window', text(f))(w); return w; }
// 2026-12-30 (package OPT1): the app script is cut into files (tools/build/pieces.py); this puts it back as one text, with its tables and build id in place
function appText(opt){
  const O = JSON.parse(real.call(fs, path.join(ROOT, 'tests/lib/built-order.json'), 'utf8')), idx = real.call(fs, path.join(ROOT, 'index.html'), 'utf8');
  const files = O.files.map(n=>{ const m = idx.match(new RegExp('"assets/js/(' + n + '\\.[0-9a-f]+\\.js)"')); if(!m) throw new Error('built-page: index.html names no ' + n + ' file (rebuild)'); return text(m[1]).replace(/^if\(window\.__bwMissing\)throw[^\n]*\n/, ''); }); // 2026-12-31 (OPT1): without the app file's guard line
  const at = files.map(()=> 0); let out = '';
  for(const [i, len] of O.order){ out += files[i].slice(at[i], at[i] + len); at[i] += len + (/^app(lc)?$/.test(O.files[i]) ? 1 : 0); }
  if(opt && opt.raw) return out;
  const J = dataFile(/^(cards|tables)\.[0-9a-f]+\.js$/).__BW_J, T = dataFile(/^(admin-data|pro-fights)\.[0-9a-f]+\.js$/).__BW_DATA;
  const B = idx.match(/<script id="bwBuild">const BUILD_ID="(\w+)",BUILD_CARD_HASH="(\w*)",__BW_URLS=(\{.*\});<\/script>/), urls = JSON.parse(B[3]);
  return "const BUILD_ID='" + B[1] + "', BUILD_CARD_HASH='" + B[2] + "';\n" + out
    .replace(/__BW_J\.(\w+)/g, (m, k)=> JSON.stringify(J[k])).replace(/__BW_URLS\.(data|group)/g, (m, k)=> JSON.stringify(urls[k]))
    .replace(/bwDataInit\('(admin-data|pro-fights)', '(\w+)'\)/g, (m, file, name)=> JSON.stringify(T[file][name]))
    + '\n' + js(/^boardfx\./).map(text).join('\n');
}
function readBuilt(file){
  let html = real.call(fs, file || path.join(ROOT, 'index.html'), 'utf8');
  if(!/<script id="bwAppBlock" src=/.test(html)) return html;
  const script = t=> '<script>\n' + t + '\n</script>';
  // the style blocks and libraries, back in the page
  html = html.replace(/<link rel="stylesheet"([^>]*?) href="(page\d+\.[0-9a-f]+\.css)" onerror="bwPartMissing\(this\)">(<style data-vars>([\s\S]*?)<\/style>)?/g,
    (m, attrs, href, v, vars)=> '<style' + attrs + '>' + real.call(fs, path.join(ROOT, href), 'utf8') + (vars || '') + '</style>');
  html = html.replace(/<script src="assets\/js\/(lib-[^"]+)" onerror="bwPartMissing\(this\)"><\/script>/g, (m, f)=> script(text(f)));
  // 2026-12-31 (OPT15): the late screens' rules, back where they stood (the late "style" file does it in the browser)
  for(const part of ['style', 'style2']){ const f = js(new RegExp('^late-' + part + '\\.'))[0], RE = new RegExp('<style([^>]*) data-late="' + part + '">([\\s\\S]*?)</style>', 'g'), els = [...html.matchAll(RE)].map(m=> ({textContent: m[2], removeAttribute(){}})); let i = 0; if(f && els.length){
    new Function('document', '__bwLateIn', text(f))({querySelectorAll: ()=> els}, {}); html = html.replace(RE, (m, attrs)=> '<style' + attrs + '>' + els[i++].textContent + '</style>'); } }
  // the engine block
  const E = /<script id="bwEngineBlock" src="assets\/js\/([^"]+)"[^>]*><\/script>((?:\n<script src="assets\/js\/[^"]+"[^>]*><\/script>)*)/;
  html = html.replace(E, (m, first, rest)=> '<script id="bwEngineBlock">\n' + [first].concat([...rest.matchAll(/src="assets\/js\/([^"]+)"/g)].map(x=> x[1])).flatMap(f=> /^fx\./.test(f) ? [f].concat(js(/^fx-[a-h]\./).sort()) : [f]) /* 2026-12-31 (OPT9): the late effect files, back in their place */.map(text).concat(['var __bwLateIn = {};'], ['words', 'engine', 'core', 'fx', 'screens', 'mods' /* 2027-01-01 (OPT21) */, 'flip'].flatMap(p=> js(new RegExp('^late-' + p + '\\.')).map(text))) /* 2026-12-31 (OPT5 B2): what is read after the loading screen, back in the block */.join('\n') + '\n</script>').replace(/<script id="bwLateBoot">[\s\S]*?<\/script>/, '');
  // 2026-12-07 (package AUDIT2): the app loads its two big tables (skill costs, reference decks) from assets/js data files on first use; a test that evaluates the page text gets them inline ahead of the app, so they are there from the start
  const data = js(/^(skill-costs|ref-decks)\.[0-9a-f]+\.js$/).map(f=> script(text(f))).join('\n');
  // 2026-12-09 (package LOAD2): the deferred screen groups (assets/js/grp-<name>.<hash>.js) go behind the app text, in the same script: their function declarations replace the app's stubs, so a test that reads or evaluates the page sees the whole app
  const groups = js(/^grp-(?!vfxreel).*\.[0-9a-f]+\.js$/) /* 2026-12-25 (VFXREEL1): not the Admin effects reel, it is the Effects Lab's demos, no part of the app */ .map(f=> '\n' + text(f)).join('');
  const block = '<script id="bwAppBlock">\n' + appText() + groups + '\n</script>';
  html = html.replace(/<script id="bwBuild">[\s\S]*?<\/script>[\s\S]*<script id="bwAppBlock" src=[^>]*><\/script>/, ()=> data + '\n' + block);
  return html;
}
if(!fs.__bwBuiltPatched && !process.env.BW_RAW_PAGE){
  fs.__bwBuiltPatched = true;
  fs.readFileSync = function(p, opt){
    try{ if(typeof p === 'string' && path.resolve(p) === path.join(ROOT, 'index.html') && opt && (opt === 'utf8' || opt.encoding === 'utf8')) return readBuilt(p); }catch(e){}
    return real.apply(fs, arguments);
  };
  fs.readFileSync.real = real; // tests that need the raw page read it through fs.readFileSync.real
}
module.exports = { readBuilt, appText, ROOT };
