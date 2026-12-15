#!/usr/bin/env node
// 2026-12-15 (package LAG1, owner 12-14 23:12 "optimise ... in stages"; PERFSCAN1's two worst slowdowns plus the Home first open). Counted checks:
//   1. the card-data hash through SubtleCrypto (cardDataHashAsync) equals the JS sha256 one, with non-ASCII text and pool rows, and the version check uses it first
//   2. mapCanvasGap reads innerWidth at most every 250 ms (counted over 600 calls), still 48 under 768 px / below High and 32 wide at High
//   3. boardSnapGuard: busy cards are not measured, every rect is read before the first gsap write, a calm board is checked every 3rd frame, a wake restores the full rate
//   4. the mote canvas reads the viewport on resize only; the pack opener's cues are warmed in idle slices; the opener's focus waits one frame
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); return !!c; };
const A = rd('arena_app.js');

// ---- 1. the hash
(async()=>{
  const I = require(path.join(ROOT, 'bramblewood-integrity.js'));
  const defs = {a: {id: 'a', name: 'é ü 日本 🐦', hp: 3, effects: {x: 1}}, b: {id: 'b', hp: 2, pool: true}, c: {id: 'c', list: [1, 2, {k: 'v'}]}};
  const sync = I.cardDataHash(defs), asy = await I.cardDataHashAsync(defs);
  ok(typeof I.cardDataHashAsync === 'function' && /^[0-9a-f]{64}$/.test(asy) && asy === sync, 'integrity: the SubtleCrypto hash equals the JS one');
  ok(I.cardDataHash([{id: 'z', hp: 1}]) === require('crypto').createHash('sha256').update(I.stableStringify([{id: 'z', hp: 1}])).digest('hex'), 'integrity: cardDataHash is still sha256 of the stable text');
  ok(/async function checkGameVersion\(force\)\{[^\n]*\n[^\n]*\n\s*if\(_baselineHash === null && IntegrityM && IntegrityM\.cardDataHashAsync\)/.test(A), 'app: the version check hashes natively first');

  // ---- 2. mapCanvasGap
  const i0 = A.indexOf('let mapGapAt = '), i1 = A.indexOf('\n', A.indexOf('function mapCanvasGap()'));
  ok(i0 > 0 && i1 > i0, 'app: mapCanvasGap with its cache');
  const mk = (w, lvl)=>{ const c = {reads: 0, now: 0, FX_ORDER: ['none', 'low', 'med', 'high'], fxLevelShown: ()=> lvl, performance: {now: ()=> c.now}};
    Object.defineProperty(c, 'innerWidth', {get(){ c.reads++; return w; }}); vm.createContext(c); vm.runInContext(A.slice(i0, i1) + '\nthis.gap = mapCanvasGap;', c); return c; };
  let c = mk(1366, 'high'); let g = 0; for(let i = 0; i < 600; i++){ c.now = i * 16.7; g = c.gap(); }
  ok(g === 32 && c.reads <= 41 && c.reads >= 30, `mapCanvasGap: 600 frames (10 s) read innerWidth ${c.reads} times (was 600), 32 ms at High`);
  c = mk(390, 'high'); ok(c.gap() === 48, 'mapCanvasGap: 48 under 768 px'); c = mk(1366, 'med'); ok(c.gap() === 48, 'mapCanvasGap: 48 below High'); c.fxLevelShown = ()=> 'high'; ok(c.gap() === 32, 'mapCanvasGap: the Effects level is read fresh');
  c = mk(1366, 'high'); c.gap(); c.now = 300; ok(c.gap() === 32 && c.reads === 2, 'mapCanvasGap: asked again after 250 ms');

  // ---- 3. the snap guard
  const g0 = A.indexOf('(function boardSnapGuard(){'), g1 = A.indexOf('function settleStrayBoardCards'), G = A.slice(g0, g1), T = G.slice(G.indexOf('function tick(){'));
  const firstWrite = Math.min(...['gsap.fromTo(', 'gsap.to('].map(s=> T.indexOf(s)).filter(x=> x >= 0)), lastRead = Math.max(T.lastIndexOf('getBoundingClientRect()'), T.lastIndexOf("gsap.getProperty("));
  ok(lastRead > 0 && lastRead < firstWrite, 'snap guard: every rect and gsap property is read before the first write');
  ok(/if\(busy\)\{ last\.set\(el, \{x:0, y:0, w:0, busy:true\}\); return; \}/.test(T) && (T.match(/if\(busy\)\{ last\.set/g) || []).length === 2, 'snap guard: a busy hand tile / board card is not measured');
  ok(/if\(now > calmAt && \(\+\+nFrame % 3\)\) return;/.test(T) && /window\.snapGuardWake = \(\)=>\{ wake0\(\); calmAt = performance\.now\(\) \+ 1000;(?: castleStale = true;)? \}/.test(G), 'snap guard: every 3rd frame once a second has passed without a wake');
  ok(/gsap\.fromTo\(el, \{x:dx, y:dy\}/.test(T) && /gsap\.fromTo\(el, \{x:dx\}, \{x:0/.test(T) && /gsap\.to\(el, \{x:0, y:0, duration: Math\.min\(\.24/.test(T), 'snap guard: the three glides are as they were');

  // ---- 4. the rest
  const at = A.indexOf('function setAtmosphere('), AT = A.slice(at, A.indexOf('try{ if(loadAtmosphere()!==\'off\')', at));
  const fr = AT.slice(AT.indexOf('const frame = t=>'));
  ok(/let VW = innerWidth, VH = innerHeight;/.test(AT) && !/innerWidth|innerHeight/.test(fr), 'mote canvas: the frame never reads innerWidth / innerHeight');
  ok(/WARM\.push\(\(\)=>\{ K\.pickup\(\); K\.cardFlip\(\);/.test(A) && /K\.packReveal\(12\); K\.packReveal\(12\);/.test(A), 'sound: the opener cues are warmed');
  ok(/requestAnimationFrame\(\(\)=>\{ if\(strip\.isConnected\) strip\.focus\(\{preventScroll:true\}\); \}\);/.test(A), 'opener: focus after the first frame');
  ok(/Package LAG1/.test(rd('docs/CHANGELOG.md')) && /tests\/lag1-2026-12-15\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG and run-all.sh name the package');
  console.log(fail ? `lag1: ${fail} of ${n} FAILED` : `lag1: all ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
