// 2026-12-16 (package SHRINK2): docs/balance keeps its measure files as .gz (161 MB -> ~25 MB tracked). A node process that loads this
// (node -r ./tools/lib/gzfs.js, or tests/run.js, which preloads it) reads "<file>" from "<file>.gz" when only the .gz is there:
// readFileSync / readFile / existsSync / statSync / readdirSync (a listing shows "x.json" for "x.json.gz") under docs/balance.
// Writes are untouched: a tool that writes a plain file next to a .gz makes the plain file win (the newer measure).
'use strict';
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const ex = fs.existsSync; // the original, kept for gz() (fs.existsSync is wrapped below)
if (!fs.__gzfs) {
  fs.__gzfs = true;
  const BAL = path.sep + 'docs' + path.sep + 'balance' + path.sep;
  const gz = p => { if (typeof p !== 'string' || !p.includes('docs' + path.sep + 'balance') && !p.includes('docs/balance')) return null;
    const a = path.resolve(p); return (a.includes(BAL) && !a.endsWith('.gz') && !ex(a) && ex(a + '.gz')) ? a + '.gz' : null; };
  const wrap = (name, fn) => { const o = fs[name]; fs[name] = function (p, ...r) { const g = gz(p); return g ? fn(o, g, p, r) : o.call(this, p, ...r); }; fs[name].real = o.real; }; // .real: tests/lib/built-page.js keeps the raw reader there
  const enc = r => typeof r[0] === 'string' ? r[0] : r[0] && r[0].encoding;
  const un = (g, r) => { const b = zlib.gunzipSync(fs.readFileSync(g)); return enc(r) ? b.toString(enc(r)) : b; };
  wrap('readFileSync', (o, g, p, r) => un(g, r));
  wrap('statSync', (o, g, p, r) => o(g, ...r)); // a gz-only file reports the compressed size
  wrap('lstatSync', (o, g, p, r) => o(g, ...r));
  wrap('accessSync', (o, g, p, r) => o(g, ...r));
  wrap('copyFileSync', (o, g, p, r) => fs.writeFileSync(r[0], zlib.gunzipSync(fs.readFileSync(g)))); // 2026-12-25 (TESTDEBT7): skill-combos copies its setups
  const rf = fs.readFile; fs.readFile = function (p, ...r) { const g = gz(p), cb = r.pop(); if (!g) return rf.call(this, p, ...r, cb);
    fs.readFile(g, (e, b) => { if (e) return cb(e); try { const u = zlib.gunzipSync(b); cb(null, enc(r) ? u.toString(enc(r)) : u); } catch (x) { cb(x); } }); };
  fs.existsSync = p => ex(p) || !!gz(p);
  // appending to a gz-only file: unzip it to the plain name first, so the plain file holds every row and never hides the .gz rows
  const ap = fs.appendFileSync; fs.appendFileSync = function (p, ...r) { const g = gz(p); if (g) fs.writeFileSync(p, zlib.gunzipSync(fs.readFileSync(g))); return ap.call(this, p, ...r); };
  const rd = fs.readdirSync; fs.readdirSync = function (p, ...r) { const out = rd.call(this, p, ...r);
    if (typeof p !== 'string' || !path.resolve(p).includes(BAL.slice(0, -1)) || r[0] && r[0].withFileTypes) return out;
    const set = new Set(out.filter(n => !(typeof n === 'string' && n.endsWith('.gz')))); out.forEach(n => { if (typeof n === 'string' && n.endsWith('.gz')) set.add(n.slice(0, -3)); }); return [...set].sort(); };
}
