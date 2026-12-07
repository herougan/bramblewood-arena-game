// 2026-12-07 (package MUSIC2): the Songbook's renderer (arena_app.js, MUSIC2:BEGIN .. MUSIC2:END) in headless Chromium, whose OfflineAudioContext
// renders the pieces exactly as the game does, for tests/music2-2026-12-07.js and tools/audio/music2_sampler.js.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const APP = ()=> fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
function block(app){ app = app || APP(); const a = app.indexOf('// MUSIC2:BEGIN'), b = app.indexOf('// MUSIC2:END'); if(a < 0 || b < a) throw new Error('MUSIC2 block not found in arena_app.js'); return app.slice(a, b); }
// as the other Playwright tests: BW_CHROMIUM (tests/run.js sets it), else the headless shell tools/ci/setup_tests.sh installs on CI
const chromium = ()=>{ const exe = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'; return fs.existsSync(exe) ? exe : null; };
function playwright(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(_){ return null; } } }
async function open(){
  const pw = playwright(), exe = chromium(); if(!pw || !exe) throw new Error(!pw ? 'no playwright' : 'no Chromium (set BW_CHROMIUM)');
  const browser = await pw.chromium.launch({executablePath: exe}), page = await browser.newPage(), errors = [];
  page.on('pageerror', e=> errors.push(String(e && e.message || e)));
  await page.setContent('<html><body></body></html>');
  await page.addScriptTag({content: block() + '\n;window.Music2 = Music2; window.SONGBOOK = SONGBOOK;'});
  return {page, errors, close: ()=> browser.close()};
}
module.exports = {open, block, chromium, playwright, ROOT};
