#!/usr/bin/env node
// 2026-12-09 (package LOAD2): cuts whole groups of top-level functions out of the app script into deferred scripts (assets/js/grp-<name>.<hash>.js, loaded on first use by ensureGroup in arena_app.js).
// usage: split_groups.js <app.js> <rest.txt> <groups.json> > out.json    (rest = every other script and the page: names used there count as outside uses)
// A group = its seed functions plus every function only they use. A name still used from outside (a function body, the page, another script) stays behind as a stub that loads
// the group, then calls the real one. A name used by top-level code (run at boot) cannot move: it is dropped from the group, and so is whatever only it held.
// The one allowed top-level use is `NAME = bwGate(...)`: the statement is kept and also repeated after the group's functions. Needs acorn (NODE_PATH or /opt/npm-tools).
'use strict';
const fs = require('fs');
function load(){ for(const p of ['acorn', __dirname + '/../node_modules/acorn', '/opt/npm-tools/node_modules/acorn']){ try{ return require(p); }catch(e){} } throw new Error('acorn not found'); }
const acorn = load();
const [appFile, restFile, cfgFile] = process.argv.slice(2);
// topOk: names whose only top-level uses (besides bwGate lines) were read by hand and sit inside event listeners that run after boot
const src = fs.readFileSync(appFile, 'utf8'), rest = fs.readFileSync(restFile, 'utf8'), CFG = JSON.parse(fs.readFileSync(cfgFile, 'utf8')), cfg = CFG.groups, topOk = new Set(CFG.topOk || []);
const comments = [];
const ast = acorn.parse(src, {ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true, allowHashBang: true, onComment: (b, t, s0, e0)=> comments.push([s0, e0])});
let scan = '', sat = 0; for(const [s0, e0] of comments){ scan += src.slice(sat, s0) + ' '.repeat(e0 - s0); sat = e0; } scan += src.slice(sat); // a name in a comment is not a use
const tops = ast.body.map(n=> ({start: n.start, end: n.end, name: n.type === 'FunctionDeclaration' ? n.id.name : null, n}));
const fns = tops.filter(t=> t.name), byName = new Map(fns.map(f=> [f.name, f]));
const owner = off=>{ let lo = 0, hi = tops.length - 1; while(lo <= hi){ const m = (lo + hi) >> 1; if(tops[m].end <= off) lo = m + 1; else if(tops[m].start > off) hi = m - 1; else return tops[m]; } return null; };
const refs = new Map(); const R = n=>{ let r = refs.get(n); if(!r){ r = {fn: new Set(), top: [], ext: false}; refs.set(n, r); } return r; };
let m; const re = /[A-Za-z_$][\w$]*/g;
while((m = re.exec(scan))){ const nm = m[0]; if(!byName.has(nm)) continue; const o = owner(m.index); if(!o) continue; if(o.name){ if(o.name !== nm) R(nm).fn.add(o.name); } else R(nm).top.push(o); }
re.lastIndex = 0; while((m = re.exec(rest))){ if(byName.has(m[0])) R(m[0]).ext = true; }
const testNames = new Set(CFG.testCalls || []); // names the tests / tools/shot.py call from a page: they stay stubs (testCalls in the config), but do not keep a function out of its group
// a top-level `NAME = bwGate(...)` statement is allowed
const gateStmt = (t, nm)=> t.n.type === 'ExpressionStatement' && t.n.expression.type === 'AssignmentExpression' && t.n.expression.left.type === 'Identifier' && t.n.expression.left.name === nm && t.n.expression.right.type === 'CallExpression' && t.n.expression.right.callee.name === 'bwGate';
const out = {groups: {}, report: {}}; const taken = new Set(); const cuts = [];
for(const [gname, seeds] of Object.entries(cfg)){
  const banned = new Set(), kept = [];
  for(const s of seeds) if(!byName.has(s)) throw new Error('group ' + gname + ': no top-level function ' + s);
  let G;
  for(;;){
    G = new Set(seeds.filter(s=> !banned.has(s) && !taken.has(s)));
    for(let ch = true; ch;){ ch = false; for(const f of fns){ if(G.has(f.name) || banned.has(f.name) || taken.has(f.name)) continue; const r = refs.get(f.name); if(!r || r.ext || r.top.length || !r.fn.size) continue; if([...r.fn].every(x=> G.has(x))){ G.add(f.name); ch = true; } } }
    const bad = [...G].filter(n=>{ const r = refs.get(n); return r && !topOk.has(n) && r.top.some(t=> !gateStmt(t, n)); });
    if(!bad.length) break; for(const b of bad){ banned.add(b); kept.push(b); }
  }
  const entries = [...G].filter(n=>{ const r = refs.get(n); return testNames.has(n) || r && (r.ext || r.top.length || [...r.fn].some(x=> !G.has(x))); });
  const gates = []; for(const n of entries){ const r = refs.get(n); for(const t of r.top) if(gateStmt(t, n)) gates.push(t); }
  const uniq = [...new Set(gates)];
  let body = ''; let bytes = 0;
  for(const f of fns.filter(f=> G.has(f.name))){ // doc comments right above the function stay with it (they sit between the previous statement and this one)
    body += src.slice(f.start, f.end) + '\n'; bytes += f.end - f.start;
    cuts.push({s: f.start, e: f.end, text: entries.includes(f.name) ? 'function ' + f.name + '(){ return ensureGroup(' + JSON.stringify(gname) + ').then(()=> ' + f.name + '.apply(this, arguments)); }' : ''});
    taken.add(f.name);
  }
  body += uniq.map(t=> src.slice(t.start, t.end)).join('\n') + (uniq.length ? '\n' : '');
  out.groups[gname] = body; out.report[gname] = {functions: G.size, bytes, entries, droppedFromGroup: kept};
}
cuts.sort((a, b)=> a.s - b.s); let app = '', at = 0; for(const c of cuts){ app += src.slice(at, c.s) + c.text; at = c.e; } app += src.slice(at);
out.app = app; process.stdout.write(JSON.stringify(out));
