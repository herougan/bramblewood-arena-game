#!/usr/bin/env node
// 2026-12-16 (package MODESWEEP1, owner 12-16 08:20: "game modes are all bug free"): counted checks for the bugs the mode sweep found
// (tools/modesweep/sweep.js is the browser sweep; it runs on GitHub, .github/workflows/modesweep.yml).
//   1. no browser confirm() / alert() / prompt() in a player's flow (log out, guild leave, market buy, Autobattler abandon, login, opponent left,
//      saved async match, raid points, card snapshot): an on-page bwAsk / toast instead (style guide: confirmations are on the page)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); return !!c; };
const A = rd('arena_app.js');
const fnSrc = name=>{ const i = A.search(new RegExp('\\n(async )?function ' + name + '\\(')); if(i < 0) return ''; let d = 0; const j = A.indexOf('{', A.indexOf(')', i));
  for(let k = j; k < A.length; k++){ if(A[k] === '{') d++; else if(A[k] === '}'){ d--; if(!d) return A.slice(i, k + 1); } } return ''; };
const native = /(^|[^.\w])(confirm|alert|prompt)\(/;
ok(/function bwAsk\(/.test(A) && /bwConfirm\(\{title/.test(fnSrc('bwAsk')), '1. bwAsk is an on-page confirm built on bwConfirm');
for(const f of ['handlePeerAbandoned', 'resumeAsyncMatch', 'startRaidMatch']) ok(!native.test(fnSrc(f)), '1. ' + f + ' uses no native dialog');
for(const [label, needle] of [['log out', "dialog.log-out-your-progress-is-saved"], ['sign out', "dialog.sign-out-your-progress-is-saved"], ['guild leave', "dialog.leave-you-can-rejoin-or-found"], ['market buy', "dialog.buy-for"],
  ['Autobattler abandon', "dialog.abandon-this-run-you-keep-the"], ['login', "dialog.logging-in-loads-that-account-s"]]){
  const i = A.indexOf(needle), line = A.slice(A.lastIndexOf('\n', i) + 1, A.indexOf('\n', i)); ok(i > 0 && /bwAsk\(/.test(line) && !/[^w]confirm\(/.test(line.replace(/bwConfirm\(/g, '')), '1. ' + label + ' asks on the page'); }
ok(!/alert\(TX\('dialog\.couldn-t-find-what-this-card'\)\)/.test(A), '1. the missing card snapshot is a toast');
// 2. the room code and the friend code copy through bwCopy: "copied" only after the browser said yes, the text itself when it refused
ok(/function bwCopy\(/.test(A) && /\.then\(\(\)=> showToast\(okText, 'ok'\), bad\)/.test(fnSrc('bwCopy')), '2. bwCopy toasts after the write succeeds and shows the text on a refusal');
ok(/bwCopy\(GD\.code, TX\('ui\.ar3-copied'\)\)/.test(A) && /bwCopy\(Social\.myCode \|\| '', TX\('toast\.friend-code-copied'\)\)/.test(A), '2. the room code and the friend code use it');
ok(!/clipboard\.writeText\(GD\.code\)/.test(A) && !/clipboard\.writeText\(Social\.myCode/.test(A), '2. no bare writeText on those two');
console.log(`modesweep1: ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
