// 2026-12-07 (package MUSIC2): the Songbook's renderer (arena_app.js, MUSIC2:BEGIN .. MUSIC2:END) in headless Chromium, whose OfflineAudioContext
// renders the pieces exactly as the game does, for tests/music2-2026-12-07.js and tools/audio/music2_sampler.js.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const APP = ()=> fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
function block(app){ app = app || APP(); const a = app.indexOf('// MUSIC2:BEGIN'), b = app.indexOf('// MUSIC2:END'); if(a < 0 || b < a) throw new Error('MUSIC2 block not found in arena_app.js'); return app.slice(a, b); }
function chromium(){ const env = process.env.BW_CHROMIUM; if(env && fs.existsSync(env)) return env;
  try{ const d = '/opt/pw-browsers', hs = fs.readdirSync(d).filter(x=> /^chromium_headless_shell-\d+$/.test(x)).sort().pop(), exe = hs && path.join(d, hs, 'chrome-headless-shell-linux64', 'chrome-headless-shell'); if(exe && fs.existsSync(exe)) return exe; }catch(e){}
  return null; }
async function open(){
  let pw; try{ pw = require('playwright'); }catch(e){ pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
  const exe = chromium(); if(!exe) throw new Error('no Chromium: set BW_CHROMIUM to a headless Chromium');
  const browser = await pw.chromium.launch({executablePath: exe}), page = await browser.newPage(), errors = [];
  page.on('pageerror', e=> errors.push(String(e && e.message || e)));
  await page.setContent('<html><body></body></html>');
  await page.addScriptTag({content: block() + '\n;window.Music2 = Music2; window.SONGBOOK = SONGBOOK;'});
  return {page, errors, close: ()=> browser.close()};
}
module.exports = {open, block, chromium, ROOT};
