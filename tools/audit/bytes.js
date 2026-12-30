'use strict';
// 2026-12-06 (package AUDIT1): what the shipped files weigh (cheap: no browser), and who owns the bytes inside the built scripts (top-level statements, by acorn).
const L = require('./lib');
const {fs, path, ROOT, zlib} = L;
const kind = f=> /^app(f\d+)?\./.test(f) ? 'app' /* 2026-12-30 (OPT1): the app and its function files are one budget */ : /^engine-text\./.test(f) ? 'engine-text' : /^engine\./.test(f) ? 'engine' : /^(skill-costs|ref-decks|admin-data|pro-fights|grp-[a-z0-9]+|core|fx(-[a-h])?|boardfx|ui|texts|screens|cards|tables|lib-[a-z]+)\./.test(f) ? f.split('.')[0] : 'other' /* 2026-12-07 (AUDIT2): the lazy data files; 2026-12-09 (LOAD2): and the screen groups */;
function sizes(){
  const o = {}, idx = L.rawRead.call(fs, path.join(ROOT, 'index.html')); o['index.html'] = idx.length;
  const dir = path.join(ROOT, 'assets/js'); if(fs.existsSync(dir)) for(const f of fs.readdirSync(dir)) { const k = 'assets/js/' + kind(f); o[k] = (o[k] || 0) + fs.statSync(path.join(dir, f)).size; }
  for(const f of fs.readdirSync(ROOT)) if(/^page\d+\.[0-9a-f]+\.css$/.test(f)) o['page.css'] = (o['page.css'] || 0) + fs.statSync(path.join(ROOT, f)).size; // 2026-12-31 (OPT1 review): the style sheets
  return o;
}
function page(){ // what index.html is made of
  const t = L.rawRead.call(fs, path.join(ROOT, 'index.html'), 'utf8'); let css = 0, js = 0, json = 0;
  for(const m of t.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) css += m[1].length;
  for(const m of t.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){ if(/application\/json|ld\+json/.test(m[1])) json += m[2].length; else js += m[2].length; }
  return {total: t.length, inline_css: css, inline_js: js, inline_json: json, html_and_svg: t.length - css - js - json, gzip: zlib.gzipSync(t, {level: 9}).length, brotli: zlib.brotliCompressSync(t).length};
}
function langPacks(){ const d = path.join(ROOT, 'assets/lang'); if(!fs.existsSync(d)) return null; const a = fs.readdirSync(d).map(f=> [f, fs.statSync(path.join(d, f)).size]); return {files: a.length, total: a.reduce((s, x)=> s + x[1], 0), largest: a.sort((x, y)=> y[1] - x[1])[0]}; }
function dirBytes(sub){ let n = 0, c = 0; (function w(d){ for(const e of fs.readdirSync(d, {withFileTypes: true})){ const p = path.join(d, e.name); if(e.isDirectory()) w(p); else { n += fs.statSync(p).size; c++; } } })(path.join(ROOT, sub)); return {files: c, bytes: n}; }
function owners(){ // top 15 top-level statements of the built engine / app by bytes
  const acorn = L.req('acorn'), dir = path.join(ROOT, 'assets/js'), res = [];
  for(const f of fs.readdirSync(dir)){ if(kind(f) !== 'app' && kind(f) !== 'engine') continue; const t = L.rawRead.call(fs, path.join(dir, f), 'utf8'), ast = acorn.parse(t, {ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true, allowHashBang: true});
    const kinds = {functions: 0, data_literals: 0, other: 0};
    for(const n of ast.body){ const b = n.end - n.start; let name = n.type, k = 'other';
      if(n.type === 'FunctionDeclaration'){ name = 'function ' + n.id.name; k = 'functions'; }
      else if(n.type === 'VariableDeclaration'){ const d = n.declarations[0]; name = n.kind + ' ' + (d.id.name || '(pattern)'); k = d.init && /Object|Array|Literal|Template|Binary|Call/.test(d.init.type) && !/Function/.test(d.init.type) ? 'data_literals' : 'functions'; if(d.init && /Function/.test(d.init.type)) k = 'functions'; }
      else if(n.type === 'ExpressionStatement' && n.expression.type === 'CallExpression'){ name = 'call ' + t.slice(n.start, n.start + 50).replace(/\s+/g, ' '); }
      kinds[k] += b; res.push({script: kind(f), name, kb: Math.round(b / 102.4) / 10}); }
    res.push({script: kind(f), name: '(summary)', kb: 0, kinds}); }
  const top = res.filter(r=> r.name !== '(summary)').sort((a, b)=> b.kb - a.kb).slice(0, 15);
  return {top15_statements: top, split: res.filter(r=> r.name === '(summary)').map(r=> ({script: r.script, kb: Object.fromEntries(Object.entries(r.kinds).map(([k, v])=> [k, Math.round(v / 1024)]))}))};
}
module.exports = {sizes, page, langPacks, dirBytes, owners};
