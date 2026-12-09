#!/usr/bin/env node
'use strict';
// 2026-12-09 (package CODEAI1): Semgrep took over 12 minutes and 2.5 GB on arena_app.js (9 MB) without finishing, so run.sh scans it in parts cut at
// top-level statement boundaries (acorn, whole lines, so line numbers map back exactly) and rewrites the findings to the real file and line.
//   node tools/codehealth/chunks.js split <file> <dir> [kb=400]  -> <dir>/<name>.partNN.js and <dir>/chunks.json
//   node tools/codehealth/chunks.js remap <semgrep.json> <dir>    -> path and lines rewritten in place
const L = require('../audit/lib'), {fs, path} = L;
const [mode, a, dir, kb = '400'] = process.argv.slice(2);

function split(file, outDir, limit){
  const text = L.rawRead.call(fs, path.resolve(L.ROOT, file), 'utf8');
  const ast = L.req('acorn').parse(text, {ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true, allowReturnOutsideFunction: true});
  const cuts = [0];
  for(const st of ast.body){ const ls = text.lastIndexOf('\n', st.start - 1) + 1; // cut only where the statement starts its own line
    if(st.start - cuts[cuts.length - 1] > limit && !text.slice(ls, st.start).trim()) cuts.push(ls); }
  fs.mkdirSync(outDir, {recursive: true});
  const parts = [], base = path.basename(file, '.js'); let line0 = 0;
  cuts.forEach((c, i)=>{ const body = text.slice(c, cuts[i + 1] === undefined ? text.length : cuts[i + 1]), p = path.join(outDir, `${base}.part${String(i).padStart(2, '0')}.js`);
    fs.writeFileSync(p, body); parts.push({part: p, src: file, line0}); line0 += (body.match(/\n/g) || []).length; });
  fs.writeFileSync(path.join(outDir, 'chunks.json'), JSON.stringify({parts}, null, 1));
  return parts;
}

function remap(json, outDir){
  const {parts} = JSON.parse(fs.readFileSync(path.join(outDir, 'chunks.json'), 'utf8')), by = new Map(parts.map(p=> [path.resolve(p.part), p]));
  const r = JSON.parse(fs.readFileSync(json, 'utf8')), fix = o=>{ const p = o && o.path && by.get(path.resolve(o.path)); if(!p) return;
    o.path = p.src; for(const k of ['start', 'end']) if(o[k] && o[k].line) o[k].line += p.line0; };
  (r.results || []).forEach(fix); (r.errors || []).forEach(e=>{ fix(e); (e.spans || []).forEach(s=>{ const p = s.file && by.get(path.resolve(s.file)); if(p){ s.file = p.src; s.start.line += p.line0; s.end.line += p.line0; } }); });
  fs.writeFileSync(json, JSON.stringify(r));
}

module.exports = {split, remap};
if(require.main === module){
  if(mode === 'split') console.log(`chunks: ${split(a, dir, +kb * 1024).length} parts of ${a} in ${dir}`);
  else if(mode === 'remap') remap(a, dir);
  else { console.error('usage: chunks.js split <file> <dir> [kb] | remap <semgrep.json> <dir>'); process.exit(2); }
}
