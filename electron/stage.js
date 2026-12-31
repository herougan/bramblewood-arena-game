// Puts the packed game into electron/game/ (2026-10-17, roadmap §4). Run: node stage.js
// 2026-12-31 (package PLATFORM1): tools/build/release.py packs every place the game ships to, the desktop too (it was a copy of whole folders here: 121 MB with staging art and the
// Admin's files, now about 61), checks that every file the game can ask for is in it, and adds the script fonts.
'use strict';
const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '..');
const FONT_SRC = path.join(__dirname, 'fonts');
try{ require('child_process').execFileSync('python3', [path.join(REPO, 'tools/build/release.py'), '--target', 'desktop', '--out', path.join(__dirname, 'game')], {stdio: 'inherit'}); }
catch(e){ process.exit(1); } // it has said why
// The fonts are subset to the characters in lang/*.json. Warn when a pack has gained characters since the last build
// (manifest.json records each pack's characters at build time).
try{
  const built = JSON.parse(fs.readFileSync(path.join(FONT_SRC, 'manifest.json'), 'utf8')).langs || {};
  for(const code of Object.keys(built)){
    const have = new Set(built[code]);
    const text = fs.readFileSync(path.join(REPO, 'lang', code + '.json'), 'utf8');
    const miss = new Set();
    for(const ch of text){
      const cp = ch.codePointAt(0);
      const script = (cp >= 0x0B80 && cp <= 0x0BFF) || (cp >= 0x2E80 && cp <= 0x9FFF) || (cp >= 0xAC00 && cp <= 0xD7AF) || (cp >= 0xF900 && cp <= 0xFAFF);
      if(script && !have.has(ch)) miss.add(ch);
    }
    if(miss.size) console.warn(`[fonts] ${code}: ${miss.size} character(s) not in the bundled font (${[...miss].slice(0, 20).join('')}…); they use the system font. Re-run electron/fonts/build_fonts.py.`);
  }
}catch(e){ console.warn('[fonts] coverage check skipped:', e.message); }
