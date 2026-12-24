#!/usr/bin/env node
// 2026-12-24 (package SKTEXT1, owner 12-24 11:51 #8: "Change skill descriptions to be clear. Use the long descriptions in the codex skill description side-window"):
// static checks. Every ui.sklong- / ui.skweak- / ui.skcombo- / ui.skshort- text has its 12 translations, keeping each {placeholder} ({s} may drop);
// every SKTEXT1_SHORT entry has its ui.skshort- line; the helpers CODEX3 reads exist; TX fills {s} from {n}; no TX skill line says "for good";
// the short lines this package wrote stay under 20 words; the changelog entry.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const T = require(path.join(ROOT, 'bramblewood-texts.js')), TEXT = T.TEXT;
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), log = fs.readFileSync(path.join(ROOT, 'docs/CHANGELOG.md'), 'utf8');
const LANGS = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'];
const packs = Object.fromEntries(LANGS.map(l=> [l, JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', l + '.json'), 'utf8'))]));
const keys = Object.keys(TEXT).filter(k=> /^ui\.sk(long|weak|combo|short)-/.test(k));
ok(keys.filter(k=> /^ui\.sklong-/.test(k)).length >= 240, `long texts for most skills (${keys.filter(k=> /^ui\.sklong-/.test(k)).length})`);
ok(keys.some(k=> /^ui\.skweak-/.test(k)) && keys.some(k=> /^ui\.skcombo-/.test(k)), 'weakness and combo lines exist');
const missing = [];
keys.forEach(k=>{ const en = TEXT[k], ph = (en.match(/\{\w+\}/g) || []).filter(p=> p !== '{s}');
  LANGS.forEach(l=>{ const t = packs[l][en]; if(!t || !ph.every(p=> t.includes(p))) missing.push(`${l} ${k}`); }); });
ok(!missing.length, `every package text has 12 translations with its placeholders (${missing.slice(0, 6).join('; ')})`);
const block = (app.match(/const SKTEXT1_SHORT = \{([\s\S]*?)\n\};/) || [])[1] || '';
const shortKeys = [...block.matchAll(/(\w+): (?:v|\(\))=>/g)].map(m=> m[1]);
ok(shortKeys.length >= 10 && shortKeys.every(k=> TEXT['ui.skshort-' + k]), `each SKTEXT1_SHORT key has its ui.skshort- line (${shortKeys.filter(k=> !TEXT['ui.skshort-' + k]).join(', ')})`);
['function skillLongText(', 'function skillWeakText(', 'function skillComboText(', 'function skillTextVars('].forEach(f=> ok(app.includes(f), f.slice(9, -1) + ' exists'));
TEXT['ui.sktext1-probe'] = 'for {n} round{s}'; ok(T.TX('ui.sktext1-probe', {n: 1}) === 'for 1 round' && T.TX('ui.sktext1-probe', {n: 3}) === 'for 3 rounds', 'TX fills {s} from {n}'); delete TEXT['ui.sktext1-probe'];
const good = Object.keys(TEXT).filter(k=> /^ui\.(sk|cards1|daunt2|e10|eng\d+|sknew|c3)/.test(k) && /\bfor good\b/.test(TEXT[k]));
ok(!good.length, `no skill line says "for good" (${good.join(', ')})`);
const words = s=> String(s).split(/\s+/).filter(w=> /[\p{L}\p{N}]/u.test(w)).length;
const tables = fs.readdirSync(path.join(ROOT, 'tools')).filter(f=> /^i18n_2026-12-24_sktext1-.*\.json$/.test(f));
const shortLong = [];
tables.forEach(f=>{ const tx = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', f), 'utf8')).tx || {};
  Object.keys(tx).filter(k=> !/^ui\.sk(long|weak|combo)-/.test(k) && TEXT[k]).forEach(k=>{ if(words(TEXT[k]) >= 20) shortLong.push(k); }); });
ok(tables.length >= 10 && !shortLong.length, `the rewritten short lines stay under 20 words (${shortLong.join(', ')})`);
ok(/## [^\n]*Package SKTEXT1/.test(log), 'changelog entry');
console.log(`sktext1: ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
