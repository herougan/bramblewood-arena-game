#!/usr/bin/env node
// 2026-12-05 (package PERF1205d): strips comments (and the blank / trailing-space lines they leave; with --indent, leading indentation too) from a classic script on stdin, to stdout.
// Nothing else changes: same tokens, same quotes, same spacing inside a line, no renaming, so function names, messages and the tests that read the built page's
// text still match. Comment ranges come from acorn (exact: strings, template text and regex literals are never touched; template / string text is also
// left alone by the indentation pass). Needs acorn: `npm install --prefix tools acorn`, or it is found in NODE_PATH / /opt/npm-tools.
'use strict';
const fs = require('fs');
function load(){ for(const p of ['acorn', process.cwd() + '/tools/node_modules/acorn', __dirname + '/../node_modules/acorn', '/opt/npm-tools/node_modules/acorn']){ try{ return require(p); }catch(e){} } throw new Error('acorn not found (npm install --prefix tools acorn)'); }
const acorn = load();
const src = fs.readFileSync(0, 'utf8'), indent = process.argv.includes('--indent');
const cuts = [], keep = []; // comment ranges; string / template ranges (their inside is data)
acorn.parse(src, {ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true, allowHashBang: true,
  onComment: (block, text, s, e)=> cuts.push([s, e, block && text.indexOf('\n') >= 0 || !block]),
  onToken: t=>{ if(t.type.label === 'template' || t.type.label === 'string' || t.type.label === 'regexp') keep.push([t.start, t.end]); }});
let out = '', at = 0;
for(const [s, e, nl] of cuts){ out += src.slice(at, s) + (nl ? '\n' : ' '); at = e; if(!nl) continue; /* a line comment ends before its newline: the newline stays, ours is the same */ if(src[e - 1] !== '\n' && src[e] === '\n') at = e; }
out += src.slice(at);
if(true){ // second pass on the comment-free text: re-find string / template ranges there, then trim lines that start outside them
  const k2 = []; acorn.parse(out, {ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true, allowHashBang: true, onToken: t=>{ if(t.type.label === 'template' || t.type.label === 'string') k2.push([t.start, t.end]); }});
  let i = 0, p = 0, r = ''; const lines = out.split('\n'); let pos = 0, kk = 0;
  for(const ln of lines){ const start = pos; pos += ln.length + 1;
    while(kk < k2.length && k2[kk][1] <= start) kk++;
    const inside = kk < k2.length && k2[kk][0] < start; // the line starts inside a string / template
    const t = inside ? ln : (indent ? ln.replace(/^\s+/, '') : ln).replace(/\s+$/, '');
    if(!inside && !t) continue; r += t + '\n'; }
  out = r;
}
process.stdout.write(out);
