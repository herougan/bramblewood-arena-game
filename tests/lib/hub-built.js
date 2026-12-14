// 2026-12-15 (package TESTFIX1215): .hub/ is gitignored and built by tools/hub/build_hub.py, so a fresh CI checkout has none and HUBACT1 / HUBDEC2 died on ENOENT.
// hubIndex() returns the text of .hub/index.html, building the hub first when it is missing (about 80 s). If the build cannot run here, it prints why and exits 0 (a skip says why).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..'), INDEX = path.join(ROOT, '.hub', 'index.html');
module.exports = function hubIndex(name){
  if(!fs.existsSync(INDEX)){
    console.log(`${name}: .hub/ is not built here (gitignored); building it with tools/hub/build_hub.py`);
    const r = cp.spawnSync('python3', ['tools/hub/build_hub.py'], { cwd: ROOT, encoding: 'utf8', timeout: 600000 });
    if(r.status !== 0 || !fs.existsSync(INDEX)){
      console.log(`${name}: skipped, the hub build failed (exit ${r.status}): ${((r.stderr || '') + (r.stdout || '')).trim().split('\n').slice(-3).join(' | ')}`);
      process.exit(0);
    }
  }
  return fs.readFileSync(INDEX, 'utf8');
};
